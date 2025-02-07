import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { UserPlus, Users, ChevronRight } from "lucide-react";

export default function Home() {
  const [_, setLocation] = useLocation();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center">
      <div className="space-y-8 max-w-5xl mx-auto px-4">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Sistema de Encuestas
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Gestione perfiles de encuestados y sus respuestas de forma sencilla y eficiente
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-12">
          <Card className="group hover:shadow-lg transition-all duration-300 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl group-hover:text-primary transition-colors">
                <UserPlus className="h-6 w-6" />
                Nuevo Encuestado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-lg text-muted-foreground">
                Registre un nuevo encuestado para comenzar el proceso de encuesta.
              </p>
              <Button 
                onClick={() => setLocation("/register")}
                className="w-full group-hover:translate-x-1 transition-transform"
              >
                <span>Registrar</span>
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg transition-all duration-300 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl group-hover:text-primary transition-colors">
                <Users className="h-6 w-6" />
                Ver Perfiles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-lg text-muted-foreground">
                Acceda a los perfiles de encuestados y visualice sus resultados.
              </p>
              <Button 
                variant="secondary" 
                onClick={() => setLocation("/survey-history")}
                className="w-full group-hover:translate-x-1 transition-transform"
              >
                <span>Ver Perfiles</span>
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}