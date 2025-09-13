'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HeartPulse, FileWarning } from 'lucide-react';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleSymptomChecker } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { SymptomCheckerOutput } from '@/ai/flows/symptom-checker';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Badge } from '../ui/badge';
import VoiceInputButton from '../ui/voice-input-button';

const formSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms in more detail.'),
  age: z.coerce.number().min(0, 'Age cannot be negative.'),
  sex: z.enum(['Male', 'Female', 'Other']),
});

export default function SymptomChecker() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: '',
      age: 30,
      sex: 'Male',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleSymptomChecker(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error || 'Failed to analyze symptoms.',
      });
    }
    setLoading(false);
  }
  
  const getLikelihoodBadgeVariant = (likelihood: 'High' | 'Medium' | 'Low') => {
    switch (likelihood) {
        case 'High': return 'destructive';
        case 'Medium': return 'default';
        case 'Low': return 'secondary';
    }
  }

  const handleTranscript = (transcript: string) => {
    form.setValue('symptoms', form.getValues('symptoms') + transcript);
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
          <CardTitle>Symptom Checker</CardTitle>
          <CardDescription>
            Enter your symptoms for a preliminary analysis. This is not a medical diagnosis.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
               <FormField
                control={form.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Describe your symptoms</FormLabel>
                    <div className="flex gap-2">
                        <FormControl>
                        <Textarea
                            placeholder="e.g., I have a sharp headache, fever, and a sore throat."
                            {...field}
                            rows={5}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl>
                        <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                  control={form.control}
                  name="sex"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sex</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select sex" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                <HeartPulse className="mr-2" />
                Analyze Symptoms
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      
      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Symptom Analysis Report</CardTitle>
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
                        <h3 className="font-semibold text-lg mb-2">Potential Conditions</h3>
                        <div className="space-y-4">
                            {result.potentialConditions.map((condition, index) => (
                                <Card key={index}>
                                    <CardHeader className="flex flex-row justify-between items-start p-4">
                                        <div>
                                            <CardTitle className="text-base">{condition.name}</CardTitle>
                                        </div>
                                        <Badge variant={getLikelihoodBadgeVariant(condition.likelihood)}>{condition.likelihood} Likelihood</Badge>
                                    </CardHeader>
                                    <CardContent className="text-sm text-muted-foreground p-4 pt-0">
                                        {condition.description}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                  
                    <Alert variant="default" className="bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800">
                        <FileWarning className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <AlertTitle className="text-yellow-800 dark:text-yellow-300">Important Disclaimer</AlertTitle>
                        <AlertDescription className="text-yellow-700 dark:text-yellow-400">
                           {result.disclaimer}
                        </AlertDescription>
                    </Alert>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
