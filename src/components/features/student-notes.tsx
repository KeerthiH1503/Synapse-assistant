
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NotebookText, FileDown } from 'lucide-react';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleStudentNotes } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GenerateStudyNotesOutput } from '@/ai/flows/generate-study-notes';

const formSchema = z.object({
  lectureContent: z
    .string()
    .min(50, 'Please provide more content for better notes.'),
});

export default function StudentNotes() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateStudyNotesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { lectureContent: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleStudentNotes(values);

    if (response.success) {
      setResult(response.data);
      form.reset();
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
          description: response.error,
        });
      }
    }
    setLoading(false);
  }
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      form.handleSubmit(onSubmit)();
    }
  };

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Study Notes Generator</CardTitle>
          <CardDescription>
            Paste your lecture transcript or notes to generate key concepts,
            definitions, and examples.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="lectureContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lecture Content</FormLabel>
                        <FormControl>
                        <Textarea
                            placeholder="Paste your notes or transcript here..."
                            {...field}
                            rows={10}
                            onKeyDown={handleKeyDown}
                        />
                        </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <NotebookText className="mr-2" />
                Generate Notes
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Your Study Notes</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{result.studyNotes}</ReactMarkdown>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
