
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BrainCircuit, ArrowRight } from 'lucide-react';

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background has-radial-background">
      <header className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Synapse AI</h1>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <div className="max-w-3xl">
           <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 font-headline">
             The Universal Knowledge & Workflow Engine
           </h2>
           <p className="text-lg md:text-xl text-muted-foreground mb-8">
             From complex data analysis to creative content generation, Synapse AI is your all-in-one platform for intelligent task automation. Select a tool and streamline your workflow in seconds.
           </p>
           <Button asChild size="lg">
             <Link href="/dashboard">
               Get Started <ArrowRight className="ml-2" />
             </Link>
           </Button>
        </div>
      </main>
       <footer className="container mx-auto px-4 py-4 text-center text-muted-foreground text-sm">
         © {new Date().getFullYear()} Synapse AI. All Rights Reserved. <Link href="/copyright" className="underline">Copyright & Terms</Link>
      </footer>
    </div>
  );
}
