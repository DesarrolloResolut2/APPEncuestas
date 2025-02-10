// import { useEffect } from "react";
// import { useParams, useLocation } from "wouter";
// import { useQuery } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";
// import { Button } from "@/components/ui/button";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@/components/ui/label";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import { Skeleton } from "@/components/ui/skeleton";
// import { useToast } from "@/hooks/use-toast";
// import { type SurveyType, type SurveyField, surveyStatus } from "@shared/schema";

// interface FormData {
//   respuestas: Record<string, string | number>;
// }

// export default function SurveyForm() {
//   const { respondentId, typeId } = useParams();
//   const [_, setLocation] = useLocation();
//   const { toast } = useToast();

//   const { data: surveyType, isLoading } = useQuery<SurveyType>({
//     queryKey: [`/api/survey-types/${typeId}`],
//   });

//   const form = useForm<FormData>({
//     defaultValues: {
//       respuestas: {}
//     }
//   });

//   const onSubmit = async (data: FormData) => {
//     try {
//       // Crear un objeto de respuestas usando los labels como claves
//       const respuestas = surveyType?.campos.reduce((acc, campo, index) => {
//         acc[campo.label] = data.respuestas[index];
//         return acc;
//       }, {} as Record<string, string | number>);

//       const response = await fetch("/api/surveys", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           respondentId: parseInt(respondentId!),
//           surveyTypeId: parseInt(typeId!),
//           respuestas,
//           estado: surveyStatus.COMPLETED 
//         }),
//       });

//       if (response.ok) {
//         toast({
//           title: "Encuesta enviada",
//           description: "Gracias por completar la encuesta",
//         });
//         setLocation(`/survey/${respondentId}`);
//       } else {
//         throw new Error("Error al enviar la encuesta");
//       }
//     } catch (error) {
//       toast({
//         variant: "destructive",
//         title: "Error",
//         description: "Hubo un error al enviar la encuesta",
//       });
//     }
//   };

//   const renderField = (field: SurveyField, index: number) => {
//     const fieldName = `respuestas.${index}` as const;

//     switch (field.tipo) {
//       case "text":
//         return (
//           <div key={index} className="space-y-2">
//             <Label>{field.label}</Label>
//             <Textarea
//               {...form.register(fieldName)}
//               placeholder="Escribe tu respuesta aquí"
//               required={field.required}
//             />
//           </div>
//         );
//       case "rating":
//         return (
//           <div key={index} className="space-y-2">
//             <Label>{field.label}</Label>
//             <RadioGroup
//               onValueChange={(value) =>
//                 form.setValue(fieldName, parseInt(value))
//               }
//               required={field.required}
//             >
//               {field.options?.map((option) => (
//                 <div key={option} className="flex items-center space-x-2">
//                   <RadioGroupItem value={option.toString()} id={`${fieldName}-${option}`} />
//                   <Label htmlFor={`${fieldName}-${option}`}>{option}</Label>
//                 </div>
//               ))}
//             </RadioGroup>
//           </div>
//         );
//       default:
//         return null;
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="space-y-4">
//         <Skeleton className="h-8 w-full" />
//         <Skeleton className="h-64 w-full" />
//       </div>
//     );
//   }

//   if (!surveyType) {
//     return <div>Tipo de encuesta no encontrado</div>;
//   }

//   return (
//     <div className="space-y-6">
//       <Card>
//         <CardHeader>
//           <CardTitle>{surveyType.nombre}</CardTitle>
//           <p className="text-muted-foreground">{surveyType.descripcion}</p>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
//             {surveyType.campos.map((field, index) => renderField(field, index))}
//             <div className="flex justify-between items-center pt-4">
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => setLocation(`/survey/${respondentId}`)}
//               >
//                 Volver
//               </Button>
//               <Button type="submit">
//                 Enviar y continuar encuestando
//               </Button>
//             </div>
//           </form>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }


import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  respuestas: Record<string, any>; // Permite valores string, number o arrays para respuestas múltiples
}

export default function SurveyForm() {
  const { respondentId, typeId } = useParams();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: surveyType, isLoading } = useQuery<SurveyType>({
    queryKey: [`/api/survey-types/${typeId}`],
  });

  const form = useForm<FormData>({
    defaultValues: {
      respuestas: {},
    },
  });

  // Utilizamos useEffect para resetear el formulario con los datos recibidos
  useEffect(() => {
    if (surveyType) {
      console.log("Encuesta recibida:", surveyType);
      form.reset({
        respuestas: {},
      });
    }
  }, [surveyType, form]);

  const onSubmit = async (data: FormData) => {
    try {
      // Crear un objeto de respuestas usando los labels como claves
      const respuestas = surveyType?.campos.reduce((acc, campo, index) => {
        acc[campo.label] = data.respuestas[index];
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
        description: "Hubo un error al enviar la encuesta",
      });
    }
  };

  const renderField = (field: SurveyField, index: number) => {
    const fieldName = `respuestas.${index}` as const;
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
                form.setValue(fieldName, parseInt(value))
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
              onValueChange={(value) => form.setValue(fieldName, value)}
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
                    {...form.register(fieldName)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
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

  if (!surveyType) {
    return <div>Tipo de encuesta no encontrado</div>;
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
