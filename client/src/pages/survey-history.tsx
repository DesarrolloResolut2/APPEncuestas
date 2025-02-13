import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { type Respondent, type Survey, type SurveyType, surveyStatus } from "@shared/schema";
import { Eye, Trash2, AlertTriangle, Download } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { generateSurveyDoc } from "@/lib/generateWordDoc";

interface RespondentWithSurveys extends Respondent {
  surveys: Survey[];
}

export default function SurveyHistory() {
  const [_, setLocation] = useLocation();

  const { data: respondents, isLoading: isLoadingRespondents } = useQuery<RespondentWithSurveys[]>({
    queryKey: ["/api/respondents"],
  });

  const { data: surveyTypes, isLoading: isLoadingSurveyTypes } = useQuery<SurveyType[]>({
    queryKey: ["/api/survey-types"],
  });

  const deleteRespondentMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/respondents/${id}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/respondents"] });
      toast({
        title: "Perfil eliminado",
        description: "El perfil y sus encuestas han sido eliminados correctamente.",
      });
    },
    onError: (error) => {
      console.error("Error al eliminar el perfil:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo eliminar el perfil. Por favor, intente nuevamente.",
      });
    },
  });

  const deleteSurveyMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest(`/api/surveys/${id}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/respondents"] });
      toast({
        title: "Encuesta eliminada",
        description: "La encuesta ha sido eliminada correctamente.",
      });
    },
    onError: (error) => {
      console.error("Error al eliminar la encuesta:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo eliminar la encuesta. Por favor, intente nuevamente.",
      });
    },
  });

  const isLoading = isLoadingRespondents || isLoadingSurveyTypes;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Perfiles de Encuestados</h1>
        <p className="text-muted-foreground text-lg">
          Visualice todos los encuestados registrados y sus encuestas
        </p>
      </div>

      <div className="grid gap-6">
        {respondents?.map((respondent) => (
          <Card key={respondent.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-semibold">
                    {respondent.nombre} {respondent.apellidos}
                  </h2>
                  <p className="text-muted-foreground">
                    {respondent.organizacion} - {respondent.cargo}
                  </p>
                  <p className="text-muted-foreground">
                    Provincia: {respondent.provincia}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!surveyTypes || !respondent.surveys?.length) return;
                      generateSurveyDoc(respondent, respondent.surveys, surveyTypes);
                    }}
                    disabled={!surveyTypes || !respondent.surveys?.length}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Descargar Encuestas
                  </Button>
                  <Button
                    onClick={() => setLocation(`/survey/${respondent.id}`)}
                    variant="outline"
                  >
                    Nueva Encuesta
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="icon">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                          Eliminar Perfil
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          ¿Está seguro de que desea eliminar este perfil? Esta acción eliminará todas las encuestas asociadas y no se puede deshacer.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteRespondentMutation.mutate(respondent.id)}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Eliminar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              <div className="text-sm mb-4 space-y-1">
                <p>Email: {respondent.email}</p>
                <p>Teléfono: {respondent.telefono}</p>
              </div>

              {respondent.surveys.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo de Encuesta</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {respondent.surveys.map((survey) => (
                      <TableRow key={survey.id}>
                        <TableCell className="font-medium">
                          {surveyTypes?.find(t => t.id === survey.surveyTypeId)?.nombre}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            survey.estado === surveyStatus.COMPLETED
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {survey.estado === surveyStatus.COMPLETED ? 'Completada' : 'Pendiente'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {new Date(survey.fechaCreacion).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setLocation(`/survey-results/${survey.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5 text-destructive" />
                                    Eliminar Encuesta
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    ¿Está seguro de que desea eliminar esta encuesta? Esta acción no se puede deshacer.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteSurveyMutation.mutate(survey.id)}
                                    className="bg-destructive hover:bg-destructive/90"
                                  >
                                    Eliminar
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay encuestas registradas
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}