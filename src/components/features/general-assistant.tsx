
'use client';

import { useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGeneralQA } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GeneralQAOutput } from '@/ai/flows/general-qa';
import { Label } from '../ui/label';

export default function GeneralAssistant() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneralQAOutput | null>(null);
  const { toast } = useToast();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    
    // Hard block to prevent any submission while a request is in progress.
    if (loading || !question.trim()) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await handleGeneralQA({ question });
      if (response.success && response.data) {
        setResult(response.data);
        setQuestion(''); // Clear input after successful submission
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: response.error,
        });
      }
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'A Network Error Occurred',
        description: 'Failed to fetch. Please check your connection and try again.',
      });
    } finally {
      // This guarantees the button will be re-enabled after the request is finished.
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Assistant</CardTitle>
          <CardDescription>
            Ask me anything! I can answer questions and use tools to get live data.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent>
            <div className="space-y-2">
                <Label htmlFor="question-input">Your Question</Label>
                <Textarea
                    id="question-input"
                    placeholder="e.g., What is the weather like in London?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    rows={3}
                    disabled={loading}
                />
            </div>
          </CardContent>
          <CardFooter className="flex justify-start">
            <Button type="submit" disabled={loading || !question.trim()}>
              {loading ? <Loader className="mr-2 h-4 w-4" /> : <Send className="mr-2" />}
              {loading ? 'Thinking...' : 'Ask Question'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>
              <div className="flex items-center gap-2">
                <Bot />
                <span>AI Response</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  {result.answer}
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
