'use client';

import { Mic, MicOff } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Button } from './button';
import { useToast } from '@/hooks/use-toast';

interface VoiceInputButtonProps {
  onTranscript: (transcript: string) => void;
  isListening: boolean;
  setIsListening: (isListening: boolean) => void;
}

// Check for SpeechRecognition
const SpeechRecognition =
  (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));


export default function VoiceInputButton({ onTranscript, isListening, setIsListening }: VoiceInputButtonProps) {
  const { toast } = useToast();
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!SpeechRecognition) {
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false; // Changed to false for faster final results
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        onTranscript(finalTranscript.trim() + ' ');
      }
    };
    
    recognition.onend = () => {
        if (isListening) {
           // If it stops unexpectedly, stop listening state
           setIsListening(false);
        }
    }

    recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
             toast({
                variant: 'destructive',
                title: 'Microphone Access Denied',
                description: 'Please allow microphone access in your browser settings to use voice input.',
            });
        }
        setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if(recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onTranscript, toast, setIsListening, isListening]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
         toast({
            variant: 'destructive',
            title: 'Voice Input Not Supported',
            description: 'Your browser does not support the Web Speech API.',
        });
        return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        // This can happen if start() is called while it's already starting
        setIsListening(false);
      }
    }
  };

  return (
    <Button
      type="button"
      variant={isListening ? 'destructive' : 'outline'}
      size="icon"
      onClick={toggleListening}
      aria-label={isListening ? 'Stop listening' : 'Start listening'}
    >
      {isListening ? <MicOff /> : <Mic />}
    </Button>
  );
}
