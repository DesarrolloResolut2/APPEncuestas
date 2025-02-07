import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { UserPlus, Users, Home } from "lucide-react";

export function Nav() {
  const [location] = useLocation();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex space-x-2 items-center">
            <Link href="/">
              <Button 
                variant={location === "/" ? "default" : "ghost"} 
                className="flex items-center gap-2"
              >
                <Home className="h-5 w-5" />
                Inicio
              </Button>
            </Link>
            <Link href="/register">
              <Button 
                variant={location === "/register" ? "default" : "ghost"} 
                className="flex items-center gap-2"
              >
                <UserPlus className="h-5 w-5" />
                Nuevo Encuestado
              </Button>
            </Link>
            <Link href="/survey-history">
              <Button 
                variant={location === "/survey-history" ? "default" : "ghost"} 
                className="flex items-center gap-2"
              >
                <Users className="h-5 w-5" />
                Ver Perfiles
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}