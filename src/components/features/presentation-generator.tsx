
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Presentation, FileDown, Lightbulb, Image as ImageIcon, Download } from 'lucide-react';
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
import { handlePresentationOutline, handleImageGeneration } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GeneratePresentationOutlineOutput } from '@/ai/flows/generate-presentation-outline';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';

type SlideWithMedia = GeneratePresentationOutlineOutput['slides'][0] & {
  imageUrl?: string;
  imageLoading: boolean;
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
    // A flag to ensure we only start the image generation loop once.
    let imagesStarted = false;

    const generateImagesSequentially = async () => {
      if (!result || imagesStarted || result.slides.some(s => s.imageUrl || s.imageLoading)) {
        return;
      }
      imagesStarted = true;

      for (let i = 0; i < result.slides.length; i++) {
        // Set loading state for the current slide
        setResult(prev => {
          if (!prev) return null;
          const newSlides = [...prev.slides];
          newSlides[i].imageLoading = true;
          return { ...prev, slides: newSlides };
        });

        // Await image generation for the current slide
        const imageResponse = await handleImageGeneration({ prompt: result.slides[i].slideImagePrompt });
        
        // Update state with the result for the current slide
        setResult(prev => {
          if (!prev) return null;
          const newSlides = [...prev.slides];
          if (imageResponse.success && imageResponse.data) {
            newSlides[i].imageUrl = imageResponse.data.imageDataUri;
          }
          newSlides[i].imageLoading = false;
          return { ...prev, slides: newSlides };
        });
      }
    };
    
    generateImagesSequentially();

  }, [result]);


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
        })),
      });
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
          description: response.error || 'Failed to generate presentation outline.',
        });
      }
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
            Generate a slide-by-slide outline or full content, complete with AI-generated images.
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
                        <div className="mt-4">
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Suggested Image</h4>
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
