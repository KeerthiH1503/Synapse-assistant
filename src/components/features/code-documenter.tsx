'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookMarked, Clipboard, Check } from 'lucide-react';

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
import { handleCodeDocumentation } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GenerateCodeDocumentationOutput } from '@/ai/flows/generate-code-documentation';
import { Input } from '../ui/input';
import VoiceInputButton from '../ui/voice-input-button';

const formSchema = z.object({
  code: z.string().min(20, 'Please provide a more substantial code snippet.'),
  language: z.string().optional(),
});

export default function CodeDocumenter() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateCodeDocumentationOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { code: '', language: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleCodeDocumentation(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error || 'Failed to generate documentation.',
      });
    }

    setLoading(false);
  }

  const handleCopy = () => {
    if (!result?.documentation) return;
    navigator.clipboard.writeText(result.documentation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTranscript = (transcript: string) => {
    form.setValue('code', form.getValues('code') + transcript);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      form.handleSubmit(onSubmit)();
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Code Documenter</CardTitle>
          <CardDescription>
            Paste your code to generate professional-grade documentation automatically.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code Snippet</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Textarea
                          placeholder="Paste your code here..."
                          {...field}
                          rows={10}
                          className="font-mono"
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
               <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Language (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Python, JavaScript, Java"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <BookMarked className="mr-2" />
                Generate Documentation
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Documentation</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="relative">
                   <Button variant="ghost" size="icon" onClick={handleCopy} className="absolute top-0 right-0">
                      {copied ? (
                        <Check className="text-green-500" />
                      ) : (
                        <Clipboard />
                      )}
                      <span className="sr-only">Copy</span>
                    </Button>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto whitespace-pre-wrap font-sans">
                    {result.documentation}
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
