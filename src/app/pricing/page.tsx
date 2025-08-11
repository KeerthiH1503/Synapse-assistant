
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BrainCircuit, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useWorkflow } from '@/context/workflow-context';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function PricingPage() {
  const { setIsPremium } = useWorkflow();
  const router = useRouter();
  const { toast } = useToast();
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi'>('card');

  const handleUpgrade = () => {
    setIsPremium(true);
    toast({
        title: 'Upgrade Successful!',
        description: 'Welcome to Premium. All features are now unlocked.',
    });
    router.push('/dashboard');
  }

  const freeFeatures = [
    "AI Assistant (10 queries/day)",
    "Code Generator",
    "Translator",
    "Symptom Checker",
    "Generate Study Notes",
    "Personalized Learning Path",
  ];

  const premiumFeatures = [
    "Everything in Free, plus:",
    "Unlimited AI Assistant Queries",
    "Advanced Code Documenter",
    "AI Presentation Generator",
    "Summarize Research Papers",
    "Market Analysis Reports",
    "AI Image Generation",
    "Project Report Assistant",
    "Job Application Assistant",
    "Priority Support",
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background has-radial-background">
       <header className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight">Synapse Assistant</h1>
        </Link>
         <Button asChild variant="ghost">
          <Link href="/dashboard">
            Dashboard
          </Link>
        </Button>
      </header>
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tight lg:text-5xl">Find the perfect plan</h2>
          <p className="max-w-2xl mx-auto mt-4 text-lg text-muted-foreground">
            Start for free and scale up as you need. Unlock powerful AI tools to supercharge your productivity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Free</CardTitle>
                    <CardDescription>For casual users and students to get a taste of our core features.</CardDescription>
                    <p className="text-4xl font-bold pt-4">$0 <span className="text-lg font-normal text-muted-foreground">/ month</span></p>
                </CardHeader>
                <CardContent className="space-y-3">
                    <ul className="space-y-2">
                        {freeFeatures.map(feature => (
                            <li key={feature} className="flex items-center gap-2">
                                <Check className="w-5 h-5 text-green-500" />
                                <span className="text-muted-foreground">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button asChild variant="outline" className="w-full">
                       <Link href="/dashboard">Get Started</Link>
                    </Button>
                </CardFooter>
            </Card>
            <Card className="border-primary border-2 relative">
                <div className="absolute top-0 -translate-y-1/2 w-full flex justify-center">
                    <div className="bg-primary text-primary-foreground text-sm font-semibold rounded-full px-4 py-1">Most Popular</div>
                </div>
                <CardHeader>
                    <CardTitle className="text-2xl">Premium</CardTitle>
                    <CardDescription>For professionals, developers, and power users who need unlimited access.</CardDescription>
                     <p className="text-4xl font-bold pt-4">$15 <span className="text-lg font-normal text-muted-foreground">/ month</span></p>
                </CardHeader>
                <CardContent className="space-y-3">
                     <ul className="space-y-2">
                        {premiumFeatures.map(feature => (
                            <li key={feature} className="flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-yellow-500" />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={() => setShowPaymentForm(true)}>
                       Upgrade to Premium
                    </Button>
                </CardFooter>
            </Card>
        </div>

        {showPaymentForm && (
            <div className="max-w-4xl mx-auto mt-12">
                 <Card>
                    <CardHeader>
                        <CardTitle>Complete Your Upgrade</CardTitle>
                        <CardDescription>Choose your payment method to unlock all premium features.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <RadioGroup defaultValue="card" value={paymentMethod} onValueChange={(value: 'card' | 'upi') => setPaymentMethod(value)} className="grid grid-cols-2 gap-4">
                            <div>
                                <RadioGroupItem value="card" id="card" className="peer sr-only" />
                                <Label
                                htmlFor="card"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                >
                                Credit/Debit Card
                                </Label>
                            </div>

                            <div>
                                <RadioGroupItem value="upi" id="upi" className="peer sr-only" />
                                <Label
                                htmlFor="upi"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                                >
                                UPI
                                </Label>
                            </div>
                        </RadioGroup>

                        {paymentMethod === 'card' ? (
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="cardNumber">Card Number</Label>
                                    <Input id="cardNumber" placeholder="0000 0000 0000 0000" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="expiry">Expiration Date</Label>
                                        <Input id="expiry" placeholder="MM / YY" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="cvc">CVC</Label>
                                        <Input id="cvc" placeholder="123" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                             <div className="space-y-2">
                                <Label htmlFor="upiId">UPI ID</Label>
                                <Input id="upiId" placeholder="yourname@bank" />
                             </div>
                        )}
                        
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={handleUpgrade}>Confirm Purchase</Button>
                    </CardFooter>
                </Card>
            </div>
        )}

      </main>
    </div>
  );
}
