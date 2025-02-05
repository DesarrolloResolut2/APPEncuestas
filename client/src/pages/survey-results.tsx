import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type Survey, type SurveyType } from "@shared/schema";

export default function SurveyResults() {
  const { id } = useParams();
  const [_, setLocation] = useLocation();

  const { data: survey, isLoading: isLoadingSurvey } = useQuery<Survey>({
    queryKey: [`/api/surveys/${id}`],
  });

  const { data: surveyType, isLoading: isLoadingType } = useQuery<SurveyType>({
    queryKey: [`/api/survey-types/${survey?.surveyTypeId}`],
    enabled: !!survey,
  });

  if (isLoadingSurvey || isLoadingType) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!survey || !surveyType) {
    return <div>Encuesta no encontrada</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{surveyType.nombre}</CardTitle>
          <p className="text-muted-foreground">{surveyType.descripcion}</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {surveyType.campos.map((field, index) => (
              <div key={index} className="space-y-2">
                <h3 className="font-medium">{field.label}</h3>
                <p className="text-muted-foreground">
                  {survey.respuestas[index] ?? 'Sin respuesta'}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Button
              variant="outline"
              onClick={() => window.history.back()}
            >
              Volver
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
