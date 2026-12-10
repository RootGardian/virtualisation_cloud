import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Ticket,
  CheckCircle2,
  Users,
  Building2,
} from 'lucide-react';

const ORANGE = '#E27838';
const GREEN = '#0B4F48';
const BORDER = '#e2e8f0';

const styles = {
  page: {
    paddingTop: '100px',
    paddingBottom: '80px',
    paddingLeft: '16px',
    paddingRight: '16px',
    background: '#fff',
    minHeight: '100vh',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  inner: {
    maxWidth: '1100px',
    margin: '0 auto',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    color: '#374151',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: '0.82rem',
    marginBottom: '36px',
    fontFamily: "'Montserrat', sans-serif",
    transition: 'color 0.2s',
  },
  headerSection: {
    textAlign: 'center',
    maxWidth: '720px',
    margin: '0 auto 48px',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 16px',
    borderRadius: '999px',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    color: '#15803d',
    fontSize: '0.75rem',
    fontWeight: 800,
    fontFamily: "'Montserrat', sans-serif",
    letterSpacing: '0.08em',
    marginBottom: '16px',
  },
  h1: {
    fontFamily: "'Montserrat', sans-serif",
    fontSize: 'clamp(1.8rem, 4vw, 3rem)',
    fontWeight: 900,
    color: '#0f172a',
    marginBottom: '12px',
    lineHeight: 1.15,
  },
  h1Accent: {
    color: ORANGE,
  },
  description: {
    color: '#475569',
    fontSize: '0.95rem',
    lineHeight: 1.7,
  },
  switcherWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '48px',
  },
  switcher: {
    display: 'inline-flex',
    padding: '4px',
    borderRadius: '10px',
    background: '#f1f5f9',
    border: `1px solid ${BORDER}`,
    gap: '4px',
  },
  tabBase: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 24px',
    borderRadius: '8px',
    fontSize: '0.82rem',
    fontWeight: 700,
    fontFamily: "'Montserrat', sans-serif",
    cursor: 'pointer',
    border: 'none',
    transition: 'all 0.2s',
  },
  tabActive: {
    background: GREEN,
    color: '#fff',
    boxShadow: '0 2px 8px rgba(11,79,72,0.18)',
  },
  tabInactive: {
    background: 'transparent',
    color: '#64748b',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
    marginBottom: '56px',
    alignItems: 'stretch',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px',
    marginBottom: '56px',
    maxWidth: '800px',
    margin: '0 auto 56px',
    alignItems: 'stretch',
  },
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '28px',
    borderRadius: '8px',
    background: '#fff',
    border: `1px solid ${BORDER}`,
    boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  cardPopular: {
    border: `2px solid ${GREEN}`,
    boxShadow: `0 4px 24px rgba(11,79,72,0.12)`,
  },
  popularPill: {
    position: 'absolute',
    top: '-13px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '4px 14px',
    borderRadius: '999px',
    background: GREEN,
    color: '#fff',
    fontSize: '0.65rem',
    fontWeight: 800,
    fontFamily: "'Montserrat', sans-serif",
    letterSpacing: '0.1em',
    whiteSpace: 'nowrap',
  },
  cardBadge: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '999px',
    fontSize: '0.65rem',
    fontWeight: 700,
    fontFamily: "'Montserrat', sans-serif",
    letterSpacing: '0.08em',
    marginBottom: '12px',
  },
  cardTitle: {
    fontFamily: "'Montserrat', sans-serif",
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#0f172a',
    marginBottom: '6px',
  },
  cardDesc: {
    color: '#64748b',
    fontSize: '0.82rem',
    lineHeight: 1.6,
    marginBottom: '20px',
  },
  priceBox: {
    padding: '16px',
    borderRadius: '8px',
    background: '#f8fafc',
    border: `1px solid ${BORDER}`,
    marginBottom: '20px',
  },
  priceMain: {
    fontFamily: "'Montserrat', sans-serif",
    fontSize: '2rem',
    fontWeight: 900,
    color: '#0f172a',
    lineHeight: 1.1,
  },
  priceSub: {
    fontSize: '0.72rem',
    color: '#94a3b8',
    fontWeight: 600,
    marginTop: '4px',
    display: 'block',
  },
  featuresLabel: {
    fontSize: '0.68rem',
    fontWeight: 700,
    color: '#94a3b8',
    fontFamily: "'Montserrat', sans-serif",
    letterSpacing: '0.08em',
    marginBottom: '10px',
    display: 'block',
  },
  featureRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    fontSize: '0.82rem',
    color: '#374151',
    marginBottom: '8px',
  },
  btnPrimary: {
    width: '100%',
    padding: '14px',
    borderRadius: '8px',
    border: 'none',
    background: ORANGE,
    color: '#fff',
    fontSize: '0.78rem',
    fontWeight: 800,
    fontFamily: "'Montserrat', sans-serif",
    cursor: 'pointer',
    letterSpacing: '0.06em',
    transition: 'background 0.2s, transform 0.1s',
    marginTop: '20px',
  },
  btnSecondary: {
    width: '100%',
    padding: '14px',
    borderRadius: '8px',
    border: `1px solid ${BORDER}`,
    background: '#f8fafc',
    color: '#374151',
    fontSize: '0.78rem',
    fontWeight: 700,
    fontFamily: "'Montserrat', sans-serif",
    cursor: 'pointer',
    letterSpacing: '0.04em',
    transition: 'background 0.2s',
    marginTop: '20px',
  },
  correctionBox: {
    padding: '28px',
    borderRadius: '8px',
    background: '#f8fafc',
    border: `1px solid ${BORDER}`,
    textAlign: 'center',
    maxWidth: '600px',
    margin: '0 auto',
  },
  correctionText: {
    color: '#475569',
    fontSize: '0.88rem',
    lineHeight: 1.6,
    marginBottom: '12px',
  },
  correctionLink: {
    background: 'none',
    border: 'none',
    color: ORANGE,
    fontWeight: 800,
    fontSize: '0.82rem',
    fontFamily: "'Montserrat', sans-serif",
    cursor: 'pointer',
    textDecoration: 'underline',
  },
};

const ticketPasses = [
  {
    category: 'individuel',
    id: 'Pass Participant Officiel',
    title: 'Pass Participant Officiel (Étudiant, Cadre & Membre)',
    price: 'GRATUIT',
    currency: 'Accréditation Offerte • Inscription Obligatoire',
    badge: '100% Gratuit',
    badgeBg: '#f0fdf4',
    badgeColor: '#16a34a',
    description: 'Accréditation intégrale pour les étudiants, diplômés, cadres et membres de la diaspora guinéenne au Maroc.',
    features: [
      'Accès complet aux 2 jours de conférences & sessions plénières',
      'Participation aux 3 panels thématiques & ateliers interactifs',
      'Espace Networking B2B avec les dirigeants, experts et sponsors',
      'Accès au Pitch Diaspora Challenge & Tournoi Football',
      'Badge officiel nominatif sécurisé avec QR Code personnel',
      'Attestation officielle d\'accréditation délivrée par l\'ASEGUIM',
    ],
    popular: true,
    isReservation: false,
  },
  {
    category: 'individuel',
    id: 'Pass VIP & Invité d\'Honneur',
    title: 'Pass VIP Prestige & Invité d\'Honneur',
    price: 'SUR RÉSERVATION',
    currency: 'Sur Réservation • Places Limitées',
    badge: 'Sur Réservation',
    badgeBg: '#fff7ed',
    badgeColor: ORANGE,
    description: 'Accréditation prestige réservée aux invités d\'honneur, partenaires et autorités pour les plénières et la clôture.',
    features: [
      'Siège réservé en zone VIP (premières rangées amphithéâtre)',
      'Accès au cocktail d\'honneur avec le Parrain Bakary DIABY',
      'Place réservée au Grand Dîner de Gala et Cérémonie de remise des prix',
      'Lounge officiel VIP de la FST de Mohammedia',
      'Mention spéciale dans le livret officiel du sommet',
    ],
    popular: false,
    isReservation: true,
  },
  {
    category: 'entreprise',
    id: 'Pack Entreprise Émergence',
    title: 'Pack Entreprise Émergence',
    price: 'PARTENARIAT',
    currency: 'Sponsoring PME & Startups',
    badge: 'PME & Startups',
    badgeBg: '#eff6ff',
    badgeColor: '#2563eb',
    description: 'Pour les PME, cabinets de conseil et startups souhaitant recruter des talents et accroître leur visibilité.',
    features: [
      'Accréditations VIP pour les représentants de l\'entreprise',
      'Logo sur les supports de communication officiels',
      'Distribution de documentation dans les kits participants',
      'Accès direct aux lauréats du Pitch Diaspora Challenge',
    ],
    popular: false,
    isReservation: true,
  },
  {
    category: 'entreprise',
    id: 'Pack Partenaire Majeur 2040',
    title: 'Pack Partenaire Majeur 2040',
    price: 'PARTENARIAT',
    currency: 'Haut Sponsoring Institutionnel',
    badge: 'Partenaire Majeur',
    badgeBg: '#fff7f0',
    badgeColor: ORANGE,
    description: 'Pour les grands groupes industriels, miniers, banques et institutions associant leur marque au sommet.',
    features: [
      'Table d\'honneur au Dîner de Gala de clôture',
      'Espace stand et visibilité de premier rang à la FST de Mohammedia',
      'Prise de parole officielle lors des panels stratégiques',
      'Accès privilégié aux corridors de recrutement de l\'élite guinéenne',
    ],
    popular: true,
    isReservation: true,
  },
];

const Tickets = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('individuel');

  const filteredPasses = ticketPasses.filter(p => p.category === activeCategory);

  return (
    <div style={styles.page}>
      <div style={styles.inner}>

        {/* Back link */}
        <Link
          to="/"
          style={styles.backLink}
          onMouseEnter={e => e.currentTarget.style.color = ORANGE}
          onMouseLeave={e => e.currentTarget.style.color = '#374151'}
        >
          <ArrowLeft style={{ width: '16px', height: '16px' }} />
          Retour à l'accueil
        </Link>

        {/* Header */}
        <div style={styles.headerSection}>
          <div style={styles.badge}>
            <Ticket style={{ width: '13px', height: '13px' }} />
            Billetterie Officielle 2026
          </div>
          <h1 style={styles.h1}>
            Inscrivez-vous{' '}
            <span style={styles.h1Accent}>dès maintenant</span>
          </h1>
          <p style={styles.description}>
            Participez aux <strong>48 Heures de l'ASEGUIM de Mohammédia</strong> les{' '}
            <strong>27 & 28 Novembre 2026</strong> à la FST de Mohammedia.
            Sélectionnez la formule correspondant à votre profil.
          </p>
        </div>

        {/* Category Switcher */}
        <div style={styles.switcherWrap}>
          <div style={styles.switcher}>
            <button
              onClick={() => setActiveCategory('individuel')}
              style={{
                ...styles.tabBase,
                ...(activeCategory === 'individuel' ? styles.tabActive : styles.tabInactive),
              }}
            >
              <Users style={{ width: '15px', height: '15px' }} />
              Pass Individuels
            </button>
            <button
              onClick={() => setActiveCategory('entreprise')}
              style={{
                ...styles.tabBase,
                ...(activeCategory === 'entreprise' ? styles.tabActive : styles.tabInactive),
              }}
            >
              <Building2 style={{ width: '15px', height: '15px' }} />
              Packs Entreprises
            </button>
          </div>
        </div>

        {/* Cards */}
        <div style={activeCategory === 'individuel' ? styles.grid3 : styles.grid2}>
          {filteredPasses.map((pass) => (
            <div
              key={pass.id}
              style={{
                ...styles.card,
                ...(pass.popular ? styles.cardPopular : {}),
              }}
            >
              {pass.popular && (
                <div style={styles.popularPill}>RECOMMANDÉ</div>
              )}

              <div>
                <div>
                  <span
                    style={{
                      ...styles.cardBadge,
                      background: pass.badgeBg,
                      color: pass.badgeColor,
                    }}
                  >
                    {pass.badge}
                  </span>
                </div>

                <h3 style={styles.cardTitle}>{pass.title}</h3>
                <p style={styles.cardDesc}>{pass.description}</p>

                <div style={styles.priceBox}>
                  <div style={styles.priceMain}>{pass.price}</div>
                  <span style={styles.priceSub}>
                    {pass.currency} · Accréditation 27 & 28 Nov 2026
                  </span>
                </div>

                <span style={styles.featuresLabel}>Avantages inclus :</span>
                <div>
                  {pass.features.map((feat, i) => (
                    <div key={i} style={styles.featureRow}>
                      <CheckCircle2
                        style={{ width: '15px', height: '15px', color: GREEN, flexShrink: 0, marginTop: '1px' }}
                      />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {pass.isReservation ? (
                <a
                  href={`mailto:48h.aseguim.mohammedia@gmail.com?subject=Demande%20de%20R%C3%A9servation%20${encodeURIComponent(pass.title)}%20-%2048H%20ASEGUIM`}
                  style={{
                    ...styles.btnSecondary,
                    textAlign: 'center',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f8fafc',
                    color: '#0B4F48',
                    border: '1px solid #cbd5e1',
                    fontWeight: 700,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#0B4F48';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.color = '#0B4F48';
                  }}
                >
                  Contacter les organisateurs
                </a>
              ) : (
                <button
                  onClick={() => navigate('/registration', { state: { category: pass.id } })}
                  style={pass.popular ? styles.btnPrimary : styles.btnSecondary}
                  onMouseEnter={e => {
                    if (pass.popular) e.currentTarget.style.background = '#c9612a';
                    else e.currentTarget.style.background = '#e2e8f0';
                  }}
                  onMouseLeave={e => {
                    if (pass.popular) e.currentTarget.style.background = ORANGE;
                    else e.currentTarget.style.background = '#f8fafc';
                  }}
                >
                  Sélectionner ce Pass
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Correction block */}
        <div style={styles.correctionBox}>
          <p style={styles.correctionText}>
            Vous avez déjà réservé votre badge mais souhaitez corriger vos informations
            ou télécharger à nouveau votre QR Code ?
          </p>
          <button
            onClick={() => navigate('/registration', { state: { openCorrection: true } })}
            style={styles.correctionLink}
          >
            Modifier mon inscription ou retrouver mon badge
          </button>
        </div>

      </div>
    </div>
  );
};

export default Tickets;
