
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
  GeneralQAOutput 
} from '@/ai/flows/general-qa';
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
  generateProjectReport,
  GenerateProjectReportInput,
  GenerateProjectReportOutput,
} from '@/ai/flows/generate-project-report';
import {
  generateCodeDocumentation,
  GenerateCodeDocumentationInput,
  GenerateCodeDocumentationOutput,
} from '@/ai/flows/generate-code-documentation';

import { initializeFirebase } from '@/firebase';
import { addDoc, collection } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


type ServerActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

async function runAIAction<I, O>(
  action: (input: I) => Promise<O>,
  input: I
): Promise<ServerActionResponse<O>> {
  try {
    const data = await action(input);
    return { success: true, data };
  } catch (e: any) {
    console.error(e);
    // Check if the error message is available and is a string
    const errorMessage = e.message && typeof e.message === 'string' 
      ? e.message 
      : 'An unexpected error occurred. Please try again.';
    
    return { success: false, error: errorMessage };
  }
}

export const handleMedicalSummary = async (
  input: SummarizeResearchPapersInput
): Promise<ServerActionResponse<SummarizeResearchPapersOutput>> =>
  runAIAction(summarizeResearchPapers, input);

export const handleMedicalEducation = async (
  input: GeneratePatientEducationMaterialInput
): Promise<ServerActionResponse<GeneratePatientEducationMaterialOutput>> =>
  runAIAction(generatePatientEducationMaterial, input);

export const handleBusinessAnalysis = async (
  input: AnalyzeMarketTrendsInput
): Promise<ServerActionResponse<AnalyzeMarketTrendsOutput>> =>
  runAIAction(analyzeMarketTrends, input);

export const handleStudentNotes = async (
  input: GenerateStudyNotesInput
): Promise<ServerActionResponse<GenerateStudyNotesOutput>> =>
  runAIAction(generateStudyNotes, input);

export const handleStudentPath = async (
  input: PersonalizedLearningPathInput
): Promise<ServerActionResponse<PersonalizedLearningPathOutput>> =>
  runAIAction(createPersonalizedLearningPath, input);

export const handleCodeGeneration = async (
  input: GenerateCodeInput
): Promise<ServerActionResponse<GenerateCodeOutput>> =>
  runAIAction(generateCode, input);

export const handleGeneralQA = async (
  input: GeneralQAInput
): Promise<ServerActionResponse<GeneralQAOutput>> => runAIAction(generalQA, input);

export const handleEngineeringProjectIdeas = async (
  input: GenerateEngineeringProjectIdeasInput
): Promise<ServerActionResponse<GenerateEngineeringProjectIdeasOutput>> =>
  runAIAction(generateEngineeringProjectIdeas, input);

export const handleImageGeneration = async (
  input: GenerateImageInput
): Promise<ServerActionResponse<GenerateImageOutput>> =>
  runAIAction(generateImage, input);

export const handleJobApplication = async (
  input: JobApplicationAssistantInput
): Promise<ServerActionResponse<JobApplicationAssistantOutput>> =>
  runAIAction(jobApplicationAssistant, input);

export const handleSymptomChecker = async (
  input: SymptomCheckerInput
): Promise<ServerActionResponse<SymptomCheckerOutput>> =>
  runAIAction(symptomChecker, input);

export const handleTranslateText = async (
  input: TranslateTextInput
): Promise<ServerActionResponse<TranslateTextOutput>> =>
  runAIAction(translateText, input);

export const handleProjectReport = async (
  input: GenerateProjectReportInput
): Promise<ServerActionResponse<GenerateProjectReportOutput>> =>
  runAIAction(generateProjectReport, input);

export const handleCodeDocumentation = async (
  input: GenerateCodeDocumentationInput
): Promise<ServerActionResponse<GenerateCodeDocumentationOutput>> =>
  runAIAction(generateCodeDocumentation, input);

type FeedbackData = {
    name: string;
    email: string;
    feedback: string;
};

export async function handleFeedbackSubmission(
  data: FeedbackData
): Promise<ServerActionResponse<null>> {
  try {
    const { firestore } = initializeFirebase();
    const feedbackCollection = collection(firestore, 'feedback');
    
    // Do not await the addDoc promise directly.
    // Chain a .catch() to handle potential permission errors.
    addDoc(feedbackCollection, {
      ...data,
      submittedAt: new Date(),
    }).catch(async (serverError) => {
      // Create a rich, contextual error
      const permissionError = new FirestorePermissionError({
        path: feedbackCollection.path,
        operation: 'create',
        requestResourceData: data,
      });

      // Emit the error for the developer overlay to catch
      errorEmitter.emit('permission-error', permissionError);

      // We re-throw here so the client-side 'catch' block in the component can handle it
      // and show a toast to the user, but we'll re-throw our custom error so it can be logged.
      // Note: in a real app, you might not re-throw, but for debugging, this is useful.
      // In this case, we won't re-throw to avoid an unhandled rejection, as the emitter handles the dev experience.
       console.error("Firebase permission error was emitted.", permissionError);
    });

    // Return success immediately (optimistic update)
    return { success: true };
  } catch (e: any) {
    // This catch block will likely not be hit for permission errors anymore,
    // but is kept as a fallback for other potential issues (e.g., network).
    console.error('Failed to submit feedback:', e);
    return { success: false, error: e.message || 'Could not submit feedback.' };
  }
}
