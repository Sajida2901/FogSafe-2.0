const LANG_TAGS = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

export function isSpeechRecognitionSupported() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

export function createSpeechRecognizer({ language = 'en', continuous = false, onResult, onError, onEnd }) {
  if (!isSpeechRecognitionSupported()) return null;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = LANG_TAGS[language] || 'en-US';
  recognition.interimResults = false;
  recognition.continuous = continuous;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const last = event.results[event.results.length - 1];
    if (last && last[0]) {
      onResult?.(last[0].transcript);
    }
  };
  recognition.onerror = (event) => {
    onError?.(event.error || 'recognition_error');
  };
  recognition.onend = () => {
    onEnd?.();
  };
  return recognition;
}
