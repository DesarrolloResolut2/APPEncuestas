import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Nav } from "@/components/nav";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Register from "@/pages/register";
import Survey from "@/pages/survey";
import SurveyForm from "@/pages/survey-form";
import SurveyHistory from "@/pages/survey-history";
import SurveyResults from "@/pages/survey-results";
import SurveyTypes from "@/pages/survey-types";
import SurveyTypeEditor from "@/pages/survey-type-editor";

function Router() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/register" component={Register} />
          <Route path="/survey/:id" component={Survey} />
          <Route path="/survey/:respondentId/:typeId" component={SurveyForm} />
          <Route path="/survey-history" component={SurveyHistory} />
          <Route path="/survey-results/:id" component={SurveyResults} />
          <Route path="/survey-types" component={SurveyTypes} />
          <Route path="/survey-types/:id/edit" component={SurveyTypeEditor} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;