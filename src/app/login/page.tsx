
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { BrainCircuit, LifeBuoy, CreditCard, BarChart } from 'lucide-react';
import { GoogleIcon } from '@/components/icons/google';
import { FacebookIcon } from '@/components/icons/facebook';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const handleAuthAction = () => {
    router.push('/dashboard');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAuthAction();
  };

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2 has-radial-background">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">Sign In</h1>
            <p className="text-balance text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/signup" className="underline">
                Create now
              </Link>
            </p>
          </div>
          <form onSubmit={handleSubmit}>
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
                    Forgot Password?
                  </Link>
                </div>
                <Input id="password" type="password" required />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="remember-me" />
                <Label htmlFor="remember-me" className="text-sm font-normal">Remember me</Label>
              </div>
              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </div>
          </form>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
            </div>
            <div className="grid gap-2">
              <Button variant="outline" className="w-full" onClick={handleAuthAction}>
                <GoogleIcon className="mr-2 h-5 w-5" />
                Continue with Google
              </Button>
              <Button variant="outline" className="w-full" onClick={handleAuthAction}>
                <FacebookIcon className="mr-2 h-5 w-5" />
                Continue with Facebook
              </Button>
            </div>
        </div>
      </div>
      <div className="hidden bg-primary/90 text-primary-foreground lg:flex lg:flex-col justify-between p-10">
        <div className="flex items-center gap-2">
            <BrainCircuit className="w-8 h-8" />
            <div className="font-semibold text-xl">Synapse Assistant</div>
        </div>
        <div className="space-y-8">
            <Card className="bg-background/20 border-0 text-primary-foreground">
                <CardHeader>
                    <CardTitle>Reach financial goals faster</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p>Use your Synapse card around the world with no hidden fees. Hold, transfer and spend money.</p>
                    <div className="bg-white/90 p-4 rounded-lg text-black">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-lg">Synapse</span>
                            <CreditCard className="w-6 h-6" />
                        </div>
                        <p className="font-mono text-sm tracking-widest">7812 2138 0823 XXXX</p>
                        <div className="flex justify-between items-end mt-2">
                            <p className="text-xs">Earnings</p>
                            <p className="font-bold text-lg">$350.40</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
             <div>
                <h3 className="text-2xl font-bold mb-2">Introducing new features</h3>
                <p className="text-primary-foreground/80">Analyzing previous trends ensures that businesses always make the right decision. And as the scale of the decision and it's impact magnifies...</p>
            </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
            <LifeBuoy className="w-5 h-5" />
            <span>Support</span>
        </div>
      </div>
    </div>
  )
}
