import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { type SurveyType } from "@shared/schema";

export default function Survey() {
  const { id } = useParams();
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: surveyTypes, isLoading } = useQuery<SurveyType[]>({
    queryKey: ["/api/survey-types"],
  });

  const { data: respondent, isLoading: isLoadingRespondent } = useQuery({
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Seleccionar Tipo de Encuesta</h1>
        <p className="text-muted-foreground">
          Bienvenido/a {respondent?.nombre}. Por favor, seleccione el tipo de encuesta que desea completar.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {surveyTypes?.map((type) => (
          <Card
            key={type.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setLocation(`/survey/${id}/${type.id}`)}
          >
            <CardHeader>
              <CardTitle>{type.nombre}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">{type.descripcion}</p>
              <Button>Seleccionar</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}