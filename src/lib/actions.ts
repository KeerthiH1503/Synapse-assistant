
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
import admin from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { auth } from 'firebase-admin';
import { headers } from 'next/headers';


type ServerActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

async function getUserId(): Promise<string | null> {
    const authorization = headers().get('Authorization');
    if (authorization?.startsWith('Bearer ')) {
        const idToken = authorization.split('Bearer ')[1];
        try {
            const decodedToken = await auth().verifyIdToken(idToken);
            return decodedToken.uid;
        } catch (error) {
            console.error('Error verifying ID token:', error);
            return null;
        }
    }
    return null;
}

async function saveToHistory<I, O>(
  toolId: string,
  input: I,
  output: O | null
) {
  const userId = await getUserId();
  if (!userId) {
    console.warn('Could not save to history: user not authenticated.');
    return;
  }

  if (!output) {
      console.warn('Could not save to history: output is null.');
      return;
  }

  let promptText = '';
  if (typeof input === 'object' && input !== null) {
    if ('prompt' in input && typeof input.prompt === 'string') {
        promptText = input.prompt;
    } else if ('question' in input && typeof input.question === 'string') {
        promptText = input.question;
    } else if ('symptoms' in input && typeof input.symptoms === 'string') {
        promptText = input.symptoms;
    } else if ('textToTranslate' in input && typeof input.textToTranslate === 'string') {
        promptText = input.textToTranslate;
    } else if ('marketData' in input && typeof input.marketData === 'string') {
        promptText = input.marketData;
    } else {
        promptText = 'Complex input';
    }
  }

  let responseText = '';
  let responseFormat = 'text';

  if (typeof output === 'object' && output !== null) {
      if ('answer' in output && typeof output.answer === 'string') {
          responseText = output.answer;
      } else if ('summaryReport' in output && typeof output.summaryReport === 'string') {
          responseText = output.summaryReport;
      } else if ('imageDataUri' in output && typeof output.imageDataUri === 'string') {
          responseText = output.imageDataUri;
          responseFormat = 'image';
      } else if ('translatedText' in output && typeof output.translatedText === 'string') {
          responseText = output.translatedText;
      } else if ('summary' in output && typeof output.summary === 'string') {
          responseText = output.summary;
      } else if ('studyNotes' in output && typeof output.studyNotes === 'string') {
          responseText = output.studyNotes;
      } else if ('result' in output && typeof output.result === 'string') {
          responseText = output.result;
      } else if ('documentation' in output && typeof output.documentation === 'string') {
          responseText = output.documentation;
      } else {
           responseText = 'Complex output';
      }
  }

  try {
    const historyRef = admin
      .firestore()
      .collection('users')
      .doc(userId)
      .collection('aiResponses');
    
    await historyRef.add({
      toolId,
      prompt: promptText,
      responseText,
      responseFormat,
      timestamp: FieldValue.serverTimestamp(),
    });

  } catch (error) {
    console.error('Failed to save to history:', error);
  }
}

async function runAIAction<I, O>(
  action: (input: I) => Promise<O>,
  input: I,
  toolId: string,
): Promise<ServerActionResponse<O>> {
  try {
    const data = await action(input);
    await saveToHistory(toolId, input, data);
    return { success: true, data };
  } catch (e: any) {
    console.error(e);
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

export const handleGeneralQA = async (
  input: GeneralQAInput
): Promise<ServerActionResponse<GeneralQAOutput>> => runAIAction(generalQA, input, 'general-assistant');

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

export const handleProjectReport = async (
  input: GenerateProjectReportInput
): Promise<ServerActionResponse<GenerateProjectReportOutput>> =>
  runAIAction(generateProjectReport, input, 'project-report');

export const handleCodeDocumentation = async (
  input: GenerateCodeDocumentationInput
): Promise<ServerActionResponse<GenerateCodeDocumentationOutput>> =>
  runAIAction(generateCodeDocumentation, input, 'code-documenter');

type FeedbackData = {
    name: string;
    email: string;
    feedback: string;
};

export async function handleFeedbackSubmission(
  data: FeedbackData
): Promise<ServerActionResponse<null>> {
  try {
    const firestore = admin.firestore();
    const feedbackCollection = firestore.collection('feedback');
    
    await feedbackCollection.add({
      ...data,
      submittedAt: FieldValue.serverTimestamp(),
    });

    return { success: true, data: null };
  } catch (e: any) {
    console.error('Failed to submit feedback:', e);
    return { success: false, error: e.message || 'Could not submit feedback.' };
  }
}