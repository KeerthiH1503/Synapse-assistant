
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wrench, Lightbulb, ChevronRight } from 'lucide-react';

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
import { useToast } from '@/hooks/use-toast';
import { handleEngineeringProjectIdeas } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GenerateEngineeringProjectIdeasOutput } from '@/ai/flows/generate-engineering-project-ideas';
import { Badge } from '../ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

const formSchema = z.object({
  discipline: z.string().min(1, 'Please select a discipline.'),
  interests: z.string().min(3, 'Please list at least one interest.'),
  complexity: z.enum(['Beginner', 'Intermediate', 'Advanced']),
});

export default function EngineeringProjectIdeas() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateEngineeringProjectIdeasOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      discipline: 'Software',
      interests: '',
      complexity: 'Intermediate',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleEngineeringProjectIdeas(values);

    if (response.success && response.data) {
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
          description: response.error || 'Failed to generate project ideas.',
        });
      }
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Project Idea Generator</CardTitle>
          <CardDescription>
            Get inspired with detailed project roadmaps for your field.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="discipline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discipline</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your discipline" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Software">Software Engineering</SelectItem>
                          <SelectItem value="UI/UX Design">UI/UX Design</SelectItem>
                          <SelectItem value="Mechanical">Mechanical Engineering</SelectItem>
                          <SelectItem value="Electrical">Electrical Engineering</SelectItem>
                          <SelectItem value="Civil">Civil Engineering</SelectItem>
                          <SelectItem value="Chemical">Chemical Engineering</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="complexity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complexity</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a complexity level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="interests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interests</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., AI, robotics, sustainable energy, mobile apps"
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
                <Lightbulb className="mr-2" />
                Generate Ideas
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Project Roadmaps</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                  {result.projectIdeas.map((idea, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger className="text-left">{idea.title}</AccordionTrigger>
                      <AccordionContent className="space-y-6 pt-2">
                        <p className="text-muted-foreground">{idea.description}</p>
                        
                        <div>
                          <h4 className="font-semibold mb-2">Project Plan</h4>
                          <ul className="space-y-4">
                            {idea.projectPlan.map((step, i) => (
                              <li key={i} className="flex gap-4">
                                <div className="flex flex-col items-center">
                                  <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-full h-6 w-6 text-sm font-bold">{i+1}</div>
                                  {i < idea.projectPlan.length - 1 && <div className="w-px h-full bg-border my-1"></div>}
                                </div>
                                <div className="flex-1">
                                  <p className="font-semibold">{step.stepTitle}</p>
                                  <p className="text-muted-foreground text-sm">{step.stepDescription}</p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h4 className="font-semibold mb-2">Technologies / Tools</h4>
                                <div className="flex flex-wrap gap-2">
                                    {idea.technologies.map((tech, i) => (
                                    <Badge key={i} variant="secondary">{tech}</Badge>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="font-semibold mb-2">Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {idea.requiredSkills.map((skill, i) => (
                                    <Badge key={i} variant="outline">{skill}</Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">Potential Challenges</h4>
                            <p className="text-muted-foreground text-sm">{idea.potentialChallenges}</p>
                        </div>

                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
