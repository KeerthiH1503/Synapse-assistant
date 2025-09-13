'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ClipboardList, Clipboard, Check } from 'lucide-react';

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
import { handleJobApplication } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { JobApplicationAssistantOutput } from '@/ai/flows/job-application-assistant';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import VoiceInputButton from '../ui/voice-input-button';

const formSchema = z.object({
  task: z.enum(['tailor_resume', 'generate_cover_letter'], {
      required_error: "You need to select a task."
  }),
  resume: z.string().min(50, 'Please provide your full resume.'),
  jobDescription: z.string().min(50, 'Please provide the full job description.'),
});

export default function JobAssistant() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JobApplicationAssistantOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [isListeningResume, setIsListeningResume] = useState(false);
  const [isListeningJob, setIsListeningJob] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { task: 'tailor_resume', resume: '', jobDescription: '' },
  });

  const watchTask = form.watch('task');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleJobApplication(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset({
        task: values.task, // Keep the selected task
        resume: '',
        jobDescription: '',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error || 'Failed to process your request.',
      });
    }
    setLoading(false);
  }

  const handleCopy = () => {
    if (!result?.result) return;
    navigator.clipboard.writeText(result.result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleTranscriptResume = (transcript: string) => {
    form.setValue('resume', form.getValues('resume') + transcript);
  };
  
  const handleTranscriptJob = (transcript: string) => {
    form.setValue('jobDescription', form.getValues('jobDescription') + transcript);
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
          <CardTitle>Job Application Assistant</CardTitle>
          <CardDescription>
            Tailor your resume or generate a cover letter for a specific job.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="task"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Select a Task</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="tailor_resume" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            Tailor My Resume
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="generate_cover_letter" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            Generate a Cover Letter
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="resume"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Resume</FormLabel>
                    <div className="flex gap-2">
                        <FormControl>
                        <Textarea
                            placeholder="Paste your full resume here."
                            {...field}
                            rows={10}
                            onKeyDown={handleKeyDown}
                        />
                        </FormControl>
                        <VoiceInputButton 
                            onTranscript={handleTranscriptResume}
                            isListening={isListeningResume}
                            setIsListening={setIsListeningResume}
                        />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="jobDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Description</FormLabel>
                     <div className="flex gap-2">
                        <FormControl>
                        <Textarea
                            placeholder="Paste the full job description here."
                            {...field}
                            rows={10}
                            onKeyDown={handleKeyDown}
                        />
                        </FormControl>
                        <VoiceInputButton 
                            onTranscript={handleTranscriptJob}
                            isListening={isListeningJob}
                            setIsListening={setIsListeningJob}
                        />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <ClipboardList className="mr-2" />
                {watchTask === 'tailor_resume' ? 'Tailor Resume' : 'Generate Cover Letter'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>
                { watchTask === 'tailor_resume' ? 'Tailored Resume' : 'Generated Cover Letter' }
            </CardTitle>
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
                    {result.result}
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
