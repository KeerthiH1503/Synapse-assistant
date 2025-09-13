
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
import VoiceInputButton from '../ui/voice-input-button';

export default function GeneralAssistant() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneralQAOutput | null>(null);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    if (loading || !question.trim()) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await handleGeneralQA({ question });
      if (response.success && response.data) {
        setResult(response.data);
      } else {
        // Provide a more specific error message for 503 errors.
        if (response.error?.includes('503')) {
             toast({
                variant: 'destructive',
                title: 'AI Model Overloaded',
                description: 'The service is currently busy. Please wait a moment and try again.',
             });
        } else {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: response.error || 'Failed to get an answer.',
            });
        }
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'A Network Error Occurred',
        description: 'Failed to fetch. Please check your connection and try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTranscript = (transcript: string) => {
    setQuestion(prev => prev + transcript);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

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
                <div className="flex gap-2">
                    <Textarea
                        id="question-input"
                        placeholder="e.g., What is the weather like in London?"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={3}
                        disabled={loading}
                    />
                    <VoiceInputButton 
                        onTranscript={handleTranscript}
                        isListening={isListening}
                        setIsListening={setIsListening}
                    />
                </div>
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

      {result && !loading && (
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
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                {result.answer}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
