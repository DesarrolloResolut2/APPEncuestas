import { useQuery } from "@tanstack/react-query";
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
import { type Respondent, type Survey, surveyStatus } from "@shared/schema";
import { Eye } from "lucide-react";

interface RespondentWithSurveys extends Respondent {
  surveys: Survey[];
}

export default function SurveyHistory() {
  const [_, setLocation] = useLocation();
  const { data: respondents, isLoading } = useQuery<RespondentWithSurveys[]>({
    queryKey: ["/api/respondents"],
  });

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
        <h1 className="text-2xl font-bold mb-2">Perfiles de Encuestados</h1>
        <p className="text-muted-foreground">
          Visualice todos los encuestados registrados y sus encuestas
        </p>
      </div>

      <div className="grid gap-6">
        {respondents?.map((respondent) => (
          <Card key={respondent.id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    {respondent.nombre} {respondent.apellidos}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {respondent.organizacion} - {respondent.trabajo}
                  </p>
                </div>
                <Button 
                  onClick={() => setLocation(`/survey/${respondent.id}`)}
                  variant="outline"
                >
                  Nueva Encuesta
                </Button>
              </div>

              <div className="text-sm mb-4">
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
                        <TableCell>{survey.surveyTypeId}</TableCell>
                        <TableCell>
                          {survey.estado === surveyStatus.COMPLETED ? 'Completada' : 'Pendiente'}
                        </TableCell>
                        <TableCell>
                          {new Date(survey.fechaCreacion).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => setLocation(`/survey-results/${survey.id}`)}
                          >
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">Ver resultados</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">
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