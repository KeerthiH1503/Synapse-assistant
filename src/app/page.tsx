
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  Image,
  ClipboardList,
  HeartPulse,
  Languages,
  BookMarked,
  MessageSquareHeart,
  Search,
  LayoutGrid,
  ArrowRight,
  Home,
  Package,
  Heart,
  BriefcaseBusiness,
  GraduationCap as GraduationCapIcon,
  Sparkles,
  FlaskConical,
  User,
  Monitor,
  AlertTriangle,
  X,
  Inbox,
  User as UserIcon,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import ImageGenerator from '@/components/features/image-generator';
import JobAssistant from '@/components/features/job-assistant';
import SymptomChecker from '@/components/features/symptom-checker';
import Translator from '@/components/features/translator';
import { WorkflowProvider, useWorkflow } from '@/context/workflow-context';
import CodeDocumenter from '@/components/features/code-documenter';
import Feedback from '@/components/features/feedback';
import Link from 'next/link';
import { 
  SidebarProvider, 
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser } from '@/firebase';
import { Loader } from '@/components/ui/loader';


export type Tool =
  | 'medical-summary'
  | 'medical-education'
  | 'business-analysis'
  | 'student-notes'
  | 'student-path'
  | 'code-generator'
  | 'general-assistant'
  | 'engineering-project-ideas'
  | 'image-generator'
  | 'job-assistant'
  | 'symptom-checker'
  | 'translator'
  | 'code-documenter'
  | 'feedback'
  | 'welcome'
  | 'search';

export type Category = 'General' | 'Students' | 'Developers' | 'Engineering' | 'Career' | 'Business' | 'Creative' | 'Medical' | 'Productivity';

const toolConfig: Array<{id: Tool, title: string, description: string, icon: React.ElementType, category: Category}> = [
    {
        id: 'general-assistant',
        title: 'AI Assistant',
        description: 'Get instant answers to any question.',
        icon: Bot,
        category: 'General',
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

const categoryIcons: Record<Category, React.ElementType> = {
    'General': Package,
    'Developers': Monitor,
    'Productivity': Briefcase,
    'Medical': Heart,
    'Business': BriefcaseBusiness,
    'Students': GraduationCapIcon,
    'Creative': Sparkles,
    'Engineering': FlaskConical,
    'Career': User,
}


const ToolCard = ({ tool, onSelect }: { tool: (typeof toolConfig)[0], onSelect: (tool: Tool) => void }) => (
    <Card
        onClick={() => onSelect(tool.id)}
        className="cursor-pointer group relative flex flex-col justify-between overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 hover:border-primary"
    >
        <CardHeader>
             <div className="mb-2 flex justify-center">
                <div className="p-3 bg-primary/10 rounded-full">
                   <tool.icon className="h-6 w-6 text-primary transition-transform group-hover:scale-125" />
                </div>
            </div>
            <CardTitle className="text-center text-md">{tool.title}</CardTitle>
            <CardDescription className="text-center pt-1 text-xs">{tool.description}</CardDescription>
        </CardHeader>
        <CardFooter className="p-2 justify-center">
             <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                <ArrowRight className="h-5 w-5 text-primary" />
            </div>
        </CardFooter>
    </Card>
);

function WelcomeContent() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-3xl text-center">
        <BrainCircuit className="mx-auto h-16 w-16 text-primary" />
        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
          Welcome to Synapse AI
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Your universal knowledge and workflow engine. Synapse AI integrates a powerful suite of tools to streamline your tasks in business, education, development, and more. Explore the sidebar to discover how our AI can assist you.
        </p>
      </div>
    </div>
  );
}

function CategoryContent({ category, onToolSelect }: { category: Category, onToolSelect: (tool: Tool) => void }) {
  const filteredTools = useMemo(() => {
    return toolConfig.filter(tool => tool.category === category);
  }, [category]);
  
  return (
    <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8 animate-in fade-in-50 duration-300">
      <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{category} Tools</h2>
            <p className="text-muted-foreground mt-1">
                Select a tool to get started.
            </p>
          </div>
      </div>
      
       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onSelect={onToolSelect} />
          ))}
       </div>
    </div>
  );
}

function ApiKeyWarning() {
    const [isVisible, setIsVisible] = useState(false);
    
    useEffect(() => {
        if (process.env.NEXT_PUBLIC_SHOW_BANNER_API_KEY_MISSING === "true") {
            setIsVisible(true);
        }
    }, []);

    if (!isVisible) return null;

    return (
        <div className="p-4">
            <Alert variant="destructive" className="relative">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Configuration Error: API Key is Missing</AlertTitle>
                <AlertDescription>
                    The application cannot connect to the AI service. Please add your `GEMINI_API_KEY` to the `.env` file and restart the server to use the AI features.
                </AlertDescription>
                <button onClick={() => setIsVisible(false)} className="absolute top-2 right-2 text-destructive/70 hover:text-destructive">
                    <X className="h-5 w-5" />
                </button>
            </Alert>
        </div>
    )
}


function AppContent() {
  const { activeTool, setActiveTool } = useWorkflow();
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const isMobile = useIsMobile();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    // This effect handles redirection based on auth state.
    // It runs only after the initial loading is complete.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  const handleCategorySelect = (category: Category) => {
    setActiveCategory(category);
    setActiveTool('welcome'); // Use 'welcome' as a placeholder for category view
    setSearchQuery('');
  };
  
  const handleShowWelcome = () => {
    setActiveTool('welcome');
    setActiveCategory(null);
    setSearchQuery('');
  };
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query) {
      setActiveTool('search');
      setActiveCategory(null);
    } else {
      handleShowWelcome();
    }
  };

  const handleBackClick = () => {
    // If a tool is active, go back to its category
    if (activeTool !== 'welcome' && activeTool !== 'search') {
      const tool = toolConfig.find(t => t.id === activeTool);
      if (tool) {
        handleCategorySelect(tool.category);
      } else {
        handleShowWelcome(); // Fallback
      }
    } 
    // If a category is active (or search), go back to welcome
    else {
      handleShowWelcome();
    }
  };


  const searchedTools = useMemo(() => {
    if (!searchQuery) return [];
    return toolConfig.filter(tool =>
        tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const renderTool = () => {
    if (activeTool === 'search') {
        return (
            <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8 animate-in fade-in-50 duration-300">
                <h2 className="text-3xl font-bold tracking-tight">Search Results for "{searchQuery}"</h2>
                {searchedTools.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {searchedTools.map((tool) => (
                            <ToolCard key={tool.id} tool={tool} onSelect={setActiveTool} />
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">No tools found matching your search.</p>
                )}
            </div>
        );
    }

    if (activeTool !== 'welcome') {
        switch (activeTool) {
            case 'medical-summary': return <MedicalSummary />;
            case 'medical-education': return <MedicalEducation />;
            case 'business-analysis': return <BusinessAnalysis />;
            case 'student-notes': return <StudentNotes />;
            case 'student-path': return <StudentPath />;
            case 'code-generator': return <CodeGenerator />;
            case 'engineering-project-ideas': return <EngineeringProjectIdeas />;
            case 'image-generator': return <ImageGenerator />;
            case 'job-assistant': return <JobAssistant />;
            case 'symptom-checker': return <SymptomChecker />;
            case 'translator': return <Translator />;
            case 'code-documenter': return <CodeDocumenter />;
            case 'feedback': return <Feedback />;
            case 'general-assistant': return <GeneralAssistant />;
            default: break;
        }
    }

    if (activeCategory) {
        return <CategoryContent category={activeCategory} onToolSelect={setActiveTool} />;
    }
    
    return <WelcomeContent />;
  };
  
  const handleToolSelect = (toolId: Tool) => {
    const tool = toolConfig.find(t => t.id === toolId);
    if (tool) {
        setActiveCategory(tool.category);
    }
    setActiveTool(toolId);
  };

  const categories = useMemo(() => {
      const allCategories: Category[] = ['General', 'Students', 'Developers', 'Engineering', 'Career', 'Business', 'Creative', 'Medical', 'Productivity'];
      return allCategories;
  }, []);

  const isToolActive = activeTool !== 'welcome' && activeTool !== 'search';

  // While checking auth state, show a full-screen loader.
  // This prevents the main UI from rendering before the redirect can happen.
  if (isUserLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader />
      </div>
    );
  }

  // If loading is done and there's still no user, the redirect is in progress.
  // Render nothing or a minimal loader to prevent the main UI from flashing.
  if (!user) {
    return (
        <div className="flex h-screen items-center justify-center">
            <Loader />
        </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
            <Button variant="ghost" className="p-2 justify-start h-auto" onClick={handleShowWelcome} asChild>
              <Link href="/">
                <div className="flex items-center gap-2">
                    <BrainCircuit className="w-6 h-6 text-primary" />
                    <span className="text-md font-bold tracking-tight">Synapse AI</span>
                </div>
             </Link>
          </Button>
        </SidebarHeader>
        <SidebarContent>
            <div className="p-2">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search tools..."
                        className="w-full pl-10"
                        value={searchQuery}
                        onChange={handleSearchChange}
                    />
                </div>
            </div>
            <SidebarMenu>
                 <SidebarMenuItem>
                    <SidebarMenuButton 
                        onClick={handleShowWelcome}
                        isActive={!activeCategory && activeTool === 'welcome'}
                        className="justify-start gap-2"
                    >
                        <Home />
                        <span>Home</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 {categories.map((category) => {
                    const Icon = categoryIcons[category] || Package;
                    return (
                        <SidebarMenuItem key={category}>
                            <SidebarMenuButton 
                                onClick={() => handleCategorySelect(category)} 
                                isActive={activeCategory === category && activeTool === 'welcome'}
                                className="justify-start gap-2"
                            >
                                <Icon />
                                <span>{category}</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    )
                 })}
            </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            {user && (
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild className="justify-start gap-2">
                            <Link href="/profile"><UserIcon /><span>Profile</span></Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            )}
            <div className="text-center text-muted-foreground text-xs p-4 group-data-[collapsible=icon]:hidden">
                © {currentYear} Synapse AI. All Rights Reserved. <br/> <Link href="/copyright" className="underline">Copyright & Terms</Link>
            </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col min-h-screen has-radial-background">
          <OmniHeader isMobile={isMobile} isToolActive={isToolActive || !!activeCategory} onBackClick={handleBackClick}>
             {isMobile && <SidebarTrigger />}
          </OmniHeader>
          <ApiKeyWarning />
          <main className="flex-1 flex flex-col">{renderTool()}</main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function HomePage() {
  return (
    <WorkflowProvider>
        <AppContent />
    </WorkflowProvider>
  )
}

    