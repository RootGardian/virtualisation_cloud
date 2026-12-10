import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Mail,
  Phone,
  ArrowUpRight,
  ShieldCheck,
  FileText,
  Check,
  Send
} from 'lucide-react';
import AseguimLogo from './AseguimLogo';

const LinkedinIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.78v8.37H6.46v-8.37M7.85 6.25a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24Z" />
  </svg>
);

const FacebookIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
  </svg>
);

const TwitterIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
        setSubscribed(false);
      }, 4000);
    }
  };

  const handleSectionNav = (e, sectionId) => {
    e.preventDefault();
    if (location.pathname === '/' || location.pathname === '') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      navigate('/', { state: { scrollTo: sectionId } });
    }
  };

  return (
    <footer
      className="relative w-full bg-[#041f1c] text-zinc-300 border-t border-white/10 overflow-hidden font-sans"
      style={{
        width: '100%',
        backgroundColor: '#041f1c',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      {/* ── Filet lumineux technique supérieur ultra-fin ── */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px] pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(226,120,56,0.4) 25%, rgba(45,212,191,0.4) 75%, transparent 100%)'
        }}
      />

      {/* ── CONTENEUR PRINCIPAL AVEC AÉRATION MAJESTUEUSE & CENTRAGE UNIVERSEL ── */}
      <div
        className="w-full mx-auto px-4 sm:px-8 md:px-12 lg:px-16"
        style={{
          maxWidth: '1400px',
          width: '100%',
          margin: '0 auto',
          paddingTop: '80px',
          paddingBottom: '50px',
          paddingLeft: 'clamp(16px, 4vw, 32px)',
          paddingRight: 'clamp(16px, 4vw, 32px)',
          boxSizing: 'border-box'
        }}
      >
        {/* Grille principale en 4 colonnes statutaires et parfaitement réparties */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 xl:gap-14"
          style={{
            paddingBottom: '70px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >

          {/* ── COLONNE 1 : IDENTITÉ & VISION ── */}
          <div className="flex flex-col justify-between" style={{ minHeight: '300px' }}>
            <div>
              {/* Logo officiel ASEGUIM */}
              <Link to="/" className="inline-block mb-8 focus:outline-none" style={{ marginBottom: '28px' }}>
                <AseguimLogo inverted={true} showBranding={false} />
              </Link>

              <p
                className="text-sm text-zinc-400 max-w-sm"
                style={{
                  lineHeight: '1.85',
                  fontSize: '13.5px',
                  color: '#94a3b8',
                  marginBottom: '24px',
                }}
              >
                Le rassemblement officiel de référence de la jeunesse estudiantine et des cadres guinéens au Maroc. Deux journées stratégiques d'innovation, d'intégration économique et de leadership sous l'horizon Simandou 2040.
              </p>

              <div
                className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-xs text-zinc-400 font-medium"
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  padding: '6px 14px',
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>En partenariat avec Guinée Connexion Events</span>
              </div>
            </div>
          </div>

          {/* ── COLONNE 2 : SOMMET & NAVIGATION ── */}
          <div>
            <div
              className="text-xs font-mono tracking-widest text-zinc-400 uppercase font-semibold mb-8"
              style={{ letterSpacing: '0.2em', fontSize: '11px', marginBottom: '32px', color: '#94a3b8' }}
            >
              Sommet &amp; Navigation
            </div>

            <ul
              className="flex flex-col"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                padding: 0,
                margin: 0,
                listStyle: 'none',
              }}
            >
              <li>
                <a
                  href="#accueil"
                  onClick={(e) => handleSectionNav(e, 'accueil')}
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Accueil &amp; Présentation
                </a>
              </li>
              <li>
                <a
                  href="#vision"
                  onClick={(e) => handleSectionNav(e, 'vision')}
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Vision &amp; Simandou 2040
                </a>
              </li>
              <li>
                <a
                  href="#parrain"
                  onClick={(e) => handleSectionNav(e, 'parrain')}
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Parrain &amp; Invité d'Honneur
                </a>
              </li>
              <li>
                <a
                  href="#programme"
                  onClick={(e) => handleSectionNav(e, 'programme')}
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Programme des 3 Panels
                </a>
              </li>
              <li>
                <a
                  href="#pitch"
                  onClick={(e) => handleSectionNav(e, 'pitch')}
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Pitch Diaspora Challenge
                </a>
              </li>
              <li>
                <a
                  href="#partenaires"
                  onClick={(e) => handleSectionNav(e, 'partenaires')}
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Partenaires Fondateurs
                </a>
              </li>
              <li>
                <Link
                  to="/tickets"
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#94a3b8' }}
                  className="hover:text-white transition-colors"
                >
                  Pass &amp; Billetterie
                </Link>
              </li>
              <li>
                <Link
                  to="/registration"
                  style={{ fontSize: '14px', textDecoration: 'none', color: '#ffffff', fontWeight: 600 }}
                  className="hover:text-[#E27838] transition-colors"
                >
                  Accréditation Gratuite
                </Link>
              </li>
            </ul>
          </div>

          {/* ── COLONNE 3 : INFORMATIONS & LIEU ── */}
          <div>
            <div
              className="text-xs font-mono tracking-widest text-zinc-400 uppercase font-semibold mb-8"
              style={{ letterSpacing: '0.2em', fontSize: '11px', marginBottom: '32px', color: '#94a3b8' }}
            >
              Informations &amp; Lieu
            </div>

            <div
              className="flex flex-col"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
              }}
            >
              {/* Lieu */}
              <div className="flex items-start gap-3.5">
                <MapPin size={17} className="text-zinc-400 mt-1 shrink-0" style={{ color: '#94a3b8', flexShrink: 0 }} />
                <div>
                  <div className="font-semibold text-white tracking-wide" style={{ fontSize: '14px', color: '#ffffff' }}>
                    FST de Mohammedia
                  </div>
                  <div className="text-xs text-zinc-400 mt-1" style={{ color: '#94a3b8', fontSize: '12.5px' }}>
                    Mohammédia • Royaume du Maroc
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="flex items-start gap-3.5">
                <Calendar size={17} className="text-zinc-400 mt-1 shrink-0" style={{ color: '#94a3b8', flexShrink: 0 }} />
                <div>
                  <div className="font-semibold text-white tracking-wide" style={{ fontSize: '14px', color: '#ffffff' }}>
                    27 &amp; 28 Novembre 2026
                  </div>
                  <div className="text-xs text-zinc-400 mt-1" style={{ color: '#94a3b8', fontSize: '12.5px' }}>
                    Jour 1 : Panels &amp; Pitch • Jour 2 : Gala
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3.5">
                <Mail size={17} className="text-zinc-400 mt-1 shrink-0" style={{ color: '#94a3b8', flexShrink: 0 }} />
                <div>
                  <a
                    href="mailto:48h.aseguim.mohammedia@gmail.com"
                    className="text-sm text-zinc-300 hover:text-white transition-colors"
                    style={{ fontSize: '13.5px', color: '#cbd5e1', textDecoration: 'none' }}
                  >
                    48h.aseguim.mohammedia@gmail.com
                  </a>
                </div>
              </div>

              {/* Bouton Espace Staff & Organisation */}
              <div style={{ paddingTop: '12px' }}>
                <Link
                  to="/login"
                  className="group relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border transition-all duration-300 text-decoration-none"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                    border: '1px solid rgba(16, 185, 129, 0.28)',
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(8px)',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.6)';
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(255, 255, 255, 0.06) 100%)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.15)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.28)';
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)';
                    e.currentTarget.style.boxShadow = '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '8px',
                    background: 'rgba(16, 185, 129, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    color: '#34d399',
                    flexShrink: 0,
                    transition: 'all 0.25s ease'
                  }}>
                    <ShieldCheck size={15} />
                  </div>

                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#f8fafc',
                    letterSpacing: '0.02em',
                    whiteSpace: 'nowrap'
                  }}>
                    Espace Staff &amp; Organisation
                  </span>

                  <ArrowUpRight
                    size={14}
                    style={{
                      color: '#34d399',
                      transition: 'transform 0.25s ease',
                      flexShrink: 0
                    }}
                    className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </div>
          </div>

          {/* ── COLONNE 4 : DOSSIER OFFICIEL & ACTES ── */}
          <div>
            <div
              className="text-xs font-mono tracking-widest text-zinc-400 uppercase font-semibold mb-8"
              style={{ letterSpacing: '0.2em', fontSize: '11px', marginBottom: '32px', color: '#94a3b8' }}
            >
              Communiqués &amp; Actes
            </div>

            <p
              className="text-sm text-zinc-400 leading-relaxed mb-6"
              style={{
                fontSize: '13.5px',
                color: '#94a3b8',
                lineHeight: '1.8',
                marginBottom: '22px',
              }}
            >
              Recevez les synthèses des tables rondes, les actes officiels du sommet et les opportunités d'investissement diaspora.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col gap-3" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="email"
                value={newsletterEmail}
                onChange={e => setNewsletterEmail(e.target.value)}
                placeholder="votre.email@domaine.com"
                required
                className="w-full h-11 px-4 bg-white/[0.04] border border-white/15 focus:border-[#E27838] focus:bg-white/[0.07] rounded-lg text-sm text-white placeholder-zinc-500 outline-none transition-all"
                style={{
                  height: '44px',
                  padding: '0 16px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '7px',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <button
                type="submit"
                className="w-full h-11 bg-[#E27838] hover:bg-[#d66a2c] text-white text-xs font-mono font-semibold tracking-wider uppercase rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                style={{
                  height: '44px',
                  background: '#E27838',
                  border: 'none',
                  borderRadius: '7px',
                  color: '#ffffff',
                  fontSize: '12px',
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxSizing: 'border-box',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#d66a2c'}
                onMouseLeave={e => e.currentTarget.style.background = '#E27838'}
              >
                {subscribed ? (
                  <>
                    <Check size={15} />
                    <span>Inscrit aux actes officiels</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Recevoir les actes</span>
                  </>
                )}
              </button>
            </form>

            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <a
                href="#partenaires"
                onClick={(e) => handleSectionNav(e, 'partenaires')}
                className="group flex items-center justify-between p-3 rounded-lg border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/20 transition-all text-decoration-none"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: '7px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={16} style={{ color: '#E27838', flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', fontWeight: 500, color: '#e2e8f0', whiteSpace: 'nowrap' }}>
                    Dossier de Partenariat
                  </span>
                </div>
                <ArrowUpRight size={14} style={{ color: '#64748b', flexShrink: 0 }} />
              </a>
            </div>
          </div>

        </div>

        {/* ── BARRE DE COPYRIGHT & LIENS LÉGAUX (Aérée & Équilibrée) ── */}
        <div
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 text-xs text-zinc-500"
          style={{
            paddingTop: '40px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            fontSize: '12.5px',
            color: '#64748b',
          }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span>© 2026 <span style={{ color: '#cbd5e1', fontWeight: 500 }}>48 Heures de l'ASEGUIM Mohammédia</span>. Tous droits réservés.</span>
            <span style={{ color: '#334155' }}>•</span>
            <span className="inline-flex items-center gap-1">
              Powered by{' '}
              <a
                href="https://blackcore-l8nt.onrender.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold transition-colors duration-200"
                style={{
                  color: '#E27838',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = '#ff9858';
                  e.currentTarget.style.textDecoration = 'underline';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = '#E27838';
                  e.currentTarget.style.textDecoration = 'none';
                }}
              >
                BlackCore Tech
              </a>
            </span>
          </div>

          <div
            className="flex items-center gap-6 flex-wrap"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              flexWrap: 'wrap',
            }}
          >
            <Link
              to="/legal"
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
            >
              Mentions Légales
            </Link>
            <span style={{ color: '#334155' }}>•</span>
            <Link
              to="/privacy"
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
            >
              Politique de Confidentialité
            </Link>
            <span style={{ color: '#334155' }}>•</span>
            <Link
              to="/terms"
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
            >
              Conditions Générales
            </Link>
            <span style={{ color: '#334155' }}>•</span>
            <a
              href="#partenaires"
              onClick={(e) => handleSectionNav(e, 'partenaires')}
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
            >
              Dossier de Partenariat
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
