
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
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
import { useAuth, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useUser } from '@/firebase/auth/use-user';
import { doc, setDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, `users/${user.uid}`);
  }, [user, firestore]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc<ProfileFormValues>(userDocRef);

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
    if (!isUserLoading && !user) {
        router.push('/login');
    }
    if (profileData) {
      form.reset({
        name: profileData.name || user?.displayName || '',
        email: profileData.email || user?.email || '',
        role: profileData.role || '',
        learningLevel: profileData.learningLevel || '',
        goals: profileData.goals || '',
      });
    } else if (user) {
        form.reset({
            name: user.displayName || '',
            email: user.email || '',
        });
    }
  }, [user, isUserLoading, profileData, form, router]);

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const onSubmit = async (data: ProfileFormValues) => {
    if (!userDocRef) {
        toast({ variant: 'destructive', title: 'Error', description: 'User not found.' });
        return;
    }
    setLoading(true);
    
    setDoc(userDocRef, data, { merge: true })
        .then(() => {
            toast({
                title: 'Profile Updated',
                description: 'Your profile has been saved successfully.',
            });
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'update',
                requestResourceData: data,
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setLoading(false);
        });
  };

  if (isUserLoading || isProfileLoading) {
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
