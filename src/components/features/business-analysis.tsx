
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TrendingUp, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleBusinessAnalysis } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { AnalyzeMarketTrendsOutput } from '@/ai/flows/analyze-market-trends';

const formSchema = z.object({
  marketData: z.string().min(10, 'Please provide more detailed market data.'),
  specificGoals: z.string().optional(),
});

export default function BusinessAnalysis() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeMarketTrendsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { marketData: '', specificGoals: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleBusinessAnalysis({
      ...values,
      reportFormat: 'text',
    });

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

  const exportToPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Market Analysis Report', 14, 22);

    doc.setFontSize(14);
    doc.text('Summary', 14, 32);
    doc.setFontSize(11);
    doc.text(result.summary, 14, 42, { maxWidth: 180 });

    const summaryHeight = doc.getTextDimensions(result.summary, { maxWidth: 180 }).h;

    doc.setFontSize(14);
    doc.text('Opportunities', 14, 52 + summaryHeight);
    doc.setFontSize(11);
    doc.text(result.opportunities, 14, 62 + summaryHeight, { maxWidth: 180 });
    
    const opportunitiesHeight = doc.getTextDimensions(result.opportunities, { maxWidth: 180 }).h;

    doc.setFontSize(14);
    doc.text('Actionable Insights', 14, 72 + summaryHeight + opportunitiesHeight);
    doc.setFontSize(11);
    doc.text(result.actionableInsights, 14, 82 + summaryHeight + opportunitiesHeight, { maxWidth: 180 });

    doc.save('market-analysis.pdf');
  };

  const exportToDocx = () => {
    if (!result) return;
    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            text: "Market Analysis Report",
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            text: "Summary",
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph(result.summary),
          new Paragraph({
            text: "Opportunities",
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph(result.opportunities),
          new Paragraph({
            text: "Actionable Insights",
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph(result.actionableInsights),
        ],
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, "market-analysis.docx");
    });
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
          <CardTitle>Market Trend Analysis</CardTitle>
          <CardDescription>
            Input market data to identify trends, opportunities, and actionable
            insights.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="marketData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Market Data</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Paste your market data here (e.g., CSV, JSON, or a summary)."
                          {...field}
                          rows={8}
                          onKeyDown={handleKeyDown}
                        />
                      </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="specificGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specific Goals (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Identify new customer segments, analyze competitor pricing"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <TrendingUp className="mr-2" />
                Analyze Trends
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {loading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-center items-center h-40">
              <Loader />
            </div>
          </CardContent>
        </Card>
      )}

      {result && !loading && (
         <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{result.summary}</ReactMarkdown>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Opportunities</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{result.opportunities}</ReactMarkdown>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Actionable Insights</CardTitle>
                </CardHeader>
                <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{result.actionableInsights}</ReactMarkdown>
                </CardContent>
            </Card>
             <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={exportToPdf}><FileDown /> Export as PDF</Button>
              <Button variant="outline" onClick={exportToDocx}><FileDown /> Export as DOCX</Button>
            </div>
         </div>
      )}
    </div>
  );
}
