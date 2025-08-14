
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Video, Download, Sparkles } from 'lucide-react';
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

const formSchema = z.object({
  prompt: z.string().min(10, 'Please provide a more detailed description for the video.'),
});

const fetchVideoAsDataUri = async (videoUrl: string, apiKey: string): Promise<string> => {
    try {
        const fullUrl = `${videoUrl}&key=${apiKey}`;
        const response = await fetch(fullUrl);

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`Failed to fetch video. Status: ${response.status}, Body: ${errorBody}`);
            throw new Error(`Failed to download video file from the provider. Status: ${response.status}`);
        }

        const buffer = await response.arrayBuffer();
        const base64 = Buffer.from(buffer).toString('base64');
        return `data:video/mp4;base64,${base64}`;

    } catch (error) {
        console.error('Error in fetchVideoAsDataUri:', error);
        throw new Error('Could not download the generated video file.');
    }
}


export default function VideoGenerator() {
  const [loading, setLoading] = useState(false);
  const [videoDataUri, setVideoDataUri] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { prompt: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setVideoDataUri(null);

    try {
        const response = await handleVideoGeneration(values);

        if (response.success && response.data) {
            const dataUri = await fetchVideoAsDataUri(response.data.videoUrl, response.data.apiKey);
            setVideoDataUri(dataUri);
            form.reset();
        } else {
          toast({
            variant: 'destructive',
            title: 'Error Generating Video',
            description: response.error || 'An unexpected error occurred.',
          });
        }
    } catch(e: any) {
        toast({
            variant: 'destructive',
            title: 'Error processing video',
            description: e.message || 'An unexpected error occurred.',
        });
    }

    setLoading(false);
  }

  const handleDownload = () => {
    if (!videoDataUri) return;
    saveAs(videoDataUri, 'generated-video.mp4');
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Video Generator</CardTitle>
          <CardDescription>
            Describe the video you want to create, and the AI will generate it for you. This may take up to a minute.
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
                    <FormLabel>Video Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., A majestic dragon soaring over a mystical forest at dawn."
                        {...field}
                        rows={5}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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

      {(loading || videoDataUri) && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Video</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center items-center">
            {loading ? (
                <div className="flex flex-col items-center gap-4">
                    <Loader />
                    <p className="text-muted-foreground">Generating your video... this may take up to a minute.</p>
                </div>
            ) : (
              videoDataUri && (
                <video
                  src={videoDataUri}
                  controls
                  className="rounded-lg shadow-md max-w-full h-auto"
                />
              )
            )}
          </CardContent>
          {videoDataUri && (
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
