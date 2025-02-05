import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, ClipboardList, History } from "lucide-react";

export function Nav() {
  return (
    <nav className="border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex space-x-4 items-center">
            <Link href="/">
              <Button variant="ghost" className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Inicio
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="ghost" className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Nueva Encuesta
              </Button>
            </Link>
            <Link href="/survey-history">
              <Button variant="ghost" className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Historial
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
