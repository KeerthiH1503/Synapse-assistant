
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '../ui/badge';
import { Info } from 'lucide-react';


export default function AboutTech() {
  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Info className="h-8 w-8 text-primary" />
            <div>
                <CardTitle>About The Technology</CardTitle>
                <CardDescription>
                    Understanding the AI powering this application.
                </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 prose prose-stone dark:prose-invert max-w-none">
            <p>
                This application uses Google's powerful Gemini family of models to provide its wide range of features. This document explains the core concepts of the technology, how this app uses it, and how to answer potential questions about it.
            </p>

            <Accordion type="single" collapsible defaultValue="item-1">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="text-lg font-semibold">What is Gemini?</AccordionTrigger>
                    <AccordionContent className="pt-2 space-y-4">
                        <p>
                            Gemini is a family of next-generation, multimodal AI models developed by Google AI. "Multimodal" means it can understand, process, and combine different types of information at once, including:
                        </p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li><strong>Text:</strong> Understanding and generating human language.</li>
                            <li><strong>Images:</strong> Analyzing and creating images.</li>
                            <li><strong>Audio:</strong> Processing and understanding spoken language.</li>
                            <li><strong>Video:</strong> Interpreting video content.</li>
                        </ul>
                        <p>
                            This application primarily uses two models from the Gemini family:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Card className="shadow-none">
                                <CardHeader>
                                    <CardTitle className="text-base">Gemini 2.5 Flash</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">Used for almost all text-based tasks (analysis, translation, code generation, etc.). It's optimized for high speed and efficiency.</p>
                                </CardContent>
                            </Card>
                             <Card className="shadow-none">
                                <CardHeader>
                                    <CardTitle className="text-base">Imagen 2</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">A powerful text-to-image diffusion model used for the Image Generator feature. It is specialized in creating high-quality, photorealistic, and creative images from text descriptions.</p>
                                </CardContent>
                            </Card>
                        </div>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger className="text-lg font-semibold">What is the underlying algorithm?</AccordionTrigger>
                    <AccordionContent className="pt-2 space-y-4">
                        <p>
                            Like most modern Large Language Models (LLMs), Gemini is based on the <strong>Transformer architecture</strong>, first introduced by Google in the 2017 paper "Attention Is All You Need."
                        </p>
                        <h4 className="font-semibold">Key Concepts of the Transformer Architecture:</h4>
                        <dl className="space-y-4">
                            <div>
                                <dt><Badge variant="secondary">Tokenization</Badge></dt>
                                <dd className="text-muted-foreground mt-1">Text is broken down into smaller pieces called tokens (words, sub-words, or characters). The model processes these tokens, not raw text.</dd>
                            </div>
                            <div>
                                <dt><Badge variant="secondary">Embeddings</Badge></dt>
                                <dd className="text-muted-foreground mt-1">Each token is converted into a high-dimensional vector (a list of numbers). This vector represents the token's meaning in a way the machine can understand. These vectors capture the semantic relationships between words.</dd>
                            </div>
                             <div>
                                <dt><Badge variant="secondary">Self-Attention Mechanism</Badge></dt>
                                <dd className="text-muted-foreground mt-1">This is the core innovation of the Transformer. For each token, the attention mechanism weighs the importance of all other tokens in the input. It allows the model to understand context by focusing on the most relevant parts of the input when processing a specific word. For example, when processing the word "it" in "The dog chased the ball because it was fast," the attention mechanism can learn to associate "it" with "dog" or "ball" based on context.</dd>
                            </div>
                        </dl>
                        <h4 className="font-semibold pt-4">Mixture-of-Experts (MoE)</h4>
                        <p>
                            To make these massive models more efficient, Gemini uses a <strong>Mixture-of-Experts (MoE)</strong> architecture. Instead of processing every input with the entire, monolithic model, an MoE model is composed of many smaller "expert" sub-networks.
                        </p>
                        <p>
                             A small "router" network decides which few experts are best suited to handle a given token. This means only a fraction of the model is activated for any given input, dramatically reducing computational cost and increasing speed, which is why models like Gemini 2.5 Flash are so responsive.
                        </p>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionTrigger className="text-lg font-semibold">Answering Your Professor's Questions</AccordionTrigger>
                     <AccordionContent className="pt-2 space-y-6">
                        <div>
                            <h4 className="font-semibold text-base">"So you're just calling an API. What did you actually learn?"</h4>
                            <p className="text-muted-foreground mt-1">
                                "While the core AI logic comes from the Gemini API, building this application required significant engineering. I learned how to:
                                <ul class="list-disc pl-6 mt-2 space-y-1">
                                    <li>Structure a modern web application using Next.js and React Server Components for performance.</li>
                                    <li>Design and implement specific, goal-oriented AI prompts to get reliable, structured output (JSON) from the model. This is a key part of 'prompt engineering.'</li>
                                    <li>Use a framework like Genkit to define, run, and manage server-side AI flows, keeping the AI logic separate from the UI.</li>
                                    <li>Handle asynchronous operations and data flow between the client (React) and the server (Next.js Server Actions), especially for long-running AI tasks.</li>
                                    <li>Process and send different data types to a multimodal API, like converting uploaded files into Data URIs for analysis.</li>
                                </ul>
                                The project is a full-stack integration problem, not just a simple API call."
                            </p>
                        </div>
                         <div>
                            <h4 className="font-semibold text-base">"What algorithm does Gemini use?"</h4>
                            <p className="text-muted-foreground mt-1">
                                "It's built on the <strong>Transformer architecture</strong>, which relies on a 'self-attention' mechanism to understand context. More specifically, to be efficient at scale, Gemini uses a <strong>Mixture-of-Experts (MoE)</strong> variant of the Transformer. This means it dynamically routes different parts of the input to specialized sub-networks, making it much faster and more computationally efficient than running the entire model for every request."
                            </p>
                        </div>
                         <div>
                            <h4 className="font-semibold text-base">"Why did you choose the Gemini 2.5 Flash model?"</h4>
                             <p className="text-muted-foreground mt-1">
                                "I chose Gemini 2.5 Flash for most tasks because it offers an excellent balance of performance, intelligence, and cost. It's designed for high-volume, high-speed applications, which makes for a much better user experience. For image generation, I used the specialized Imagen 2 model, as it's specifically optimized for creating high-quality visual content."
                            </p>
                        </div>
                         <div>
                            <h4 className="font-semibold text-base">"What are the limitations or ethical considerations?"</h4>
                            <p className="text-muted-foreground mt-1">
                               "There are a few key considerations:
                                <ul class="list-disc pl-6 mt-2 space-y-1">
                                   <li><strong>Hallucinations:</strong> The model can sometimes generate incorrect or fabricated information. This is why features like the Symptom Checker include a strong disclaimer that it is not a substitute for professional advice.</li>
                                   <li><strong>Bias:</strong> The model was trained on a vast amount of text and code from the internet, which can contain human biases. These biases can be reflected in the model's output.</li>
                                   <li><strong>Safety:</strong> The Gemini API includes safety filters to block harmful content, but it's a continuous area of research. I've also implemented error handling to manage cases where the API might be overloaded or unavailable.</li>
                                </ul>"
                            </p>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
