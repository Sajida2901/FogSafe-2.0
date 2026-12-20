import { ASSISTANT_MESSAGES } from './assistantMessages.js';
import { askAssistantApi } from '../../services/api.js';

export function detectLocalIntent(message) {
  const text = (message || '').toLowerCase().trim();
  if (/(stop|quiet|silence|mute|ఆపు|रुको|चुप|बंद)/.test(text)) return 'stop';
  if (/(vehicle|car|bus|truck|lorry|వాహన|కారు|बस|ट्रक|वाहन)/.test(text)) return 'vehicle';
  if (/(language|telugu|hindi|english|భాష|తెలుగు|हिंदी|हिन्दी|भाषा)/.test(text)) return 'language';
  if (/(read|alert|listen|హెచ్చరిక|చదువు|अलर्ट|पढ़ो|सुनाओ)/.test(text)) return 'read_alert';
  if (/(explain|why|visibility|fog|వివరించు|పొగమంచు|समझाओ|कोहरा|दृश्यता)/.test(text)) return 'explain';
  if (/(plan|route|journey|trip|navigate|మార్గం|ప్రయాణం|यात्रा|रूट)/.test(text)) return 'plan';
  if (/(help|how|guide|tutorial|సహాయం|మदद|मदद|सहायता)/.test(text)) return 'help';
  return 'fallback';
}

const ACTION_MAP = {
  help: 'START_TOUR',
  plan: 'NAVIGATE_PLANNER',
  explain: 'EXPLAIN_ROUTE',
  read_alert: 'READ_ALERT',
  language: 'OPEN_LANGUAGE',
  vehicle: 'NAVIGATE_VEHICLE',
  stop: 'STOP_SPEAKING',
  fallback: null,
};

export async function processFogiCommand({ message, language = 'en', context = {} }) {
  const backendReply = await askAssistantApi({ message, language, context });
  if (backendReply && backendReply.reply) {
    return backendReply;
  }
  const intent = detectLocalIntent(message);
  const pack = ASSISTANT_MESSAGES[language] || ASSISTANT_MESSAGES.en;
  let reply = pack[intent] || pack.fallback;
  if (intent === 'explain' && context.risk_level) {
    reply = `${reply} Current assessment: ${context.risk_level}.`;
  }
  return {
    intent,
    action: ACTION_MAP[intent],
    reply,
    language,
    architecture: 'rule-based (AI-ready)',
  };
}
