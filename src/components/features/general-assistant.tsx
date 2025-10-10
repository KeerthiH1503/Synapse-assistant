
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
import { Avatar, AvatarFallback } from '../ui/avatar';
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
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    if (loading || !input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    const currentMessages = [...messages, userMessage];
    
    setMessages(currentMessages);
    const question = input;
    setInput('');
    setLoading(true);

    try {
      const stream = await handleGeneralQA({ 
        question: question,
        history: messages // Pass the history before adding the new user message
      });
      
      // Add an empty message for the model's response that we will append to
      setMessages(prev => [...prev, { role: 'model', content: '' }]);

      const reader = stream.getReader();
      const decoder = new TextDecoder();
      
      let done = false;
      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        
        if (value) {
            const decodedChunk = decoder.decode(value, { stream: true });
            try {
                const chunkData = JSON.parse(decodedChunk);
                if(chunkData.answer) {
                  setMessages(prev => {
                    const updatedMessages = [...prev];
                    const lastMessage = updatedMessages[updatedMessages.length - 1];
                    if (lastMessage && lastMessage.role === 'model') {
                      // This is the key change: APPEND the new chunk to the existing content
                      lastMessage.content = chunkData.answer; // The chunk is the full response so far
                    }
                    return updatedMessages;
                  });
                }
            } catch (jsonError) {
                console.error("Failed to parse JSON chunk:", decodedChunk);
            }
        }
      }

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description: error.message || 'Failed to get a response. Please try again.',
      });
      // On error, remove the user's message and the empty model message
      setMessages(messages);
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
             {loading && isLastMessage && !isUser && msg.content === '' && <Loader className="h-4 w-4 mt-2" />}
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
    <div className="flex flex-col h-full max-h-[calc(100vh-12rem)] p-4 sm:p-6 lg:p-8">
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.length === 0 && !loading ? (
                <div className="text-center text-muted-foreground pt-12">
                  <Bot className="mx-auto h-12 w-12" />
                  <h2 className="mt-4 text-xl font-semibold">AI Assistant</h2>
                  <p>Ask me anything! I remember our conversation.</p>
                </div>
              ) : (
                messages.map(renderMessage)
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
