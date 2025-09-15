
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

type ServerActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

async function executeFlow<T_in, T_out>(
  fn: (data: T_in) => Promise<T_out>,
  data: T_in,
  errorMessage: string
): Promise<ServerActionResponse<T_out>> {
  let attempts = 0;
  while (attempts < MAX_RETRIES) {
    try {
      const result = await fn(data);
      return { success: true, data: result };
    } catch (error) {
      attempts++;
      const message = error instanceof Error ? error.message : 'An unknown error occurred';
      
      // Check if the error is a 503 service unavailable error, which indicates a retryable condition.
      if (message.includes('503') && attempts < MAX_RETRIES) {
        console.warn(`Attempt ${attempts} failed. Retrying in ${RETRY_DELAY_MS}ms...`, error);
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
        continue; // Retry the loop
      }
      
      // If it's not a retryable error or retries have been exhausted, return the error.
      console.error(errorMessage, error);
      return { success: false, error: `${errorMessage}: ${message}` };
    }
  }
  // This line should theoretically not be reached, but it's a fallback.
  return { success: false, error: 'Maximum retries exceeded.' };
}

export async function handleMedicalSummary(data: SummarizeResearchPapersInput): Promise<ServerActionResponse<SummarizeResearchPapersOutput>> {
  return executeFlow(summarizeResearchPapers, data, 'Failed to summarize papers.');
}

export async function handleMedicalEducation(data: GeneratePatientEducationMaterialInput): Promise<ServerActionResponse<GeneratePatientEducationMaterialOutput>> {
  return executeFlow(generatePatientEducationMaterial, data, 'Failed to generate educational material.');
}

export async function handleBusinessAnalysis(data: AnalyzeMarketTrendsInput): Promise<ServerActionResponse<AnalyzeMarketTrendsOutput>> {
  return executeFlow(analyzeMarketTrends, data, 'Failed to analyze market trends.');
}

export async function handleStudentNotes(data: GenerateStudyNotesInput): Promise<ServerActionResponse<GenerateStudyNotesOutput>> {
  return executeFlow(generateStudyNotes, data, 'Failed to generate study notes.');
}

export async function handleStudentPath(data: PersonalizedLearningPathInput): Promise<ServerActionResponse<PersonalizedLearningPathOutput>> {
  return executeFlow(createPersonalizedLearningPath, data, 'Failed to create learning path.');
}

export async function handleCodeGeneration(data: GenerateCodeInput): Promise<ServerActionResponse<GenerateCodeOutput>> {
  return executeFlow(generateCode, data, 'Failed to generate code.');
}

export async function handleGeneralQA(data: GeneralQAInput): Promise<ServerActionResponse<GeneralQAOutput>> {
  return executeFlow(generalQA, data, 'Failed to answer the question.');
}

export async function handleEngineeringProjectIdeas(data: GenerateEngineeringProjectIdeasInput): Promise<ServerActionResponse<GenerateEngineeringProjectIdeasOutput>> {
  return executeFlow(generateEngineeringProjectIdeas, data, 'Failed to generate project ideas.');
}

export async function handlePresentationOutline(data: GeneratePresentationOutlineInput): Promise<ServerActionResponse<GeneratePresentationOutlineOutput>> {
  return executeFlow(generatePresentationOutline, data, 'Failed to generate presentation.');
}

export async function handleImageGeneration(data: GenerateImageInput): Promise<ServerActionResponse<GenerateImageOutput>> {
  return executeFlow(generateImage, data, 'Failed to generate image.');
}

export async function handleJobApplication(data: JobApplicationAssistantInput): Promise<ServerActionResponse<JobApplicationAssistantOutput>> {
  return executeFlow(jobApplicationAssistant, data, 'Failed to assist with job application.');
}

export async function handleSymptomChecker(data: SymptomCheckerInput): Promise<ServerActionResponse<SymptomCheckerOutput>> {
  return executeFlow(symptomChecker, data, 'Failed to check symptoms.');
}

export async function handleTranslateText(data: TranslateTextInput): Promise<ServerActionResponse<TranslateTextOutput>> {
  return executeFlow(translateText, data, 'Failed to translate text.');
}

export async function handleProjectReport(data: GenerateProjectReportInput): Promise<ServerActionResponse<GenerateProjectReportOutput>> {
  return executeFlow(generateProjectReport, data, 'Failed to generate project report.');
}

export async function handleCodeDocumentation(data: GenerateCodeDocumentationInput): Promise<ServerActionResponse<GenerateCodeDocumentationOutput>> {
  return executeFlow(generateCodeDocumentation, data, 'Failed to generate documentation.');
}
