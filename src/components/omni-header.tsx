
'use client';

import Link from 'next/link';
import { BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';
import { useWorkflow } from '@/context/workflow-context';

export function OmniHeader({ 
  showHomeButton = false,
  children
}: { 
  showHomeButton?: boolean,
  children?: React.ReactNode 
}) {
  const { setActiveTool } = useWorkflow();

  return (
    <header className="sticky top-0 z-10 flex items-center h-14 gap-4 border-b bg-background/95 backdrop-blur-sm px-4">
      <div className="flex-none">
        <Button variant="ghost" className="p-2 justify-start h-auto" onClick={() => setActiveTool('dashboard')}>
            <div className="flex items-center gap-2">
                <BrainCircuit className="w-6 h-6 text-primary" />
                <h1 className="text-md font-bold tracking-tight">Synapse Assistant</h1>
            </div>
        </Button>
      </div>
      
      <div className="flex-1 flex items-center justify-center">
        <Button variant="link" asChild>
            <Link href="/pricing">Pricing</Link>
        </Button>
      </div>
      <div className="flex items-center gap-2">
        {children}
        <ThemeToggle />
      </div>
    </header>
  );
}
