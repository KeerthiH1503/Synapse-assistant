'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Loader } from '@/components/ui/loader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BrainCircuit, ArrowLeft, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';

interface AiResponse {
  id: string;
  prompt: string;
  responseText: string;
  responseFormat: string;
  timestamp: {
    seconds: number;
    nanoseconds: number;
  };
  toolId: string;
}

const toolDisplayName: Record<string, string> = {
    'general-assistant': 'AI Assistant',
    'medical-summary': 'Document Summarizer',
    'medical-education': 'Patient Education',
    'business-analysis': 'Market Analysis',
    'student-notes': 'Study Notes Generator',
    'student-path': 'Learning Path Generator',
    'code-generator': 'Code Generator',
    'engineering-project-ideas': 'Project Idea Generator',
    'image-generator': 'Image Generator',
    'job-assistant': 'Job Assistant',
    'symptom-checker': 'Symptom Checker',
    'translator': 'Translator',
    'project-report': 'Project Report',
    'code-documenter': 'Code Documenter',
};


export default function HistoryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  const historyCollectionRef = useMemoFirebase(
    () => (user ? query(collection(firestore, 'users', user.uid, 'aiResponses'), orderBy('timestamp', 'desc')) : null),
    [firestore, user]
  );
  
  const { data: history, isLoading: isHistoryLoading } = useCollection<AiResponse>(historyCollectionRef);

  if (isUserLoading || isHistoryLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background has-radial-background items-center p-4">
      <header className="w-full max-w-4xl mx-auto py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Synapse AI</h1>
        </div>
        <Button variant="ghost" asChild>
          <Link href="/"><ArrowLeft className="mr-2" /> Back to Home</Link>
        </Button>
      </header>
      <main className="w-full max-w-4xl mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Your History</CardTitle>
            <CardDescription>
              Here are your recent interactions with the AI.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {history && history.length > 0 ? (
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="border-b pb-4 last:border-b-0">
                    <div className="flex justify-between items-center mb-2">
                        <Badge variant="secondary">{toolDisplayName[item.toolId] || 'Assistant'}</Badge>
                        <p className="text-xs text-muted-foreground">
                        {item.timestamp ? formatDistanceToNow(new Date(item.timestamp.seconds * 1000), { addSuffix: true }) : ''}
                        </p>
                    </div>
                    <p className="font-semibold text-sm mb-1 line-clamp-2">Prompt: {item.prompt}</p>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      Response: {item.responseFormat === 'image' ? '[Image Generated]' : item.responseText}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Inbox className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No History Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your past interactions with the AI will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}