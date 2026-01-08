
'use client';

import Link from 'next/link';
import { User, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';
import { useEffect, useState } from 'react';

export function OmniHeader({ 
  children,
  isMobile,
  isToolActive,
  onBackClick
}: { 
  children?: React.ReactNode,
  isMobile: boolean,
  isToolActive: boolean,
  onBackClick: () => void,
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // In a real app, you'd check for a valid session token here.
    // For this example, we'll just check if a cookie exists.
    const hasSession = document.cookie.includes('session=');
    setIsLoggedIn(hasSession);
  }, []);

  return (
    <header className="sticky top-0 z-10 flex items-center h-14 gap-4 border-b bg-background/95 backdrop-blur-sm px-4">
      <div className="flex-1 flex items-center">
         {isMobile && isToolActive ? (
            <Button variant="ghost" size="icon" onClick={onBackClick} className="mr-2">
                <ArrowLeft />
                <span className="sr-only">Back</span>
            </Button>
         ) : children}
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {isLoggedIn ? (
          <Button asChild variant="ghost" size="icon">
            <Link href="/profile"><User /></Link>
          </Button>
        ) : (
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
