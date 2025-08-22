
'use server';

import { z } from 'zod';
import type { Operation, MediaPart } from 'genkit';
import fetch from 'node-fetch';

import {
  analyzeMarketTrends,
  AnalyzeMarketTrendsInput,
  AnalyzeMarketTrendsOutput,
} from '@/ai/flows/analyze-market-trends';
import {
  generatePatientEducationMaterial,
  GeneratePatientEducationMaterialInput,
  GeneratePatientEducationMaterialOutput,
} from '@/ai/flows/generate-patient-education-material';
import {
  generateStudyNotes,
  GenerateStudyNotesInput,
  GenerateStudyNotesOutput,
} from '@/ai/flows/generate-study-notes';
import {
  createPersonalizedLearningPath,
  PersonalizedLearningPathInput,
  PersonalizedLearningPathOutput,
} from '@/ai/flows/personalized-learning-path';
import {
  summarizeResearchPapers,
  SummarizeResearchPapersInput,
  SummarizeResearchPapersOutput,
} from '@/ai/flows/summarize-research-papers';
import {
  generateCode,
  GenerateCodeInput,
  GenerateCodeOutput,
} from '@/ai/flows/generate-code';
import { 
  generalQA, 
  GeneralQAInput,
  GeneralQAOutput,
} from '@/ai/flows/general-qa';
import {
  generateEngineeringProjectIdeas,
  GenerateEngineeringProjectIdeasInput,
  GenerateEngineeringProjectIdeasOutput,
} from '@/ai/flows/generate-engineering-project-ideas';
import {
  generatePresentationOutline,
  GeneratePresentationOutlineInput,
  GeneratePresentationOutlineOutput,
} from '@/ai/flows/generate-presentation-outline';
import {
  generateImage,
  GenerateImageInput,
  GenerateImageOutput,
} from '@/ai/flows/generate-image';
import {
  jobApplicationAssistant,
  JobApplicationAssistantInput,
  JobApplicationAssistantOutput,
} from '@/ai/flows/job-application-assistant';
import {
  symptomChecker,
  SymptomCheckerInput,
  SymptomCheckerOutput,
} from '@/ai/flows/symptom-checker';
import {
  translateText,
  TranslateTextInput,
  TranslateTextOutput,
} from '@/ai/flows/translate-text';
import {
  generateProjectReport,
  GenerateProjectReportInput,
  GenerateProjectReportOutput,
} from '@/ai/flows/generate-project-report';
import {
  generateCodeDocumentation,
  GenerateCodeDocumentationInput,
  GenerateCodeDocumentationOutput,
} from '@/ai/flows/generate-code-documentation';
import { ai } from '@/ai/genkit';


const DEMO_MODE = false;
const demoDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

async function handleAction<T_in, T_out>(
  fn: (data: T_in) => Promise<T_out>,
  data: T_in,
  errorMessage: string,
  demoData?: T_out
): Promise<{ success: boolean; data?: T_out; error?: string }> {
  if (DEMO_MODE && demoData) {
    await demoDelay(1000);
    return { success: true, data: demoData };
  }
  try {
    const result = await fn(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return { success: false, error: `${errorMessage}: ${message}` };
  }
}

export async function handleMedicalSummary(data: SummarizeResearchPapersInput) {
  return handleAction(
    summarizeResearchPapers,
    data,
    'Failed to summarize papers.'
  );
}

export async function handleMedicalEducation(data: GeneratePatientEducationMaterialInput) {
  return handleAction(
    generatePatientEducationMaterial,
    data,
    'Failed to generate educational material.'
  );
}

export async function handleBusinessAnalysis(data: AnalyzeMarketTrendsInput) {
  return handleAction(
    analyzeMarketTrends,
    data,
    'Failed to analyze market trends.'
  );
}

export async function handleStudentNotes(data: GenerateStudyNotesInput) {
  return handleAction(
    generateStudyNotes,
    data,
    'Failed to generate study notes.'
  );
}

export async function handleStudentPath(data: PersonalizedLearningPathInput) {
  return handleAction(
    createPersonalizedLearningPath,
    data,
    'Failed to create learning path.'
  );
}

export async function handleCodeGeneration(data: GenerateCodeInput) {
  return handleAction(
    generateCode,
    data,
    'Failed to generate code.'
  );
}

export async function handleGeneralQA(data: GeneralQAInput) {
  return handleAction(
    generalQA,
    data,
    'Failed to answer the question.'
  );
}

export async function handleEngineeringProjectIdeas(data: GenerateEngineeringProjectIdeasInput) {
  return handleAction(
    generateEngineeringProjectIdeas,
    data,
    'Failed to generate project ideas.'
  );
}

export async function handlePresentationOutline(data: GeneratePresentationOutlineInput) {
  return handleAction(
    generatePresentationOutline,
    data,
    'Failed to generate presentation.'
  );
}

export async function handleImageGeneration(data: GenerateImageInput) {
  return handleAction(
    generateImage,
    data,
    'Failed to generate image.'
  );
}

export async function handleJobApplication(data: JobApplicationAssistantInput) {
  return handleAction(
    jobApplicationAssistant,
    data,
    'Failed to assist with job application.'
  );
}

export async function handleSymptomChecker(data: SymptomCheckerInput) {
  return handleAction(
    symptomChecker,
    data,
    'Failed to check symptoms.'
  );
}

export async function handleTranslateText(data: TranslateTextInput) {
  return handleAction(
    translateText,
    data,
    'Failed to translate text.'
  );
}

export async function handleProjectReport(data: GenerateProjectReportInput) {
  return handleAction(
    generateProjectReport,
    data,
    'Failed to generate project report.'
  );
}

export async function handleCodeDocumentation(data: GenerateCodeDocumentationInput) {
  return handleAction(
    generateCodeDocumentation,
    data,
    'Failed to generate documentation.'
  );
}
