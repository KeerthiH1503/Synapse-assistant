
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Languages, Clipboard, Check, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleTranslateText } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { TranslateTextOutput } from '@/ai/flows/translate-text';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';

const formSchema = z.object({
  textToTranslate: z.string().min(2, 'Please enter text to translate.'),
  targetLanguage: z.string().min(2, 'Please specify a target language.'),
  sourceLanguage: z.string().optional(),
  explain: z.boolean().default(false),
});

export default function Translator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslateTextOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      textToTranslate: '',
      targetLanguage: 'Spanish',
      sourceLanguage: '',
      explain: false,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleTranslateText(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset({
        ...values,
        textToTranslate: ''
      });
    } else {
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
          description: response.error || 'Failed to translate the text.',
        });
      }
    }
    setLoading(false);
  }

  const handleCopy = () => {
    if (!result?.translatedText) return;
    navigator.clipboard.writeText(result.translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <CardTitle>Language Translator & Tutor</CardTitle>
          <CardDescription>
            Translate text to any language and get explanations of the translation.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="textToTranslate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Text to Translate</FormLabel>
                        <FormControl>
                        <Textarea
                            placeholder="Enter the text you want to translate..."
                            {...field}
                            rows={5}
                            onKeyDown={handleKeyDown}
                        />
                        </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="sourceLanguage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source Language (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., English" {...field} />
                      </FormControl>
                      <FormDescription>Leave blank to auto-detect.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="targetLanguage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Language</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., French, Japanese" {...field} />
                      </FormControl>
                       <FormDescription>Specify the language to translate to.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="explain"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Tutor Mode</FormLabel>
                      <FormDescription>
                        Get an explanation of the translation's grammar and nuances.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <Languages className="mr-2" />
                Translate
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Translation Result</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="space-y-6">
                  <div className="relative">
                     <Button variant="ghost" size="icon" onClick={handleCopy} className="absolute -top-2 right-0">
                        {copied ? (
                          <Check className="text-green-500" />
                        ) : (
                          <Clipboard />
                        )}
                        <span className="sr-only">Copy</span>
                      </Button>
                    <div className="prose prose-sm dark:prose-invert max-w-none bg-muted p-4 rounded-md">
                      <ReactMarkdown>{result.translatedText}</ReactMarkdown>
                    </div>
                  </div>

                  {result.explanation && (
                     <Card className="shadow-none border">
                        <CardHeader className="flex flex-row items-center gap-2 pb-2">
                            <BookOpen className="h-5 w-5" />
                            <CardTitle className="text-base font-semibold">Tutor Explanation</CardTitle>
                        </CardHeader>
                        <CardContent className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                            <ReactMarkdown>{result.explanation}</ReactMarkdown>
                        </CardContent>
                     </Card>
                  )}
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
