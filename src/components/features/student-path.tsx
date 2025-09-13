'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, FileDown, Book, Link as LinkIcon, MonitorPlay } from 'lucide-react';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from 'docx';
import { saveAs } from 'file-saver';
import Link from 'next/link';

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
import { handleStudentPath } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { PersonalizedLearningPathOutput } from '@/ai/flows/personalized-learning-path';
import { Badge } from '../ui/badge';
import VoiceInputButton from '../ui/voice-input-button';

const formSchema = z.object({
  learningGoals: z
    .string()
    .min(10, 'Please describe your learning goals in more detail.'),
  currentLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  topicsOfInterest: z
    .string()
    .min(3, 'Please list at least one topic of interest.'),
  preferredLearningStyle: z.enum(['visual', 'auditory', 'kinesthetic', 'reading/writing']),
});

export default function StudentPath() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PersonalizedLearningPathOutput | null>(
    null
  );
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      learningGoals: '',
      currentLevel: 'beginner',
      topicsOfInterest: '',
      preferredLearningStyle: 'visual',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);

    const response = await handleStudentPath(values);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    }
    setLoading(false);
  }

  const exportToPdf = () => {
    if (!result) return;
    const doc = new jsPDF();
    let yPos = 20;

    const addText = (text: string, size: number, isBold = false) => {
        if (yPos > 280) { // Add new page if content overflows
            doc.addPage();
            yPos = 20;
        }
        doc.setFont(undefined, isBold ? 'bold' : 'normal');
        doc.setFontSize(size);
        const splitText = doc.splitTextToSize(text, 180);
        doc.text(splitText, 15, yPos);
        yPos += (splitText.length * (size / 2.5)) + 4;
    }
    
    addText('Personalized Learning Path', 18, true);

    result.learningPath.forEach(step => {
        addText(`Step ${step.step}: ${step.title}`, 14, true);
        addText(step.description, 11);
        addText('Resources:', 12, true);
        step.resources.forEach(resource => {
            let resourceText = `- [${resource.type}] ${resource.title}`;
            if(resource.author) resourceText += ` by ${resource.author}`;
            addText(resourceText, 10);
            doc.setTextColor(0, 0, 255);
            addText(resource.url, 10);
            doc.setTextColor(0, 0, 0);
        });
        yPos += 5; // Extra space between steps
    });

    doc.save('learning-path.pdf');
  };

  const exportToDocx = () => {
    if (!result) return;
    
    const sections = result.learningPath.flatMap(step => {
        return [
            new Paragraph({
                text: `Step ${step.step}: ${step.title}`,
                heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph(step.description),
            new Paragraph({ text: "Resources:", style: "IntenseQuote" }),
            ...step.resources.map(resource => 
                new Paragraph({
                    children: [
                        new TextRun({ text: `[${resource.type}] ${resource.title}`, bold: true }),
                        new TextRun(resource.author ? ` by ${resource.author}` : ''),
                        new TextRun({ text: ` - ${resource.url}`, style: 'Hyperlink' }),
                    ],
                    bullet: { level: 0 }
                })
            ),
             new Paragraph(""), // Spacer
        ];
    });

    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({
            text: "Personalized Learning Path",
            heading: HeadingLevel.HEADING_1,
          }),
          ...sections
        ],
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, "learning-path.docx");
    });
  };

  const getResourceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'book': return <Book className="h-4 w-4 text-muted-foreground" />;
      case 'website': return <LinkIcon className="h-4 w-4 text-muted-foreground" />;
      case 'tutorial': return <MonitorPlay className="h-4 w-4 text-muted-foreground" />;
      default: return <LinkIcon className="h-4 w-4 text-muted-foreground" />;
    }
  }

  const handleTranscript = (transcript: string) => {
    form.setValue('learningGoals', form.getValues('learningGoals') + transcript);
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
          <CardTitle>Personalized Learning Path</CardTitle>
          <CardDescription>
            Tell us about your goals and we'll create a custom learning plan
            for you.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="learningGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What are your learning goals?</FormLabel>
                    <div className="flex gap-2">
                        <FormControl>
                        <Textarea
                            placeholder="e.g., I want to become a full-stack web developer in 6 months."
                            {...field}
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
              <FormField
                control={form.control}
                name="topicsOfInterest"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topics of Interest</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., React, Node.js, Databases, UI/UX Design"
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
                  name="currentLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Skill Level</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">
                            Intermediate
                          </SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="preferredLearningStyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferred Learning Style</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="visual">Visual (videos, diagrams)</SelectItem>
                          <SelectItem value="auditory">Auditory (podcasts, lectures)</SelectItem>
                           <SelectItem value="reading/writing">Reading/Writing (articles, books)</SelectItem>
                          <SelectItem value="kinesthetic">Kinesthetic (projects, hands-on)</SelectItem>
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
                <GraduationCap className="mr-2" />
                Create My Path
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Your Personalized Learning Path</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="space-y-8">
                  {result.learningPath.map((step) => (
                    <div key={step.step} className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className="flex items-center justify-center bg-primary text-primary-foreground rounded-full h-8 w-8 text-lg font-bold">{step.step}</div>
                            {step.step < result.learningPath.length && <div className="w-px h-full bg-border my-2"></div>}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg">{step.title}</h3>
                            <p className="text-muted-foreground mt-1 mb-4">{step.description}</p>
                            <h4 className="font-semibold mb-2">Recommended Resources:</h4>
                            <ul className="space-y-3">
                                {step.resources.map((resource, index) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <div>{getResourceIcon(resource.type)}</div>
                                        <div className="flex-1">
                                            <Link href={resource.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                                <span className="font-medium">{resource.title}</span>
                                                {resource.author && <span className="text-muted-foreground text-sm"> by {resource.author}</span>}
                                            </Link>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="capitalize">{resource.type}</Badge>
                                                <Link href={resource.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline truncate">
                                                    {resource.url}
                                                </Link>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                  ))}
                </div>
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
