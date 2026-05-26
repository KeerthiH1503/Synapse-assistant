
'use server';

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
import { generalQA } from '@/ai/flows/general-qa';
import {
  generateEngineeringProjectIdeas,
  GenerateEngineeringProjectIdeasInput,
  GenerateEngineeringProjectIdeasOutput,
} from '@/ai/flows/generate-engineering-project-ideas';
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
  generateCodeDocumentation,
  GenerateCodeDocumentationInput,
  GenerateCodeDocumentationOutput,
} from '@/ai/flows/generate-code-documentation';
import {
  generateProjectReport,
  GenerateProjectReportInput,
  GenerateProjectReportOutput,
} from '@/ai/flows/generate-project-report';
import type { GeneralQAInput, GeneralQAOutput } from '@/lib/types';


type ServerActionResponse<T> =
  | { success: true; data: T; error?: never }
  | { success: false; data?: never; error: string };

async function runAIAction<I, O>(
  action: (input: I) => Promise<O>,
  input: I,
  toolId: string
): Promise<ServerActionResponse<O>> {
  try {
    const data = await action(input);
    return { success: true, data };
  } catch (e: any) {
    const errorMessage = e.message && typeof e.message === 'string' 
      ? e.message 
      : 'An unexpected error occurred. Please try again.';
    
    return { success: false, error: errorMessage };
  }
}


export const handleMedicalSummary = async (
  input: SummarizeResearchPapersInput
): Promise<ServerActionResponse<SummarizeResearchPapersOutput>> =>
  runAIAction(summarizeResearchPapers, input, 'medical-summary');

export const handleMedicalEducation = async (
  input: GeneratePatientEducationMaterialInput
): Promise<ServerActionResponse<GeneratePatientEducationMaterialOutput>> =>
  runAIAction(generatePatientEducationMaterial, input, 'medical-education');

export const handleBusinessAnalysis = async (
  input: AnalyzeMarketTrendsInput
): Promise<ServerActionResponse<AnalyzeMarketTrendsOutput>> =>
  runAIAction(analyzeMarketTrends, input, 'business-analysis');

export const handleStudentNotes = async (
  input: GenerateStudyNotesInput
): Promise<ServerActionResponse<GenerateStudyNotesOutput>> =>
  runAIAction(generateStudyNotes, input, 'student-notes');

export const handleStudentPath = async (
  input: PersonalizedLearningPathInput
): Promise<ServerActionResponse<PersonalizedLearningPathOutput>> =>
  runAIAction(createPersonalizedLearningPath, input, 'student-path');

export const handleCodeGeneration = async (
  input: GenerateCodeInput
): Promise<ServerActionResponse<GenerateCodeOutput>> =>
  runAIAction(generateCode, input, 'code-generator');

const fileToDataURI = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return `data:${file.type};base64,${buffer.toString('base64')}`;
}


export const handleGeneralQA = async (
  formData: FormData
): Promise<ServerActionResponse<GeneralQAOutput>> => {
    const question = formData.get('question') as string;
    const files = formData.getAll('files') as File[];

    let media: { url: string; contentType: string }[] = [];
    if (files.length > 0) {
        media = await Promise.all(files.map(async file => ({
            url: await fileToDataURI(file),
            contentType: file.type
        })));
    }

    const input: GeneralQAInput = { question, media };

    return runAIAction(generalQA, input, 'general-assistant');
}

export const handleEngineeringProjectIdeas = async (
  input: GenerateEngineeringProjectIdeasInput
): Promise<ServerActionResponse<GenerateEngineeringProjectIdeasOutput>> =>
  runAIAction(generateEngineeringProjectIdeas, input, 'engineering-project-ideas');

export const handleImageGeneration = async (
  input: GenerateImageInput
): Promise<ServerActionResponse<GenerateImageOutput>> =>
  runAIAction(generateImage, input, 'image-generator');

export const handleJobApplication = async (
  input: JobApplicationAssistantInput
): Promise<ServerActionResponse<JobApplicationAssistantOutput>> =>
  runAIAction(jobApplicationAssistant, input, 'job-assistant');

export const handleSymptomChecker = async (
  input: SymptomCheckerInput
): Promise<ServerActionResponse<SymptomCheckerOutput>> =>
  runAIAction(symptomChecker, input, 'symptom-checker');

export const handleTranslateText = async (
  input: TranslateTextInput
): Promise<ServerActionResponse<TranslateTextOutput>> =>
  runAIAction(translateText, input, 'translator');

export const handleCodeDocumentation = async (
  input: GenerateCodeDocumentationInput
): Promise<ServerActionResponse<GenerateCodeDocumentationOutput>> =>
  runAIAction(generateCodeDocumentation, input, 'code-documenter');

export const handleProjectReport = async (
  input: GenerateProjectReportInput
): Promise<ServerActionResponse<GenerateProjectReportOutput>> =>
  runAIAction(generateProjectReport, input, 'project-report');
