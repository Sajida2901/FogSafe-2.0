import { Mic, MicOff } from 'lucide-react';

export default function VoiceButton({ isListening, supported, onClick, label = 'Voice input' }) {
  return (
    <button
      type="button"
      className={`btn btn-sm ${isListening ? 'btn-danger' : 'btn-primary'}`}
      onClick={onClick}
      aria-label={label}
      title={supported ? label : 'Voice input not supported in this browser'}
      style={{ padding: '8px 11px' }}
    >
      {isListening ? <MicOff size={16} /> : <Mic size={16} />}
    </button>
  );
}
