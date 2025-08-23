
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Presentation, FileDown, Lightbulb, Image as ImageIcon, Download, Video, AlertCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import PptxGenJS from 'pptxgenjs';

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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { handlePresentationOutline, handleImageGeneration, handleVideoGeneration } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GeneratePresentationOutlineOutput } from '@/ai/flows/generate-presentation-outline';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

type SlideWithMedia = GeneratePresentationOutlineOutput['slides'][0] & {
  imageUrl?: string;
  imageLoading: boolean;
  videoUrl?: string;
  videoLoading: boolean;
};

type ResultWithMedia = GeneratePresentationOutlineOutput & {
  slides: SlideWithMedia[];
};

const formSchema = z.object({
  topic: z.string().min(5, 'Please provide a more detailed topic.'),
  audience: z.string().min(3, 'Please describe the audience.'),
  durationInMinutes: z.coerce.number().min(1, 'Duration must be at least 1 minute.'),
  generateSlides: z.boolean().default(false),
});

export default function PresentationGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultWithMedia | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      audience: '',
      durationInMinutes: 15,
      generateSlides: false,
    },
  });

  const watchGenerateSlides = form.watch('generateSlides');

  useEffect(() => {
    if (result) {
      result.slides.forEach((slide, index) => {
        // Generate Image
        if (!slide.imageUrl && !slide.imageLoading) {
          setResult(prev => {
            if (!prev) return null;
            const newSlides = [...prev.slides];
            newSlides[index].imageLoading = true;
            return { ...prev, slides: newSlides };
          });

          handleImageGeneration({ prompt: slide.slideImagePrompt })
            .then(imageResponse => {
              if (imageResponse.success && imageResponse.data) {
                setResult(prev => {
                  if (!prev) return null;
                  const newSlides = [...prev.slides];
                  newSlides[index].imageUrl = imageResponse.data.imageDataUri;
                  newSlides[index].imageLoading = false;
                  return { ...prev, slides: newSlides };
                });
              } else {
                 setResult(prev => {
                  if (!prev) return null;
                  const newSlides = [...prev.slides];
                  newSlides[index].imageLoading = false;
                  return { ...prev, slides: newSlides };
                });
              }
            });
        }
        // Generate Video
        if (!slide.videoUrl && !slide.videoLoading) {
            setResult(prev => {
              if (!prev) return null;
              const newSlides = [...prev.slides];
              newSlides[index].videoLoading = true;
              return { ...prev, slides: newSlides };
            });
  
            handleVideoGeneration({ prompt: slide.slideImagePrompt })
              .then(videoResponse => {
                if (videoResponse.success && videoResponse.data) {
                  setResult(prev => {
                    if (!prev) return null;
                    const newSlides = [...prev.slides];
                    newSlides[index].videoUrl = videoResponse.data.videoDataUri;
                    newSlides[index].videoLoading = false;
                    return { ...prev, slides: newSlides };
                  });
                } else {
                   setResult(prev => {
                    if (!prev) return null;
                    const newSlides = [...prev.slides];
                    newSlides[index].videoLoading = false;
                    return { ...prev, slides: newSlides };
                  });
                  toast({ variant: "destructive", title: "Video Generation Failed", description: `Could not generate video for slide ${index + 1}. This may be due to billing or model availability issues.` });
                }
              });
          }
      });
    }
  }, [result, toast]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handlePresentationOutline(values);

    if (response.success && response.data) {
      setResult({
        ...response.data,
        slides: response.data.slides.map(slide => ({
          ...slide,
          imageLoading: false,
          videoLoading: false,
        })),
      });
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error || 'Failed to generate presentation outline.',
      });
    }
    setLoading(false);
  }

  const exportToPptx = () => {
    if (!result) return;
    const pptx = new PptxGenJS();

    // Title Slide
    pptx.addSlide().addText(result.presentationTitle, {
      x: 0.5, y: 2.5, w: '90%', h: 1, align: 'center', fontSize: 36, bold: true
    });

    result.slides.forEach(slide => {
      const pptxSlide = pptx.addSlide();
      pptxSlide.addText(slide.title, { x: 0.5, y: 0.25, w: '90%', h: 0.75, fontSize: 24, bold: true });
      
      // Add image if it has been loaded
      if (slide.imageUrl) {
        pptxSlide.addImage({
          data: slide.imageUrl,
          x: 5.5, y: 1.25, w: 4.0, h: 4.5
        });
        // Add text next to the image
        pptxSlide.addText(slide.content, { x: 0.5, y: 1.25, w: 4.5, h: 4.5, fontSize: 14 });
      } else {
        // Add text taking full width
        pptxSlide.addText(slide.content, { x: 0.5, y: 1.25, w: '90%', h: 4.5, fontSize: 14 });
      }
    });

    pptx.writeFile({ fileName: `${result.presentationTitle}.pptx` });
  };

  const exportToPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(result.presentationTitle, 14, 22);

    let y = 32;
    result.slides.forEach((slide, slideIndex) => {
        if (y > 280) {
            doc.addPage();
            y = 22;
        }
        doc.setFontSize(14);
        doc.text(`Slide ${slideIndex + 1}: ${slide.title}`, 14, y);
        y += 8;

        doc.setFontSize(11);
        const textLines = doc.splitTextToSize(slide.content, 170);
        doc.text(textLines, 14, y);
        y += (textLines.length * 5);
        y+= 5;
    });

    doc.save('presentation.pdf');
  };

  const exportToDocx = () => {
    if (!result) return;
    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            text: result.presentationTitle,
            heading: HeadingLevel.HEADING_1,
          }),
          ...result.slides.flatMap((slide, index) => [
             new Paragraph({
                text: `Slide ${index + 1}: ${slide.title}`,
                heading: HeadingLevel.HEADING_2,
             }),
             new Paragraph(slide.content)
          ])
        ],
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, "presentation.docx");
    });
  };

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Presentation Generator</CardTitle>
          <CardDescription>
            Generate a slide-by-slide outline or full content, complete with AI images and video clips.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
               <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Presentation Topic</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., The Future of Renewable Energy"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="audience"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Audience</FormLabel>
                        <FormControl>
                        <Input
                            placeholder="e.g., High School Students"
                            {...field}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="durationInMinutes"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Duration (minutes)</FormLabel>
                        <FormControl>
                        <Input
                            type="number"
                            {...field}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
               <FormField
                control={form.control}
                name="generateSlides"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Generate Full Slide Content</FormLabel>
                      <FormDescription>
                        Turn this on to generate the complete text for each slide.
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
              <Alert variant="default" className="bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800">
                <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <AlertTitle className="text-blue-800 dark:text-blue-300">Experimental Feature</AlertTitle>
                <AlertDescription className="text-blue-700 dark:text-blue-400">
                    Video generation can take up to a minute per slide and may require a billing-enabled Google Cloud project.
                </AlertDescription>
            </Alert>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <Lightbulb className="mr-2" />
                {watchGenerateSlides ? 'Generate Presentation' : 'Generate Outline'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>{result?.presentationTitle || 'Generating...'}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                  {result.slides.map((slide, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary">{index + 1}</Badge>
                            <span>{slide.title}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-4 pt-4 pl-4">
                        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                            {slide.content}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Static Image</h4>
                            {slide.imageLoading ? (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Loader className="h-4 w-4" />
                                <span>Generating image...</span>
                              </div>
                            ) : slide.imageUrl ? (
                              <img src={slide.imageUrl} alt={`Slide ${index+1} image`} className="rounded-lg shadow-md max-w-xs h-auto"/>
                            ) : (
                              <div className="flex items-center gap-2 text-sm text-destructive">
                                  <ImageIcon className="h-4 w-4" />
                                  <span>Image failed to load.</span>
                              </div>
                            )}
                          </div>
                           <div>
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2"><Video className="h-4 w-4" /> Video Clip</h4>
                            {slide.videoLoading ? (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Loader className="h-4 w-4" />
                                <span>Generating video... (can take a minute)</span>
                              </div>
                            ) : slide.videoUrl ? (
                                <video controls src={slide.videoUrl} className="rounded-lg shadow-md max-w-xs h-auto" />
                            ) : (
                              <div className="flex items-center gap-2 text-sm text-destructive">
                                  <Video className="h-4 w-4" />
                                  <span>Video failed to load.</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )
            )}
          </CardContent>
           {result && (
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline" onClick={exportToPptx} disabled={result.slides.some(s => s.imageLoading)}><Download /> Export as PPTX</Button>
              <Button variant="outline" onClick={exportToPdf}><FileDown /> Export as PDF</Button>
              <Button variant="outline" onClick={exportToDocx}><FileDown /> Export as DOCX</Button>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
