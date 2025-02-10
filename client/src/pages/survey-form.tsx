import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { type SurveyType, type SurveyField, surveyStatus } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FormData {
  respuestas: Record<string, any>;
  otherInputs: Record<string, string>;
}

export default function SurveyForm() {
  const { respondentId, typeId } = useParams();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const [showOtherInputs, setShowOtherInputs] = useState<Record<string, boolean>>({});

  const { data: surveyType, isLoading } = useQuery<SurveyType>({
    queryKey: [`/api/survey-types/${typeId}`],
  });

  const form = useForm<FormData>({
    defaultValues: {
      respuestas: {},
      otherInputs: {},
    },
  });

  useEffect(() => {
    if (surveyType) {
      console.log("Encuesta recibida:", surveyType);
      form.reset({
        respuestas: {},
        otherInputs: {},
      });
      setShowOtherInputs({});
    }
  }, [surveyType, form]);

  const onSubmit = async (data: FormData) => {
    try {
      if (!surveyType?.campos || !Array.isArray(surveyType.campos)) {
        throw new Error("La estructura de la encuesta no es válida");
      }

      // Procesar respuestas incluyendo los campos de "otro"
      const respuestas = surveyType.campos.reduce((acc, campo, index) => {
        let respuesta = data.respuestas[index];

        // Si es una respuesta "otra" y hay texto ingresado, usar ese texto
        if (
          (Array.isArray(respuesta) && respuesta.includes("Otro")) ||
          respuesta === "Otro" ||
          respuesta === "Otra"
        ) {
          const otherText = data.otherInputs[`${index}`];
          if (otherText) {
            respuesta = Array.isArray(respuesta) 
              ? [...respuesta.filter(r => r !== "Otro"), otherText]
              : otherText;
          }
        }

        acc[campo.label] = respuesta;
        return acc;
      }, {} as Record<string, any>);

      const response = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          respondentId: parseInt(respondentId!),
          surveyTypeId: parseInt(typeId!),
          respuestas,
          estado: surveyStatus.COMPLETED,
        }),
      });

      if (response.ok) {
        toast({
          title: "Encuesta enviada",
          description: "Gracias por completar la encuesta",
        });
        setLocation(`/survey/${respondentId}`);
      } else {
        throw new Error("Error al enviar la encuesta");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Hubo un error al enviar la encuesta",
      });
    }
  };

  const handleOptionChange = (fieldName: string, value: string | string[], index: number) => {
    form.setValue(fieldName, value);

    // Actualizar la visibilidad del campo "otro"
    setShowOtherInputs(prev => ({
      ...prev,
      [index]: Array.isArray(value) 
        ? value.includes("Otro") || value.includes("Otra")
        : value === "Otro" || value === "Otra"
    }));
  };

  const renderField = (field: SurveyField, index: number) => {
    const fieldName = `respuestas.${index}` as const;
    const otherInputName = `otherInputs.${index}` as const;
    console.log(`Renderizando campo ${index + 1}:`, field);

    switch (field.tipo) {
      case "text":
        return (
          <div key={index} className="space-y-2">
            <Label>{field.label}</Label>
            <Textarea
              {...form.register(fieldName)}
              placeholder="Escribe tu respuesta aquí"
              required={field.required}
            />
          </div>
        );
      case "rating":
        return (
          <div key={index} className="space-y-2">
            <Label>{field.label}</Label>
            <RadioGroup
              onValueChange={(value) =>
                handleOptionChange(fieldName, value, index)
              }
              required={field.required}
            >
              {field.options?.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={option.toString()}
                    id={`${fieldName}-${option}`}
                  />
                  <Label htmlFor={`${fieldName}-${option}`}>{option}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        );
      case "select":
        return (
          <div key={index} className="space-y-2">
            <Label>{field.label}</Label>
            <Select
              onValueChange={(value) => handleOptionChange(fieldName, value, index)}
              required={field.required}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccione una opción" />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option} value={option.toString()}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {showOtherInputs[index] && (
              <Input
                {...form.register(otherInputName)}
                placeholder="Especifique su respuesta"
                className="mt-2"
              />
            )}
          </div>
        );
      case "multiple":
        return (
          <div key={index} className="space-y-2">
            <Label>{field.label}</Label>
            <div className="flex flex-col space-y-1">
              {field.options?.map((option) => (
                <label key={option} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    value={option}
                    onChange={(e) => {
                      const currentValues = form.getValues(fieldName) || [];
                      const newValues = e.target.checked
                        ? [...currentValues, option]
                        : currentValues.filter((v) => v !== option);
                      handleOptionChange(fieldName, newValues, index);
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {showOtherInputs[index] && (
              <Input
                {...form.register(otherInputName)}
                placeholder="Especifique su respuesta"
                className="mt-2"
              />
            )}
          </div>
        );
      default:
        return (
          <div key={index}>
            <p>Tipo de campo no soportado: {field.tipo}</p>
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!surveyType || !surveyType.campos || !Array.isArray(surveyType.campos)) {
    return <div>Tipo de encuesta no encontrado o formato inválido</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{surveyType.nombre}</CardTitle>
          <p className="text-muted-foreground">{surveyType.descripcion}</p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            {surveyType.campos.map((field, index) =>
              renderField(field, index)
            )}
            <div className="flex justify-between items-center pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation(`/survey/${respondentId}`)}
              >
                Volver
              </Button>
              <Button type="submit">
                Enviar y continuar encuestando
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}