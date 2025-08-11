
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BrainCircuit, Check, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useWorkflow } from '@/context/workflow-context';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';


const freeFeatures = [
    'Access to General AI Assistant',
    'Code Generation (Basic)',
    'Study Notes Generation',
    'Text Translation',
    'Image Generation (10/month)',
    'Limited to standard AI models',
];

const premiumFeatures = [
    'Unlimited access to all tools',
    'Advanced AI models for higher quality results',
    'Market Analysis & Reporting',
    'AI Presentation Generation',
    'Personalized Learning Path Creation',
    'Resume Tailoring & Cover Letters',
    'Research Paper Summarization',
    'Priority Support',
];


export default function PricingPage() {
  const { setActiveTool, setIsPremium } = useWorkflow();
  const { toast } = useToast();
  const router = useRouter();
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const handleUpgrade = () => {
    setIsPremium(true);
    toast({
        title: 'Upgrade Successful!',
        description: 'You now have access to all Premium features.',
        variant: 'default',
    });
    router.push('/dashboard');
  }

  const handleDashboardReturn = () => {
    setActiveTool('dashboard');
    router.push('/dashboard');
  }

  return (
    <div className="flex flex-col min-h-screen bg-background has-radial-background">
      <header className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Synapse Assistant</h1>
        </div>
        <Button asChild variant="outline" onClick={handleDashboardReturn}>
            <Link href="#">Back to Dashboard</Link>
        </Button>
      </header>
      <main className="flex-1 container mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-bold tracking-tight">Find the perfect plan</h2>
            <p className="mt-4 text-lg text-muted-foreground">
                Start for free, then upgrade to unlock powerful AI tools that will supercharge your productivity and creativity.
            </p>
        </div>

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto items-start">
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Free</CardTitle>
                    <CardDescription>For individuals getting started with AI-powered productivity.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                    <p><span className="text-4xl font-bold">$0</span></p>
                    <ul className="space-y-2">
                        {freeFeatures.map((feature) => (
                            <li key={feature} className="flex items-center gap-2">
                                <Check className="w-5 h-5 text-green-500" />
                                <span className="text-muted-foreground">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button asChild variant="secondary" className="w-full" onClick={handleDashboardReturn}>
                        <Link href="#">Get Started</Link>
                    </Button>
                </CardFooter>
            </Card>

            <div className="space-y-8">
              <Card className="border-primary border-2 flex flex-col relative">
                  <div className="py-1 px-3 bg-primary text-primary-foreground text-xs font-semibold rounded-full absolute -top-4 self-center">Most Popular</div>
                  <CardHeader>
                      <CardTitle>Premium</CardTitle>
                      <CardDescription>For professionals & students who need unlimited access to our best tools.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                      <p><span className="text-4xl font-bold">$15</span><span className="text-muted-foreground"> / month</span></p>
                      <ul className="space-y-2">
                          {premiumFeatures.map((feature) => (
                              <li key={feature} className="flex items-center gap-2">
                                  <Check className="w-5 h-5 text-green-500" />
                                  <span>{feature}</span>
                              </li>
                          ))}
                      </ul>
                  </CardContent>
                  <CardFooter>
                      <Button className="w-full" onClick={() => setShowPaymentForm(true)} disabled={showPaymentForm}>Upgrade to Premium</Button>
                  </CardFooter>
              </Card>

              {showPaymentForm && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard />
                      Payment Details
                    </CardTitle>
                    <CardDescription>Enter your payment information to complete the upgrade.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <div>
                       <Label htmlFor="card-number">Card Number</Label>
                       <Input id="card-number" placeholder="0000 0000 0000 0000" />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="expiry">Expiration</Label>
                          <Input id="expiry" placeholder="MM/YY" />
                        </div>
                        <div>
                          <Label htmlFor="cvc">CVC</Label>
                          <Input id="cvc" placeholder="123" />
                        </div>
                     </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" onClick={handleUpgrade}>Confirm Purchase</Button>
                  </CardFooter>
                </Card>
              )}
            </div>
        </div>
      </main>
      <footer className="container mx-auto px-4 py-4 text-center text-muted-foreground text-sm">
        © {new Date().getFullYear()} Synapse Assistant. All Rights Reserved.
      </footer>
    </div>
  );
}
