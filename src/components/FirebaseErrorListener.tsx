
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

// This component listens for custom Firestore permission errors and displays
// them in a toast notification during development. This provides immediate
// visual feedback for security rule violations.
export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      console.error('Firestore Permission Error:', error);

      // In a development environment, show a detailed toast.
      if (process.env.NODE_ENV === 'development') {
        toast({
          variant: 'destructive',
          title: 'Firestore Permission Denied',
          description: (
            <pre className="mt-2 w-full rounded-md bg-slate-950 p-4">
              <code className="text-white">{JSON.stringify(error.context, null, 2)}</code>
            </pre>
          ),
          duration: Infinity, // Keep the toast open until dismissed
        });
      }
    };

    errorEmitter.on('permission-error', handleError);

    // Clean up the listener when the component unmounts.
    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  // This component does not render anything to the DOM.
  return null;
}
