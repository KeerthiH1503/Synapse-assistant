'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FilePen, FileDown, Upload } from 'lucide-react';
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
import { useWorkflow } from '@/context/workflow-context';
import VoiceInputButton from '../ui/voice-input-button';


const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf'];

const fileToDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};


const formSchema = z.object({
  projectDetails: z.string().min(50, 'Please provide detailed information about your project.'),
  template: z
    .custom<FileList>()
    .refine((files) => files?.length === 1, 'A single template file is required.')
    .refine(
      (files) => Array.from(files).every((file) => file.size <= MAX_FILE_SIZE),
      `Max file size is 5MB.`
    )
    .refine(
      (files) => Array.from(files).every((file) => ACCEPTED_FILE_TYPES.includes(file.type)),
      "Only .pdf files are accepted."
    ),
});

export default function ProjectReport() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateProjectReportOutput | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  const { stagedData, consumeStagedData } = useWorkflow();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectDetails: '',
    },
  });

  useEffect(() => {
    if (stagedData) {
      form.setValue('projectDetails', stagedData);
      consumeStagedData();
    }
  }, [stagedData, form, consumeStagedData]);


  const fileRef = form.register('template');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    try {
      const templateFile = values.template[0];
      const templateDataUri = await fileToDataUri(templateFile);

      const response = await handleProjectReport({
        projectDetails: values.projectDetails,
        templateDataUri: templateDataUri,
      });

      if (response.success && response.data) {
        setResult(response.data);
        form.reset();
        setUploadedFile(null);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: response.error || 'Failed to generate the project report.',
        });
      }
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'File Processing Error',
        description: 'Could not process the uploaded template file.',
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
        let currentY = yPos;
        doc.setFontSize(size);
        const splitText = doc.splitTextToSize(text, 180);
        
        const textHeight = splitText.length * (size / 2);
        if (currentY + textHeight > 280) {
            doc.addPage();
            currentY = 20;
        }

        doc.text(splitText, 15, currentY);
        yPos = currentY + textHeight + (isTitle ? 10 : (isHeading ? 6 : 4));
    }

    addText(result.reportTitle, 22, true);
    
    result.sections.forEach(section => {
        addText(section.title, 16, false, true);
        addText(section.content, 12);
    });

    doc.save(`${result.reportTitle}.pdf`);
  };

  const handleTranscript = (transcript: string) => {
    form.setValue('projectDetails', form.getValues('projectDetails') + transcript);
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
          <CardTitle>Project Report Assistant</CardTitle>
          <CardDescription>
            Upload your project template (PDF) and provide project details to generate a complete report.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
               <FormField
                control={form.control}
                name="template"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Template (PDF)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="file"
                          accept={ACCEPTED_FILE_TYPES.join(',')}
                          {...fileRef}
                          onChange={(e) => {
                             if(e.target.files && e.target.files.length > 0) {
                               setUploadedFile(e.target.files[0]);
                               field.onChange(e.target.files);
                             }
                          }}
                          className="pl-12"
                        />
                        <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      </div>
                    </FormControl>
                    <FormDescription>
                      {uploadedFile
                        ? `Selected file: ${uploadedFile.name}`
                        : "Upload the required report template as a PDF."
                      }
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="projectDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Details / Abstract</FormLabel>
                    <div className="flex gap-2">
                        <FormControl>
                        <Textarea
                            placeholder="Provide a detailed summary of your project's objectives, methods, key findings, and conclusions..."
                            {...field}
                            rows={8}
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
                <FilePen className="mr-2" />
                Generate Report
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
