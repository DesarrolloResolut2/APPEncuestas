import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { type SurveyType, type Survey, type Respondent } from "@shared/schema";

interface RespondentWithSurveys extends Respondent {
  surveys: Survey[];
}

export default function Survey() {
  const { id } = useParams();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: surveyTypes, isLoading } = useQuery<SurveyType[]>({
    queryKey: ["/api/survey-types"],
  });

  const { data: respondent, isLoading: isLoadingRespondent } = useQuery<RespondentWithSurveys>({
    queryKey: [`/api/respondents/${id}`],
  });

  useEffect(() => {
    if (!isLoadingRespondent && !respondent) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Encuestado no encontrado",
      });
      setLocation("/register");
    }
  }, [isLoadingRespondent, respondent, setLocation, toast]);

  if (isLoading || isLoadingRespondent) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  // Obtener las encuestas ya respondidas por tipo
  const completedSurveyTypes = respondent?.surveys?.map(survey => survey.surveyTypeId) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Perfil del Encuestado</h1>
        <div className="mb-6">
          <p className="text-lg">{respondent?.nombre} {respondent?.apellidos}</p>
          <p className="text-muted-foreground">{respondent?.organizacion} - {respondent?.trabajo}</p>
          <p className="text-sm text-muted-foreground">Email: {respondent?.email}</p>
          <p className="text-sm text-muted-foreground">Teléfono: {respondent?.telefono}</p>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Encuestas Completadas</h2>
          {respondent?.surveys && respondent.surveys.length > 0 ? (
            <ul className="list-disc list-inside space-y-1">
              {respondent.surveys.map((survey) => (
                <li key={survey.id} className="text-muted-foreground">
                  {surveyTypes?.find(type => type.id === survey.surveyTypeId)?.nombre} - {new Date(survey.fechaCreacion).toLocaleDateString()}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No hay encuestas completadas</p>
          )}
        </div>

        <h2 className="text-xl font-semibold mb-4">Seleccionar Nueva Encuesta</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {surveyTypes?.map((type) => (
          <Card
            key={type.id}
            className={`hover:shadow-lg transition-shadow cursor-pointer ${
              completedSurveyTypes.includes(type.id) ? 'opacity-50' : ''
            }`}
            onClick={() => setLocation(`/survey/${id}/${type.id}`)}
          >
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                {type.nombre}
                {completedSurveyTypes.includes(type.id) && (
                  <span className="text-sm text-muted-foreground">(Completada)</span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">{type.descripcion}</p>
              <Button disabled={completedSurveyTypes.includes(type.id)}>
                {completedSurveyTypes.includes(type.id) ? 'Completada' : 'Seleccionar'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}