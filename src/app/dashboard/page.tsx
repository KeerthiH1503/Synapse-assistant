'use client';

import { useState } from 'react';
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
} from 'lucide-react';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { OmniHeader } from '@/components/omni-header';
import WelcomeSplash from '@/components/features/welcome-splash';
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


export type Tool =
  | 'welcome'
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
  | 'project-report';

function AppContent() {
  const { activeTool, setActiveTool } = useWorkflow();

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
      case 'general-assistant':
        return <GeneralAssistant />;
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
      default:
        return <WelcomeSplash />;
    }
  };

  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <BrainCircuit className="w-8 h-8 text-primary" />
            <div className="flex flex-col">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Synapse
              </h2>
              <p className="text-xs text-muted-foreground">Assistant</p>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarGroup>
              <SidebarGroupLabel>General</SidebarGroupLabel>
               <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('general-assistant')}
                  isActive={activeTool === 'general-assistant'}
                  tooltip="AI Assistant"
                >
                  <Bot />
                  <span>AI Assistant</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>
            
            <SidebarGroup>
              <SidebarGroupLabel>Developers</SidebarGroupLabel>
               <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('code-generator')}
                  isActive={activeTool === 'code-generator'}
                  tooltip="Generate Code"
                >
                  <Code />
                  <span>Code Generator</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>
            
            <SidebarGroup>
              <SidebarGroupLabel>Productivity</SidebarGroupLabel>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('presentation-generator')}
                  isActive={activeTool === 'presentation-generator'}
                  tooltip="Generate Presentation Outline"
                >
                  <Presentation />
                  <span>Presentation Outline</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('translator')}
                  isActive={activeTool === 'translator'}
                  tooltip="Translate Text"
                >
                  <Languages />
                  <span>Translator</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Research</SidebarGroupLabel>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('medical-summary')}
                  isActive={activeTool === 'medical-summary'}
                  tooltip="Summarize Research Papers"
                >
                  <FileText />
                  <span>Summarize Papers</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Medical</SidebarGroupLabel>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('symptom-checker')}
                  isActive={activeTool === 'symptom-checker'}
                  tooltip="Symptom Checker"
                >
                  <HeartPulse />
                  <span>Symptom Checker</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('medical-education')}
                  isActive={activeTool === 'medical-education'}
                  tooltip="Generate Patient Education Material"
                >
                  <Stethoscope />
                  <span>Patient Education</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Business</SidebarGroupLabel>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('business-analysis')}
                  isActive={activeTool === 'business-analysis'}
                  tooltip="Analyze Market Trends"
                >
                  <TrendingUp />
                  <span>Market Analysis</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Students</SidebarGroupLabel>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('project-report')}
                  isActive={activeTool === 'project-report'}
                  tooltip="Project Report Assistant"
                >
                  <FilePen />
                  <span>Project Report</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('student-notes')}
                  isActive={activeTool === 'student-notes'}
                  tooltip="Generate Study Notes"
                >
                  <NotebookText />
                  <span>Generate Notes</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('student-path')}
                  isActive={activeTool === 'student-path'}
                  tooltip="Create Personalized Learning Path"
                >
                  <GraduationCap />
                  <span>Learning Path</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('image-generator')}
                  isActive={activeTool === 'image-generator'}
                  tooltip="Generate Images"
                >
                  <Image />
                  <span>Image Generator</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Engineering</SidebarGroupLabel>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setActiveTool('engineering-project-ideas')}
                  isActive={activeTool === 'engineering-project-ideas'}
                  tooltip="Generate Project Ideas"
                >
                  <Wrench />
                  <span>Project Ideas</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarGroup>
            <SidebarGroup>
                <SidebarGroupLabel>Career</SidebarGroupLabel>
                <SidebarMenuItem>
                    <SidebarMenuButton
                    onClick={() => setActiveTool('job-assistant')}
                    isActive={activeTool === 'job-assistant'}
                    tooltip="Job Application Assistant"
                    >
                    <ClipboardList />
                    <span>Job Assistant</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarGroup>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <OmniHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{renderTool()}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function DashboardPage() {
  return (
    <WorkflowProvider>
      <AppContent />
    </WorkflowProvider>
  )
}
