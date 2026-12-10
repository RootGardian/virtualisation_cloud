import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  MapPin, Users,
  Building2, Award,
  ArrowRight, CheckCircle2,
  Sparkles, Ticket, User, Mail,
  Quote, ExternalLink, Navigation,
  Target, Calendar, GraduationCap,
} from 'lucide-react';

/* ─────────────────────────────────────────────
   COULEURS
───────────────────────────────────────────── */
const ORANGE = '#E27838';
const GREEN = '#0B4F48';
const DARK = '#062D29';

/* ─────────────────────────────────────────────
   COMPTE À REBOURS vers le 27 Novembre 2026
───────────────────────────────────────────── */
const TARGET = new Date('2026-11-27T09:00:00').getTime();

function useCountdown() {
  const calc = () => {
    const diff = TARGET - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  };
  const [t, setT] = useState(calc);
  useEffect(() => { const id = setInterval(() => setT(calc()), 1000); return () => clearInterval(id); }, []);
  return t;
}

/* ─────────────────────────────────────────────
   PORTRAIT PHOTO AVEC FOND AMBIANT STUDIO
   Préserve 100% de l'image (tête, visage, buste)
   sans aucun rognage avec fondu ambiant élégant
───────────────────────────────────────────── */
function PhotoPlaceholder({ height = 380, label = 'Photo officielle', size = 48, imageSrc = null }) {
  const [imgError, setImgError] = useState(false);

  if (imageSrc && !imgError) {
    return (
      <div style={{
        height,
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: '#0a141d',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {/* Fond ambiant flouté automatique dérivé de la photo */}
        <img
          src={imageSrc}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: -15,
            width: 'calc(100% + 30px)',
            height: 'calc(100% + 30px)',
            objectFit: 'cover',
            filter: 'blur(24px) brightness(0.65)',
            opacity: 0.85,
            transform: 'scale(1.1)',
            pointerEvents: 'none',
          }}
        />
        {/* Portrait complet haute définition centré, 100% du visage et buste visibles */}
        <img
          src={imageSrc}
          alt={label}
          onError={() => setImgError(true)}
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            width: 'auto',
            maxWidth: '100%',
            objectFit: 'contain',
            display: 'block',
            filter: 'drop-shadow(0 6px 20px rgba(0,0,0,0.3))',
          }}
        />
      </div>
    );
  }

  return (
    <div style={{
      height,
      width: '100%',
      background: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      position: 'relative',
      borderBottom: '1px solid #e2e8f0',
    }}>
      <div style={{
        width: size + 24,
        height: size + 24,
        borderRadius: '50%',
        background: '#fff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <User size={size} color="#94a3b8" />
      </div>
      <span style={{ fontSize: 12, color: '#64748b', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600 }}>
        {label}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   DONNÉES OFFICIELLES (48H DE L'ASEGUIM MOHAMMÉDIA 2026)
───────────────────────────────────────────── */
const PANELS = [
  {
    id: 1,
    heure: '09h30',
    titre: 'Comment réussir dans l\'entrepreneuriat ?',
    intervenants: [
      { nom: 'Bakary DIABY', poste: 'PDG de SOGUIBEC S.A.', photo: '/bakary_diaby.jpeg' },
      { nom: 'Amadou KABA', poste: 'PDG de GPC (Guinéenne de Prestation et de Construction)', photo: '/amadou_kaba.jpeg' },
      { nom: 'Aïssata Lynn KABA', poste: 'PDG de ANIG (Aïly Négoce International Group)', photo: '/aissata_lynn_kaba.jpeg' },
      { nom: 'Djenedine KOUYATÉ', poste: 'DG de Jose Prod', photo: '/djenedine_kouyaté.jpeg' },
      { nom: 'Louis CAMARA', poste: 'PDG de Kamsar Petroleum & PCA de la Banque Islamique', photo: '/pdg_kamsar.avif' },
    ],
  },
  {
    id: 2,
    heure: '11h30',
    titre: 'Simandou : quelles opportunités pour les jeunes de la diaspora ?',
    intervenants: [
      { nom: 'Ismael NABÉ', poste: 'Ministre du Plan, de la Coopération internationale et du Développement', photo: '/ismael_nabe.jpeg' },
      { nom: 'Faya François BOUROUNO', poste: 'Ministre de la Modernisation de l\'Administration et de la Fonction publique, Porte-parole du gouvernement', photo: '/faya_francois_bourouno.jpeg' },
    ],
  },
  {
    id: 3,
    heure: '13h30',
    titre: 'Guinée : le leadership au service de la bonne gouvernance et de la refondation',
    intervenants: [
      { nom: 'Hamidou SYLLA', poste: 'DG du Fonds d\'Entretien Routier (FER)', photo: '/hamidou_sylla.jpeg' },
      { nom: 'Kaman Sadji DIALLO', poste: 'DG du Fonds d\'Appui à la Promotion des Gaz (FAP-GAZ)', photo: '/kaman_sadji_diallo.jpeg' },
      { nom: 'Aly Damalaye CONDÉ', poste: 'DG de l\'Agence Nationale d\'Aménagement des Infrastructures Minières (ANAIM)', photo: '/aly_damalaye_condé.jpeg' },
    ],
  },
];

const PARTENAIRES_FONDATEURS = [
  { sigle: 'ASEGUIM', nom: 'ASEGUIM Mohammédia', role: 'Association Organisatrice', desc: 'Association des Stagiaires, Étudiants et Élèves Guinéens au Maroc - Section Mohammédia', logo: '/aseguim_logo.jpeg' },
  { sigle: 'SOGUIBEC', nom: 'SOGUIBEC S.A.', role: 'Parrain d\'Honneur & BTP', desc: 'Société Guinéenne de BTP, Génie Civil et Infrastructures majeures', logo: '/soguibec.jpeg' },
  { sigle: 'Guinée Connexion', nom: 'Guinée Connexion Events', role: 'Partenaire Événementiel', desc: 'Agence de communication et d\'organisation événementielle de référence', logo: '/guinee_connexion_events.jpeg' },
  { sigle: 'FST', nom: 'FST — Faculté des Sciences et Techniques', role: 'Lieu Hôte Officiel', desc: 'Établissement universitaire d\'excellence accueillant l\'ensemble des 48 Heures de l\'ASEGUIM', logo: '/fst_transparent.png' },
];

const PARTENAIRES_ENTREPRISES = [
  { sigle: 'GPC', nom: 'Guinéenne de Prestation et de Construction', leader: 'Amadou KABA (PDG)', secteur: 'BTP, Logistique & Génie Civil', logo: '/gpc.jpeg' },
  { sigle: 'ANIG', nom: 'Aïly Négoce International Group', leader: 'Aïssata Lynn KABA (PDG)', secteur: 'Négoce International & Commerce', logo: '/aily_negoce.jpeg' },
  { sigle: 'Jose Prod', nom: 'Jose Prod & Communication', leader: 'Djenedine KOUYATÉ (PDG)', secteur: 'Production Audiovisuelle & Média', logo: '/jose_prod.jpeg' },
  { sigle: 'Kayira Business', nom: 'Groupe Kayira Business', leader: 'Dorah Aboubacar KOITA (PDG)', secteur: 'Business, Services & Stratégie', logo: '/kayira.jpeg' },
  { sigle: 'Ministère du Plan', nom: 'Ministère du Plan, de la Coopération et du Dév.', leader: 'Ismael NABÉ (Ministre)', secteur: 'Politiques Publiques & Coopération', logo: '/ministere_du_plan.jpeg' },
  { sigle: 'Fonction Publique', nom: 'Ministère de la Modernisation de l\'Administration', leader: 'Faya François BOUROUNO (Ministre)', secteur: 'Administration & Réforme de l\'État', logo: '/fontion_publique.jpeg' },
  { sigle: 'FER', nom: 'Fonds d\'Entretien Routier', leader: 'Hamidou SYLLA (DG)', secteur: 'Infrastructures Routières', logo: '/fer.jpeg' },
  { sigle: 'FAP-GAZ', nom: 'Fonds d\'Appui à la Promotion du Gaz', leader: 'Kaman Sadji DIALLO (DG)', secteur: 'Énergie & Transition Gaz', logo: '/fap_gaz.jpeg' },
  { sigle: 'ANAIM', nom: 'Agence Nat. d\'Aménagement des Infrastructures Minières', leader: 'Aly Damalaye CONDÉ (DG)', secteur: 'Corridors & Mines (Simandou)', logo: '/anaim.jpeg' },
];

const TICKETS = [
  {
    label: 'Pass Participant Officiel',
    sublabel: 'Étudiants, Cadres, Ingénieurs & Membres',
    prix: 'GRATUIT',
    sub: 'Accréditation Offerte • Inscription Obligatoire',
    featured: true,
    isReservation: false,
    avantages: [
      'Accès complet aux 1 jours de conférences & panels',
      'Espace Networking B2B avec les dirigeants & experts',
      'Accès au Pitch Diaspora Challenge & Tournoi Football',
      'Badge officiel nominatif avec QR Code personnel',
      'Attestation officielle d\'accréditation ASEGUIM'
    ]
  },
  {
    label: 'Pass VIP & Invité d\'Honneur',
    sublabel: 'Autorités, Partenaires & Invités de Marque',
    prix: 'SUR RÉSERVATION',
    sub: 'Places d\'Honneur Limitées • Sur Invitation',
    featured: false,
    isReservation: true,
    avantages: [
      'Siège réservé en zone VIP (premières rangées)',
      'Accès au cocktail d\'honneur avec le Parrain Bakary DIABY',
      'Place réservée au Grand Dîner de Gala & Remise des Prix',
      'Accès Lounge VIP officiel de la FST de Mohammedia',
      'Mention protocolaire dans le livret officiel du sommet'
    ]
  },
];

/* ─────────────────────────────────────────────
   COMPOSANTS RÉUTILISABLES
───────────────────────────────────────────── */
function Badge({ children, color = ORANGE }) {
  return (
    <span style={{
      display: 'inline-block',
      background: color + '1a',
      color,
      border: `1px solid ${color}40`,
      borderRadius: 999,
      padding: '4px 16px',
      fontSize: 13,
      fontWeight: 600,
      fontFamily: 'Montserrat, sans-serif',
      letterSpacing: '0.03em',
      marginBottom: 16,
    }}>
      {children}
    </span>
  );
}

function SectionTitle({ children, color = '#0f172a', center = false }) {
  return (
    <h2 style={{
      fontFamily: 'Montserrat, sans-serif',
      fontSize: 'clamp(28px, 4vw, 42px)',
      fontWeight: 800,
      color,
      lineHeight: 1.2,
      margin: '0 0 16px 0',
      textAlign: center ? 'center' : 'left',
    }}>
      {children}
    </h2>
  );
}

function CountdownBox({ value, label }) {
  return (
    <div style={{ textAlign: 'center', minWidth: 72 }}>
      <div style={{
        background: 'rgba(255,255,255,0.15)',
        border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: 10,
        padding: '14px 18px',
        fontFamily: 'Montserrat, sans-serif',
        fontSize: 'clamp(28px, 5vw, 48px)',
        fontWeight: 800,
        color: '#fff',
        lineHeight: 1,
        marginBottom: 6,
      }}>
        {String(value).padStart(2, '0')}
      </div>
      <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
        {label}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────
   EMBLÈMES LOGOS PARTENAIRES (STYLE SIMANDOU SUMMIT)
   Affiche en priorité les logos officiels (public/)
   avec fallback vectoriel SVG haute fidélité
───────────────────────────────────────────── */
function PartnerLogoBox({ sigle, name, logo }) {
  const [imgError, setImgError] = useState(false);

  if (logo && !imgError) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}>
        <img
          src={logo}
          alt={name || sigle}
          onError={() => setImgError(true)}
          style={{
            maxHeight: '135px',
            maxWidth: '85%',
            objectFit: 'contain',
            filter: 'contrast(1.02)',
          }}
        />
      </div>
    );
  }

  switch (sigle) {
    /* ── TIER 1 : FONDATEURS & ORGANISATEURS ── */
    case 'ASEGUIM Mohammédia':
    case 'ASEGUIM':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Blason or & vert */}
            <path d="M40 6 L68 18 V42 C68 60 40 74 40 74 C40 74 12 60 12 42 V18 Z" fill="#047857" opacity="0.08" stroke="#047857" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Bandes tricolores guinéennes discrètes */}
            <path d="M28 20 L40 14 L52 20" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
            <path d="M24 26 L40 19 L56 26" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
            <path d="M20 32 L40 24 L60 32" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
            {/* Flambeau du savoir & étoile */}
            <path d="M40 34 V54 M35 48 H45" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="40" cy="32" r="4" fill="#E27838" />
            <path d="M40 25 L41.5 29 L45 30 L42 32.5 L43 36 L40 34 L37 36 L38 32.5 L35 30 L38.5 29 Z" fill="#F59E0B" />
            {/* Livre ouvert */}
            <path d="M30 54 C35 52 38 53 40 55 C42 53 45 52 50 54 V62 C45 60 42 61 40 63 C38 61 35 60 30 62 Z" fill="#ffffff" stroke="#047857" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 24, fontWeight: 900, color: '#0f172a', letterSpacing: '0.06em', lineHeight: 1.1 }}>
              ASEGUIM
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9.5, fontWeight: 800, color: '#047857', letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: 3 }}>
              SECTION MOHAMMÉDIA
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: 4 }}>
              FÉDÉRER · RAYONNER · EXCELLER
            </div>
          </div>
        </div>
      );

    case 'SOGUIBEC S.A.':
    case 'SOGUIBEC':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="76" height="74" viewBox="0 0 80 80" fill="none">
            {/* Cube isométrique architectural BTP */}
            <path d="M40 10 L66 25 V55 L40 70 L14 55 V25 Z" stroke="#0f172a" strokeWidth="2" fill="none" />
            {/* Face supérieure */}
            <polygon points="40 12 63 25 40 38 17 25" fill="#E27838" />
            {/* Face gauche */}
            <polygon points="17 27 39 39 39 67 17 54" fill="#047857" />
            {/* Face droite */}
            <polygon points="41 39 63 27 63 54 41 67" fill="#0f172a" />
            {/* Lignes de structure modernes */}
            <line x1="40" y1="38" x2="40" y2="70" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.4" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 24, fontWeight: 900, color: '#0f172a', letterSpacing: '0.08em', lineHeight: 1.1 }}>
              SOGUIBEC
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9.5, fontWeight: 800, color: '#E27838', letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 3 }}>
              S.A. · BÂTIMENT &amp; TRAVAUX PUBLICS
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.22em', textTransform: 'uppercase', marginTop: 4 }}>
              LEADERSHIP &amp; EXCELLENCE · GUINÉE
            </div>
          </div>
        </div>
      );

    case 'Guinée Connexion Events':
    case 'Guinée Connexion':
      return (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <img
            src="/guinee_connexion_events_cropped.png"
            alt="Guinée Connexion Events"
            style={{
              maxHeight: '135px',
              maxWidth: '90%',
              objectFit: 'contain',
              borderRadius: '8px',
              filter: 'contrast(1.02)',
            }}
            onError={(e) => { e.target.src = '/guinee_connexion_events.jpeg'; }}
          />
        </div>
      );

    case 'FST':
    case 'FST — Faculté des Sciences et Techniques':
      return (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px' }}>
          <img src="/fst_transparent.png" alt="FST" style={{ maxHeight: '110px', maxWidth: '90%', objectFit: 'contain' }} onError={(e) => { e.currentTarget.src = '/fst.png'; }} />
        </div>
      );

    /* ── TIER 2 : ENTREPRISES & MINISTÈRES DES INTERVENANTS ── */
    case 'GPC':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Structure industrielle lourde BTP en chevrons vert & ambre */}
            <path d="M22 60 L40 20 L58 60" stroke="#047857" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M28 48 H52" stroke="#E27838" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M40 20 V60" stroke="#064E3B" strokeWidth="2.5" strokeDasharray="3 3" />
            <polygon points="40 12 43 18 37 18" fill="#F59E0B" />
            <circle cx="40" cy="48" r="4" fill="#047857" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 26, fontWeight: 900, color: '#064E3B', letterSpacing: '0.08em', lineHeight: 1.1 }}>
              GPC
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9, fontWeight: 800, color: '#E27838', letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 3 }}>
              GUINÉENNE DE PRESTATION &amp; CONSTRUCTION
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              BTP · LOGISTIQUE · INFRASTRUCTURES
            </div>
          </div>
        </div>
      );

    case 'ANIG':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Sphère de négoce international & méridien */}
            <circle cx="40" cy="40" r="24" stroke="#1E3A8A" strokeWidth="2.5" strokeOpacity="0.8" />
            <ellipse cx="40" cy="40" rx="12" ry="24" stroke="#1E3A8A" strokeWidth="2" strokeOpacity="0.6" />
            <line x1="16" y1="40" x2="64" y2="40" stroke="#1E3A8A" strokeWidth="2" strokeOpacity="0.6" />
            {/* Flèche d'envol commercial dorée */}
            <path d="M26 54 L52 26 M52 26 H36 M52 26 V42" stroke="#E27838" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 26, fontWeight: 900, color: '#1E3A8A', letterSpacing: '0.08em', lineHeight: 1.1 }}>
              ANIG
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9, fontWeight: 800, color: '#E27838', letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 3 }}>
              AÏLY NÉGOCE INTERNATIONAL GROUP
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              IMPORT · EXPORT · TRADING MONDIAL
            </div>
          </div>
        </div>
      );

    case 'Jose Prod':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Diaphragme caméra média & triangle de lecture */}
            <rect x="18" y="18" width="44" height="44" rx="8" stroke="#0f172a" strokeWidth="2.5" fill="none" />
            <circle cx="40" cy="40" r="15" stroke="#E11D48" strokeWidth="2" strokeDasharray="6 3" />
            {/* Play symbol */}
            <polygon points="36 32 48 40 36 48" fill="#E11D48" />
            <circle cx="54" cy="26" r="3" fill="#E27838" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 24, fontWeight: 900, color: '#0f172a', letterSpacing: '0.06em', lineHeight: 1.1 }}>
              JOSE PROD
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9, fontWeight: 800, color: '#E11D48', letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 3 }}>
              PRODUCTION AUDIOVISUELLE &amp; MÉDIA
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              CRÉATION · STRATÉGIE &amp; DIFFUSION
            </div>
          </div>
        </div>
      );

    case 'Kayira Business':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Diamant business crown */}
            <polygon points="40 15 62 32 50 63 30 63 18 32" stroke="#047857" strokeWidth="2.5" fill="none" />
            <polygon points="40 15 50 32 40 63 30 32" fill="#047857" opacity="0.15" stroke="#047857" strokeWidth="1.5" />
            <line x1="18" y1="32" x2="62" y2="32" stroke="#E27838" strokeWidth="2" />
            <circle cx="40" cy="32" r="3.5" fill="#E27838" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 25, fontWeight: 900, color: '#0f172a', letterSpacing: '0.08em', lineHeight: 1.1 }}>
              KAYIRA
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9, fontWeight: 800, color: '#047857', letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 3 }}>
              BUSINESS GROUP
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              CONSEIL, GESTION &amp; INVESTISSEMENT
            </div>
          </div>
        </div>
      );

    case 'Ministère du Plan':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Blason institutionnel État Guinéen */}
            <path d="M40 10 L64 22 V46 C64 61 40 72 40 72 C40 72 16 61 16 46 V22 Z" fill="#b45309" opacity="0.08" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
            {/* Colombe & rameau */}
            <path d="M40 26 C36 28 32 32 30 36 C34 35 38 36 40 40 C42 36 46 35 50 36 C48 32 44 28 40 26 Z" fill="#b45309" />
            <path d="M38 46 L42 46 M36 50 L44 50 M34 54 L46 54" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
            <circle cx="40" cy="22" r="2" fill="#F59E0B" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 10, fontWeight: 800, color: '#DC2626', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
              RÉPUBLIQUE DE GUINÉE
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 18, fontWeight: 900, color: '#0f172a', letterSpacing: '0.04em', lineHeight: 1.15, marginTop: 2 }}>
              MINISTÈRE DU PLAN
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 8.5, fontWeight: 800, color: '#b45309', letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 3 }}>
              COOPÉRATION ET DÉVELOPPEMENT
            </div>
          </div>
        </div>
      );

    case 'Fonction Publique':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Balance de justice & lauriers républicains */}
            <path d="M40 14 V58 M28 58 H52" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M22 28 L40 24 L58 28" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" />
            {/* Plateaux de la balance */}
            <path d="M18 36 C22 36 26 36 26 36 L22 28 Z" stroke="#E27838" strokeWidth="1.5" fill="#E27838" fillOpacity="0.2" />
            <path d="M54 36 C58 36 62 36 62 36 L58 28 Z" stroke="#E27838" strokeWidth="1.5" fill="#E27838" fillOpacity="0.2" />
            <circle cx="40" cy="18" r="3" fill="#047857" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 10, fontWeight: 800, color: '#DC2626', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
              RÉPUBLIQUE DE GUINÉE
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 18, fontWeight: 900, color: '#047857', letterSpacing: '0.04em', lineHeight: 1.15, marginTop: 2 }}>
              FONCTION PUBLIQUE
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 8.5, fontWeight: 800, color: '#E27838', letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 3 }}>
              MODERNISATION DE L'ADMINISTRATION
            </div>
          </div>
        </div>
      );

    case 'FER':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Autoroute en perspective vers l'horizon & soleil */}
            <circle cx="40" cy="26" r="8" fill="#F59E0B" />
            <polygon points="20 64 35 34 45 34 60 64" fill="#047857" opacity="0.12" stroke="#047857" strokeWidth="2" />
            <line x1="40" y1="36" x2="40" y2="44" stroke="#ffffff" strokeWidth="2" />
            <line x1="40" y1="48" x2="40" y2="58" stroke="#ffffff" strokeWidth="2.5" />
            {/* Lignes latérales autoroutières */}
            <line x1="16" y1="64" x2="33" y2="34" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
            <line x1="64" y1="64" x2="47" y2="34" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 28, fontWeight: 900, color: '#047857', letterSpacing: '0.1em', lineHeight: 1.1 }}>
              FER
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9, fontWeight: 800, color: '#0f172a', letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 3 }}>
              FONDS D'ENTRETIEN ROUTIER
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              RÉSEAUX &amp; INFRASTRUCTURES DE GUINÉE
            </div>
          </div>
        </div>
      );

    case 'FAP-GAZ':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Flamme de gaz bleu/orange stylisée avec feuille d'énergie */}
            <path d="M40 14 C44 24 56 34 56 46 C56 56 48 64 40 64 C32 64 24 56 24 46 C24 38 30 28 40 14 Z" fill="#0284C7" opacity="0.15" stroke="#0284C7" strokeWidth="2.5" />
            <path d="M40 28 C42 34 48 40 48 48 C48 53 44 58 40 58 C36 58 32 53 32 48 C32 43 36 36 40 28 Z" fill="#E27838" />
            <circle cx="40" cy="50" r="3" fill="#ffffff" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 26, fontWeight: 900, color: '#0284C7', letterSpacing: '0.08em', lineHeight: 1.1 }}>
              FAP-GAZ
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 9, fontWeight: 800, color: '#E27838', letterSpacing: '0.16em', textTransform: 'uppercase', marginTop: 3 }}>
              FONDS D'APPUI À LA PROMOTION DU GAZ
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              TRANSITION ÉNERGÉTIQUE NATIONALE
            </div>
          </div>
        </div>
      );

    case 'ANAIM':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <svg width="74" height="74" viewBox="0 0 80 80" fill="none">
            {/* Monts Simandou & rails miniers d'évacuation */}
            <polygon points="16 52 36 22 56 52" fill="#B45309" opacity="0.2" stroke="#B45309" strokeWidth="2" />
            <polygon points="36 52 50 30 64 52" fill="#047857" opacity="0.2" stroke="#047857" strokeWidth="2" />
            {/* Rails */}
            <path d="M22 66 L38 48 M58 66 L42 48" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <line x1="26" y1="62" x2="54" y2="62" stroke="#E27838" strokeWidth="2" />
            <line x1="30" y1="56" x2="50" y2="56" stroke="#E27838" strokeWidth="2" />
          </svg>
          <div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 26, fontWeight: 900, color: '#B45309', letterSpacing: '0.08em', lineHeight: 1.1 }}>
              ANAIM
            </div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 8.5, fontWeight: 800, color: '#047857', letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 3 }}>
              INFRASTRUCTURES MINIÈRES (SIMANDOU)
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 8, fontWeight: 600, color: '#94a3b8', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4 }}>
              AMÉNAGEMENT STRATÉGIQUE DE GUINÉE
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <Building2 size={44} color="#047857" />
          <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 18, fontWeight: 900, color: '#0f172a' }}>{name}</span>
        </div>
      );
  }
}
export default function Home() {
  const { days, hours, minutes, seconds } = useCountdown();
  const [activeDay, setActiveDay] = useState(1);

  /* ── SECTION 1 : HERO ── */
  const Hero = (
    <section id="accueil" style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      background: '#0a0a0a',
    }}>
      {/* Background image Simandou */}
      <img
        src="/simandou.avif"
        alt="Simandou 2040"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }}
      />
      {/* Overlay gradient */}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${DARK}ee 0%, ${GREEN}cc 50%, ${DARK}ee 100%)` }} />

      {/* Dot matrix left */}
      <div className="dot-matrix-white" style={{ position: 'absolute', left: 0, top: 0, width: 120, height: '100%', opacity: 0.18 }} />
      {/* Dot matrix right */}
      <div className="dot-matrix-white" style={{ position: 'absolute', right: 0, top: 0, width: 120, height: '100%', opacity: 0.18 }} />

      {/* Content */}
      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: 960,
        margin: '0 auto',
        padding: '110px 24px 70px',
        textAlign: 'center',
      }}>
        {/* 1. Sur-titre ("GUINÉE CONNEXION EVENTS x ASEGUIM MOHAMMÉDIA") */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 28 }}>
          <span style={{ width: 48, height: 1, background: 'rgba(255,255,255,0.45)' }} />
          <span style={{
            fontSize: 14,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.85)',
            letterSpacing: '0.2em',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            textTransform: 'uppercase',
          }}>
            Guinée Connexion Events × ASEGUIM Mohammédia
          </span>
          <span style={{ width: 48, height: 1, background: 'rgba(255,255,255,0.45)' }} />
        </div>

        {/* 2. Titre principal ("48 HEURES DE" / "ASEGUIM • MOHAMMEDIA") */}
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          color: '#fff',
          textTransform: 'uppercase',
          margin: '0 auto 24px auto',
          maxWidth: 920,
          lineHeight: 1.1,
        }}>
          <span style={{
            display: 'block',
            fontSize: 'clamp(2.75rem, 5.5vw, 4.75rem)',
            fontWeight: 800,
            letterSpacing: '0.03em',
            lineHeight: 1.08,
            color: '#ffffff',
          }}>
            48 HEURES DE
          </span>
          <span style={{
            display: 'block',
            fontSize: 'clamp(2.1rem, 4.4vw, 3.8rem)',
            fontWeight: 700,
            letterSpacing: '0.05em',
            lineHeight: 1.1,
            color: ORANGE,
            marginTop: 8,
          }}>
            ASEGUIM <span style={{ opacity: 0.55, fontSize: '0.65em', verticalAlign: 'middle', margin: '0 8px' }}>•</span> MOHAMMEDIA
          </span>
        </h1>

        {/* 3. Sous-titre descriptif ("Le lieu de rencontre officiel...") */}
        <p style={{
          fontSize: 'clamp(18px, 1.8vw, 21px)',
          color: 'rgba(255,255,255,0.92)',
          fontFamily: "'Playfair Display', Georgia, serif",
          fontStyle: 'italic',
          fontWeight: 400,
          lineHeight: 1.55,
          maxWidth: 640,
          margin: '0 auto 26px auto',
          textWrap: 'balance',
        }}>
          Le lieu de rencontre officiel de la diaspora estudiantine et professionnelle guinéenne au Maroc.
        </p>

        {/* 4. Badge du thème ("« Innovation, Leadership... »") */}
        <div style={{
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: 12,
          padding: '14px 28px',
          marginBottom: 32,
          display: 'inline-block',
          maxWidth: 720,
        }}>
          <p style={{
            margin: 0,
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 'clamp(14px, 1.2vw, 15.5px)',
            color: 'rgba(255,255,255,0.92)',
            fontStyle: 'italic',
            lineHeight: 1.6,
          }}>
            « Innovation, Leadership et Entrepreneuriat : la diaspora guinéenne à l'horizon Simandou 2040 »
          </p>
        </div>

        {/* 5. Métadonnées (Lieu et Date) */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center', marginBottom: 0 }}>
          {[
            { icon: <MapPin size={17} />, text: 'FST de Mohammedia, Maroc' },
            { icon: <Sparkles size={17} />, text: 'Vendredi 27 & Samedi 28 Novembre 2026' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.88)', fontSize: 15, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              <span style={{ color: ORANGE }}>{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>

        {/* 6. Boutons CTA */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', marginTop: 38 }}>
          <Link to="/registration" style={{
            background: ORANGE,
            color: '#fff',
            padding: '16px 32px',
            borderRadius: 8,
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 700,
            fontSize: 16,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 16px rgba(226, 120, 56, 0.35)',
          }}>
            S'inscrire dès maintenant <ArrowRight size={18} />
          </Link>
          <a href="#partenaires" style={{
            background: 'rgba(255,255,255,0.1)',
            color: '#fff',
            padding: '16px 32px',
            borderRadius: 8,
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 600,
            fontSize: 16,
            textDecoration: 'none',
            border: '1px solid rgba(255,255,255,0.35)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            transition: 'all 0.2s ease',
          }}>
            Devenez partenaire / sponsor
          </a>
        </div>
      </div>

      {/* Chevron */}
      <div style={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', zIndex: 2 }}>
        <ChevronDown size={32} color="rgba(255,255,255,0.5)" />
      </div>
    </section>
  );

  /* ── SECTION 2 : À PROPOS ── */
  const APropos = (
    <section id="a-propos" style={{ background: '#fff', padding: '80px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 56, alignItems: 'center' }}>
        {/* Left */}
        <div>
          <Badge>À propos de l'événement</Badge>
          <SectionTitle>Les 48 Heures de l'ASEGUIM</SectionTitle>
          <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 18, fontWeight: 600, color: GREEN, marginBottom: 20 }}>
            La plateforme de la diaspora guinéenne au Maroc
          </h3>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, color: '#475569', lineHeight: 1.8, marginBottom: 16 }}>
            L'ASEGUIM — Association des Étudiants Guinéens au Maroc, section Mohammédia — rassemble depuis plusieurs années les étudiants et professionnels guinéens établis sur le territoire marocain. Elle est un pilier de l'entraide, du développement personnel et du rayonnement de la communauté guinéenne au Maroc.
          </p>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, color: '#475569', lineHeight: 1.8, marginBottom: 16 }}>
            L'édition 2026, organisée par Guinée Connexion Events en partenariat avec l'ASEGUIM, réunira plus de 500 participants autour du thème « Innovation, Leadership et Entrepreneuriat : la diaspora guinéenne à l'horizon Simandou 2040 ». Ministres, PDG, entrepreneurs et acteurs de la société civile seront réunis pour deux jours d'échanges, de débats et de networking.
          </p>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, color: '#475569', lineHeight: 1.8, marginBottom: 28 }}>
            L'événement se tiendra à la <strong>FST de Mohammedia</strong>, au Maroc, les <strong>27 et 28 novembre 2026</strong>, offrant un cadre prestigieux et un accueil à la hauteur de l'ambition de la diaspora guinéenne.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {<a href="#programme" style={{ color: GREEN, fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Découvrir le programme complet <ArrowRight size={15} />
            </a>}
            <a href="#parrain" style={{ color: ORANGE, fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Voir le Parrain d'Honneur <ArrowRight size={15} />
            </a>
          </div>
        </div>

        {/* Right — image with overlay */}
        <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', minHeight: 360 }}>
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80"
            alt="ASEGUIM événement"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', minHeight: 360 }}
          />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${DARK}bb 0%, ${GREEN}99 100%)` }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 28 }}>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 'clamp(40px, 8vw, 72px)', fontWeight: 900, color: 'rgba(255,255,255,0.18)', lineHeight: 1 }}>ASEGUIM</div>
            <div>
              <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>MOHAMMEDIA 2026</div>
              <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 20, fontWeight: 800, color: '#fff' }}>27 &amp; 28 NOVEMBRE</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  /* ── SECTION 3 : CHIFFRES CLÉS ── */
  const stats = [
    { value: '500+', label: 'Participants attendus', icon: <Users size={28} color={ORANGE} /> },
    { value: '10+', label: 'Intervenants & Ministres', icon: <Award size={28} color={ORANGE} /> },
    { value: '48H', label: 'd\'immersion & débats', icon: <Sparkles size={28} color={ORANGE} /> },
    { value: '2', label: 'Jours de sommet', icon: <Building2 size={28} color={ORANGE} /> },
  ];

  const ChiffresClés = (
    <section style={{ background: '#f8fafc', padding: '70px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Badge>L'événement en chiffres</Badge>
          <SectionTitle center>Des chiffres qui parlent d'eux-mêmes</SectionTitle>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 16, padding: '32px 24px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
              <div style={{ marginBottom: 12 }}>{s.icon}</div>
              <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 42, fontWeight: 900, color: GREEN, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: '#64748b', marginTop: 8 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  /* ── SECTION 4 : VISION SIMANDOU 2040 ── */
  const VisionSimandou = (
    <section id="vision" style={{
      background: `linear-gradient(180deg, ${DARK} 0%, #083c37 50%, ${DARK} 100%)`,
      padding: '100px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div className="dot-matrix-white" style={{ position: 'absolute', inset: 0, opacity: 0.05 }} />
      <div style={{ maxWidth: 1160, margin: '0 auto', position: 'relative', zIndex: 1 }}>

        {/* 1. En-tête asymétrique (Grille 5 / 7 colonnes alignée à gauche) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'clamp(28px, 5vw, 64px)',
          alignItems: 'end',
          marginBottom: 52,
        }}>
          {/* Colonne Gauche : Sur-titre sobre & Grand Titre Serif */}
          <div>
            <div style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 12.5,
              fontWeight: 800,
              color: '#f59e0b',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}>
              Programme Stratégique National — 2026–2040
            </div>
            <h2 style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(36px, 4.8vw, 56px)',
              fontWeight: 800,
              color: '#ffffff',
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
              lineHeight: 1.1,
              margin: 0,
            }}>
              Vision Simandou 2040
            </h2>
          </div>

          {/* Colonne Droite : Paragraphe d'introduction avec fine bordure d'accent */}
          <div style={{
            borderLeft: '2px solid rgba(245, 158, 11, 0.45)',
            paddingLeft: 24,
          }}>
            <p style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 'clamp(15.5px, 1.35vw, 17.5px)',
              color: 'rgba(255,255,255,0.88)',
              lineHeight: 1.7,
              margin: 0,
              fontWeight: 400,
            }}>
              Simandou 2040 est le programme national de développement de la Guinée sur 15 ans, de 2026 à 2040. Il va bien au-delà de la mine de fer : il vise à diversifier l’économie, améliorer les conditions de vie et renforcer la souveraineté du pays.
            </p>
          </div>
        </div>

        {/* 2. Bloc Visuel Panoramique (Grande photo du corridor + logo incrusté) */}
        <div style={{
          position: 'relative',
          borderRadius: 8,
          overflow: 'hidden',
          height: 'clamp(280px, 38vw, 420px)',
          marginBottom: 64,
          boxShadow: '0 16px 40px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}>
          {/* Photographie Transguinéen plein format */}
          <img
            src="/transguineen.jpg"
            alt="Chemin de fer Transguinéen"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 40%',
              display: 'block',
            }}
          />

          {/* Badge logo officiel Simandou 2040 — Grand format haute visibilité */}
          <div style={{
            position: 'absolute',
            top: 24,
            left: 24,
            background: '#ffffff',
            borderRadius: 8,
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            boxShadow: '0 10px 32px rgba(0,0,0,0.35)',
            border: '1px solid rgba(255,255,255,0.95)',
          }}>
            <img
              src="/simandou_2024_transparent.png"
              alt="Logo Officiel Simandou 2040"
              style={{
                height: 56,
                width: 'auto',
                objectFit: 'contain',
                display: 'block',
              }}
              onError={(e) => { e.currentTarget.src = "/simandou_2024.png"; }}
            />
          </div>

          {/* Légende éditoriale discrète en bas de l'image */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'linear-gradient(180deg, transparent 0%, rgba(4, 31, 28, 0.92) 100%)',
            padding: '28px 24px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}>
            <span style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 13,
              color: 'rgba(255,255,255,0.85)',
              letterSpacing: '0.02em',
            }}>
              Corridor ferroviaire de 670 km &amp; Port minéralier de Morébaya — Colonne vertébrale de la souveraineté industrielle
            </span>
            <span style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 11,
              fontWeight: 700,
              color: '#f59e0b',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}>
              Horizon 2026–2040
            </span>
          </div>
        </div>

        {/* 3. Colonnes éditoriales épurées (Pas de cartes fermées, grands numéros Serif) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 'clamp(28px, 4vw, 48px)',
          paddingTop: 48,
          borderTop: '1px solid rgba(255,255,255,0.12)',
          marginBottom: 64,
        }}>
          {/* Colonne 01 */}
          <div>
            <div style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(44px, 4.2vw, 54px)',
              fontWeight: 700,
              color: '#f59e0b',
              lineHeight: 1,
              marginBottom: 16,
              opacity: 0.9,
            }}>
              01
            </div>
            <h3 style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 18,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-0.01em',
              marginBottom: 10,
            }}>
              Cinq piliers stratégiques
            </h3>
            <p style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 14.5,
              color: 'rgba(255,255,255,0.78)',
              lineHeight: 1.65,
              margin: 0,
            }}>
              Agriculture, industrie, commerce, santé et bien d’autres : tous les secteurs ont besoin de compétences.
            </p>
          </div>

          {/* Colonne 02 */}
          <div style={{
            borderLeft: '1px solid rgba(255,255,255,0.1)',
            paddingLeft: 'clamp(0px, 2vw, 28px)',
          }}>
            <div style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(44px, 4.2vw, 54px)',
              fontWeight: 700,
              color: '#f59e0b',
              lineHeight: 1,
              marginBottom: 16,
              opacity: 0.9,
            }}>
              02
            </div>
            <h3 style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 18,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-0.01em',
              marginBottom: 10,
            }}>
              Un horizon de 15 ans
            </h3>
            <p style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 14.5,
              color: 'rgba(255,255,255,0.78)',
              lineHeight: 1.65,
              margin: 0,
            }}>
              Une feuille de route de 2026 à 2040, portée par une loi-plan.
            </p>
          </div>

          {/* Colonne 03 */}
          <div style={{
            borderLeft: '1px solid rgba(255,255,255,0.1)',
            paddingLeft: 'clamp(0px, 2vw, 28px)',
          }}>
            <div style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(44px, 4.2vw, 54px)',
              fontWeight: 700,
              color: '#f59e0b',
              lineHeight: 1,
              marginBottom: 16,
              opacity: 0.9,
            }}>
              03
            </div>
            <h3 style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 18,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-0.01em',
              marginBottom: 10,
            }}>
              La jeunesse au cœur
            </h3>
            <p style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 14.5,
              color: 'rgba(255,255,255,0.78)',
              lineHeight: 1.65,
              margin: 0,
            }}>
              Avec Simandou Academy, des jeunes Guinéens se forment déjà aux métiers du programme.
            </p>
          </div>
        </div>

        {/* 4. Vraie citation éditoriale (Pull-Quote sobre avec accent vertical) & CTA */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.12)',
          paddingTop: 56,
          marginBottom: 0,
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'clamp(28px, 4vw, 56px)',
            alignItems: 'center',
          }}>
            {/* Pull-quote éditoriale avec barre verticale ambrée */}
            <div style={{
              borderLeft: '3px solid #E27838',
              paddingLeft: 'clamp(20px, 3vw, 32px)',
            }}>
              <blockquote style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 'clamp(20px, 2.2vw, 26px)',
                fontStyle: 'italic',
                color: '#ffffff',
                lineHeight: 1.55,
                margin: 0,
                fontWeight: 400,
              }}>
                « Les étudiants, les cadres et les professionnels guinéens du Maroc et de la diaspora sont les talents dont le pays aura besoin. Les 48H sont l’occasion de se demander ensemble : quelle sera ma place dans cette Guinée de 2040 ? »
              </blockquote>
            </div>

            {/* Bouton CTA d'engagement sobrement décalé */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 16,
            }}>
              <span style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 12,
                fontWeight: 700,
                color: 'rgba(255,255,255,0.65)',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}>
                Rendez-vous à Mohammédia • 27 &amp; 28 Novembre 2026
              </span>
              <Link to="/registration" style={{
                background: ORANGE,
                color: '#fff',
                padding: '16px 36px',
                borderRadius: 6,
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: '0.02em',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 18px rgba(226, 120, 56, 0.35)',
              }}>
                Participer aux 48 Heures <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  );

  /* ── SECTION COMPTE À REBOURS DÉTACHÉE ── */
  const CountdownSection = (
    <section style={{
      background: '#041f1c',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      padding: '76px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div className="dot-matrix-white" style={{ position: 'absolute', inset: 0, opacity: 0.04 }} />
      <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <p style={{
          fontFamily: 'Montserrat, sans-serif',
          fontSize: 13,
          color: '#f59e0b',
          textTransform: 'uppercase',
          letterSpacing: '0.2em',
          marginBottom: 26,
          fontWeight: 800,
        }}>
          L'événement commence dans
        </p>
        <div style={{ display: 'flex', gap: 'clamp(12px, 3vw, 24px)', justifyContent: 'center', flexWrap: 'wrap' }}>
          <CountdownBox value={days} label="Jours" />
          <CountdownBox value={hours} label="Heures" />
          <CountdownBox value={minutes} label="Minutes" />
          <CountdownBox value={seconds} label="Secondes" />
        </div>
      </div>
    </section>
  );

  /* ── SECTION 5 : PARRAIN + INVITÉ D'HONNEUR ── */
  const HonorSection = (
    <section id="parrain" style={{ background: '#fff', padding: '80px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <Badge>Personnalités d'honneur</Badge>
          <SectionTitle center>Parrain &amp; Invité d'Honneur 2026</SectionTitle>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 32 }}>

          {/* Carte 1 — Bakary DIABY */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
            <PhotoPlaceholder height={380} label="Bakary DIABY" size={64} imageSrc="/bakary_diaby.jpeg" />
            <div style={{ padding: '24px 28px' }}>
              <span style={{ display: 'inline-block', background: ORANGE + '1a', color: ORANGE, border: `1px solid ${ORANGE}40`, borderRadius: 999, padding: '3px 14px', fontSize: 12, fontWeight: 700, fontFamily: 'Montserrat, sans-serif', marginBottom: 14 }}>
                Parrain d'Honneur 2026
              </span>
              <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>Bakary DIABY</h3>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: GREEN, fontWeight: 600, margin: '0 0 18px 0' }}>PDG de SOGUIBEC S.A.</p>
              <div style={{ borderLeft: `3px solid ${ORANGE}`, paddingLeft: 14, marginBottom: 18 }}>
                <Quote size={16} color={ORANGE} style={{ marginBottom: 4 }} />
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: '#475569', fontStyle: 'italic', margin: 0 }}>
                  « Se former, revenir et réussir chez soi. »
                </p>
              </div>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 10 }}>
                Chef d'entreprise guinéen de renom, Bakary DIABY est à la tête de SOGUIBEC S.A., groupe de référence dans le BTP, le génie civil et les infrastructures d'envergure en Guinée.
              </p>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: '#64748b', lineHeight: 1.7, margin: 0 }}>
                Son parcours exceptionnel et son engagement indéfectible auprès de la jeunesse font de lui le guide idéal pour inspirer la diaspora estudiantine à Mohammédia.
              </p>
            </div>
          </div>

          {/* Carte 2 — Dantily Moriba KEÏTA */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
            <PhotoPlaceholder height={380} label="Dantily Moriba KEÏTA" size={64} imageSrc="/dantily_moriba_keita.png" />
            <div style={{ padding: '24px 28px' }}>
              <span style={{ display: 'inline-block', background: GREEN + '1a', color: GREEN, border: `1px solid ${GREEN}40`, borderRadius: 999, padding: '3px 14px', fontSize: 12, fontWeight: 700, fontFamily: 'Montserrat, sans-serif', marginBottom: 14 }}>
                Invité d'Honneur 2026
              </span>
              <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>Dantily Moriba KEÏTA</h3>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: ORANGE, fontWeight: 600, fontStyle: 'italic', margin: '0 0 4px 0' }}>« Plume de la diaspora »</p>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: GREEN, fontWeight: 600, margin: '0 0 14px 0' }}>Écrivain</p>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px', marginBottom: 18, border: '1px solid #e2e8f0' }}>
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.6 }}>
                  <strong style={{ color: '#0f172a' }}>Ouvrages majeurs :</strong><br />
                  • <em>Les Soupirs de la vérité</em><br />
                  • <em>Les Larmes de la vérité</em>
                </p>
              </div>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: '#64748b', lineHeight: 1.7, marginBottom: 10 }}>
                Voix littéraire et conscience éveillée de la diaspora guinéenne, Dantily Moriba KEÏTA dépeint avec force les parcours d'exil, la résilience et les défis de l'intégration.
              </p>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14, color: '#64748b', lineHeight: 1.7, margin: 0 }}>
                Sa présence d'honneur aux 48 Heures célèbre l'apport fondamental de la culture et de la pensée intellectuelle dans le développement de la Nation.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );

  /* ── SECTION 6 : INTERVENANTS ── */
  const Intervenants = (
    <section id="intervenants" style={{ background: '#f8fafc', padding: '80px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <Badge>Panels & Intervenants</Badge>
          <SectionTitle center>Les intervenants de l'édition 2026</SectionTitle>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, color: '#64748b', maxWidth: 560, margin: '0 auto' }}>
            Ministres, PDG et experts rassemblés pour partager leur vision et leur expérience.
          </p>
        </div>

        {PANELS.map(panel => (
          <div key={panel.id} style={{ marginBottom: 48 }}>
            {/* Panel header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ background: ORANGE, color: '#fff', borderRadius: 8, padding: '8px 16px', fontFamily: 'Montserrat, sans-serif', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
                Panel {panel.id} — {panel.heure}
              </div>
              <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 17, fontWeight: 700, color: '#0f172a', margin: 0 }}>
                {panel.titre}
              </h3>
            </div>

            {/* Cards with prominent photo area */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {panel.intervenants.map((inv, i) => (
                <div key={i} style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 14,
                  overflow: 'hidden',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}>
                  {/* Dedicated Photo Area */}
                  <div style={{
                    height: 'clamp(250px, 68vw, 290px)',
                    width: '100%',
                    background: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    position: 'relative',
                    borderBottom: '1px solid #e2e8f0',
                    overflow: 'hidden',
                  }}>
                    {inv.photo ? (
                      <img
                        src={inv.photo}
                        alt={inv.nom}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'top center',
                          display: 'block',
                        }}
                      />
                    ) : (
                      <>
                        <div style={{
                          width: 68,
                          height: 68,
                          borderRadius: '50%',
                          background: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}>
                          <User size={36} color="#94a3b8" />
                        </div>
                        <span style={{ fontSize: 11, color: '#64748b', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600 }}>
                          Photo intervenant
                        </span>
                      </>
                    )}
                  </div>

                  {/* Speaker Details */}
                  <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <h4 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 15, fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', lineHeight: 1.3 }}>
                        {inv.nom}
                      </h4>
                      <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 12, color: '#475569', margin: 0, lineHeight: 1.5 }}>
                        {inv.poste}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  /* ── SECTION 7 : PROGRAMME ── */
  const Programme = (
    <section id="programme" style={{ background: '#fff', padding: '80px 24px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <Badge>Programme officiel</Badge>
          <SectionTitle center>Deux jours d'exception</SectionTitle>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', marginBottom: 36 }}>
          {[
            { day: 1, label: 'Jour 1 — Vendredi 27 Nov.' },
            { day: 2, label: 'Jour 2 — Samedi 28 Nov.' },
          ].map(tab => (
            <button key={tab.day} onClick={() => setActiveDay(tab.day)} style={{
              flex: 1,
              padding: '14px 20px',
              fontFamily: 'Montserrat, sans-serif',
              fontWeight: 700,
              fontSize: 14,
              border: 'none',
              cursor: 'pointer',
              background: activeDay === tab.day ? GREEN : '#fff',
              color: activeDay === tab.day ? '#fff' : '#64748b',
              transition: 'all 0.2s',
            }}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Day 1 */}
        {activeDay === 1 && (
          <div>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 13, fontWeight: 700, color: ORANGE, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 24 }}>
              Journée des Conférences &amp; Débats
            </p>
            {[
              { heure: '09h00 - 12h30 ', titre: 'Forum', desc: '' },
              { heure: '12h45 - 13h45', titre: 'Pause ', desc: '' },
              { heure: '13h45 - 15h00', titre: 'Pitch Diaspora Challenge', desc: '10 finalistes s\'affrontent pour convaincre en 10 minutes : « Ton projet, 10 minutes pour convaincre. »', accent: true },
            ].map((session, i) => (
              <div key={i} style={{ display: 'flex', gap: 20, marginBottom: 24, paddingBottom: 24, borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ minWidth: 60, fontFamily: 'Montserrat, sans-serif', fontSize: 14, fontWeight: 800, color: ORANGE }}>{session.heure}</div>
                <div>
                  <h4 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>{session.titre}</h4>
                  <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: '#64748b', margin: 0, lineHeight: 1.6 }}>{session.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Day 2 */}
        {activeDay === 2 && (
          <div>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 13, fontWeight: 700, color: ORANGE, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 24 }}>
              Action, Sport &amp; Clôture de Gala
            </p>
            {[
              { heure: '10h00', titre: 'Finale de l\'Unité ASEGUIM', desc: 'Tournoi de football inter-villes — La grande finale entre les meilleures équipes de la diaspora.' },
              { heure: '20h00', titre: 'Dîner de Gala &amp; Cérémonie de Remise des Prix', desc: 'Clôture de l\'édition 2026 avec la remise des prix aux lauréats du Pitch Challenge et aux champions du tournoi.' },
            ].map((session, i) => (
              <div key={i} style={{ display: 'flex', gap: 20, marginBottom: 24, paddingBottom: 24, borderBottom: i < 2 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ minWidth: 60, fontFamily: 'Montserrat, sans-serif', fontSize: 14, fontWeight: 800, color: ORANGE }}>{session.heure}</div>
                <div>
                  <h4 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }} dangerouslySetInnerHTML={{ __html: session.titre }} />
                  <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: '#64748b', margin: 0, lineHeight: 1.6 }}>{session.desc}</p>
                  {session.accent && (
                    <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6, background: ORANGE + '15', color: ORANGE, borderRadius: 6, padding: '4px 12px', fontSize: 12, fontFamily: 'Montserrat, sans-serif', fontWeight: 700 }}>
                      <Sparkles size={12} /> Concours ouvert
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  /* ── SECTION 8 : PITCH DIASPORA CHALLENGE ── */
  const PitchChallenge = (
    <section id="pitch" style={{ background: '#f8fafc', padding: '80px 24px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ background: `linear-gradient(135deg, ${GREEN} 0%, ${DARK} 100%)`, borderRadius: 20, padding: '48px 40px', position: 'relative', overflow: 'hidden' }}>
          <div className="dot-matrix-white" style={{ position: 'absolute', inset: 0, opacity: 0.07 }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <Sparkles size={22} color={ORANGE} />
              <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 13, fontWeight: 700, color: ORANGE, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Concours</span>
            </div>
            <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 900, color: '#fff', margin: '0 0 16px 0' }}>
              Pitch Diaspora Challenge
            </h2>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, marginBottom: 24, maxWidth: 600 }}>
              Tu as un projet entrepreneurial ? C'est ta chance de le présenter devant un jury de professionnels et d'investisseurs. <strong>10 finalistes</strong> sélectionnés, <strong>10 minutes</strong> chacun pour convaincre, le <strong>Samedi 28 novembre 2026 à 10h00</strong>.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { icon: <CheckCircle2 size={16} />, text: 'Projet innovant tous secteurs' },
                { icon: <CheckCircle2 size={16} />, text: 'Dossier complet requis' },
                { icon: <CheckCircle2 size={16} />, text: 'Date limite : 18 novembre 2026' },
                { icon: <CheckCircle2 size={16} />, text: '10 finalistes sélectionnés' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.85)', fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 14 }}>
                  <span style={{ color: ORANGE, flexShrink: 0 }}>{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 8, padding: '10px 16px' }}>
                <Mail size={16} color={ORANGE} />
                <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: '#fff' }}>48h.aseguim.mohammedia@gmail.com</span>
              </div>
              <a href="mailto:48h.aseguim.mohammedia@gmail.com" style={{
                background: ORANGE,
                color: '#fff',
                padding: '12px 24px',
                borderRadius: 8,
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}>
                Déposer mon dossier <ArrowRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  /* ── SECTION 9 : PARTENAIRES (STYLE SIMANDOU MINING SUMMIT - CAPTURE 4) ── */
  const Partenaires = (
    <section id="partenaires" style={{ background: '#f8fafc', padding: '100px 24px', borderTop: '1px solid #e2e8f0' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>

        {/* ── CATÉGORIE 1 : PARTENAIRES FONDATEURS ── */}
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 'clamp(26px, 4vw, 34px)',
            fontWeight: 800,
            color: '#0f172a',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            margin: '0 0 12px 0',
          }}>
            PARTENAIRES FONDATEURS
          </h2>
          <h3 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 'clamp(17px, 2.5vw, 21px)',
            fontWeight: 600,
            color: '#1e293b',
            margin: '0 0 16px 0',
          }}>
            Construire l'avenir ensemble
          </h3>
          <p style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 15,
            color: '#64748b',
            maxWidth: 780,
            margin: '0 auto',
            lineHeight: 1.7,
          }}>
            Les partenaires fondateurs des 48 Heures de Guinee Connexion Events sont au premier rang de l'émulation estudiantine et du développement économique guinéo-marocain — des organisations dont l'engagement a ouvert la voie à l'une des plus grandes réussites de la jeunesse de la diaspora.
          </p>
        </div>

        {/* Grille des Partenaires Fondateurs (Capture 4 style) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 28,
          marginBottom: 96,
        }}>
          {PARTENAIRES_FONDATEURS.map((p, i) => (
            <div
              key={i}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 6,
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.25s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              {/* Grand Canvas Logo Blanc (Simandou Capture 4) */}
              <div style={{
                height: 220,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '32px 24px',
                background: '#ffffff',
              }}>
                <PartnerLogoBox sigle={p.sigle || p.nom} name={p.nom} logo={p.logo} />
              </div>

              {/* Ligne de séparation hairline + barre inférieure minimaliste */}
              <div style={{
                padding: '16px 22px',
                borderTop: '1px solid #f1f5f9',
                background: '#fafafa',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 13,
                    fontWeight: 800,
                    color: '#0f172a',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}>
                    {p.sigle || p.nom.split(' ')[0]}
                  </span>
                  <span style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 11,
                    fontWeight: 600,
                    color: ORANGE,
                    letterSpacing: '0.02em',
                  }}>
                    {p.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── CATÉGORIE 2 : ENTREPRISES & INSTITUTIONS REPRÉSENTÉES ── */}
        <div style={{
          textAlign: 'center',
          marginBottom: 56,
          borderTop: '1px solid #e2e8f0',
          paddingTop: 80,
        }}>
          <h2 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 'clamp(26px, 4vw, 34px)',
            fontWeight: 800,
            color: '#0f172a',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            margin: '0 0 12px 0',
          }}>
            ENTREPRISES &amp; INSTITUTIONS REPRÉSENTÉES
          </h2>
          <h3 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 'clamp(17px, 2.5vw, 21px)',
            fontWeight: 600,
            color: '#1e293b',
            margin: '0 0 16px 0',
          }}>
            L'excellence au service de la nation et de la jeunesse
          </h3>
          <p style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 15,
            color: '#64748b',
            maxWidth: 780,
            margin: '0 auto',
            lineHeight: 1.7,
          }}>
            Les entreprises de référence, départements ministériels et directions publiques où exercent les ministres, PDG et intervenants de haut niveau participant aux trois panels des 48 Heures.
          </p>
        </div>

        {/* Grille 3x3 Parfaite (Capture 4 style) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 28,
        }}>
          {PARTENAIRES_ENTREPRISES.map((ent, i) => (
            <div
              key={i}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 6,
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.25s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.08)';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              {/* Grand Canvas Logo Blanc Pristine (Capture 4) */}
              <div style={{
                height: 220,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '32px 24px',
                background: '#ffffff',
              }}>
                <PartnerLogoBox sigle={ent.sigle} name={ent.nom} logo={ent.logo} />
              </div>

              {/* Barre inférieure minimaliste avec nom entité & intervenant */}
              <div style={{
                padding: '16px 22px',
                borderTop: '1px solid #f1f5f9',
                background: '#fafafa',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 13,
                    fontWeight: 800,
                    color: '#0f172a',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}>
                    {ent.sigle}
                  </span>
                  <span style={{
                    fontFamily: 'Montserrat, sans-serif',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#047857',
                    letterSpacing: '0.02em',
                  }}>
                    {ent.leader}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 11,
                    color: '#64748b',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '65%',
                  }}>
                    {ent.nom}
                  </span>
                  <span style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 10,
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>
                    {ent.secteur.split(',')[0]}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );

  /* ── SECTION 10 : BILLETTERIE (100% GRATUITE) ── */
  const Billetterie = (
    <section id="inscription" style={{ background: '#f8fafc', padding: '90px 24px', borderTop: '1px solid #e2e8f0' }}>
      <div style={{ maxWidth: 1060, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Badge>Accréditations 2026</Badge>
          <SectionTitle center>Réservez Votre Accréditation Gratuite</SectionTitle>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 15, color: '#64748b', maxWidth: 620, margin: '0 auto' }}>
            L'accès aux 48 Heures de l'ASEGUIM Mohammédia est <strong style={{ color: GREEN }}>100% gratuit</strong> sur réservation obligatoire. Choisissez votre profil pour obtenir votre badge officiel avec QR Code.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28, maxWidth: 860, margin: '0 auto' }}>
          {TICKETS.map((ticket, i) => (
            <div key={i} style={{
              background: ticket.featured ? GREEN : '#fff',
              border: ticket.featured ? `2px solid ${ORANGE}` : '1px solid #e2e8f0',
              borderRadius: 20,
              padding: '36px 30px',
              position: 'relative',
              boxShadow: ticket.featured ? `0 12px 40px ${GREEN}44` : '0 2px 14px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}>
              {ticket.featured && (
                <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: ORANGE, color: '#fff', borderRadius: 999, padding: '4px 18px', fontSize: 11, fontFamily: 'Montserrat, sans-serif', fontWeight: 800, whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>
                  100% GRATUIT • FORMULE COMPLÈTE
                </div>
              )}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <Ticket size={22} color={ticket.featured ? ORANGE : ORANGE} />
                  <div>
                    <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 17, fontWeight: 800, color: ticket.featured ? '#fff' : '#0f172a' }}>{ticket.label}</div>
                    {ticket.sublabel && (
                      <div style={{ fontSize: 12, color: ticket.featured ? 'rgba(255,255,255,0.7)' : '#64748b', marginTop: 2 }}>{ticket.sublabel}</div>
                    )}
                  </div>
                </div>
                <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 32, fontWeight: 900, color: ticket.featured ? '#fff' : GREEN, marginBottom: 4, marginTop: 12 }}>
                  {ticket.prix}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: ticket.featured ? 'rgba(255,255,255,0.75)' : '#64748b', marginBottom: 24 }}>
                  {ticket.sub}
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px 0' }}>
                  {ticket.avantages.map((av, j) => (
                    <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 12, fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 13, color: ticket.featured ? 'rgba(255,255,255,0.9)' : '#475569', lineHeight: 1.5 }}>
                      <CheckCircle2 size={16} color={ORANGE} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{av}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {ticket.isReservation ? (
                <a
                  href={`mailto:48h.aseguim.mohammedia@gmail.com?subject=Demande%20de%20R%C3%A9servation%20${encodeURIComponent(ticket.label)}%20-%2048H%20ASEGUIM`}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    background: '#f8fafc',
                    color: GREEN,
                    border: '1px solid #cbd5e1',
                    padding: '14px 20px',
                    borderRadius: 10,
                    fontFamily: 'Montserrat, sans-serif',
                    fontWeight: 800,
                    fontSize: 13,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = GREEN;
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.color = GREEN;
                  }}
                >
                  Contacter les organisateurs
                </a>
              ) : (
                <Link to="/registration" state={{ category: ticket.label }} style={{
                  display: 'block',
                  textAlign: 'center',
                  background: ticket.featured ? ORANGE : GREEN,
                  color: '#fff',
                  padding: '14px 20px',
                  borderRadius: 10,
                  fontFamily: 'Montserrat, sans-serif',
                  fontWeight: 800,
                  fontSize: 13,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  textDecoration: 'none',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                  transition: 'background 0.2s',
                }}>
                  Obtenir mon badge gratuit
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  /* ── SECTION 11 : LOCALISATION & CARTE ── */
  const Localisation = (
    <section id="localisation" style={{ background: '#f8fafc', padding: '90px 24px', borderTop: '1px solid #e2e8f0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <Badge>Lieu &amp; Accès</Badge>
          <SectionTitle center>Comment se rendre à l'événement ?</SectionTitle>
          <p style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 16,
            color: '#64748b',
            maxWidth: 680,
            margin: '14px auto 0',
            lineHeight: 1.6,
          }}>
            L'ensemble des conférences, panels et cérémonies des 48 Heures se tiendra au sein de la <strong>FST de Mohammedia</strong>, un cadre d'excellence universitaire au cœur de Mohammédia.
          </p>
        </div>

        {/* Grille : Informations Pratiques (Gauche) + Carte Google Maps Interactive (Droite) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 32,
          alignItems: 'stretch',
        }}>
          {/* Card Infos Pratiques */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: '36px 32px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `${GREEN}12`,
                  border: `1px solid ${GREEN}25`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: GREEN,
                  flexShrink: 0,
                }}>
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Lieu Hôte Officiel
                  </h3>
                  <span style={{ fontSize: 13, color: ORANGE, fontWeight: 700, fontFamily: 'Montserrat, sans-serif' }}>
                    FST Mohammédia
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 32 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <MapPin size={18} color={GREEN} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: 14, color: '#0f172a', fontFamily: 'Montserrat, sans-serif' }}>Adresse officielle</strong>
                    <span style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.5 }}>
                      Faculté des Sciences et Techniques, Boulevard Hassan II, Mohammédia 28800, Maroc.
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <Navigation size={18} color={GREEN} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <strong style={{ display: 'block', fontSize: 14, color: '#0f172a', fontFamily: 'Montserrat, sans-serif' }}>Accès &amp; Transports</strong>
                    <span style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.5 }}>
                      À 5 minutes en taxi de la Gare ONCF de Mohammédia. Liaisons directes train TNR régulières depuis Casablanca et Rabat.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bouton Google Maps */}
            <a
              href="https://maps.google.com/?q=Facult%C3%A9+des+Sciences+Juridiques%2C+%C3%89conomiques+et+Sociales+de+Mohamm%C3%A9dia"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                width: '100%',
                padding: '16px 24px',
                borderRadius: 12,
                background: ORANGE,
                color: '#ffffff',
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 800,
                fontSize: 14.5,
                textDecoration: 'none',
                letterSpacing: '0.02em',
                boxShadow: '0 6px 20px rgba(226, 120, 56, 0.28)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#c9612a';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = ORANGE;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <MapPin size={18} />
              <span>Ouvrir dans Google Maps</span>
              <ExternalLink size={16} />
            </a>
          </div>

          {/* Carte Google Maps Interactive Embed */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid #e2e8f0',
            boxShadow: '0 8px 30px rgba(0,0,0,0.04)',
            minHeight: 400,
            position: 'relative',
          }}>
            <iframe
              title="Carte Localisation FST Mohammedia"
              src="https://maps.google.com/maps?q=Facult%C3%A9+des+Sciences+Juridiques+%C3%89conomiques+et+Sociales+de+Mohammedia&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{
                border: 0,
                minHeight: 400,
                width: '100%',
                display: 'block',
              }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );

  /* ── RENDER ── */
  return (
    <main>
      {Hero}
      {APropos}
      {ChiffresClés}
      {VisionSimandou}
      {CountdownSection}
      {HonorSection}
      {Intervenants}
      {Programme}
      {PitchChallenge}
      {Partenaires}
      {Billetterie}
      {Localisation}
    </main>
  );
}
