
'use client';

import { useState, useEffect } from 'react';
import {
  GraduationCap,
  BrainCircuit,
  Code,
  Briefcase,
  Stethoscope,
  TrendingUp,
  Image,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const categories = [
  { id: 'General', icon: BrainCircuit },
  { id: 'Developers', icon: Code },
  { id: 'Students', icon: GraduationCap },
  { id: 'Engineering', icon: 'Wrench' }, // Placeholder for now
  { id: 'Career', icon: Briefcase },
  { id: 'Medical', icon: Stethoscope },
  { id: 'Business', icon: TrendingUp },
  { id: 'Creative', icon: Image },
  { id: 'Productivity', icon: FileText },
];

export default function HomePage() {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-background has-radial-background">
            <header className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                <BrainCircuit className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-bold tracking-tight">Synapse AI</h1>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild>
                        <Link href="/dashboard">Go to Dashboard</Link>
                    </Button>
                </div>
            </header>
            <main className="flex-1 flex items-center justify-center">
                <div className="text-center p-4 sm:p-6 lg:p-8">
                    <div className="max-w-4xl mx-auto">
                        <div className="p-4 bg-background/50 border rounded-full shadow-sm inline-block mb-6">
                            <BrainCircuit className="h-10 w-10 text-primary" />
                        </div>
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
                            The Universal Knowledge & Workflow Engine
                        </h1>
                        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
                           Welcome to Synapse AI. Your intelligent partner for a wide range of tasks. Explore our powerful suite of AI tools by heading to the dashboard.
                        </p>
                        <div className="mt-8">
                           <Button size="lg" asChild>
                               <Link href="/dashboard">Get Started</Link>
                           </Button>
                        </div>
                    </div>
                </div>
            </main>
             <footer className="container mx-auto px-4 py-4 text-center text-muted-foreground text-sm">
                © {currentYear} Synapse AI. All Rights Reserved. <Link href="/copyright" className="underline">Copyright & Terms</Link>
            </footer>
        </div>
    );
}
