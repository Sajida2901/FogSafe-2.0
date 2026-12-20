import { Link } from 'react-router-dom';
import { ArrowRight, Mic, Monitor, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import EmergencyNotice from '../components/EmergencyNotice.jsx';

export default function Home({ onOpenFogi }) {
  const { t } = useLanguage();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <img
          src="/images/hero_foggy_highway.jpg"
          alt="Highway winding through morning fog at dawn"
          className="hero-bg-image"
          referrerPolicy="no-referrer"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="container hero-grid">
          <div>
            <p className="hero-kicker">{t.home.kicker}</p>
            <h1 className="hero-title">{t.home.title}</h1>
            <p className="hero-subtitle">{t.home.subtitle}</p>
            <div className="hero-cta-row">
              <Link to="/planner" className="btn btn-accent-light btn-lg">
                <span>{t.home.startBtn}</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/vehicle" className="btn btn-outline-dark btn-lg">
                <Monitor size={18} />
                <span>{t.home.vehicleBtn}</span>
              </Link>
            </div>
            <div className="hero-meta-line">
              <span>{t.home.meta1}</span>
              <span aria-hidden="true">·</span>
              <span>{t.home.meta2}</span>
              <span aria-hidden="true">·</span>
              <span>{t.home.meta3}</span>
            </div>
          </div>

          <aside className="hero-preview-panel" aria-label={t.home.previewTitle}>
            <div className="hero-preview-title">{t.home.previewTitle}</div>
            <ul className="hero-preview-list">
              <li className="hero-preview-item">
                <span className="hero-preview-label">{t.home.previewItem1Label}</span>
                <span className="hero-preview-value">{t.home.previewItem1Value}</span>
              </li>
              <li className="hero-preview-item">
                <span className="hero-preview-label">{t.home.previewItem2Label}</span>
                <span className="hero-preview-value">{t.home.previewItem2Value}</span>
              </li>
              <li className="hero-preview-item">
                <span className="hero-preview-label">{t.home.previewItem3Label}</span>
                <span className="hero-preview-value">{t.home.previewItem3Value}</span>
              </li>
              <li className="hero-preview-item">
                <span className="hero-preview-label">{t.home.previewItem4Label}</span>
                <span className="hero-preview-value">{t.home.previewItem4Value}</span>
              </li>
            </ul>
          </aside>
        </div>
      </section>

      {/* About FogSafe */}
      <section className="section section-white">
        <div className="container">
          <div className="bento-grid" style={{ alignItems: 'start' }}>
            <div>
              <p className="section-kicker">{t.home.aboutKicker}</p>
              <h2 className="section-title">{t.home.aboutTitle}</h2>
              <p className="section-lead">{t.home.aboutLead}</p>
            </div>
            <div className="grid-1" style={{ display: 'grid', gap: 16 }}>
              <div className="card" style={{ background: 'var(--surface-canvas)' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{t.home.aboutCard1Title}</h3>
                <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
                  {t.home.aboutCard1Desc}
                </p>
              </div>
              <div className="card" style={{ background: 'var(--surface-canvas)' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{t.home.aboutCard2Title}</h3>
                <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
                  {t.home.aboutCard2Desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-light">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">{t.home.howKicker}</p>
            <h2 className="section-title">{t.home.howTitle}</h2>
          </div>

          <div className="step-row">
            <div>
              <div className="step-num">01</div>
              <h3 className="step-title">{t.home.step1Title}</h3>
              <p className="step-desc">{t.home.step1Desc}</p>
            </div>
            <div>
              <div className="step-num">02</div>
              <h3 className="step-title">{t.home.step2Title}</h3>
              <p className="step-desc">{t.home.step2Desc}</p>
            </div>
            <div>
              <div className="step-num">03</div>
              <h3 className="step-title">{t.home.step3Title}</h3>
              <p className="step-desc">{t.home.step3Desc}</p>
            </div>
            <div>
              <div className="step-num">04</div>
              <h3 className="step-title">{t.home.step4Title}</h3>
              <p className="step-desc">{t.home.step4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="section section-white">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">{t.home.featuresKicker}</p>
            <h2 className="section-title">{t.home.featuresTitle}</h2>
          </div>

          <div className="grid-2">
            <article className="card">
              <h3 style={{ fontSize: '1.18rem', marginBottom: 10 }}>{t.home.feat1Title}</h3>
              <p style={{ color: 'var(--ink-500)' }}>{t.home.feat1Desc}</p>
            </article>
            <article className="card">
              <h3 style={{ fontSize: '1.18rem', marginBottom: 10 }}>{t.home.feat2Title}</h3>
              <p style={{ color: 'var(--ink-500)' }}>{t.home.feat2Desc}</p>
            </article>
            <article className="card">
              <h3 style={{ fontSize: '1.18rem', marginBottom: 10 }}>{t.home.feat3Title}</h3>
              <p style={{ color: 'var(--ink-500)' }}>{t.home.feat3Desc}</p>
            </article>
            <article className="card">
              <h3 style={{ fontSize: '1.18rem', marginBottom: 10 }}>{t.home.feat4Title}</h3>
              <p style={{ color: 'var(--ink-500)' }}>{t.home.feat4Desc}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Vehicle Support */}
      <section className="section section-light">
        <div className="container">
          <div className="section-header">
            <p className="section-kicker">{t.home.vehiclesKicker}</p>
            <h2 className="section-title">{t.home.vehiclesTitle}</h2>
          </div>

          <div className="grid-3">
            <Link to="/vehicle?type=car" className="vehicle-card">
              <div className="vehicle-card-img-wrap">
                <img
                  src="/images/vehicle_car_fog.jpg"
                  alt="Sedan driving in light morning fog"
                  className="vehicle-card-img"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="vehicle-card-body">
                <h3 style={{ fontSize: '1.18rem' }}>{t.home.carTitle}</h3>
                <p style={{ color: 'var(--ink-500)', fontSize: '0.94rem' }}>{t.home.carDesc}</p>
              </div>
            </Link>

            <Link to="/vehicle?type=bus" className="vehicle-card">
              <div className="vehicle-card-img-wrap">
                <img
                  src="/images/vehicle_bus_fog.jpg"
                  alt="Intercity coach bus driving through fog"
                  className="vehicle-card-img"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="vehicle-card-body">
                <h3 style={{ fontSize: '1.18rem' }}>{t.home.busTitle}</h3>
                <p style={{ color: 'var(--ink-500)', fontSize: '0.94rem' }}>{t.home.busDesc}</p>
              </div>
            </Link>

            <Link to="/vehicle?type=truck" className="vehicle-card">
              <div className="vehicle-card-img-wrap">
                <img
                  src="/images/vehicle_truck_fog.jpg"
                  alt="Heavy cargo truck on misty highway"
                  className="vehicle-card-img"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="vehicle-card-body">
                <h3 style={{ fontSize: '1.18rem' }}>{t.home.truckTitle}</h3>
                <p style={{ color: 'var(--ink-500)', fontSize: '0.94rem' }}>{t.home.truckDesc}</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Fogi Assistant Intro */}
      <section className="section section-navy">
        <div className="container">
          <div
            className="grid-2"
            style={{ alignItems: 'center', gridTemplateColumns: '0.75fr 1.25fr', gap: 40 }}
          >
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: 24,
                  overflow: 'hidden',
                  border: '1px solid rgba(103, 232, 249, 0.35)',
                  background: 'var(--navy-800)',
                }}
              >
                <img
                  src="/images/fogi_companion_avatar.jpg"
                  alt="Fogi friendly voice companion robot"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div>
              <p className="section-kicker">{t.home.fogiKicker}</p>
              <h2 className="section-title">{t.home.fogiTitle}</h2>
              <p className="section-lead" style={{ marginBottom: 16 }}>
                {t.home.fogiLead}
              </p>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--cyan-300)',
                  fontFamily: 'var(--font-mono)',
                  marginBottom: 24,
                }}
              >
                {t.home.fogiCmdList}
              </p>
              <button type="button" className="btn btn-accent-light btn-lg" onClick={onOpenFogi}>
                <Mic size={18} />
                <span>{t.home.fogiBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Notice */}
      <section className="section section-light" style={{ paddingTop: 48, paddingBottom: 56 }}>
        <div className="container">
          <EmergencyNotice />
          <div
            style={{
              marginTop: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.88rem',
              color: 'var(--ink-500)',
            }}
          >
            <ShieldCheck size={16} aria-hidden="true" />
            <span>
              <Link to="/about" style={{ textDecoration: 'underline', color: 'var(--cyan-600)' }}>
                {t.nav.about}
              </Link>
              {' · '}
              {t.about.lead}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
