import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
} from '../features/assistant/voiceInput.js';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../features/assistant/voiceOutput.js';

export function useVoice({ language = 'en', onTranscript, onMissingVoice }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [wakeWordActive, setWakeWordActive] = useState(false);
  const recognitionRef = useRef(null);
  const wakeRef = useRef(null);

  const sttSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    setVoiceError('');
    if (!sttSupported) {
      setVoiceError('stt_unsupported');
      return false;
    }
    stopListening();
    const rec = createSpeechRecognizer({
      language,
      continuous: false,
      onResult: (transcript) => {
        setIsListening(false);
        onTranscript?.(transcript);
      },
      onError: (err) => {
        setIsListening(false);
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setVoiceError('mic_denied');
        } else if (err !== 'no-speech' && err !== 'aborted') {
          setVoiceError(err);
        }
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
    if (!rec) return false;
    recognitionRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
      return true;
    } catch {
      setIsListening(false);
      return false;
    }
  }, [language, onTranscript, sttSupported, stopListening]);

  const speak = useCallback(
    (text) => {
      if (!ttsSupported) return false;
      return speakText({
        text,
        language,
        rate: 0.98,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onMissingVoice: () => onMissingVoice?.(),
      });
    },
    [language, onMissingVoice, ttsSupported]
  );

  const cancelSpeech = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  // Optional "Hey Fogi" wake-word listener where browser supports continuous recognition
  useEffect(() => {
    if (!wakeWordActive || !sttSupported) {
      if (wakeRef.current) {
        try {
          wakeRef.current.stop();
        } catch {
          // ignore
        }
        wakeRef.current = null;
      }
      return undefined;
    }

    const rec = createSpeechRecognizer({
      language: 'en',
      continuous: true,
      onResult: (transcript) => {
        const lower = (transcript || '').toLowerCase();
        if (lower.includes('hey fogi') || lower.includes('hi fogi') || lower.includes('ok fogi')) {
          const cleaned = lower
            .replace(/hey fogi|hi fogi|ok fogi/gi, '')
            .trim();
          onTranscript?.(cleaned || 'help me');
        }
      },
      onError: () => {
        setWakeWordActive(false);
      },
      onEnd: () => {
        wakeRef.current = null;
      },
    });
    if (!rec) return undefined;
    wakeRef.current = rec;
    try {
      rec.start();
    } catch {
      setWakeWordActive(false);
    }

    return () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
      wakeRef.current = null;
    };
  }, [wakeWordActive, sttSupported, onTranscript]);

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening]);

  return {
    sttSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    voiceError,
    wakeWordActive,
    setWakeWordActive,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
  };
}
