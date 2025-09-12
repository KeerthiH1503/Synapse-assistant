
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Send, Mic, MicOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGeneralQA } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GeneralQAOutput } from '@/ai/flows/general-qa';

const formSchema = z.object({
  question: z.string().min(2, 'Please ask a more detailed question.'),
});

// Extend window type for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function GeneralAssistant() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneralQAOutput | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [hasMicPermission, setHasMicPermission] = useState<boolean | null>(null);
  const { toast } = useToast();
  const recognitionRef = useRef<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: '' },
  });

  // Setup speech recognition once on component mount
  useEffect(() => {
    // Ensure this only runs in the browser
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      setHasMicPermission(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;

    const handleResult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      form.setValue('question', transcript);
      setIsListening(false); // Turn off listening state after getting a result
    };

    const handleError = (event: any) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        toast({
          variant: 'destructive',
          title: 'Voice Error',
          description: `An error occurred: ${event.error}. Please ensure microphone access is allowed.`,
        });
      }
      setIsListening(false);
    };
    
    const handleEnd = () => {
      // This is called when recognition stops for any reason.
      setIsListening(false);
    };

    // Attach event listeners
    recognition.addEventListener('result', handleResult);
    recognition.addEventListener('error', handleError);
    recognition.addEventListener('end', handleEnd);

    // Cleanup function to remove listeners and abort on unmount
    return () => {
      recognition.removeEventListener('result', handleResult);
      recognition.removeEventListener('error', handleError);
      recognition.removeEventListener('end', handleEnd);
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
    // The empty dependency array ensures this effect runs only ONCE on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleListen = async () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
        toast({
            variant: 'destructive',
            title: 'Not Supported',
            description: "Sorry, your browser doesn't support voice recognition.",
        });
        return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }

    // Check for permission if it hasn't been determined yet or was denied
    if (hasMicPermission === null || hasMicPermission === false) {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasMicPermission(true);
        // We have permission, now we can start
        recognition.start();
        setIsListening(true);
      } catch (error) {
        setHasMicPermission(false);
        console.error('Microphone access denied:', error);
        toast({
          variant: 'destructive',
          title: 'Microphone Access Denied',
          description: 'Please enable microphone permissions in your browser settings to use this feature.',
        });
      }
    } else {
       // Permission was previously granted, just start
       recognition.start();
       setIsListening(true);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (loading) return; // Prevent multiple submissions
    setLoading(true);
    setResult(null);

    const response = await handleGeneralQA(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset({ question: '' }); // Clear the form after success
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    }

    setLoading(false);
  }

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Assistant</CardTitle>
          <CardDescription>
            Ask me anything! I can answer questions, use tools to get live data, and more.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Question</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., What is the weather like in London?"
                        {...field}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button type="submit" disabled={loading}>
                <Send className="mr-2" />
                Ask Question
              </Button>
               <Button type="button" variant="outline" onClick={handleToggleListen} disabled={loading}>
                {isListening ? (
                  <>
                    <MicOff className="mr-2 text-destructive" />
                    Listening...
                  </>
                ) : (
                  <>
                    <Mic className="mr-2" />
                    Ask with Voice
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Form>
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

    