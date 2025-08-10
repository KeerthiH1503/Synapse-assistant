'use client';

import Link from 'next/link';
import {
  BrainCircuit,
  Briefcase,
  GraduationCap,
  Stethoscope,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader } from '@/components/ui/loader';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Synapse Assistant</h1>
        </div>
        <Button asChild>
          <Link href="/login">
            Get Started <ArrowRight className="ml-2" />
          </Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center container mx-auto px-4 py-16">
        <div className="flex items-center gap-4 mb-4">
          <BrainCircuit className="w-20 h-20 text-primary" />
          <div>
            <h2 className="text-5xl font-bold tracking-tight lg:text-6xl font-headline">
              Welcome to Synapse Assistant
            </h2>
            <p className="text-2xl text-muted-foreground mt-2">
              Your Universal Knowledge & Workflow Engine.
            </p>
          </div>
        </div>
        <p className="max-w-3xl mx-auto my-8 text-lg text-foreground/80">
          Synapse adapts to your profession, becoming your customized researcher,
          planner, and content creator. Whether you're in medicine, business, or
          academia, we have tools to streamline your workflow and unlock new
          levels of productivity.
        </p>

        <Button size="lg" asChild className="mb-16">
          <Link href="/login">
            Get Started Now <ArrowRight className="ml-2" />
          </Link>
        </Button>

        <div className="grid grid-cols-1 gap-6 mt-8 sm:grid-cols-3 w-full max-w-5xl">
          <Card className="text-left">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <Stethoscope className="w-8 h-8 text-primary" />
              <CardTitle className="text-xl">For Medical Pros</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Summarize research and generate patient education materials in
                minutes.
              </p>
            </CardContent>
          </Card>
          <Card className="text-left">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <Briefcase className="w-8 h-8 text-primary" />
              <CardTitle className="text-xl">For Business</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Analyze market data and automate insightful reports
                effortlessly.
              </p>
            </CardContent>
          </Card>
          <Card className="text-left">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <GraduationCap className="w-8 h-8 text-primary" />
              <CardTitle className="text-xl">For Students</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Create personalized study plans and generate notes from
                lectures.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-4 text-center text-muted-foreground text-sm">
        © {new Date().getFullYear()} Synapse Assistant. All rights reserved.
      </footer>
    </div>
  );
}
