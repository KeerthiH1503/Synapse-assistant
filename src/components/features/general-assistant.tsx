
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
  const { toast } = useToast();
  const recognitionRef = useRef<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: '' },
  });
  
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const startListening = useCallback(() => {
    if (recognitionRef.current) {
       form.setValue('question', ''); // Clear previous question
       setResult(null); // Clear previous result
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error: any) {
        if (error.name === 'not-allowed') {
          toast({
            variant: 'destructive',
            title: 'Microphone Access Denied',
            description: 'Please enable microphone permissions in your browser settings to use this feature.',
          });
        } else {
            console.error('Speech recognition error:', error);
            toast({
                variant: 'destructive',
                title: 'Voice Error',
                description: 'Could not start voice recognition.',
            });
        }
        setIsListening(false);
      }
    }
  }, [form, toast]);


  useEffect(() => {
     if (typeof window === 'undefined') return;
     
     const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
     
     if (!SpeechRecognition) {
        console.warn("Speech recognition not supported in this browser.");
        return;
     }

     const recognition = new SpeechRecognition();
     recognition.continuous = false;
     recognition.interimResults = false;
     recognition.lang = 'en-US';

     recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        form.setValue('question', transcript);
        stopListening(); // Stop listening after a result
     };
     
     recognition.onerror = (event: any) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          toast({
              variant: 'destructive',
              title: 'Voice Error',
              description: `An error occurred: ${event.error}.`,
          });
        }
        stopListening();
     };
     
     recognition.onend = () => {
       setIsListening(false);
     };

     recognitionRef.current = recognition;

     // Cleanup function to abort on unmount
     return () => {
        if(recognitionRef.current) {
            recognitionRef.current.abort();
        }
     };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, stopListening, toast]);


  const handleToggleListen = async () => {
    if (!recognitionRef.current) {
        toast({
            variant: 'destructive',
            title: 'Not Supported',
            description: "Sorry, your browser doesn't support voice recognition.",
        });
        return;
    }
    if (isListening) {
      stopListening();
    } else {
        try {
            // Check for microphone permission
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // We have permission, we can close the stream immediately as we only needed to check.
            stream.getTracks().forEach(track => track.stop());
            startListening();
        } catch (err) {
            console.error("Microphone access denied:", err);
            toast({
                variant: "destructive",
                title: "Microphone Access Denied",
                description: "Please enable microphone permissions in your browser settings.",
            });
        }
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
