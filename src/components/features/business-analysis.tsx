'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TrendingUp, FileDown } from 'lucide-react';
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
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    }

    setLoading(false);
  }

  return (
    <div className="space-y-6">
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

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Report</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Summary</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {result.summary}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Opportunities</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {result.opportunities}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      Actionable Insights
                    </h3>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {result.actionableInsights}
                    </p>
                  </div>
                </div>
              )
            )}
          </CardContent>
           {result && (
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline"><FileDown /> Export as PDF</Button>
              <Button variant="outline"><FileDown /> Export as DOCX</Button>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
