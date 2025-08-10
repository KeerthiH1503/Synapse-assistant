import { BrainCircuit, Briefcase, GraduationCap, Stethoscope } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function WelcomeSplash() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="flex items-center gap-4 mb-4">
        <BrainCircuit className="w-16 h-16 text-primary" />
        <div>
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl font-headline">
            Welcome to Synapse Assistant
          </h1>
          <p className="text-lg text-muted-foreground">
            Your Universal Knowledge & Workflow Engine.
          </p>
        </div>
      </div>
      <p className="max-w-2xl mx-auto my-6 text-base text-foreground/80">
        Select a tool from the sidebar to get started. Synapse adapts to your
        profession, becoming your customized researcher, planner, and content
        creator. Whether you're in medicine, business, or academia, we have
        tools to streamline your workflow.
      </p>

      <div className="grid grid-cols-1 gap-4 mt-8 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Stethoscope className="w-6 h-6 text-primary" />
            <CardTitle className="text-lg">For Medical Pros</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Summarize research and generate patient education materials in minutes.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Briefcase className="w-6 h-6 text-primary" />
            <CardTitle className="text-lg">For Business</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Analyze market data and automate insightful reports effortlessly.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <GraduationCap className="w-6 h-6 text-primary" />
            <CardTitle className="text-lg">For Students</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Create personalized study plans and generate notes from lectures.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
