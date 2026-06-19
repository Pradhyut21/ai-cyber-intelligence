'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  language: 'EN' | 'KN';
  className?: string;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({ 
  onTranscript, 
  language, 
  className = '' 
}) => {
  const { t, isKn } = useI18n();
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check compatibility
    const SpeechRecognition = 
      (window as any).SpeechRecognition || 
      (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false; // Stop when the user stops speaking
      rec.interimResults = false; // Only finalize results
      
      rec.onstart = () => {
        setIsRecording(true);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        if (transcript) {
          onTranscript(transcript);
        }
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error:', e);
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, [onTranscript]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert(isKn 
        ? 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಯನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. ಕ್ರೋಮ್ ಬಳಸಿ.' 
        : 'Voice input is not supported in this browser. Please use Google Chrome.'
      );
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      // Set language locale dynamically based on translation state
      recognitionRef.current.lang = language === 'KN' ? 'kn-IN' : 'en-IN';
      recognitionRef.current.start();
    }
  };

  return (
    <button
      type="button"
      onClick={toggleRecording}
      className={`p-2.5 rounded-full border shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-red-500/20 ${
        isRecording 
          ? 'bg-[#C8102E] text-white border-[#C8102E] animate-pulse scale-110' 
          : 'bg-white text-neutral-500 border-neutral-300 hover:text-neutral-700 hover:bg-neutral-50'
      } ${className}`}
      title={isRecording ? t('micActive') : t('micInactive')}
    >
      {isRecording ? (
        <Mic className="w-5 h-5 text-white" />
      ) : (
        <Mic className="w-5 h-5 text-neutral-500" />
      )}
    </button>
  );
};
export default VoiceInput;
