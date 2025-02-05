import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { UserPlus, Users } from "lucide-react";

export default function Home() {
  const [_, setLocation] = useLocation();

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Sistema de Encuestas</h1>
        <p className="text-lg text-muted-foreground">
          Gestione perfiles de encuestados y sus respuestas de forma sencilla
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Nuevo Encuestado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Registre un nuevo encuestado para comenzar el proceso de encuesta.</p>
            <Button onClick={() => setLocation("/register")}>
              Registrar
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Ver Perfiles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Acceda a los perfiles de encuestados y sus resultados.</p>
            <Button variant="secondary" onClick={() => setLocation("/survey-history")}>
              Ver Perfiles
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}