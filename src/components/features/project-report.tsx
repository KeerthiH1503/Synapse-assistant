'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FilePen, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleProjectReport } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GenerateProjectReportOutput } from '@/ai/flows/generate-project-report';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';

const formSchema = z.object({
  topic: z.string().min(5, 'Please provide a more detailed topic.'),
  abstract: z.string().min(20, 'Please provide a more detailed abstract.'),
  fieldOfStudy: z.string().min(3, 'Please specify the field of study.'),
  generateFullReport: z.boolean().default(false),
});

export default function ProjectReport() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateProjectReportOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      abstract: '',
      fieldOfStudy: 'Computer Science',
      generateFullReport: false,
    },
  });

  const watchGenerateFullReport = form.watch('generateFullReport');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleProjectReport(values);

    if (response.success && response.data) {
      setResult(response.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error || 'Failed to generate the project report.',
      });
    }
    setLoading(false);
  }

  const exportToDocx = () => {
    if (!result) return;
    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            text: result.reportTitle,
            heading: HeadingLevel.TITLE,
          }),
          ...result.sections.flatMap((section) => [
             new Paragraph({
                text: section.title,
                heading: HeadingLevel.HEADING_1,
             }),
             new Paragraph(section.content)
          ])
        ],
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, `${result.reportTitle}.docx`);
    });
  };
  
  const exportToPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    let yPos = 20;

    const addText = (text: string, size: number, isTitle = false, isHeading = false) => {
        if (yPos > 280) {
            doc.addPage();
            yPos = 20;
        }
        doc.setFontSize(size);
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 15, yPos);
        yPos += (splitText.length * (size / 2)) + (isTitle ? 10 : (isHeading ? 6 : 4));
    }

    addText(result.reportTitle, 22, true);
    
    result.sections.forEach(section => {
        addText(section.title, 16, false, true);
        addText(section.content, 12);
    });

    doc.save(`${result.reportTitle}.pdf`);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Project Report Assistant</CardTitle>
          <CardDescription>
            Generate a structured project report outline or the full content based on your topic and abstract.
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
                    <FormLabel>Project Topic/Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., An Analysis of Machine Learning Models for Sentiment Analysis"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fieldOfStudy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Field of Study</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Computer Science, Biology, Economics"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="abstract"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Abstract</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Provide a brief summary of your project's objectives, methods, and key findings..."
                        {...field}
                        rows={6}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="generateFullReport"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Generate Full Report</FormLabel>
                      <FormDescription>
                        Turn this on to generate the complete text for each section. Otherwise, it will generate a guided outline.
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
                <FilePen className="mr-2" />
                {watchGenerateFullReport ? 'Generate Full Report' : 'Generate Outline'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>{result?.reportTitle || 'Generating Report...'}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                  {result.sections.map((section, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary">{index + 1}</Badge>
                            <span>{section.title}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-4 pl-4 prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                        {section.content}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )
            )}
          </CardContent>
           {result && (
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline" onClick={exportToDocx}><FileDown /> Export as DOCX</Button>
              <Button variant="outline" onClick={exportToPdf}><FileDown /> Export as PDF</Button>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
