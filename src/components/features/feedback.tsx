
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send } from 'lucide-react';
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
import { useState, useEffect } from 'react';
import { Loader } from '../ui/loader';

const formSchema = z.object({
  name: z.string().min(2, 'Please enter your name.'),
  email: z.string().email('Please enter a valid email address.'),
  feedback: z.string().min(10, 'Please provide more detailed feedback.'),
});

export default function Feedback() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', feedback: '' },
  });
  
  useEffect(() => {
    // Attempt to pre-fill form from user data if they are logged in
    async function fetchProfile() {
      try {
        const response = await fetch('/api/auth/profile');
        if (response.ok) {
            const profileData = await response.json();
            form.setValue('name', profileData.name || '');
            form.setValue('email', profileData.email || '');
        }
      } catch (error) {
        // It's okay if this fails, just means user isn't logged in
        console.log("Not logged in, can't pre-fill feedback form.");
      }
    }
    fetchProfile();
  }, [form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'An unexpected error occurred.');
      }
      
      setSubmitted(true);
      toast({
        title: 'Feedback Submitted',
        description: "Thank you for your feedback!",
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Submitting Feedback',
        description: error.message || 'An unexpected error occurred.',
      });
    }
    setLoading(false);
  }
  
  if (submitted) {
    return (
        <div className="space-y-6  p-4 sm:p-6 lg:p-8">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Thank You!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Your feedback has been sent successfully. We appreciate you taking the time to help us improve.</p>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => { setSubmitted(false); form.reset(); }}>Submit another</Button>
                </CardFooter>
            </Card>
        </div>
    );
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      form.handleSubmit(onSubmit)();
    }
  };


  return (
    <div className="space-y-6  p-4 sm:p-6 lg:p-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Send Feedback</CardTitle>
          <CardDescription>
            Have a suggestion or found a bug? Let us know! We appreciate your feedback.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                 />
                 <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Email</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., jane.doe@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                 />
              </div>
              <FormField
                  control={form.control}
                  name="feedback"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Feedback</FormLabel>
                      <FormControl>
                        <Textarea 
                            placeholder="I think it would be great if..." 
                            rows={6}
                            {...field}
                            onKeyDown={handleKeyDown}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader className="mr-2 h-4 w-4" /> : <Send className="mr-2" />}
                {loading ? 'Submitting...' : 'Send Feedback'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
