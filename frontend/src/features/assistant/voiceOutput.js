const LANG_PREFIX = {
  en: 'en',
  te: 'te',
  hi: 'hi',
};

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function findVoiceForLanguage(language = 'en') {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const prefix = LANG_PREFIX[language] || 'en';
  return (
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix + '-in')) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix)) ||
    null
  );
}

export function speakText({ text, language = 'en', rate = 1.0, onStart, onEnd, onMissingVoice }) {
  if (!isSpeechSynthesisSupported() || !text) {
    onEnd?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = findVoiceForLanguage(language);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-US';
    if (language !== 'en') {
      onMissingVoice?.();
    }
  }
  utterance.rate = rate;
  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
