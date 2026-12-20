import { useEffect, useState } from 'react';
import { Send, VolumeX, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import VoiceButton from './VoiceButton.jsx';

export default function FogiAssistant({
  isOpen,
  onToggle,
  messages,
  onSendMessage,
  isListening,
  isSpeaking,
  sttSupported,
  wakeWordActive,
  onToggleWakeWord,
  onStartVoice,
  onStopVoice,
  onStopSpeaking,
  voiceNotice,
  tipMessage,
  onDismissTip,
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const el = document.getElementById('fogi-chat-scroll');
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    onSendMessage(text);
  };

  const quickCommands = [
    { label: t.fogi.quickHelp, cmd: 'help me' },
    { label: t.fogi.quickPlan, cmd: 'plan my journey' },
    { label: t.fogi.quickExplain, cmd: 'explain the route' },
    { label: t.fogi.quickRead, cmd: 'read my alert' },
    { label: t.fogi.quickVehicle, cmd: 'open vehicle mode' },
    { label: t.fogi.quickStop, cmd: 'stop speaking' },
  ];

  const statusText = isListening
    ? t.fogi.listening
    : isSpeaking
    ? t.fogi.speaking
    : t.fogi.ready;

  return (
    <div className="fogi-dock">
      {!isOpen && tipMessage && (
        <div className="fogi-tip-toast" role="status">
          <span>{tipMessage}</span>
          <button
            type="button"
            aria-label="Dismiss tip"
            onClick={onDismissTip}
            style={{ background: 'transparent', border: 'none', color: '#cbd5e1', padding: 0 }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {isOpen && (
        <section className="fogi-panel" aria-label="Fogi voice assistant">
          <div className="fogi-panel-head">
            <div className="fogi-head-id">
              <div className={`fogi-avatar-ring ${isSpeaking ? 'fogi-svg-wrap speaking' : ''}`}>
                <img
                  src="/images/fogi_companion_avatar.jpg"
                  alt="Fogi"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="fogi-head-name">{t.fogi.name}</div>
                <div className="fogi-head-state">{statusText}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {isSpeaking && (
                <button
                  type="button"
                  className="fogi-icon-btn"
                  onClick={onStopSpeaking}
                  title={t.fogi.stop}
                  aria-label={t.fogi.stop}
                >
                  <VolumeX size={16} />
                </button>
              )}
              <button
                type="button"
                className="fogi-icon-btn"
                onClick={onToggle}
                aria-label="Close Fogi assistant"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="fogi-voice-bar">
            <span>{sttSupported ? t.fogi.wakeNote : t.common.voiceNotSupported}</span>
            {sttSupported && (
              <button
                type="button"
                className="fogi-cmd-btn"
                onClick={onToggleWakeWord}
                style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
              >
                {wakeWordActive ? t.fogi.wakeToggleOn : t.fogi.wakeToggleOff}
              </button>
            )}
          </div>

          {voiceNotice && (
            <div
              style={{
                padding: '8px 14px',
                background: '#fef3c7',
                color: '#78350f',
                fontSize: '0.8rem',
              }}
            >
              {voiceNotice}
            </div>
          )}

          <div id="fogi-chat-scroll" className="fogi-body">
            {messages.map((m, idx) => (
              <div key={idx} className={`fogi-msg ${m.role}`}>
                {m.text}
              </div>
            ))}
          </div>

          <div className="fogi-quick-cmds">
            {quickCommands.map((q) => (
              <button
                key={q.cmd}
                type="button"
                className="fogi-cmd-btn"
                onClick={() => onSendMessage(q.cmd)}
              >
                {q.label}
              </button>
            ))}
          </div>

          <form className="fogi-input-row" onSubmit={handleSubmit}>
            <VoiceButton
              isListening={isListening}
              supported={sttSupported}
              label={t.fogi.micBtn}
              onClick={isListening ? onStopVoice : onStartVoice}
            />
            <input
              type="text"
              className="fogi-text-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.fogi.inputPlaceholder}
              aria-label={t.fogi.inputPlaceholder}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              aria-label={t.fogi.send}
              style={{ padding: '8px 11px' }}
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`fogi-launcher ${isListening ? 'listening' : ''}`}
        onClick={onToggle}
        aria-label={`Open ${t.fogi.name} assistant`}
      >
        <div className="fogi-avatar-ring">
          <img
            src="/images/fogi_companion_avatar.jpg"
            alt="Fogi"
            referrerPolicy="no-referrer"
          />
        </div>
        <span className="fogi-launcher-label">{t.fogi.name}</span>
      </button>
    </div>
  );
}
