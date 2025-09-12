
'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Briefcase,
  GraduationCap,
  Stethoscope,
  FileText,
  TrendingUp,
  NotebookText,
  BrainCircuit,
  Code,
  Bot,
  Wrench,
  Presentation,
  Image,
  ClipboardList,
  HeartPulse,
  Languages,
  FilePen,
  BookMarked,
  MessageSquareHeart,
  Search,
  Star,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
  | 'dashboard';

const toolConfig = [
    {
        id: 'general-assistant',
        title: 'AI Assistant',
        description: 'Get instant answers to any question.',
        icon: Bot,
        category: 'General',
        featured: true,
    },
    {
        id: 'feedback',
        title: 'Send Feedback',
        description: 'Help us improve by sharing your thoughts.',
        icon: MessageSquareHeart,
        category: 'General',
    },
    {
        id: 'code-generator',
        title: 'Code Generator',
        description: 'Generate code snippets in any language.',
        icon: Code,
        category: 'Developers',
    },
    {
        id: 'code-documenter',
        title: 'Code Documenter',
        description: 'Automatically create documentation for your code.',
        icon: BookMarked,
        category: 'Developers',
    },
    {
        id: 'presentation-generator',
        title: 'Presentation Generator',
        description: 'Create engaging presentations from a single prompt.',
        icon: Presentation,
        category: 'Productivity',
        featured: true,
    },
    {
        id: 'translator',
        title: 'Language Translator',
        description: 'Translate text and learn with grammar explanations.',
        icon: Languages,
        category: 'Productivity',
    },
    {
        id: 'medical-summary',
        title: 'Summarize Documents',
        description: 'Extract key insights from research papers and reports.',
        icon: FileText,
        category: 'Productivity',
        featured: true,
    },
    {
        id: 'symptom-checker',
        title: 'Symptom Checker',
        description: 'Get a preliminary AI analysis of medical symptoms.',
        icon: HeartPulse,
        category: 'Medical',
    },
    {
        id: 'medical-education',
        title: 'Patient Education',
        description: 'Generate patient-friendly materials about medical topics.',
        icon: Stethoscope,
        category: 'Medical',
    },
    {
        id: 'business-analysis',
        title: 'Market Analysis',
        description: 'Analyze market data to find trends and opportunities.',
        icon: TrendingUp,
        category: 'Business',
    },
    {
        id: 'project-report',
        title: 'Generate Project Report',
        description: 'Fill a report template with your project details.',
        icon: FilePen,
        category: 'Students',
    },
    {
        id: 'student-notes',
        title: 'Generate Study Notes',
        description: 'Turn your lecture transcripts into concise study notes.',
        icon: NotebookText,
        category: 'Students',
    },
    {
        id: 'student-path',
        title: 'Personalized Learning Path',
        description: 'Create a custom, step-by-step learning plan.',
        icon: GraduationCap,
        category: 'Students',
    },
    {
        id: 'image-generator',
        title: 'Image Generator',
        description: 'Create unique images from text descriptions.',
        icon: Image,
        category: 'Creative',
    },
    {
        id: 'engineering-project-ideas',
        title: 'Engineering Project Ideas',
        description: 'Get detailed project roadmaps for your field.',
        icon: Wrench,
        category: 'Engineering',
    },
    {
        id: 'job-assistant',
        title: 'Job Application Assistant',
        description: 'Tailor your resume and write cover letters.',
        icon: ClipboardList,
        category: 'Career',
    },
];

const categories = [
  'Developers',
  'Students',
  'Engineering',
  'Career',
  'Medical',
  'Business',
  'Creative',
  'Productivity',
  'General',
];

const ToolCard = ({ tool, onSelect }: { tool: (typeof toolConfig)[0], onSelect: (tool: (typeof toolConfig)[0]) => void }) => (
    <Card
        onClick={() => onSelect(tool)}
        className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all group"
    >
        <CardHeader className="flex flex-row items-start gap-4">
            <tool.icon className="h-8 w-8 text-primary flex-shrink-0 mt-1 transition-transform group-hover:scale-110" />
            <div className="flex-1">
                <CardTitle className="text-base">{tool.title}</CardTitle>
                <CardDescription className="pt-1 text-xs">{tool.description}</CardDescription>
            </div>
        </CardHeader>
    </Card>
);

function Dashboard() {
  const { setActiveTool } = useWorkflow();
  const [searchQuery, setSearchQuery] = useState('');

  const featuredTools = useMemo(() => toolConfig.filter(tool => tool.featured), []);
  const filteredTools = useMemo(() => {
    if (!searchQuery) return toolConfig.filter(tool => !tool.featured);
    return toolConfig.filter(tool =>
        (tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
         tool.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [searchQuery]);

  const groupedTools = useMemo(() => {
    if (searchQuery) return {}; // No grouping when searching
    return filteredTools.reduce((acc, tool) => {
        if (!acc[tool.category]) {
            acc[tool.category] = [];
        }
        acc[tool.category].push(tool);
        return acc;
    }, {} as Record<string, typeof toolConfig>);
  }, [filteredTools, searchQuery]);

  const handleToolSelect = (tool: (typeof toolConfig)[0]) => {
    setActiveTool(tool.id as Tool);
  }
  
  return (
    <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground mt-1">
                Your universal knowledge and workflow engine.
            </p>
          </div>
          <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input 
                placeholder="Search tools..."
                className="w-full sm:w-64 pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
             />
          </div>
      </div>
      
      {searchQuery ? (
         <div className="space-y-4">
            <h3 className="text-xl font-semibold tracking-tight">Search Results</h3>
             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} onSelect={handleToolSelect} />
                ))}
             </div>
             {filteredTools.length === 0 && (
                <p className="text-muted-foreground text-center py-8">No tools found for "{searchQuery}"</p>
             )}
         </div>
      ) : (
        <>
            <div className="space-y-4">
                <h3 className="text-xl font-semibold tracking-tight flex items-center gap-2"><Star className="text-yellow-500 fill-yellow-400" /> Featured Tools</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredTools.map((tool) => (
                        <ToolCard key={tool.id} tool={tool} onSelect={handleToolSelect} />
                    ))}
                </div>
            </div>

            {categories.map((category) => {
                const toolsInCategory = groupedTools[category];
                if (!toolsInCategory || toolsInCategory.length === 0) return null;
                return (
                    <div className="space-y-4" key={category}>
                        <h3 className="text-xl font-semibold tracking-tight pt-4">{category}</h3>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {toolsInCategory.map((tool) => (
                                <ToolCard key={tool.id} tool={tool} onSelect={handleToolSelect} />
                            ))}
                        </div>
                    </div>
                )
            })}
        </>
      )}

    </div>
  );
}


function AppContent() {
  const { activeTool } = useWorkflow();
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);
  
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
       <div className="has-radial-background flex-1 flex flex-col">
         <OmniHeader />
         <main className="flex-1">{renderTool()}</main>
         <footer className="container mx-auto px-4 py-4 text-center text-muted-foreground text-sm">
          © {currentYear} Synapse AI. All Rights Reserved. | <Link href="/copyright" className="underline">Copyright & Terms</Link>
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

    