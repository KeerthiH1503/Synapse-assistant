
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FileText, FileDown, Upload, Send } from 'lucide-react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { handleMedicalSummary } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { SummarizeResearchPapersOutput } from '@/ai/flows/summarize-research-papers';
import { useWorkflow } from '@/context/workflow-context';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

const formSchema = z.object({
  papers: z
    .custom<FileList>()
    .refine((files) => files?.length > 0, 'At least one file is required.')
    .refine(
      (files) =>
        Array.from(files).every((file) => file.size <= MAX_FILE_SIZE),
      `Max file size is 5MB.`
    ),
});

const fileToDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export default function MedicalSummary() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SummarizeResearchPapersOutput | null>(null);
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const { stageDataForTool } = useWorkflow();


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const fileRef = form.register('papers');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    try {
      const paperFiles = Array.from(values.papers);
      const dataUris = await Promise.all(paperFiles.map(fileToDataUri));

      const response = await handleMedicalSummary({ papers: dataUris });

      if (response.success) {
        setResult(response.data);
        form.reset();
        setUploadedFiles([]);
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
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'File Processing Error',
        description: 'Could not process the uploaded files.',
      });
    }

    setLoading(false);
  }

  const handleSendToReport = () => {
    if (!result) return;
    stageDataForTool(result.summaryReport, 'project-report');
    toast({
        title: 'Content Sent',
        description: 'The summary has been sent to the Project Report Assistant.',
    });
  }

  const exportToPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Summary Report', 14, 22);
    doc.setFontSize(11);
    doc.text(result.summaryReport, 14, 32, { maxWidth: 180 });
    doc.save('summary-report.pdf');
  };

  const exportToDocx = () => {
    if (!result) return;
    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            text: "Summary Report",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph(result.summaryReport),
        ],
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, "summary-report.docx");
    });
  };

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Research Paper Summarizer</CardTitle>
          <CardDescription>
            Upload one or more research papers (PDF, TXT, DOCX) to get a summary.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent>
              <FormField
                control={form.control}
                name="papers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Research Papers</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="file"
                          multiple
                          accept={ACCEPTED_FILE_TYPES.join(',')}
                          {...fileRef}
                          onChange={(e) => {
                             if(e.target.files) {
                               setUploadedFiles(Array.from(e.target.files));
                               field.onChange(e.target.files);
                             }
                          }}
                          className="pl-12"
                        />
                        <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      </div>
                    </FormControl>
                    <FormDescription>
                      {uploadedFiles.length > 0
                        ? `${uploadedFiles.length} file(s) selected: ${uploadedFiles.map(f => f.name).join(', ')}`
                        : "Select files up to 5MB each."
                      }
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <FileText className="mr-2" />
                Summarize Papers
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Summary Report</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{result.summaryReport}</ReactMarkdown>
                </div>
              )
            )}
          </CardContent>
          {result && (
            <CardFooter className="flex justify-end gap-2">
              <Button variant="secondary" onClick={handleSendToReport}><Send /> Send to Project Report</Button>
              <Button variant="outline" onClick={exportToPdf}><FileDown /> Export as PDF</Button>
              <Button variant="outline" onClick={exportToDocx}><FileDown /> Export as DOCX</Button>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
