
'use client';

import { useForm, ValidationError } from '@formspree/react';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '../ui/label';
import { useState } from 'react';

export default function Feedback() {
  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID;
  const [state, handleSubmit] = useForm(formspreeId || "mvoeynne");
  const [feedback, setFeedback] = useState('');

  if (!formspreeId) {
    return (
      <div className="space-y-6  p-4 sm:p-6 lg:p-8">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Configuration Error</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>The feedback form is not configured. Please set the <code>NEXT_PUBLIC_FORMSPREE_ID</code> in your <code>.env</code> file.</p>
                </CardContent>
            </Card>
        </div>
    )
  }

  if (state.succeeded) {
    return (
        <div className="space-y-6  p-4 sm:p-6 lg:p-8">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Thank You!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Your feedback has been sent successfully. We appreciate you taking the time to help us improve.</p>
                </CardContent>
            </Card>
        </div>
    );
  }
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit(e);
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
        <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="name">Your Name</Label>
                    <Input id="name" type="text" name="name" placeholder="e.g., Jane Doe" />
                    <ValidationError prefix="Name" field="name" errors={state.errors} className="text-sm font-medium text-destructive" />
                 </div>
                 <div>
                    <Label htmlFor="email">Your Email</Label>
                    <Input id="email" type="email" name="email" placeholder="e.g., jane.doe@example.com" />
                    <ValidationError prefix="Email" field="email" errors={state.errors} className="text-sm font-medium text-destructive" />
                 </div>
              </div>
              <div>
                <Label htmlFor="feedback">Your Feedback</Label>
                    <Textarea 
                        id="feedback" 
                        name="feedback" 
                        placeholder="I think it would be great if..." 
                        rows={6}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                <ValidationError prefix="Feedback" field="feedback" errors={state.errors} className="text-sm font-medium text-destructive" />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={state.submitting}>
                <Send className="mr-2" />
                Send Feedback
              </Button>
            </CardFooter>
          </form>
      </Card>
    </div>
  );
}
