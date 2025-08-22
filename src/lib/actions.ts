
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
    return { success: false, error: errorMessage };
  }
}

export async function handleMedicalSummary(data: SummarizeResearchPapersInput) {
  return handleAction(
    summarizeResearchPapers,
    data,
    'Failed to summarize papers.',
    {
      summaryReport: `This is a demo summary of the research papers.
Key Findings:
- Finding 1: Significant correlation found between variable A and B.
- Finding 2: Novel method C outperforms existing techniques.
- Finding 3: Further research is needed in area D.
Conclusions: The studies suggest a paradigm shift in the field.`
    }
  );
}

export async function handleMedicalEducation(data: GeneratePatientEducationMaterialInput) {
  return handleAction(
    generatePatientEducationMaterial,
    data,
    'Failed to generate educational material.',
    {
      educationalMaterial: `Understanding ${data.condition}:
This is a patient-friendly guide. It's important to discuss with your doctor.
- What is it? A simple explanation tailored for a ${data.readingLevel} reading level.
- Common Symptoms: A list of easy-to-understand symptoms.
- Lifestyle Tips: Suggestions for managing the condition.`,
      disclaimer: 'This is AI-generated demo content and not a substitute for professional medical advice.'
    }
  );
}

export async function handleBusinessAnalysis(data: AnalyzeMarketTrendsInput) {
  return handleAction(
    analyzeMarketTrends,
    data,
    'Failed to analyze market trends.',
    {
      summary: "Demo Summary: The market shows a strong upward trend in the e-commerce sector, driven by recent technological advancements.",
      opportunities: "Demo Opportunities: Potential for expansion into emerging markets and diversification into AI-driven analytics tools.",
      actionableInsights: "Demo Insights: Recommend investing in mobile-first platforms and personalizing customer experiences to capitalize on the current trends."
    }
  );
}

export async function handleStudentNotes(data: GenerateStudyNotesInput) {
  return handleAction(
    generateStudyNotes,
    data,
    'Failed to generate study notes.',
    {
      studyNotes: `Demo Study Notes:
Key Concepts:
- Concept 1: Description of the first key concept.
- Concept 2: Explanation of the second key concept.
Definitions:
- Term A: Definition of term A.
- Term B: Definition of term B.
Examples:
- An example illustrating Concept 1 in a real-world scenario.`
    }
  );
}

export async function handleStudentPath(data: PersonalizedLearningPathInput) {
  return handleAction(
    createPersonalizedLearningPath,
    data,
    'Failed to create learning path.',
    {
      learningPath: `Personalized Learning Path for a ${data.currentLevel}:
Goal: ${data.learningGoals}
- Step 1: Foundational Skills. Resource: Link to a demo video/article.
- Step 2: Intermediate Concepts. Focus on ${data.topicsOfInterest}.
- Step 3: Advanced Project. Build a hands-on application.`
    }
  );
}

export async function handleCodeGeneration(data: GenerateCodeInput) {
  return handleAction(
    generateCode,
    data,
    'Failed to generate code.',
    {
      code: `// Demo code for: ${data.prompt}
function helloWorld() {
  console.log("Hello, World!");
}`,
      language: 'javascript'
    }
  );
}

export async function handleGeneralQA(data: GeneralQAInput) {
  return handleAction(
    generalQA,
    data,
    'Failed to answer the question.',
    {
      answer: `This is a demo answer to your question: "${data.question}". In a real scenario, an AI would provide a detailed and accurate response here.`
    }
  );
}

export async function handleEngineeringProjectIdeas(data: GenerateEngineeringProjectIdeasInput) {
  return handleAction(
    generateEngineeringProjectIdeas,
    data,
    'Failed to generate project ideas.',
    {
      projectIdeas: [
        {
          title: "Demo Project 1: Smart Home Hub",
          description: "A centralized system to control smart home devices.",
          requiredSkills: ["UI/UX Design", "API Integration"],
          technologies: ["React", "Node.js", "Figma"],
          projectPlan: [
            { stepTitle: "Phase 1: Research", stepDescription: "Gather requirements and research existing solutions." },
            { stepTitle: "Phase 2: Design & Prototype", stepDescription: "Create wireframes and a clickable prototype." }
          ],
          potentialChallenges: "Managing device compatibility and ensuring robust security."
        }
      ]
    }
  );
}

export async function handlePresentationOutline(data: GeneratePresentationOutlineInput) {
  return handleAction(
    generatePresentationOutline,
    data,
    'Failed to generate presentation.',
    {
      presentationTitle: `Demo Presentation: ${data.topic}`,
      slides: [
          { title: "Introduction", content: "- Hook\\n- Agenda", slideImagePrompt: "futuristic city skyline" },
          { title: "Key Point 1", content: "- Detail A\\n- Detail B", slideImagePrompt: "gears turning collaboratively" },
          { title: "Conclusion", content: "- Summary\\n- Q&A", slideImagePrompt: "handshake sealing a deal" }
      ]
    }
  );
}

export async function handleImageGeneration(data: GenerateImageInput) {
  return handleAction(
    generateImage,
    data,
    'Failed to generate image.',
    {
      imageDataUri: 'https://placehold.co/1024x1024/0D9488/FFFFFF?text=Demo+Image'
    }
  );
}

export async function handleJobApplication(data: JobApplicationAssistantInput) {
  return handleAction(
    jobApplicationAssistant,
    data,
    'Failed to assist with job application.',
    {
      result: data.task === 'tailor_resume' 
          ? "This is a demo of a tailored resume. It would highlight skills matching the job description."
          : "This is a demo cover letter. It would be written to perfectly match your resume to the job description, expressing enthusiasm for the role."
    }
  );
}

export async function handleSymptomChecker(data: SymptomCheckerInput) {
  return handleAction(
    symptomChecker,
    data,
    'Failed to check symptoms.',
    {
      potentialConditions: [
          { name: "Demo Condition 1", description: "A common condition with similar symptoms.", likelihood: 'High' },
          { name: "Demo Condition 2", description: "A less common but possible condition.", likelihood: 'Medium' }
      ],
      disclaimer: "This is AI-generated demo content and not a substitute for professional medical advice."
    }
  );
}

export async function handleTranslateText(data: TranslateTextInput) {
  return handleAction(
    translateText,
    data,
    'Failed to translate text.',
    {
      translatedText: `This is a demo translation of '${data.textToTranslate}' to ${data.targetLanguage}.`,
      explanation: data.explain ? "This is a demo explanation of the grammar and cultural nuances." : undefined
    }
  );
}

export async function handleProjectReport(data: GenerateProjectReportInput) {
  return handleAction(
    generateProjectReport,
    data,
    'Failed to generate project report.',
    {
      reportTitle: "Demo Project Report",
      sections: [
          { title: "Introduction", content: "This section would be filled out based on the template and your project details." },
          { title: "Methodology", content: "This section would describe the methods used in your project." },
          { title: "Conclusion", content: "This section would summarize the project's findings and conclude the report." }
      ]
    }
  );
}

export async function handleCodeDocumentation(data: GenerateCodeDocumentationInput) {
  return handleAction(
    generateCodeDocumentation,
    data,
    'Failed to generate documentation.',
    {
      documentation: `## Demo Documentation for ${data.language || 'your code'}
### Overview
This is a demo of generated documentation. It would typically include a summary, parameter descriptions, and usage examples.
### Example
\`\`\`${data.language || ''}
// Usage example here
\`\`\``
    }
  );
}
