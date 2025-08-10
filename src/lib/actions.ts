'use server';

import { z } from 'zod';
import {
  analyzeMarketTrends,
  AnalyzeMarketTrendsInput,
} from '@/ai/flows/analyze-market-trends';
import {
  generatePatientEducationMaterial,
  GeneratePatientEducationMaterialInput,
} from '@/ai/flows/generate-patient-education-material';
import {
  generateStudyNotes,
  GenerateStudyNotesInput,
} from '@/ai/flows/generate-study-notes';
import {
  createPersonalizedLearningPath,
  PersonalizedLearningPathInput,
} from '@/ai/flows/personalized-learning-path';
import {
  summarizeResearchPapers,
  SummarizeResearchPapersInput,
} from '@/ai/flows/summarize-research-papers';
import {
  generateCode,
  GenerateCodeInput,
} from '@/ai/flows/generate-code';
import { 
  generalQA, 
  GeneralQAInput 
} from '@/ai/flows/general-qa';
import {
  generateEngineeringProjectIdeas,
  GenerateEngineeringProjectIdeasInput,
} from '@/ai/flows/generate-engineering-project-ideas';
import {
  generatePresentationOutline,
  GeneratePresentationOutlineInput,
} from '@/ai/flows/generate-presentation-outline';
import {
  generateImage,
  GenerateImageInput,
} from '@/ai/flows/generate-image';
import {
  jobApplicationAssistant,
  JobApplicationAssistantInput,
} from '@/ai/flows/job-application-assistant';
import {
  symptomChecker,
  SymptomCheckerInput,
} from '@/ai/flows/symptom-checker';
import {
  translateText,
  TranslateTextInput,
} from '@/ai/flows/translate-text';
import {
  generateProjectReport,
  GenerateProjectReportInput,
} from '@/ai/flows/generate-project-report';
import {
  generateCodeDocumentation,
  GenerateCodeDocumentationInput,
} from '@/ai/flows/generate-code-documentation';
import {
  sendFeedback,
  SendFeedbackInput,
} from '@/ai/flows/send-feedback';


export async function handleMedicalSummary(data: SummarizeResearchPapersInput) {
  try {
    const result = await summarizeResearchPapers(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to summarize papers.' };
  }
}

export async function handleMedicalEducation(
  data: GeneratePatientEducationMaterialInput
) {
  try {
    const result = await generatePatientEducationMaterial(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate educational material.' };
  }
}

export async function handleBusinessAnalysis(data: AnalyzeMarketTrendsInput) {
  try {
    const result = await analyzeMarketTrends(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to analyze market trends.' };
  }
}

export async function handleStudentNotes(data: GenerateStudyNotesInput) {
  try {
    const result = await generateStudyNotes(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate study notes.' };
  }
}

export async function handleStudentPath(data: PersonalizedLearningPathInput) {
  try {
    const result = await createPersonalizedLearningPath(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to create learning path.' };
  }
}

export async function handleCodeGeneration(data: GenerateCodeInput) {
  try {
    const result = await generateCode(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate code.' };
  }
}

export async function handleGeneralQA(data: GeneralQAInput) {
  try {
    const result = await generalQA(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to answer the question.' };
  }
}

export async function handleEngineeringProjectIdeas(data: GenerateEngineeringProjectIdeasInput) {
  try {
    const result = await generateEngineeringProjectIdeas(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate project ideas.' };
  }
}

export async function handlePresentationOutline(data: GeneratePresentationOutlineInput) {
  try {
    const result = await generatePresentationOutline(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate presentation.' };
  }
}

export async function handleImageGeneration(data: GenerateImageInput) {
    try {
        const result = await generateImage(data);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate image.' };
    }
}

export async function handleJobApplication(data: JobApplicationAssistantInput) {
    try {
        const result = await jobApplicationAssistant(data);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to assist with job application.' };
    }
}

export async function handleSymptomChecker(data: SymptomCheckerInput) {
    try {
        const result = await symptomChecker(data);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to check symptoms.' };
    }
}

export async function handleTranslateText(data: TranslateTextInput) {
    try {
        const result = await translateText(data);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to translate text.' };
    }
}

export async function handleProjectReport(data: GenerateProjectReportInput) {
    try {
        const result = await generateProjectReport(data);
        return { success: true, data: result };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate project report.' };
    }
}

export async function handleCodeDocumentation(data: GenerateCodeDocumentationInput) {
  try {
    const result = await generateCodeDocumentation(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate documentation.' };
  }
}

export async function handleSendFeedback(data: SendFeedbackInput) {
  try {
    const result = await sendFeedback(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to send feedback.' };
  }
}
