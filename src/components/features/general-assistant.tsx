
'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Paperclip, Send, X, File as FileIcon, Image as ImageIcon } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGeneralQA } from '@/lib/actions';
import { Loader } from '../ui/loader';
import { GeneralQAOutput } from '@/ai/flows/general-qa';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const formSchema = z.object({
  question: z.string().min(2, 'Please ask a more detailed question.'),
  files: z
    .custom<FileList>()
    .optional()
    .refine(
      (files) => !files || files.length <= MAX_FILES,
      `You can upload a maximum of ${MAX_FILES} files.`
    )
    .refine(
      (files) => !files || Array.from(files).every((file) => file.size <= MAX_FILE_SIZE),
      `Each file size must be under 10MB.`
    ),
});

type FormValues = z.infer<typeof formSchema>;

export default function GeneralAssistant() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneralQAOutput | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: '' },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      if (uploadedFiles.length + newFiles.length > MAX_FILES) {
        toast({
            variant: 'destructive',
            title: 'Too many files',
            description: `You can only upload a maximum of ${MAX_FILES} files.`,
        });
        return;
      }
      setUploadedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    // Reset file input value to allow re-uploading the same file
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };
  
  const onDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.currentTarget.classList.add('border-primary', 'bg-accent');
  };

  const onDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove('border-primary', 'bg-accent');
  };

  const onDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove('border-primary', 'bg-accent');
    const files = event.dataTransfer.files;
     if (files) {
      const newFiles = Array.from(files);
       if (uploadedFiles.length + newFiles.length > MAX_FILES) {
         toast({
            variant: 'destructive',
            title: 'Too many files',
            description: `You can only upload a maximum of ${MAX_FILES} files.`,
        });
        return;
      }
      setUploadedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  async function onSubmit(values: FormValues) {
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('question', values.question);
    uploadedFiles.forEach((file) => {
      formData.append('files', file);
    });

    const response = await handleGeneralQA(formData);

    if (response.success && response.data) {
      setResult(response.data);
      form.reset();
      setUploadedFiles([]);
    } else {
      if (response.error?.includes('503')) {
        toast({
          variant: 'destructive',
          title: 'AI Model Overloaded',
          description:
            'The service is currently busy. Please wait a moment and try again.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: response.error || 'An unexpected error occurred.',
        });
      }
    }

    setLoading(false);
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      if (!loading && form.getValues('question')) {
        e.preventDefault();
        form.handleSubmit(onSubmit)();
      }
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
        return <ImageIcon className="h-5 w-5 text-primary" />;
    }
    return <FileIcon className="h-5 w-5 text-muted-foreground" />;
  }

  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>AI Assistant</CardTitle>
          <CardDescription>
            Ask a question, and optionally provide files or images for context.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
               <FormField
                  control={form.control}
                  name="files"
                  render={({ field }) => (
                     <FormItem>
                        <FormLabel>Attachments (Optional)</FormLabel>
                        <FormControl>
                            <label
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onDrop={onDrop}
                                className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-background hover:bg-accent transition-colors"
                            >
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <Paperclip className="w-8 h-8 mb-3 text-muted-foreground" />
                                    <p className="mb-2 text-sm text-muted-foreground">
                                    <span className="font-semibold">Click to upload</span> or drag and drop
                                    </p>
                                    <p className="text-xs text-muted-foreground">Images or Documents (up to 10MB each)</p>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    id="dropzone-file"
                                    type="file"
                                    multiple
                                    className="hidden"
                                    onChange={handleFileChange}
                                    accept="image/*, .pdf, .txt, .md, .docx"
                                />
                            </label>
                        </FormControl>
                        <FormMessage />
                     </FormItem>
                  )}
                />

                {uploadedFiles.length > 0 && (
                    <div>
                        <h4 className="text-sm font-medium mb-2">Attached Files:</h4>
                        <div className="space-y-2">
                        {uploadedFiles.map((file, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-2 bg-secondary rounded-md"
                            >
                                <div className="flex items-center gap-2 truncate">
                                    {getFileIcon(file.type)}
                                    <span className="text-sm truncate">{file.name}</span>
                                    <Badge variant="outline">{(file.size / 1024 / 1024).toFixed(2)} MB</Badge>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => removeFile(index)}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        </div>
                    </div>
                )}


              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Question</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Textarea
                          placeholder="e.g., Based on the attached document, what were the key findings?"
                          {...field}
                          rows={5}
                          onKeyDown={handleKeyDown}
                          className="pr-20"
                        />
                         <Button type="submit" disabled={loading} className="absolute bottom-2 right-2">
                           <Send className="h-4 w-4" />
                           <span className="sr-only">Submit</span>
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
             <CardFooter>
              <Button type="submit" disabled={loading}>
                <Bot className="mr-2" />
                Ask Assistant
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {(loading || result) && (
        <Card>
          <CardHeader>
            <CardTitle>Answer</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-40">
                <Loader />
              </div>
            ) : (
              result && (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{result.answer}</ReactMarkdown>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
