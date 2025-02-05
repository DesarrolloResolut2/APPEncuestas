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
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { type Survey, type Respondent, surveyStatus } from "@shared/schema";

interface SurveyWithRespondent extends Survey {
  respondent: Respondent;
}

export default function SurveyHistory() {
  const { data: surveys, isLoading } = useQuery<SurveyWithRespondent[]>({
    queryKey: ["/api/surveys"],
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
        <h1 className="text-2xl font-bold mb-2">Historial de Encuestas</h1>
        <p className="text-muted-foreground">
          Visualice todas las encuestas realizadas y su estado
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fecha</TableHead>
            <TableHead>Encuestado</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {surveys?.map((survey) => (
            <TableRow key={survey.id}>
              <TableCell>
                {format(new Date(survey.fechaCreacion), "PP", { locale: es })}
              </TableCell>
              <TableCell>
                {survey.respondent.nombre} {survey.respondent.apellidos}
              </TableCell>
              <TableCell>{survey.surveyTypeId}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    survey.estado === surveyStatus.COMPLETED
                      ? "default"
                      : "secondary"
                  }
                >
                  {survey.estado === surveyStatus.COMPLETED
                    ? "Completada"
                    : "Pendiente"}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
