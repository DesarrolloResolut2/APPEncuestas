import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type Survey, type SurveyType } from "@shared/schema";

interface BFIDimension {
  name: string;
  score: number;
  description: string;
}

function calculateBFIScores(respuestas: Record<string, number>): BFIDimension[] {
  // Recodificar ítems invertidos (1,3,5,7,9)
  const recodedResponses = { ...respuestas };
  // Recodificar los ítems invertidos (índices pares)
  [1, 3, 5, 7, 9].forEach(index => {
    const key = (index - 1).toString(); // Convertir a índice base 0
    if (recodedResponses[key] !== undefined) {
      recodedResponses[key] = 6 - recodedResponses[key];
    }
  });

  // Calcular dimensiones usando los pares correspondientes
  const dimensions: BFIDimension[] = [
    {
      name: "Extraversión",
      score: (recodedResponses["0"] + respuestas["1"]) / 2,
      description: "Tendencia a buscar estimulación y compañía de otros"
    },
    {
      name: "Amabilidad",
      score: (recodedResponses["2"] + respuestas["3"]) / 2,
      description: "Tendencia a ser compasivo y cooperativo"
    },
    {
      name: "Responsabilidad",
      score: (recodedResponses["4"] + respuestas["5"]) / 2,
      description: "Tendencia a mostrar autodisciplina y orientación a objetivos"
    },
    {
      name: "Neuroticismo",
      score: (recodedResponses["6"] + respuestas["7"]) / 2,
      description: "Tendencia a experimentar emociones negativas fácilmente"
    },
    {
      name: "Apertura",
      score: (recodedResponses["8"] + respuestas["9"]) / 2,
      description: "Tendencia a apreciar nuevas experiencias y curiosidad"
    }
  ];

  return dimensions;
}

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

  const isBFISurvey = surveyType.nombre.includes("BFI-10");
  const respuestas = survey.respuestas as Record<string, number>;

  console.log('Respuestas:', respuestas); 

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{surveyType.nombre}</CardTitle>
          <p className="text-muted-foreground">{surveyType.descripcion}</p>
        </CardHeader>
        <CardContent>
          {isBFISurvey ? (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {calculateBFIScores(respuestas).map((dimension, index) => (
                  <Card key={index} className="p-4">
                    <h3 className="font-semibold text-lg mb-2">{dimension.name}</h3>
                    <p className="text-2xl font-bold mb-2">
                      {dimension.score.toFixed(1)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {dimension.description}
                    </p>
                  </Card>
                ))}
              </div>
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">
                  * Las puntuaciones van de 1 a 5, donde valores más altos indican mayor presencia del rasgo.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {surveyType.campos.map((field, index) => (
                <div key={index} className="space-y-2">
                  <h3 className="font-medium">{field.label}</h3>
                  <p className="text-muted-foreground">
                    {respuestas[index] ?? 'Sin respuesta'}
                  </p>
                </div>
              ))}
            </div>
          )}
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