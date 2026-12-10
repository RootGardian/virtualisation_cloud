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

const Privacy = () => {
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
            Politique de <span style={{ color: ORANGE }}>Confidentialité</span>
          </h1>
          <span style={dateStyle}>Dernière mise à jour : Novembre 2026</span>

          <div style={{ display: 'flex', flexDirection: 'column' }}>

            <section style={sectionStyle}>
              <h2 style={h2Style}>1. Responsable du Traitement</h2>
              <div style={bodyStyle}>
                <p>
                  Le responsable du traitement des données personnelles collectées sur ce site est
                  l'<strong>ASEGUIM Section Mohammédia</strong>, dont le siège est situé à
                  Mohammédia, Royaume du Maroc. Pour toute demande relative à vos données,
                  contactez-nous à{' '}
                  <a
                    href="mailto:48h.aseguim.mohammedia@gmail.com"
                    style={{ color: ORANGE, textDecoration: 'none', fontWeight: 700, wordBreak: 'break-all' }}
                  >
                    48h.aseguim.mohammedia@gmail.com
                  </a>.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>2. Données Collectées</h2>
              <div style={bodyStyle}>
                <p>
                  Dans le cadre de l'inscription aux <strong>48 Heures de l'ASEGUIM de Mohammédia</strong>,
                  nous collectons les données suivantes :
                </p>
                <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                  <li>Nom et prénom</li>
                  <li>Adresse email</li>
                  <li>Numéro de téléphone</li>
                  <li>Établissement / Entreprise / Organisme</li>
                  <li>Type de pass sélectionné</li>
                </ul>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>3. Finalités du Traitement</h2>
              <div style={bodyStyle}>
                <p>Les données collectées sont traitées exclusivement pour :</p>
                <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                  <li>L'émission et l'envoi de votre badge QR Code officiel par email.</li>
                  <li>La vérification de votre identité à l'entrée de l'événement.</li>
                  <li>La communication officielle relative à l'événement (programme, informations pratiques).</li>
                  <li>La constitution du registre officiel des participants.</li>
                </ul>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>4. Partage & Conservation</h2>
              <div style={bodyStyle}>
                <p>
                  Vos données personnelles ne sont en aucun cas cédées, vendues ou transmises à des
                  tiers à des fins commerciales. Elles sont conservées pour la durée strictement
                  nécessaire à l'organisation de l'événement et supprimées au plus tard{' '}
                  <strong>6 mois</strong> après la clôture des 48 Heures.
                </p>
              </div>
            </section>

            <section style={sectionStyle}>
              <h2 style={h2Style}>5. Vos Droits</h2>
              <div style={bodyStyle}>
                <p>
                  Conformément à la législation marocaine applicable (Loi n° 09-08 relative à la
                  protection des personnes physiques à l'égard du traitement des données à caractère
                  personnel), vous disposez d'un droit d'accès, de rectification et de suppression
                  de vos données. Pour exercer ces droits, envoyez votre demande à{' '}
                  <a
                    href="mailto:48h.aseguim.mohammedia@gmail.com"
                    style={{ color: ORANGE, textDecoration: 'none', fontWeight: 700, wordBreak: 'break-all' }}
                  >
                    48h.aseguim.mohammedia@gmail.com
                  </a>{' '}
                  en précisant votre nom complet et votre email d'inscription.
                </p>
              </div>
            </section>

            <div style={noteStyle}>
              La transparence et la sécurité de vos informations personnelles sont au cœur de
              l'engagement de l'ASEGUIM Section Mohammédia envers ses participants.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
