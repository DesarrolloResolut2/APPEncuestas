// import { useEffect } from "react";
// import { useParams, useLocation } from "wouter";
// import { useQuery } from "@tanstack/react-query";
// import { useForm } from "react-hook-form";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Label } from "@/components/ui/label";
// import { useToast } from "@/hooks/use-toast";
// import { type SurveyType, type SurveyField, surveyFieldSchema } from "@shared/schema";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Switch } from "@/components/ui/switch";

// interface FormData {
//   nombre: string;
//   descripcion: string;
//   campos: SurveyField[];
// }

// export default function SurveyTypeEditor() {
//   const { id } = useParams();
//   const [_, setLocation] = useLocation();
//   const { toast } = useToast();

//   const { data: surveyType, isLoading } = useQuery<SurveyType>({
//     queryKey: [`/api/survey-types/${id}`],
//   });

//   const form = useForm<FormData>({
//     defaultValues: {
//       nombre: "",
//       descripcion: "",
//       campos: []
//     }
//   });

//   useEffect(() => {
//     if (surveyType) {
//       form.reset({
//         nombre: surveyType.nombre,
//         descripcion: surveyType.descripcion,
//         campos: surveyType.campos
//       });
//     }
//   }, [surveyType, form]);

//   const onSubmit = async (data: FormData) => {
//     try {
//       const response = await fetch(`/api/survey-types/${id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(data),
//       });

//       if (response.ok) {
//         toast({
//           title: "Tipo de encuesta actualizado",
//           description: "Los cambios se han guardado correctamente",
//         });
//         setLocation("/survey-types");
//       } else {
//         throw new Error("Error al actualizar el tipo de encuesta");
//       }
//     } catch (error) {
//       toast({
//         variant: "destructive",
//         title: "Error",
//         description: "Hubo un error al guardar los cambios",
//       });
//     }
//   };

//   const addField = () => {
//     const campos = form.getValues("campos");
//     form.setValue("campos", [
//       ...campos,
//       {
//         tipo: "text",
//         label: "",
//         required: true,
//         options: [],
//         metadata: {}
//       }
//     ]);
//   };

//   const removeField = (index: number) => {
//     const campos = form.getValues("campos");
//     form.setValue("campos", campos.filter((_, i) => i !== index));
//   };

//   const updateField = (index: number, field: Partial<SurveyField>) => {
//     const campos = form.getValues("campos");
//     campos[index] = { ...campos[index], ...field };
//     form.setValue("campos", [...campos]);
//   };

//   if (isLoading) {
//     return <div>Cargando...</div>;
//   }

//   if (!surveyType) {
//     return <div>Tipo de encuesta no encontrado</div>;
//   }

//   const isBFISurvey = surveyType.nombre.includes("BFI-10");

//   return (
//     <div className="space-y-6">
//       <Card>
//         <CardHeader>
//           <CardTitle>Editar Tipo de Encuesta</CardTitle>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
//             <div className="space-y-4">
//               <div>
//                 <Label htmlFor="nombre">Nombre</Label>
//                 <Input
//                   id="nombre"
//                   {...form.register("nombre")}
//                   required
//                 />
//               </div>

//               <div>
//                 <Label htmlFor="descripcion">Descripción</Label>
//                 <Textarea
//                   id="descripcion"
//                   {...form.register("descripcion")}
//                   required
//                 />
//               </div>

//               <div className="space-y-4">
//                 <Label>Campos</Label>
//                 {form.getValues("campos").map((campo, index) => (
//                   <div key={index} className="space-y-2 p-4 border rounded-lg">
//                     <div className="flex justify-between items-center">
//                       <h4 className="font-medium">Campo {index + 1}</h4>
//                       <Button
//                         type="button"
//                         variant="destructive"
//                         size="sm"
//                         onClick={() => removeField(index)}
//                       >
//                         Eliminar
//                       </Button>
//                     </div>

//                     <div className="grid gap-4">
//                       <div>
//                         <Label>Tipo de Campo</Label>
//                         <Select
//                           value={campo.tipo}
//                           onValueChange={(value) =>
//                             updateField(index, {
//                               tipo: value as "text" | "select" | "rating" | "multiple",
//                               options: value === "rating" ? [1, 2, 3, 4, 5] : []
//                             })
//                           }
//                         >
//                           <SelectTrigger>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="text">Texto</SelectItem>
//                             <SelectItem value="select">Selección</SelectItem>
//                             <SelectItem value="rating">Calificación</SelectItem>
//                             <SelectItem value="multiple">Múltiple</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       </div>

//                       <div>
//                         <Label>Pregunta</Label>
//                         <Input
//                           value={campo.label}
//                           onChange={(e) => updateField(index, { label: e.target.value })}
//                           required
//                         />
//                       </div>

//                       <div className="flex items-center space-x-2">
//                         <Switch
//                           id={`required-${index}`}
//                           checked={campo.required}
//                           onCheckedChange={(checked) =>
//                             updateField(index, { required: checked })
//                           }
//                         />
//                         <Label htmlFor={`required-${index}`}>Campo requerido</Label>
//                       </div>

//                       {(campo.tipo === "select" || campo.tipo === "multiple") && (
//                         <div>
//                           <Label>Opciones (separadas por coma)</Label>
//                           <Input
//                             value={campo.options?.join(", ") || ""}
//                             onChange={(e) =>
//                               updateField(index, {
//                                 options: e.target.value.split(",").map(o => o.trim())
//                               })
//                             }
//                           />
//                         </div>
//                       )}

//                       {isBFISurvey && (
//                         <div className="space-y-2 border-t pt-2">
//                           <div>
//                             <Label>Rasgo de Personalidad</Label>
//                             <Select
//                               value={campo.metadata?.trait || ""}
//                               onValueChange={(value) =>
//                                 updateField(index, {
//                                   metadata: {
//                                     ...campo.metadata,
//                                     trait: value as "E" | "A" | "C" | "N" | "O"
//                                   }
//                                 })
//                               }
//                             >
//                               <SelectTrigger>
//                                 <SelectValue />
//                               </SelectTrigger>
//                               <SelectContent>
//                                 <SelectItem value="E">Extraversión (E)</SelectItem>
//                                 <SelectItem value="A">Amabilidad (A)</SelectItem>
//                                 <SelectItem value="C">Responsabilidad (C)</SelectItem>
//                                 <SelectItem value="N">Neuroticismo (N)</SelectItem>
//                                 <SelectItem value="O">Apertura (O)</SelectItem>
//                               </SelectContent>
//                             </Select>
//                           </div>

//                           <div className="flex items-center space-x-2">
//                             <Switch
//                               id={`inverted-${index}`}
//                               checked={campo.metadata?.inverted || false}
//                               onCheckedChange={(checked) =>
//                                 updateField(index, {
//                                   metadata: {
//                                     ...campo.metadata,
//                                     inverted: checked
//                                   }
//                                 })
//                               }
//                             />
//                             <Label htmlFor={`inverted-${index}`}>Puntuación invertida</Label>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ))}

//                 <Button
//                   type="button"
//                   variant="outline"
//                   onClick={addField}
//                   className="w-full"
//                 >
//                   Agregar Campo
//                 </Button>
//               </div>
//             </div>

//             <div className="flex justify-between">
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => setLocation("/survey-types")}
//               >
//                 Cancelar
//               </Button>
//               <Button type="submit">
//                 Guardar Cambios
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { type SurveyType, type SurveyField } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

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
      nombre: "",
      descripcion: "",
      campos: [],
    },
  });

  // Utilizamos watch para que el componente se re-renderice cuando cambie "campos"
  const campos = form.watch("campos");

  useEffect(() => {
    if (surveyType) {
      console.log("Campos recibidos:", surveyType.campos);
      form.reset({
        nombre: surveyType.nombre,
        descripcion: surveyType.descripcion,
        campos: surveyType.campos,
      });
    }
  }, [surveyType, form]);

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
    const currentCampos = form.getValues("campos");
    form.setValue("campos", [
      ...currentCampos,
      {
        tipo: "text",
        label: "",
        required: true,
        options: [],
        metadata: {},
      },
    ]);
  };

  const removeField = (index: number) => {
    const currentCampos = form.getValues("campos");
    form.setValue("campos", currentCampos.filter((_, i) => i !== index));
  };

  const updateField = (index: number, field: Partial<SurveyField>) => {
    const currentCampos = form.getValues("campos");
    currentCampos[index] = { ...currentCampos[index], ...field };
    form.setValue("campos", [...currentCampos]);
  };

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  if (!surveyType) {
    return <div>Tipo de encuesta no encontrado</div>;
  }

  const isBFISurvey = surveyType.nombre.includes("BFI-10");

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
                <Input id="nombre" {...form.register("nombre")} required />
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
                {campos.map((campo, index) => {
                  // Log para depuración
                  console.log(`Renderizando campo ${index + 1}:`, campo);
                  return (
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
                          <Label>Tipo de Campo</Label>
                          <Select
                            value={campo.tipo}
                            onValueChange={(value) =>
                              updateField(index, {
                                tipo: value as "text" | "select" | "rating" | "multiple",
                                options:
                                  value === "rating"
                                    ? [1, 2, 3, 4, 5]
                                    : (value === "select" || value === "multiple")
                                    ? campo.options || []
                                    : [],
                              })
                            }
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
                          <Label>Pregunta</Label>
                          <Input
                            value={campo.label}
                            onChange={(e) =>
                              updateField(index, { label: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id={`required-${index}`}
                            checked={campo.required}
                            onCheckedChange={(checked) =>
                              updateField(index, { required: checked })
                            }
                          />
                          <Label htmlFor={`required-${index}`}>
                            Campo requerido
                          </Label>
                        </div>
                        {(campo.tipo === "select" || campo.tipo === "multiple") && (
                          <div>
                            <Label>Opciones (separadas por coma)</Label>
                            <Input
                              value={campo.options ? campo.options.join(", ") : ""}
                              onChange={(e) =>
                                updateField(index, {
                                  options: e.target.value
                                    ? e.target.value.split(",").map((o) => o.trim())
                                    : [],
                                })
                              }
                            />
                          </div>
                        )}
                        {campo.tipo === "rating" && (
                          <div>
                            <Label>Opciones de Calificación</Label>
                            <Input
                              value={
                                campo.options
                                  ? campo.options.join(", ")
                                  : "1, 2, 3, 4, 5"
                              }
                              disabled
                            />
                          </div>
                        )}
                        {isBFISurvey && (
                          <div className="space-y-2 border-t pt-2">
                            <div>
                              <Label>Rasgo de Personalidad</Label>
                              <Select
                                value={campo.metadata?.trait || ""}
                                onValueChange={(value) =>
                                  updateField(index, {
                                    metadata: {
                                      ...campo.metadata,
                                      trait: value as "E" | "A" | "C" | "N" | "O",
                                    },
                                  })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="E">
                                    Extraversión (E)
                                  </SelectItem>
                                  <SelectItem value="A">
                                    Amabilidad (A)
                                  </SelectItem>
                                  <SelectItem value="C">
                                    Responsabilidad (C)
                                  </SelectItem>
                                  <SelectItem value="N">
                                    Neuroticismo (N)
                                  </SelectItem>
                                  <SelectItem value="O">
                                    Apertura (O)
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch
                                id={`inverted-${index}`}
                                checked={campo.metadata?.inverted || false}
                                onCheckedChange={(checked) =>
                                  updateField(index, {
                                    metadata: { ...campo.metadata, inverted: checked },
                                  })
                                }
                              />
                              <Label htmlFor={`inverted-${index}`}>
                                Puntuación invertida
                              </Label>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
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
              <Button type="submit">Guardar Cambios</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
