
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Video, Download, Sparkles, AlertCircle } from 'lucide-react';
import { saveAs } from 'file-saver';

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
import { handleVideoGeneration } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GenerateVideoOutput } from '@/ai/flows/generate-video';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';

const formSchema = z.object({
  prompt: z.string().min(10, 'Please provide a more detailed description for the video.'),
});

export default function VideoGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateVideoOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { prompt: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleVideoGeneration(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error Generating Video',
        description: response.error || 'This may be due to billing or model availability issues.',
      });
    }

    setLoading(false);
  }

  const handleDownload = () => {
    if (!result?.videoDataUri) return;
    saveAs(result.videoDataUri, 'generated-video.mp4');
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Video Generator</CardTitle>
          <CardDescription>
            Describe the video clip you want to create, and the AI will generate it for you.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Video Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., A cinematic shot of a majestic dragon soaring over a mystical forest at dawn."
                        {...field}
                        rows={5}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <Alert variant="default" className="bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800">
                <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <AlertTitle className="text-blue-800 dark:text-blue-300">Experimental Feature</AlertTitle>
                <AlertDescription className="text-blue-700 dark:text-blue-400">
                    Video generation can take up to a minute and may require a billing-enabled Google Cloud project.
                </AlertDescription>
            </Alert>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <Sparkles className="mr-2" />
                Generate Video
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Video</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center items-center">
            {loading ? (
                <div className="flex flex-col items-center gap-4 text-center">
                    <Loader />
                    <p className="text-muted-foreground">
                        Generating your video...<br />
                        This may take up to a minute. Please be patient.
                    </p>
                </div>
            ) : (
              result?.videoDataUri && (
                <video
                  src={result.videoDataUri}
                  controls
                  className="rounded-lg shadow-md max-w-full h-auto"
                />
              )
            )}
          </CardContent>
          {result && (
            <CardFooter className="flex justify-end">
              <Button onClick={handleDownload} variant="outline">
                <Download className="mr-2" />
                Download Video
              </Button>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
