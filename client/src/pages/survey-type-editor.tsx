import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { type SurveyType, type SurveyField, surveyFieldSchema } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FormData {
  nombre: string;
  descripcion: string;
  campos: SurveyField[];
}

export default function SurveyTypeEditor() {
  const { id } = useParams();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: surveyType, isLoading } = useQuery<SurveyType>({
    queryKey: [`/api/survey-types/${id}`],
  });

  const form = useForm<FormData>({
    defaultValues: {
      nombre: surveyType?.nombre || "",
      descripcion: surveyType?.descripcion || "",
      campos: surveyType?.campos || []
    }
  });

  const onSubmit = async (data: FormData) => {
    try {
      const response = await fetch(`/api/survey-types/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast({
          title: "Tipo de encuesta actualizado",
          description: "Los cambios se han guardado correctamente",
        });
        setLocation("/survey-types");
      } else {
        throw new Error("Error al actualizar el tipo de encuesta");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Hubo un error al guardar los cambios",
      });
    }
  };

  const addField = () => {
    const campos = form.getValues("campos");
    form.setValue("campos", [
      ...campos,
      {
        tipo: "text",
        label: "",
        required: true,
        options: []
      }
    ]);
  };

  const removeField = (index: number) => {
    const campos = form.getValues("campos");
    form.setValue("campos", campos.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  if (!surveyType) {
    return <div>Tipo de encuesta no encontrado</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Editar Tipo de Encuesta</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="nombre">Nombre</Label>
                <Input
                  id="nombre"
                  {...form.register("nombre")}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="descripcion">Descripción</Label>
                <Textarea
                  id="descripcion"
                  {...form.register("descripcion")}
                  required
                />
              </div>

              <div className="space-y-4">
                <Label>Campos</Label>
                {form.getValues("campos").map((campo, index) => (
                  <div key={index} className="space-y-2 p-4 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">Campo {index + 1}</h4>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeField(index)}
                      >
                        Eliminar
                      </Button>
                    </div>

                    <div className="grid gap-4">
                      <div>
                        <Label>Tipo</Label>
                        <Select
                          defaultValue={campo.tipo}
                          onValueChange={(value) => {
                            const campos = form.getValues("campos");
                            campos[index].tipo = value as "text" | "select" | "rating" | "multiple";
                            form.setValue("campos", campos);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Texto</SelectItem>
                            <SelectItem value="select">Selección</SelectItem>
                            <SelectItem value="rating">Calificación</SelectItem>
                            <SelectItem value="multiple">Múltiple</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Etiqueta</Label>
                        <Input
                          value={campo.label}
                          onChange={(e) => {
                            const campos = form.getValues("campos");
                            campos[index].label = e.target.value;
                            form.setValue("campos", campos);
                          }}
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addField}
                  className="w-full"
                >
                  Agregar Campo
                </Button>
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/survey-types")}
              >
                Cancelar
              </Button>
              <Button type="submit">
                Guardar Cambios
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
