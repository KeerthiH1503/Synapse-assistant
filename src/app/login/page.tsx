
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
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
import { useToast } from '@/hooks/use-toast';
import { BrainCircuit, LogIn } from 'lucide-react';
import { Loader } from '@/components/ui/loader';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters long.'),
});

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.9-4.73 1.9-3.87 0-7-3.13-7-7s3.13-7 7-7c1.73 0 3.26.58 4.34 1.6l2.05-2.05C18.41 1.23 15.65 0 12.48 0 5.88 0 .01 5.88.01 12.48s5.87 12.48 12.47 12.48c6.99 0 12-4.92 12-12.28 0-.8-.08-1.57-.2-2.32H12.48z" />
    </svg>
);


export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleAuthError = (error: any) => {
     let errorMessage = 'An unknown error occurred.';
     let errorTitle = 'Login Failed';

      if (error.code) {
        switch (error.code) {
          case 'auth/invalid-email':
            errorMessage = 'The email address is not valid. Please check and try again.';
            break;
          case 'auth/user-disabled':
            errorMessage = 'This user account has been disabled by an administrator.';
            break;
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
             errorMessage = 'Invalid email or password. Please check your credentials and try again.';
            break;
          case 'auth/popup-closed-by-user':
              errorMessage = 'Sign-in cancelled. The Google Sign-In popup was closed before authentication could complete.';
              break;
          case 'auth/cancelled-popup-request':
              return; // Do not show a toast for this case, as it's a normal user action.
          case 'auth/popup-blocked-by-browser':
              errorTitle = 'Popup Blocked';
              errorMessage = 'The sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
              break;
          case 'auth/unauthorized-domain':
              errorTitle = 'Configuration Error';
              errorMessage = 'This domain is not authorized for OAuth operations. Please add this domain to the list of authorized domains in your Firebase project settings.';
              break;
          default:
            errorMessage = `An unexpected error occurred: ${error.message}`;
            console.error('Firebase Auth Error:', error);
        }
      }
      toast({
        variant: 'destructive',
        title: errorTitle,
        description: errorMessage,
      });
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, values.email, values.password);
      router.push('/dashboard');
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
    } catch (error: any) {
        handleAuthError(error);
    } finally {
        setGoogleLoading(false);
    }
  }
  
  if (authLoading || user) {
     return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="flex items-center gap-4 mb-8">
         <BrainCircuit className="w-12 h-12 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Synapse Assistant</h1>
             <p className="text-muted-foreground">Sign in to access your dashboard</p>
          </div>
      </div>
      <Card className="w-full max-w-sm">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Welcome Back</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex-col gap-4">
              <Button type="submit" disabled={loading || googleLoading} className="w-full">
                {loading ? <Loader className="h-4 w-4" /> : <LogIn />}
                Sign In with Email
              </Button>
               <div className="flex items-center w-full">
                    <Separator className="flex-1" />
                    <span className="px-4 text-xs text-muted-foreground">OR</span>
                    <Separator className="flex-1" />
                </div>
                 <Button variant="outline" type="button" onClick={handleGoogleSignIn} disabled={googleLoading || loading} className="w-full">
                    {googleLoading ? <Loader className="h-4 w-4" /> : <GoogleIcon className="w-4 h-4"/>}
                    Sign in with Google
                 </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
