'use client';

import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';
import { useWorkflow } from '@/context/workflow-context';

export function OmniHeader({ showHomeButton = false }: { showHomeButton?: boolean }) {
  const { setActiveTool } = useWorkflow();

  return (
    <header className="sticky top-0 z-10 flex items-center h-14 gap-4 border-b bg-background/95 backdrop-blur-sm px-4">
      {showHomeButton && (
        <Button variant="ghost" size="icon" onClick={() => setActiveTool('dashboard')}>
          <Home className="h-5 w-5" />
          <span className="sr-only">Home</span>
        </Button>
      )}
      <div className="flex-1" />
      <ThemeToggle />
    </header>
  );
}
