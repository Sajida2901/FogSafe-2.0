import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import './App.css';
import { LanguageProvider, useLanguage } from './hooks/useLanguage.js';
import { useVoice } from './hooks/useVoice.js';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';
import { loadPreferences, savePreferences } from './services/api.js';
import { processFogiCommand } from './features/assistant/FogiEngine.js';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import WelcomePopup from './components/WelcomePopup.jsx';
import FogiAssistant from './components/FogiAssistant.jsx';
import Home from './pages/Home.jsx';
import RoutePlanner from './pages/RoutePlanner.jsx';
import Results from './pages/Results.jsx';
import VehicleDashboard from './pages/VehicleDashboard.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';

function FogSafeShell() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();

  const [journey, setJourney] = useState(null);
  const [fogiOpen, setFogiOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [tipMessage, setTipMessage] = useState('');
  const [voiceNotice, setVoiceNotice] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    let active = true;
    loadPreferences().then((prefs) => {
      if (active && !prefs?.welcome_completed) {
        setShowWelcome(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 0 ? [{ role: 'assistant', text: t.fogi.welcomeMessage }] : prev
    );
  }, [t.fogi.welcomeMessage]);

  const buildSpokenAssessment = useCallback(() => {
    if (!journey?.assessment) {
      return t.results.noRouteDesc;
    }
    const level = journey.assessment.risk_level || 'UNAVAILABLE';
    const copy = t.risk[level] || t.risk.UNAVAILABLE;
    const scorePart =
      journey.assessment.risk_score != null ? ` Score: ${journey.assessment.risk_score} out of 100.` : '';
    const advice = (journey.assessment.recommendations || []).slice(0, 2).join(' ');
    return `${copy.label}. ${copy.title}.${scorePart} ${copy.meaning} ${advice}`;
  }, [journey, t]);

  const handleMissingVoice = useCallback(() => {
    setVoiceNotice(t.common.voiceLangMissing);
  }, [t.common.voiceLangMissing]);

  const commandHandlerRef = useRef(null);
  const handleTranscript = useCallback((text) => {
    commandHandlerRef.current?.(text);
  }, []);

  const voice = useVoice({
    language,
    onTranscript: handleTranscript,
    onMissingVoice: handleMissingVoice,
  });

  const handleHearAssessment = useCallback(() => {
    setVoiceNotice('');
    voice.speak(buildSpokenAssessment());
  }, [buildSpokenAssessment, voice]);

  const appendAssistantReply = useCallback(
    (text, shouldSpeak = true) => {
      setMessages((prev) => [...prev, { role: 'assistant', text }]);
      if (shouldSpeak) {
        voice.speak(text);
      }
    },
    [voice]
  );

  const handleStartTour = useCallback(() => {
    setShowWelcome(false);
    setFogiOpen(true);
    savePreferences({ welcome_completed: true });
    const stepsText = (t.fogi.tourSteps || []).join(' ');
    setMessages((prev) => [
      ...prev,
      ...(t.fogi.tourSteps || []).map((step) => ({ role: 'assistant', text: step })),
    ]);
    voice.speak(stepsText);
  }, [t.fogi.tourSteps, voice]);

  const handleSkipWelcome = useCallback(() => {
    setShowWelcome(false);
    savePreferences({ welcome_completed: true });
  }, []);

  const handleSendCommand = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text) return;
      setVoiceNotice('');
      setFogiOpen(true);
      setMessages((prev) => [...prev, { role: 'user', text }]);

      const result = await processFogiCommand({
        message: text,
        language,
        context: {
          risk_level: journey?.assessment?.risk_level || null,
          origin: journey?.route?.origin?.name || null,
          destination: journey?.route?.destination?.name || null,
        },
      });

      if (result.action === 'STOP_SPEAKING') {
        voice.cancelSpeech();
        appendAssistantReply(result.reply, false);
        return;
      }

      if (result.action === 'START_TOUR') {
        handleStartTour();
        return;
      }

      if (result.action === 'NAVIGATE_PLANNER') {
        navigate('/planner');
        setTipMessage(t.fogi.tipPlan);
        appendAssistantReply(result.reply, true);
        return;
      }

      if (result.action === 'NAVIGATE_VEHICLE') {
        navigate('/vehicle');
        appendAssistantReply(result.reply, true);
        return;
      }

      if (result.action === 'READ_ALERT') {
        const spoken = buildSpokenAssessment();
        appendAssistantReply(spoken, true);
        return;
      }

      if (result.action === 'OPEN_LANGUAGE') {
        setTipMessage(t.fogi.tipLanguage);
        appendAssistantReply(result.reply, true);
        return;
      }

      if (result.action === 'EXPLAIN_ROUTE') {
        const detail = journey?.assessment
          ? `${result.reply} ${(journey.assessment.reasons || []).slice(0, 2).join(' ')}`
          : result.reply;
        appendAssistantReply(detail, true);
        return;
      }

      appendAssistantReply(result.reply, true);
    },
    [appendAssistantReply, buildSpokenAssessment, handleStartTour, journey, language, navigate, t.fogi.tipLanguage, t.fogi.tipPlan, voice]
  );

  commandHandlerRef.current = handleSendCommand;

  const handleJourneyComplete = useCallback(
    (result) => {
      setJourney(result);
    },
    []
  );

  return (
    <div className="app-shell">
      {!isOnline && (
        <div className="offline-banner" role="alert">
          {t.common.offlineBanner}
        </div>
      )}

      <Navbar />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home onOpenFogi={() => setFogiOpen(true)} />} />
          <Route
            path="/planner"
            element={
              <RoutePlanner
                journey={journey}
                onJourneyComplete={handleJourneyComplete}
                onTip={(msg) => setTipMessage(msg)}
              />
            }
          />
          <Route
            path="/results"
            element={
              <Results
                journey={journey}
                isSpeaking={voice.isSpeaking}
                onHearAssessment={handleHearAssessment}
                onStopSpeaking={voice.cancelSpeech}
              />
            }
          />
          <Route
            path="/vehicle"
            element={
              <VehicleDashboard
                journey={journey}
                isSpeaking={voice.isSpeaking}
                onListenAlert={handleHearAssessment}
                onStopSpeaking={voice.cancelSpeech}
                onOpenFogi={() => setFogiOpen(true)}
              />
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />

      <WelcomePopup
        visible={showWelcome && !fogiOpen}
        onHelp={handleStartTour}
        onSkip={handleSkipWelcome}
      />

      <FogiAssistant
        isOpen={fogiOpen}
        onToggle={() => {
          setFogiOpen((v) => !v);
          setShowWelcome(false);
        }}
        messages={messages}
        onSendMessage={handleSendCommand}
        isListening={voice.isListening}
        isSpeaking={voice.isSpeaking}
        sttSupported={voice.sttSupported}
        wakeWordActive={voice.wakeWordActive}
        onToggleWakeWord={() => voice.setWakeWordActive((w) => !w)}
        onStartVoice={() => {
          setVoiceNotice('');
          const started = voice.startListening();
          if (!started && !voice.sttSupported) {
            setVoiceNotice(t.common.voiceNotSupported);
          }
        }}
        onStopVoice={voice.stopListening}
        onStopSpeaking={voice.cancelSpeech}
        voiceNotice={
          voiceNotice ||
          (voice.voiceError === 'stt_unsupported'
            ? t.common.voiceNotSupported
            : voice.voiceError === 'mic_denied'
            ? 'Microphone permission was denied. You can still type commands to Fogi.'
            : '')
        }
        tipMessage={tipMessage}
        onDismissTip={() => setTipMessage('')}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <FogSafeShell />
      </BrowserRouter>
    </LanguageProvider>
  );
}
