import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const ORANGE = '#E27838';
const GREEN = '#0B4F48';

const pageStyle = {
  paddingTop: '100px',
  paddingBottom: '72px',
  paddingLeft: '16px',
  paddingRight: '16px',
  background: '#fff',
  minHeight: '100vh',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
};

const innerStyle = {
  maxWidth: '800px',
  margin: '0 auto',
};

const backLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  color: '#374151',
  textDecoration: 'none',
  fontWeight: 700,
  fontSize: '0.82rem',
  marginBottom: '32px',
  fontFamily: "'Montserrat', sans-serif",
};

const cardStyle = {
  background: '#fff',
  borderRadius: '8px',
  boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
  border: '1px solid #e2e8f0',
  borderTop: `5px solid ${ORANGE}`,
  padding: 'clamp(28px, 6vw, 48px) clamp(18px, 6vw, 56px)',
  boxSizing: 'border-box',
  width: '100%',
  overflow: 'hidden',
};

const h1Style = {
  fontFamily: "'Montserrat', sans-serif",
  fontSize: 'clamp(1.5rem, 6.5vw, 2.2rem)',
  fontWeight: 900,
  color: '#0f172a',
  marginBottom: '8px',
  letterSpacing: '-0.03em',
  lineHeight: 1.18,
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
};

const dateStyle = {
  color: '#94a3b8',
  fontSize: '0.72rem',
  fontWeight: 700,
  letterSpacing: '0.08em',
  marginBottom: '32px',
  display: 'block',
};

const sectionStyle = {
  paddingBottom: '20px',
  borderBottom: '1px solid #f1f5f9',
  marginBottom: '20px',
};

const h2Style = {
  fontFamily: "'Montserrat', sans-serif",
  fontSize: '0.72rem',
  color: '#0f172a',
  fontWeight: 900,
  letterSpacing: '0.1em',
  marginBottom: '10px',
  paddingLeft: '10px',
  borderLeft: `3px solid ${ORANGE}`,
  wordBreak: 'break-word',
};

const bodyStyle = {
  lineHeight: 1.7,
  color: '#374151',
  fontSize: '0.9rem',
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
};

const noteStyle = {
  marginTop: '8px',
  padding: '14px 16px',
  background: '#f8fafc',
  borderRadius: '6px',
  borderLeft: `3px solid ${GREEN}`,
  border: '1px solid #e2e8f0',
  fontSize: '0.85rem',
  fontWeight: 600,
  color: '#0f172a',
  lineHeight: 1.5,
};

const Legal = () => {
  return (
    <div style={pageStyle}>
      <div style={innerStyle}>
        <Link
          to="/"
          style={backLinkStyle}
          onMouseEnter={e => e.currentTarget.style.color = ORANGE}
          onMouseLeave={e => e.currentTarget.style.color = '#374151'}
        >
          <ArrowLeft style={{ width: '16px', height: '16px' }} />
          Retour à l'accueil
        </Link>

        <div style={cardStyle}>
          <h1 style={h1Style}>
            Mentions <span style={{ color: ORANGE }}>Légales</span>
          </h1>
          <span style={dateStyle}>Dernière mise à jour : Novembre 2026</span>

          <div style={{ display: 'flex', flexDirection: 'column' }}>

            <section style={sectionStyle}>
              <h2 style={h2Style}>1. Édition & Publication</h2>
              <div style={bodyStyle}>
                <p>
                  Ce site est la propriété exclusive de <strong>ASEGUIM Section Mohammédia</strong>,
                  co-organisé avec <strong>Guinée Connexion Events</strong>.<br />
                  <strong>Siège :</strong> Mohammédia, Royaume du Maroc.<br />
                  <strong>Directeur de la publication :</strong> Président de l'ASEGUIM Mohammedia.<br />
                  <strong>Email :</strong>{' '}
                  <a
                    href="mailto:48h.aseguim.mohammedia@gmail.com"
                    style={{ color: ORANGE, textDecoration: 'none', fontWeight: 700, wordBreak: 'break-all' }}
                  >
                    48h.aseguim.mohammedia@gmail.com
                  </a>
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>2. Hébergement & Technologie</h2>
              <div style={bodyStyle}>
                <p>
                  <strong>Hébergeur :</strong> À préciser.<br />
                  <strong>Technologie :</strong> Plateforme sécurisée via chiffrement SSL/TLS.<br />
                  <strong>Conception & Design :</strong> Équipe technique ASEGUIM Mohammedia.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>3. Propriété Intellectuelle</h2>
              <div style={bodyStyle}>
                <p>
                  L'ensemble des éléments constituant ce site (logos, textes, visuels, identité graphique
                  des 48 Heures de l'ASEGUIM) est protégé par le droit d'auteur. Toute reproduction,
                  totale ou partielle, sans accord écrit préalable de l'ASEGUIM Mohammedia est
                  strictement interdite.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>4. Responsabilité & Liens</h2>
              <div style={bodyStyle}>
                <p>
                  L'ASEGUIM Section Mohammédia ne peut être tenue responsable des contenus de sites
                  tiers pointés par des liens hypertextes. L'utilisateur est seul responsable des
                  informations saisies dans les formulaires d'inscription.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>5. Droit Applicable</h2>
              <div style={bodyStyle}>
                <p>
                  Ce service est régi par le <strong>droit marocain</strong>. Tout différend relatif
                  à l'utilisation du site sera soumis à la compétence exclusive des{' '}
                  <strong>tribunaux de Mohammédia</strong>, Royaume du Maroc.
                </p>
              </div>
            </section>

            <div style={noteStyle}>
              L'ASEGUIM Section Mohammédia se réserve le droit de modifier les présentes mentions
              légales à tout moment afin de garantir leur conformité au droit marocain en vigueur.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Legal;
