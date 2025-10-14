
'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Send, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGeneralQA } from '@/lib/actions';
import { Loader } from '../ui/loader';
import ReactMarkdown from 'react-markdown';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { useUser as useAuthUser } from '@/firebase';

interface Message {
  role: 'user' | 'model';
  content: string;
}

const formSchema = z.object({
  question: z.string().min(1, 'Please ask a question.'),
});

export default function GeneralAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthUser();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: '' },
  });

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
             viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  async function handleSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const userMessage: Message = { role: 'user', content: values.question };
    
    // Add user message and an empty model message for streaming
    setMessages(prev => [...prev, userMessage, { role: 'model', content: '' }]);
    form.reset();

    try {
      const history = messages.map(msg => ({
        role: msg.role,
        content: [{ text: msg.content }],
      }));

      const stream = await handleGeneralQA({ question: values.question, history });
      const reader = stream.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');
        
        for (const line of lines) {
            try {
                const json = JSON.parse(line);
                if (json.error) {
                    throw new Error(json.error);
                }
                
                setMessages(prevMessages => {
                    const newMessages = [...prevMessages];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage && lastMessage.role === 'model') {
                        // Append the new text to the last model message
                        lastMessage.content += json.answer;
                    }
                    return newMessages;
                });

            } catch (e) {
                console.error("Error parsing stream chunk:", e);
                // Handle non-JSON chunks or parsing errors if necessary
            }
        }
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'An unexpected error occurred.',
      });
      // Remove the empty model message on error
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      form.handleSubmit(handleSubmit)();
    }
  };

  return (
    <div className="flex flex-col h-full p-4 sm:p-6 lg:p-8">
      <Card className="flex flex-col flex-1">
        <CardHeader>
          <CardTitle>AI Assistant</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
            <div className="space-y-6 p-1">
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground pt-12">
                  <Bot className="mx-auto h-12 w-12" />
                  <p className="mt-4">Ask me anything to get started!</p>
                </div>
              )}
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-4',
                    message.role === 'user' ? 'justify-end' : ''
                  )}
                >
                  {message.role === 'model' && (
                    <Avatar className="w-8 h-8">
                       <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-5 w-5" />
                       </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'max-w-[80%] rounded-xl p-3 text-sm shadow-sm',
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                  >
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                       <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  </div>
                  {message.role === 'user' && (
                     <Avatar className="w-8 h-8">
                      {user?.photoURL ? (
                          <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />
                      ): (
                         <AvatarFallback>
                            <User className="h-5 w-5" />
                         </AvatarFallback>
                      )}
                    </Avatar>
                  )}
                </div>
              ))}
              {loading && messages[messages.length-1]?.role === 'model' && (
                 <div className="flex items-start gap-4">
                    <Avatar className="w-8 h-8">
                       <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-5 w-5" />
                       </AvatarFallback>
                    </Avatar>
                     <div className="bg-muted rounded-xl p-3 text-sm shadow-sm">
                        <Loader className="h-5 w-5" />
                     </div>
                 </div>
              )}
            </div>
          </ScrollArea>
          <div className="pt-4 border-t mt-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="flex items-center gap-2">
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel className="sr-only">Your Question</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., What is the theory of relativity?"
                          {...field}
                          rows={1}
                          className="resize-none"
                          onKeyDown={handleKeyDown}
                          disabled={loading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={loading} size="icon">
                  <Send className="h-5 w-5" />
                   <span className="sr-only">Send</span>
                </Button>
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
