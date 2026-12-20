import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import LanguageSelector from './LanguageSelector.jsx';

export default function Navbar() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/planner', label: t.nav.planner },
    { to: '/results', label: t.nav.results },
    { to: '/vehicle', label: t.nav.vehicle },
    { to: '/about', label: t.nav.about },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-wordmark" onClick={() => setOpen(false)}>
          <img
            src="/favicon.svg"
            alt=""
            className="brand-logo-mark"
            width="32"
            height="32"
          />
          <span>{t.brand}</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="nav-desktop-only">
            <LanguageSelector />
          </div>
          <Link to="/planner" className="btn btn-accent-light btn-sm nav-desktop-only">
            {t.nav.startJourney}
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="mobile-drawer">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 6 }}>
            <LanguageSelector />
            <Link
              to="/planner"
              className="btn btn-accent-light btn-sm"
              onClick={() => setOpen(false)}
            >
              {t.nav.startJourney}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
