import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type SurveyType } from "@shared/schema";

export default function SurveyTypes() {
  const [_, setLocation] = useLocation();
  
  const { data: surveyTypes, isLoading } = useQuery<SurveyType[]>({
    queryKey: ["/api/survey-types"],
  });

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Tipos de Encuesta</h1>
      </div>

      <div className="grid gap-6">
        {surveyTypes?.map((type) => (
          <Card key={type.id}>
            <CardHeader>
              <CardTitle>{type.nombre}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">{type.descripcion}</p>
              <p className="text-sm text-muted-foreground mb-4">
                {type.campos.length} preguntas configuradas
              </p>
              <Button
                onClick={() => setLocation(`/survey-types/${type.id}/edit`)}
              >
                Editar
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
