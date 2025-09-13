'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Code, Clipboard, Check } from 'lucide-react';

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
import { handleCodeGeneration } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GenerateCodeOutput } from '@/ai/flows/generate-code';
import { Badge } from '../ui/badge';
import VoiceInputButton from '../ui/voice-input-button';

const formSchema = z.object({
  prompt: z.string().min(10, 'Please provide a more detailed prompt.'),
});

export default function CodeGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateCodeOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { prompt: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleCodeGeneration(values);

    if (response.success) {
      setResult(response.data);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    }

    setLoading(false);
  }

  const handleCopy = () => {
    if (!result?.code) return;
    navigator.clipboard.writeText(result.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleTranscript = (transcript: string) => {
    form.setValue('prompt', form.getValues('prompt') + transcript);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      form.handleSubmit(onSubmit)();
    }
  };

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Code Generator</CardTitle>
          <CardDescription>
            Enter a prompt to generate code in any language.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Prompt</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Create a python function to calculate fibonacci..."
                          {...field}
                          rows={5}
                          onKeyDown={handleKeyDown}
                        />
                      </FormControl>
                      <VoiceInputButton
                        onTranscript={handleTranscript}
                        isListening={isListening}
                        setIsListening={setIsListening}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <Code className="mr-2" />
                Generate Code
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Code</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="relative">
                  <div className="flex justify-between items-center mb-2">
                    <Badge variant="secondary" className="capitalize">{result.language}</Badge>
                    <Button variant="ghost" size="icon" onClick={handleCopy}>
                      {copied ? (
                        <Check className="text-green-500" />
                      ) : (
                        <Clipboard />
                      )}
                      <span className="sr-only">Copy code</span>
                    </Button>
                  </div>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto">
                    <code className={`language-${result.language}`}>{result.code}</code>
                  </pre>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
