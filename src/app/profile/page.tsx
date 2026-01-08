
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Loader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { BrainCircuit, LogOut, Save, ArrowLeft } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  email: z.string().email(),
  role: z.string().optional(),
  learningLevel: z.string().optional(),
  goals: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isProfileLoading, setProfileLoading] = useState(true);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      role: '',
      learningLevel: '',
      goals: '',
    },
  });

  useEffect(() => {
    async function fetchProfile() {
      setProfileLoading(true);
      try {
        const response = await fetch('/api/auth/profile');
        if (!response.ok) {
          throw new Error('Failed to fetch profile. Please log in.');
        }
        const profileData = await response.json();
        form.reset(profileData);
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message,
        });
        router.push('/login');
      } finally {
        setProfileLoading(false);
      }
    }
    fetchProfile();
  }, [form, router, toast]);

  const handleSignOut = async () => {
    await fetch('/api/auth/logout');
    router.push('/login');
  };

  const onSubmit = async (data: ProfileFormValues) => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to update profile.');
      }

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been saved successfully.',
      });
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Error updating profile',
        description: error.message,
      });
    } finally {
        setLoading(false);
    }
  };

  if (isProfileLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background has-radial-background items-center p-4">
      <header className="w-full max-w-4xl mx-auto py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
                <Link href="/"><ArrowLeft className="mr-2" /> Back to Home</Link>
            </Button>
        </div>
        <Button variant="ghost" onClick={handleSignOut}><LogOut className="mr-2" /> Sign Out</Button>
      </header>
       <main className="w-full max-w-4xl mx-auto py-8">
        <Card>
          <CardHeader className="text-center">
             <div className="flex items-center gap-2 mb-2 justify-center">
                <BrainCircuit className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-bold tracking-tight">Synapse AI</h1>
            </div>
            <CardTitle>Your Profile</CardTitle>
            <CardDescription>
              This information helps us tailor the AI's responses to you.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Your Name" />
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
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Your Email" disabled />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Role</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g., Software Engineer, Student" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="learningLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Learning Level</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g., Beginner, Intermediate, Advanced" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="goals"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Goals</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="What do you want to achieve with Synapse AI?"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                 <Button type="submit" disabled={loading}>
                    {loading ? <Loader className="mr-2 h-4 w-4"/> : <Save className="mr-2"/> }
                    {loading ? 'Saving...' : 'Save Profile'}
                 </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
       </main>
    </div>
  );
}
