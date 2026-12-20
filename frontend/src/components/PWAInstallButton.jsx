import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.js';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useLanguage();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button type="button" className="btn btn-secondary btn-sm" onClick={install}>
        <Download size={15} />
        <span>{t.common.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowGuide(true)}>
          <Download size={15} />
          <span>{t.common.installApp}</span>
        </button>
        {showGuide && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1500,
              background: 'rgba(6,15,30,0.65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <div className="card" style={{ maxWidth: 360, width: '100%' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 10 }}>Install on iPhone / iPad</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-700)', marginBottom: 16 }}>
                Tap the Safari <strong>Share</strong> icon, then select{' '}
                <strong>Add to Home Screen</strong>.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowGuide(false)}>
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
