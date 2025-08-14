'use server';

import { z } from 'zod';
import type { Operation, MediaPart } from 'genkit';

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
import { generateVideo } from '@/ai/flows/generate-video';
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

export async function handleMedicalSummary(data: SummarizeResearchPapersInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: SummarizeResearchPapersOutput = {
      summaryReport: `This is a demo summary of the research papers.
Key Findings:
- Finding 1: Significant correlation found between variable A and B.
- Finding 2: Novel method C outperforms existing techniques.
- Finding 3: Further research is needed in area D.
Conclusions: The studies suggest a paradigm shift in the field.`
    };
    return { success: true, data: demoResult };
  }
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
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GeneratePatientEducationMaterialOutput = {
      educationalMaterial: `Understanding ${data.condition}:
This is a patient-friendly guide. It's important to discuss with your doctor.
- What is it? A simple explanation tailored for a ${data.readingLevel} reading level.
- Common Symptoms: A list of easy-to-understand symptoms.
- Lifestyle Tips: Suggestions for managing the condition.`,
      disclaimer: 'This is AI-generated demo content and not a substitute for professional medical advice.'
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generatePatientEducationMaterial(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate educational material.' };
  }
}

export async function handleBusinessAnalysis(data: AnalyzeMarketTrendsInput) {
    if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: AnalyzeMarketTrendsOutput = {
        summary: "Demo Summary: The market shows a strong upward trend in the e-commerce sector, driven by recent technological advancements.",
        opportunities: "Demo Opportunities: Potential for expansion into emerging markets and diversification into AI-driven analytics tools.",
        actionableInsights: "Demo Insights: Recommend investing in mobile-first platforms and personalizing customer experiences to capitalize on the current trends."
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await analyzeMarketTrends(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to analyze market trends.' };
  }
}

export async function handleStudentNotes(data: GenerateStudyNotesInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GenerateStudyNotesOutput = {
        studyNotes: `Demo Study Notes:
Key Concepts:
- Concept 1: Description of the first key concept.
- Concept 2: Explanation of the second key concept.
Definitions:
- Term A: Definition of term A.
- Term B: Definition of term B.
Examples:
- An example illustrating Concept 1 in a real-world scenario.`
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generateStudyNotes(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate study notes.' };
  }
}

export async function handleStudentPath(data: PersonalizedLearningPathInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: PersonalizedLearningPathOutput = {
        learningPath: `Personalized Learning Path for a ${data.currentLevel}:
Goal: ${data.learningGoals}
- Step 1: Foundational Skills. Resource: Link to a demo video/article.
- Step 2: Intermediate Concepts. Focus on ${data.topicsOfInterest}.
- Step 3: Advanced Project. Build a hands-on application.`
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await createPersonalizedLearningPath(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to create learning path.' };
  }
}

export async function handleCodeGeneration(data: GenerateCodeInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GenerateCodeOutput = {
        code: `// Demo code for: ${data.prompt}
function helloWorld() {
  console.log("Hello, World!");
}`,
        language: 'javascript'
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generateCode(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate code.' };
  }
}

export async function handleGeneralQA(data: GeneralQAInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GeneralQAOutput = {
        answer: `This is a demo answer to your question: "${data.question}". In a real scenario, an AI would provide a detailed and accurate response here.`
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generalQA(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to answer the question.' };
  }
}

export async function handleEngineeringProjectIdeas(data: GenerateEngineeringProjectIdeasInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GenerateEngineeringProjectIdeasOutput = {
      projectIdeas: [
        {
          title: "Demo Project 1: Smart Home Hub",
          description: "A centralized system to control smart home devices, tailored for a ${data.complexity} level.",
          requiredSkills: ["UI/UX Design", "API Integration"],
          technologies: ["React", "Node.js", "Figma"],
          projectPlan: [
            { stepTitle: "Phase 1: Research", stepDescription: "Gather requirements and research existing solutions." },
            { stepTitle: "Phase 2: Design & Prototype", stepDescription: "Create wireframes and a clickable prototype." }
          ],
          potentialChallenges: "Managing device compatibility and ensuring robust security."
        },
        {
          title: "Demo Project 2: Public Transit Tracker",
          description: "A real-time bus and train tracking application for your city.",
          requiredSkills: ["Mobile Development", "Geolocation"],
          technologies: ["Flutter", "Firebase", "Google Maps API"],
           projectPlan: [
            { stepTitle: "Step 1: Setup", stepDescription: "Initialize project and configure APIs." },
            { stepTitle: "Step 2: Core Logic", stepDescription: "Implement real-time location tracking." }
          ],
          potentialChallenges: "Handling real-time data efficiently and ensuring accuracy."
        }
      ]
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generateEngineeringProjectIdeas(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate project ideas.' };
  }
}

export async function handlePresentationOutline(data: GeneratePresentationOutlineInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GeneratePresentationOutlineOutput = {
        presentationTitle: `Demo Presentation: ${data.topic}`,
        slides: [
            { title: "Introduction", content: "- Hook\\n- Agenda", slideImagePrompt: "futuristic city skyline" },
            { title: "Key Point 1", content: "- Detail A\\n- Detail B", slideImagePrompt: "gears turning collaboratively" },
            { title: "Conclusion", content: "- Summary\\n- Q&A", slideImagePrompt: "handshake sealing a deal" }
        ]
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generatePresentationOutline(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate presentation.' };
  }
}

export async function handleImageGeneration(data: GenerateImageInput) {
  if (DEMO_MODE) {
    await demoDelay(1500);
    const demoResult: GenerateImageOutput = {
        imageDataUri: 'https://placehold.co/1024x1024/0D9488/FFFFFF?text=Demo+Image'
    };
    return { success: true, data: demoResult };
  }
  try {
        const result = await generateImage(data);
        return { success: true, data: result };
  } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate image.' };
  }
}

type GenerateVideoInput = {
  prompt: string;
};

type GenerateVideoOutput = {
  videoDataUri: string;
};

// This helper function now lives inside the server action.
async function downloadVideoAsDataUri(videoPart: MediaPart): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please check your .env file.'
    );
  }
  if (!videoPart.media?.url) {
    throw new Error('No video URL provided in the media part.');
  }

  const fetchUrl = `${videoPart.media.url}&key=${apiKey}`;

  const response = await fetch(fetchUrl);
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(
      `Failed to download video. Status: ${response.status}, Body: ${errorBody}`
    );
    throw new Error(
      `Failed to download video file from the provider. Status: ${response.status}. Please ensure your API key is valid and has the necessary permissions.`
    );
  }

  const buffer = await response.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  const contentType = videoPart.media.contentType || 'video/mp4';

  return `data:${contentType};base64,${base64}`;
}


export async function handleVideoGeneration(data: GenerateVideoInput): Promise<{
    success: boolean;
    data?: GenerateVideoOutput;
    error?: string;
}> {
    try {
        let operation = await generateVideo(data);

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.checkOperation(operation as Operation<any, any>);
        }

        if (operation.error) {
            console.error('Video generation operation failed:', operation.error);
            throw new Error(
                `Video generation failed: ${operation.error.message}. This can happen during high demand. Please try again later.`
            );
        }

        const videoPart = operation.output?.message?.content.find(p => !!p.media);
        if (!videoPart) {
            throw new Error('The generation operation completed, but no video was found in the output.');
        }

        const videoDataUri = await downloadVideoAsDataUri(videoPart);
        
        return { success: true, data: { videoDataUri } };

    } catch (e: any) {
        console.error("An unexpected error occurred in the video generation action:", e);
        return { success: false, error: e.message || 'An unknown error occurred during video generation.' };
    }
}


export async function handleJobApplication(data: JobApplicationAssistantInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: JobApplicationAssistantOutput = {
        result: data.task === 'tailor_resume' 
            ? "This is a demo of a tailored resume. It would highlight skills matching the job description."
            : "This is a demo cover letter. It would be written to perfectly match your resume to the job description, expressing enthusiasm for the role."
    };
    return { success: true, data: demoResult };
  }
  try {
        const result = await jobApplicationAssistant(data);
        return { success: true, data: result };
  } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to assist with job application.' };
  }
}

export async function handleSymptomChecker(data: SymptomCheckerInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: SymptomCheckerOutput = {
        potentialConditions: [
            { name: "Demo Condition 1", description: "A common condition with similar symptoms.", likelihood: 'High' },
            { name: "Demo Condition 2", description: "A less common but possible condition.", likelihood: 'Medium' }
        ],
        disclaimer: "This is AI-generated demo content and not a substitute for professional medical advice."
    };
    return { success: true, data: demoResult };
  }
  try {
        const result = await symptomChecker(data);
        return { success: true, data: result };
  } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to check symptoms.' };
  }
}

export async function handleTranslateText(data: TranslateTextInput) {
  if (DEMO_MODE) {
    await demoDelay(500);
    const demoResult: TranslateTextOutput = {
        translatedText: `This is a demo translation of '${data.textToTranslate}' to ${data.targetLanguage}.`,
        explanation: data.explain ? "This is a demo explanation of the grammar and cultural nuances." : undefined
    };
    return { success: true, data: demoResult };
  }
  try {
        const result = await translateText(data);
        return { success: true, data: result };
  } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to translate text.' };
  }
}

export async function handleProjectReport(data: GenerateProjectReportInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GenerateProjectReportOutput = {
        reportTitle: "Demo Project Report",
        sections: [
            { title: "Introduction", content: "This section would be filled out based on the template and your project details." },
            { title: "Methodology", content: "This section would describe the methods used in your project." },
            { title: "Conclusion", content: "This section would summarize the project's findings and conclude the report." }
        ]
    };
    return { success: true, data: demoResult };
  }
  try {
        const result = await generateProjectReport(data);
        return { success: true, data: result };
  } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to generate project report.' };
  }
}

export async function handleCodeDocumentation(data: GenerateCodeDocumentationInput) {
  if (DEMO_MODE) {
    await demoDelay(1000);
    const demoResult: GenerateCodeDocumentationOutput = {
        documentation: `## Demo Documentation for ${data.language || 'your code'}
### Overview
This is a demo of generated documentation. It would typically include a summary, parameter descriptions, and usage examples.
### Example
\`\`\`${data.language || ''}
// Usage example here
\`\`\``
    };
    return { success: true, data: demoResult };
  }
  try {
    const result = await generateCodeDocumentation(data);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate documentation.' };
  }
}
