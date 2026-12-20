import { ShieldAlert } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

export default function EmergencyNotice() {
  const { t } = useLanguage();
  return (
    <div className="emergency-notice" role="note">
      <ShieldAlert size={20} style={{ color: 'var(--cyan-600)', flexShrink: 0, marginTop: 2 }} />
      <div>
        <strong style={{ color: 'var(--ink-900)', display: 'block', marginBottom: 4 }}>
          {t.common.safetyNoteTitle}
        </strong>
        <span>{t.common.safetyNoteBody}</span>
      </div>
    </div>
  );
}
