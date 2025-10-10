
'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGeneralQA } from '@/lib/actions';
import { Loader } from '../ui/loader';
import ReactMarkdown from 'react-markdown';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function GeneralAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    if (loading || !input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await handleGeneralQA({ 
        question: input,
        history: messages 
      });
      
      if (response.success && response.data) {
        const modelMessage: Message = { role: 'model', content: response.data.answer };
        setMessages((prev) => [...prev, modelMessage]);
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
            description: response.error || 'Failed to get an answer.',
          });
        }
         // If there was an error, remove the user's message to allow them to try again.
        setMessages(prev => prev.slice(0, prev.length - 1));
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'A Network Error Occurred',
        description: 'Failed to fetch. Please check your connection and try again.',
      });
      setMessages(prev => prev.slice(0, prev.length - 1));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const renderMessage = (msg: Message, index: number) => {
    const isUser = msg.role === 'user';
    const isLastMessage = index === messages.length - 1;

    return (
      <div key={index} className={cn('flex items-start gap-4', isUser ? 'justify-end' : '')}>
        {!isUser && (
          <Avatar className="h-8 w-8">
            <AvatarFallback><Bot /></AvatarFallback>
          </Avatar>
        )}
        <div className={cn(
          'max-w-[75%] rounded-lg p-3 text-sm',
          isUser 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-muted'
        )}>
          <div className="prose prose-sm dark:prose-invert max-w-none">
             <ReactMarkdown
                components={{
                  pre: ({node, ...props}) => <pre {...props} className="bg-background/50 p-2 rounded-md" />,
                  code: ({node, ...props}) => <code {...props} className="px-1 bg-background/50 rounded-md" />,
                }}
             >
                {msg.content}
             </ReactMarkdown>
          </div>
        </div>
         {isUser && (
          <Avatar className="h-8 w-8">
            <AvatarFallback><User /></AvatarFallback>
          </Avatar>
        )}
      </div>
    );
  };


  return (
    <div className="flex flex-col h-full p-4 sm:p-6 lg:p-8">
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.length === 0 && !loading ? (
                <div className="text-center text-muted-foreground pt-12">
                  <Bot className="mx-auto h-12 w-12" />
                  <h2 className="mt-4 text-xl font-semibold">AI Assistant</h2>
                  <p>Ask me anything! I can help with code, general knowledge, and more.</p>
                </div>
              ) : (
                messages.map(renderMessage)
              )}
              {loading && (
                <div className="flex items-start gap-4">
                  <Avatar className="h-8 w-8">
                     <AvatarFallback><Bot /></AvatarFallback>
                  </Avatar>
                  <div className="max-w-[75%] rounded-lg p-3 bg-muted">
                    <Loader className="h-5 w-5" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="border-t p-4">
            <form onSubmit={handleSubmit} className="relative">
              <Textarea
                placeholder="Ask a follow-up question or start a new conversation..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={loading}
                className="min-h-[48px] pr-20 resize-none"
              />
              <Button 
                type="submit" 
                size="icon" 
                className="absolute top-1/2 right-3 -translate-y-1/2" 
                disabled={loading || !input.trim()}
              >
                <Send className="h-5 w-5" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
