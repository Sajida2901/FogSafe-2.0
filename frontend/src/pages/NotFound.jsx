import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="section section-light">
      <div className="container" style={{ textAlign: 'center', maxWidth: 520, padding: '64px 16px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: 12 }}>404</h1>
        <h2 style={{ fontSize: '1.35rem', marginBottom: 10 }}>{t.notFound.title}</h2>
        <p style={{ color: 'var(--ink-500)', marginBottom: 24 }}>{t.notFound.body}</p>
        <Link to="/" className="btn btn-primary">
          {t.notFound.backHome}
        </Link>
      </div>
    </section>
  );
}
