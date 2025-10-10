
'use client';

import Link from 'next/link';
import { BrainCircuit, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';
import { useWorkflow } from '@/context/workflow-context';
import { useUser } from '@/firebase';

export function OmniHeader({ 
  children
}: { 
  children?: React.ReactNode 
}) {
  const { setActiveTool } = useWorkflow();
  const { user, isUserLoading } = useUser();

  return (
    <header className="sticky top-0 z-10 flex items-center h-14 gap-4 border-b bg-background/95 backdrop-blur-sm px-4">
      <div className="flex-1 flex items-center">
         {children}
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {!isUserLoading && (
          user ? (
            <Button asChild variant="ghost" size="icon">
              <Link href="/profile"><User /></Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/login">Login</Link>
            </Button>
          )
        )}
      </div>
    </header>
  );
}
