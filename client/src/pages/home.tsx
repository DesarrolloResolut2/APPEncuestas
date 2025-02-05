import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ClipboardList, History } from "lucide-react";

export default function Home() {
  const [_, setLocation] = useLocation();

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Sistema de Encuestas</h1>
        <p className="text-lg text-muted-foreground">
          Gestione encuestas y respuestas de forma sencilla
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Nueva Encuesta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Comience una nueva encuesta registrando los datos del encuestado.</p>
            <Button onClick={() => setLocation("/register")}>
              Comenzar
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Ver Historial
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Revise las encuestas completadas y en progreso.</p>
            <Button variant="secondary" onClick={() => setLocation("/survey-history")}>
              Ver Historial
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}