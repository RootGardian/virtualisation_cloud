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

const Terms = () => {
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
            Conditions <span style={{ color: ORANGE }}>Générales d'Utilisation</span>
          </h1>
          <span style={dateStyle}>Dernière mise à jour : Novembre 2026</span>

          <div style={{ display: 'flex', flexDirection: 'column' }}>

            <section style={sectionStyle}>
              <h2 style={h2Style}>01. Objet du Service</h2>
              <div style={bodyStyle}>
                <p>
                  Le présent site est une plateforme d'inscription officielle aux{' '}
                  <strong>48 Heures de l'ASEGUIM de Mohammédia</strong>, organisées par
                  l'<strong>ASEGUIM Section Mohammédia</strong> et{' '}
                  <strong>Guinée Connexion Events</strong>, les 27 & 28 Novembre 2026 à
                  la FST de Mohammedia, Maroc. L'accès et l'utilisation de ce service
                  impliquent l'acceptation pleine et entière des présentes conditions.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>02. Conditions d'Accès à l'Événement</h2>
              <div style={bodyStyle}>
                <p>
                  L'accès à l'événement est conditionné à la présentation du badge QR Code
                  officiel reçu par email après inscription validée. Le badge est strictement
                  personnel et non cessible. Tout participant doit s'engager à fournir des
                  informations exactes lors de son inscription. Toute fausse déclaration
                  entraîne l'annulation immédiate de l'accréditation sans remboursement.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>03. Politique de Non-Remboursement</h2>
              <div style={bodyStyle}>
                <p>
                  Les passes et packs acquis pour les 48 Heures de l'ASEGUIM Mohammedia 2026
                  ne sont pas remboursables une fois l'inscription confirmée, sauf en cas
                  d'annulation officielle de l'événement par les organisateurs. En cas
                  d'empêchement, le pass peut être transféré à une autre personne sous réserve
                  d'accord préalable écrit de l'organisation.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>04. Règlement Intérieur</h2>
              <div style={bodyStyle}>
                <p>
                  Tous les participants s'engagent à respecter le règlement intérieur de
                  la FST de Mohammedia et les consignes de sécurité en vigueur lors de l'événement.
                  Tout comportement contraire aux bonnes mœurs, à l'ordre public ou aux valeurs
                  de l'ASEGUIM pourra entraîner l'exclusion du participant sans remboursement.
                  L'ASEGUIM Mohammedia se réserve le droit de refuser l'accès à toute personne
                  dont le comportement serait jugé inapproprié.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>05. Droit à l'Image</h2>
              <div style={bodyStyle}>
                <p>
                  En participant aux 48 Heures de l'ASEGUIM Mohammedia, vous reconnaissez et
                  acceptez que des photographies, vidéos et enregistrements puissent être
                  réalisés lors de l'événement à des fins de communication institutionnelle
                  (réseaux sociaux, rapport annuel, presse partenaire). Si vous ne souhaitez
                  pas être photographié ou filmé, merci de vous manifester auprès de l'accueil
                  de l'événement dès votre arrivée.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>06. Propriété Intellectuelle</h2>
              <div style={bodyStyle}>
                <p>
                  L'ensemble des éléments constituant ce site et les supports de communication
                  des 48 Heures (logos, identité visuelle, textes, codes, éléments graphiques)
                  est la propriété exclusive de l'ASEGUIM Section Mohammédia et de ses
                  partenaires. Toute reproduction, même partielle, est interdite sans
                  autorisation préalable écrite.
                </p>
              </div>
            </section>

            <div style={noteStyle}>
              En procédant à votre inscription, vous acceptez sans réserve les présentes
              Conditions Générales d'Utilisation. L'ASEGUIM Section Mohammédia se réserve
              le droit de les modifier à tout moment afin de garantir leur conformité au
              droit marocain en vigueur.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
