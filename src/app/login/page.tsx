
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GoogleIcon } from '@/components/icons/google';
import { FacebookIcon } from '@/components/icons/facebook';
import { BrainCircuit } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
             <div className="flex items-center justify-center gap-2 mb-4">
                <BrainCircuit className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-bold tracking-tight">Synapse Assistant</h1>
            </div>
            <h1 className="text-3xl font-bold">Sign in</h1>
            <p className="text-balance text-muted-foreground">
              Enter your email below to login to your account
            </p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="#"
                    className="ml-auto inline-block text-sm underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <Input id="password" type="password" required />
              </div>
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </div>
          </form>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                OR
                </span>
            </div>
          </div>
           <div className="grid grid-cols-2 gap-4">
               <Button variant="outline" onClick={() => router.push('/dashboard')}>
                 <GoogleIcon className="mr-2 h-4 w-4" />
                 Google
               </Button>
               <Button variant="outline" onClick={() => router.push('/dashboard')}>
                 <FacebookIcon className="mr-2 h-4 w-4" />
                 Facebook
               </Button>
           </div>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="underline">
              Create new
            </Link>
          </div>
        </div>
      </div>
      <div className="hidden bg-primary lg:flex lg:flex-col lg:items-center lg:justify-between p-12 text-white">
        <div className="text-center space-y-4 rounded-lg bg-black/20 p-8">
            <h2 className="text-3xl font-bold">Reach financial goals faster</h2>
            <p className="max-w-md">Use your Synapse Assistant around the world with no hidden fees.</p>
            <Button variant="secondary">Learn more</Button>
        </div>
        <div className="text-center space-y-2 rounded-lg bg-black/20 p-6">
            <h3 className="text-xl font-semibold">Introducing new features</h3>
            <p className="max-w-sm">Analyzing previous trends ensures that businesses always make the right decision.</p>
        </div>
      </div>
    </div>
  );
}
