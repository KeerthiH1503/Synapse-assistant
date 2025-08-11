
'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  GraduationCap,
  Stethoscope,
  FileText,
  Lightbulb,
  TrendingUp,
  NotebookText,
  BookOpen,
  BrainCircuit,
  Code,
  Bot,
  FlaskConical,
  Wrench,
  Presentation,
  Image,
  ClipboardList,
  HeartPulse,
  Languages,
  FilePen,
  LayoutGrid,
  BookMarked,
  MessageSquareHeart,
  Sparkles,
  Zap,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


import { OmniHeader } from '@/components/omni-header';
import MedicalSummary from '@/components/features/medical-summary';
import MedicalEducation from '@/components/features/medical-education';
import BusinessAnalysis from '@/components/features/business-analysis';
import StudentNotes from '@/components/features/student-notes';
import StudentPath from '@/components/features/student-path';
import CodeGenerator from '@/components/features/code-generator';
import GeneralAssistant from '@/components/features/general-assistant';
import EngineeringProjectIdeas from '@/components/features/engineering-project-ideas';
import PresentationGenerator from '@/components/features/presentation-generator';
import ImageGenerator from '@/components/features/image-generator';
import JobAssistant from '@/components/features/job-assistant';
import SymptomChecker from '@/components/features/symptom-checker';
import Translator from '@/components/features/translator';
import ProjectReport from '@/components/features/project-report';
import { WorkflowProvider, useWorkflow } from '@/context/workflow-context';
import CodeDocumenter from '@/components/features/code-documenter';
import Feedback from '@/components/features/feedback';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';


export type Tool =
  | 'medical-summary'
  | 'medical-education'
  | 'business-analysis'
  | 'student-notes'
  | 'student-path'
  | 'code-generator'
  | 'general-assistant'
  | 'engineering-project-ideas'
  | 'presentation-generator'
  | 'image-generator'
  | 'job-assistant'
  | 'symptom-checker'
  | 'translator'
  | 'project-report'
  | 'code-documenter'
  | 'feedback'
  | 'dashboard'
  | 'pricing';

const toolConfig = [
    {
        id: 'general-assistant',
        title: 'AI Assistant',
        description: 'Your general-purpose AI for any question.',
        icon: Bot,
        category: 'General',
        premium: false,
    },
    {
        id: 'feedback',
        title: 'Send Feedback',
        description: 'Share your thoughts and suggestions.',
        icon: MessageSquareHeart,
        category: 'General',
        premium: false,
    },
    {
        id: 'code-generator',
        title: 'Code Generator',
        description: 'Generate code snippets in any language.',
        icon: Code,
        category: 'Developers',
        premium: false,
    },
    {
        id: 'code-documenter',
        title: 'Code Documenter',
        description: 'Generate documentation for your code.',
        icon: BookMarked,
        category: 'Developers',
        premium: true,
    },
    {
        id: 'presentation-generator',
        title: 'Presentation Generator',
        description: 'Create stunning presentations with AI.',
        icon: Presentation,
        category: 'Productivity',
        premium: true,
    },
    {
        id: 'translator',
        title: 'Translator',
        description: 'Translate text and get explanations.',
        icon: Languages,
        category: 'Productivity',
        premium: false,
    },
    {
        id: 'medical-summary',
        title: 'Summarize Papers',
        description: 'Let an expert AI summarize research papers and reports for you.',
        icon: FileText,
        category: 'Productivity',
        premium: true,
    },
    {
        id: 'symptom-checker',
        title: 'Symptom Checker',
        description: 'Get preliminary analysis of symptoms.',
        icon: HeartPulse,
        category: 'Medical',
        premium: true,
    },
    {
        id: 'medical-education',
        title: 'Patient Education',
        description: 'Generate patient-friendly materials.',
        icon: Stethoscope,
        category: 'Medical',
        premium: true,
    },
    {
        id: 'business-analysis',
        title: 'Market Analysis',
        description: 'Analyze market trends and data.',
        icon: TrendingUp,
        category: 'Business',
        premium: true,
    },
    {
        id: 'project-report',
        title: 'Project Report',
        description: 'Generate reports from a template.',
        icon: FilePen,
        category: 'Students',
        premium: true,
    },
    {
        id: 'student-notes',
        title: 'Generate Notes',
        description: 'Create study notes from lectures.',
        icon: NotebookText,
        category: 'Students',
        premium: false,
    },
    {
        id: 'student-path',
        title: 'Learning Path',
        description: 'Create a personalized learning plan.',
        icon: GraduationCap,
        category: 'Students',
        premium: true,
    },
    {
        id: 'image-generator',
        title: 'Image Generator',
        description: 'Create images from text descriptions.',
        icon: Image,
        category: 'Creative',
        premium: false,
    },
    {
        id: 'engineering-project-ideas',
        title: 'Project Ideas',
        description: 'Get project ideas for your field.',
        icon: Wrench,
        category: 'Engineering',
        premium: true,
    },
    {
        id: 'job-assistant',
        title: 'Job Assistant',
        description: 'Tailor resumes and cover letters.',
        icon: ClipboardList,
        category: 'Career',
        premium: true,
    },
];

const categories = [
  'General',
  'Developers',
  'Students',
  'Engineering',
  'Career',
  'Medical',
  'Business',
  'Creative',
  'Productivity',
];


function Dashboard() {
  const { setActiveTool, activeCategory, setActiveCategory, isPremium } = useWorkflow();
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const router = useRouter();

  const handleToolSelect = (tool: (typeof toolConfig)[0]) => {
    if (tool.premium && !isPremium) {
        setShowUpgradeDialog(true);
    } else {
        setActiveCategory(tool.category);
        setActiveTool(tool.id as Tool);
    }
  }
  
  const handleUpgradeClick = () => {
    setShowUpgradeDialog(false);
    router.push('/pricing');
  }

  return (
    <>
    <div className="flex-1 space-y-8 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Here are the tools to power your workflow. Select a category to get started.
          </p>
        </div>
      </div>

      <Tabs 
        defaultValue={activeCategory} 
        value={activeCategory} 
        onValueChange={setActiveCategory} 
        className="space-y-4"
      >
        <TabsList>
          {categories.map((category) => (
            <TabsTrigger value={category} key={category}>
              {category}
            </TabsTrigger>
          ))}
        </TabsList>
        {categories.map((category) => (
          <TabsContent value={category} key={category} className="space-y-4">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {toolConfig
                .filter((tool) => tool.category === category)
                .map((tool) => (
                  <Card
                    key={tool.id}
                    onClick={() => handleToolSelect(tool)}
                    className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-shadow"
                  >
                    <CardHeader className="flex flex-row items-start gap-4">
                      <tool.icon className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <CardTitle className="flex items-center justify-between">
                            <span>{tool.title}</span>
                            {tool.premium && (
                                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800">
                                    <Sparkles className="h-3 w-3 mr-1" />
                                    Premium
                                </Badge>
                            )}
                        </CardTitle>
                        <CardDescription className="pt-1">{tool.description}</CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
    <AlertDialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
                <Zap className="text-yellow-500" />
                Upgrade to Premium
            </AlertDialogTitle>
            <AlertDialogDescription>
                Unlock this feature and get access to all advanced tools, higher limits, and priority support. Supercharge your workflow with Synapse Assistant Premium.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUpgradeClick}>
                Upgrade Now
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}


function AppContent() {
  const { activeTool } = useWorkflow();
  const router = useRouter();

  useEffect(() => {
    if (activeTool === 'pricing') {
      router.push('/pricing');
    }
  }, [activeTool, router]);
  
  const renderTool = () => {
    switch (activeTool) {
      case 'medical-summary':
        return <MedicalSummary />;
      case 'medical-education':
        return <MedicalEducation />;
      case 'business-analysis':
        return <BusinessAnalysis />;
      case 'student-notes':
        return <StudentNotes />;
      case 'student-path':
        return <StudentPath />;
      case 'code-generator':
        return <CodeGenerator />;
      case 'engineering-project-ideas':
        return <EngineeringProjectIdeas />;
      case 'presentation-generator':
        return <PresentationGenerator />;
      case 'image-generator':
        return <ImageGenerator />;
      case 'job-assistant':
        return <JobAssistant />;
      case 'symptom-checker':
        return <SymptomChecker />;
      case 'translator':
        return <Translator />;
      case 'project-report':
        return <ProjectReport />;
      case 'code-documenter':
        return <CodeDocumenter />;
      case 'feedback':
        return <Feedback />;
      case 'general-assistant':
        return <GeneralAssistant />;
      case 'dashboard':
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
       <div className="has-radial-background">
         <OmniHeader showHomeButton={activeTool !== 'dashboard'} />
         <main className="flex-1">{renderTool()}</main>
         <footer className="container mx-auto px-4 py-4 text-center text-muted-foreground text-sm">
          © {new Date().getFullYear()} Synapse Assistant. All Rights Reserved. | <Link href="/copyright" className="underline">Copyright & Terms</Link>
        </footer>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <WorkflowProvider>
      <AppContent />
    </WorkflowProvider>
  )
}
