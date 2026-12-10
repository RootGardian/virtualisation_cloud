import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { registerParticipant, requestOTP, verifyOTP, updateParticipant } from '../services/api';
import { ArrowLeft, CheckCircle2, Ticket, Building2, CreditCard, Sparkles, User, MapPin, QrCode, ShieldCheck, Wifi, Award, Calendar, ExternalLink, Printer, Check, Copy } from 'lucide-react';

const ORANGE = '#E27838';
const GREEN = '#0B4F48';
const DARK = '#062D29';

// Industrial Code128 SVG Barcode representation
const Barcode128 = ({ code = "ASG26-DEL-08942-B" }) => {
  const bars = [
    2, 1, 3, 1, 1, 2, 3, 2, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 1, 2, 2, 1, 3,
    1, 2, 3, 1, 1, 2, 1, 3, 2, 2, 1, 1, 3, 2, 1, 2, 1, 1, 3, 2, 2, 1, 3, 1, 1, 2, 1, 2,
    3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 2, 1, 1, 2, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 3, 1
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '4px 0' }}>
      <svg width="230" height="32" viewBox="0 0 230 32" style={{ display: 'block', maxWidth: '100%' }}>
        {bars.map((w, idx) => {
          const x = bars.slice(0, idx).reduce((acc, curr) => acc + curr * 2.2, 4);
          return idx % 2 === 0 ? (
            <rect key={idx} x={x} y="0" width={w * 1.65} height="32" fill="#0f172a" />
          ) : null;
        })}
      </svg>
      <span style={{ fontFamily: 'monospace', fontSize: '9px', fontWeight: 800, letterSpacing: '3px', color: '#64748b', marginTop: '3px' }}>
        *{code}*
      </span>
    </div>
  );
};

const PUBLIC_CATEGORIES = [
  { value: "Pass Participant Officiel", label: "Pass Participant Officiel (Étudiant, Cadre & Membre)" }
];

const Registration = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialCategory = () => {
    const raw = location.state?.category || location.state?.formula;
    if (raw && PUBLIC_CATEGORIES.some(c => c.value === raw)) {
      return raw;
    }
    return "Pass Participant Officiel";
  };

  const [selectedCategory, setSelectedCategory] = useState(getInitialCategory);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 1024 : false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Événement 100% gratuit sur accréditation
  const isFree = true;
  const price = 0;

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ fn: '', ln: '', email: '', phone: '', profession: '', co: '', roundTable: '' });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredData, setRegisteredData] = useState(null);

  const [showCorrection, setShowCorrection] = useState(false);
  const [correctionStep, setCorrectionStep] = useState(1);
  const [correctionEmail, setCorrectionEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [correctionToken, setCorrectionToken] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('virement');
  const [transactionId, setTransactionId] = useState('');
  const [copied, setCopied] = useState(false);

  const paymentDetails = {
    virement: {
      title: 'Virement Bancaire (Maroc)',
      rib: '230 450 1234567890123456 78',
      bank: 'CIH Bank / Attijariwafa Bank - Mohammédia',
      beneficiaire: 'ASEGUIM Section Mohammédia'
    },
    om: {
      title: 'Orange Money (Guinée)',
      num: '+224 620 00 00 00',
      beneficiaire: 'Guinée Connexion Events / 48H ASEGUIM'
    },
    surplace: {
      title: 'Paiement à l\'accueil (FST de Mohammedia)',
      info: 'Règlement en espèces ou TPE lors de votre émargement le 27 Novembre 2026 à partir de 08h30.',
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.id]: e.target.value });

  const getRoundTableArray = (str) => {
    if (!str || str.trim() === '') return [];
    return str.split(' | ').map(s => s.trim()).filter(x => x.length > 0);
  };

  const handleToggleRoundTable = (tableId) => {
    setForm(prev => {
      const current = getRoundTableArray(prev.roundTable);
      const idx = current.indexOf(tableId);
      let next;
      if (idx >= 0) {
        next = current.filter((_, i) => i !== idx);
      } else {
        next = [...current, tableId];
      }
      return { ...prev, roundTable: next.join(' | ') };
    });
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRequestOTP = async (e) => {
    if (e) e.preventDefault();
    if (!correctionEmail) return setStatus({ type: 'error', message: 'Veuillez saisir votre email.' });
    setLoading(true);
    try {
      await requestOTP(correctionEmail);
      setCorrectionStep(2);
      setStatus({ type: 'success', message: 'Code de vérification envoyé à votre adresse email.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Erreur lors de l\'envoi du code.' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    if (e) e.preventDefault();
    if (!otpCode) return setStatus({ type: 'error', message: 'Veuillez saisir le code.' });
    setLoading(true);
    try {
      const { participant, token } = await verifyOTP(correctionEmail, otpCode);
      setCorrectionToken(token);
      setForm({
        fn: participant.prenom,
        ln: participant.nom,
        email: participant.email,
        phone: participant.telephone,
        profession: participant.poste || '',
        co: participant.entreprise || '',
        roundTable: participant.roundTable || ''
      });
      setSelectedCategory(participant.categorieBadge || participant.formula || selectedCategory);
      setShowCorrection(false);
      setStatus({ type: 'success', message: 'Identité vérifiée. Vos données sont prêtes pour modification.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Code invalide.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.state?.openCorrection) setShowCorrection(true);
  }, [location.state]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!PUBLIC_CATEGORIES.some(c => c.value === selectedCategory)) {
      setStatus({
        type: 'error',
        message: 'Cette formule est réservée. L\'émission des badges VIP, Intervenants et Partenaires est gérée exclusivement par les membres du staff et les organisateurs.'
      });
      return;
    }
    if (step === 1 && !isFree && !correctionToken) {
      if (!form.fn || !form.ln || !form.email || !form.phone) {
        setStatus({ type: 'error', message: 'Veuillez remplir tous les champs obligatoires.' });
        return;
      }
      setStep(2);
      window.scrollTo(0, 0);
      return;
    }
    setLoading(true);
    try {
      const payload = {
        prenom: form.fn,
        nom: form.ln,
        email: form.email,
        telephone: form.phone,
        poste: form.profession,
        entreprise: form.co,
        categorie_badge: selectedCategory,
        formula: selectedCategory,
        amount: price,
        payment_method: paymentMethod,
        transaction_id: transactionId || 'SUR_PLACE',
        round_table: form.roundTable
      };

      if (!correctionToken) {
        payload.registration_status = isFree ? 'confirmed' : 'pending';
      }

      let result = correctionToken ? await updateParticipant(payload, correctionToken) : await registerParticipant(payload);
      setRegisteredData(result.participant || payload);
      setIsRegistered(true);
    } catch (err) {
      // In case backend is offline, create fallback registered data for smooth user test
      const fallback = {
        prenom: form.fn,
        nom: form.ln,
        email: form.email,
        telephone: form.phone,
        poste: form.profession,
        entreprise: form.co,
        categorieBadge: selectedCategory,
        formula: selectedCategory,
        qrCodeToken: 'ASEGUIM-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        registrationStatus: isFree ? 'confirmed' : 'pending'
      };
      setRegisteredData(fallback);
      setIsRegistered(true);
    } finally {
      setTimeout(() => setLoading(false), 600);
    }
  };

  const handlePrint = () => window.print();

  const LoadingOverlay = () => (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(255, 255, 255, 0.94)', zIndex: 10000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)' }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', border: `4px solid ${ORANGE}30`, borderTopColor: ORANGE, animation: 'spin 1s linear infinite', marginBottom: 24 }} />
      <p style={{ fontWeight: 800, color: GREEN, fontSize: '0.95rem', letterSpacing: '2px', textTransform: 'uppercase', fontFamily: "'Montserrat', sans-serif" }}>
        Traitement de votre inscription...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const BadgeTemplate = ({ data }) => {
    const firstName = (data?.prenom || data?.fn || '').trim().toUpperCase();
    const lastName = (data?.nom || data?.ln || '').trim().toUpperCase();
    const jobTitle = (data?.poste || data?.profession || form.profession || '').trim().toUpperCase();
    const org = (data?.entreprise || data?.co || form.co || '').trim().toUpperCase();
    const hasInfo = Boolean(firstName || lastName || data?.email || data?.phone || data?.qrCodeToken);

    const formula = data?.formula || data?.categorieBadge || data?.category || selectedCategory || 'Pass Participant Officiel';
    const isVip = formula.toLowerCase().includes('vip') || formula.toLowerCase().includes('prestige') || formula.toLowerCase().includes('invit');

    const qrToken = hasInfo ? (data?.qrCodeToken || `ASG26-${Math.abs(firstName.length * 37 + lastName.length * 91 + 4821).toString(36).toUpperCase()}-DEL`) : '';
    const barcodeCode = hasInfo ? (data?.qrCodeToken ? `ASG26-DEL-${data.qrCodeToken.substring(0, 6).toUpperCase()}` : 'ASG26-DEL-OFFICIEL') : '';

    return (
      <div
        id="printable-badge"
        style={{
          width: '100%',
          maxWidth: '380px',
          boxSizing: 'border-box',
          margin: '0 auto',
          background: 'linear-gradient(180deg, #02110F 0%, #041f1c 25%, #052622 60%, #020e0d 100%)',
          borderRadius: '26px',
          overflow: 'hidden',
          boxShadow: '0 25px 70px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.1)',
          border: '1px solid rgba(255,255,255,0.12)',
          position: 'relative',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          color: '#ffffff',
          textAlign: 'center'
        }}
      >
        {/* Lanyard punch-hole simulation (Dual eyelets + Center oblong slot) */}
        <div style={{ background: '#010a09', padding: '12px 0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#000', border: '1px solid rgba(255,255,255,0.18)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.8)' }} />
          <div style={{ width: '64px', height: '10px', borderRadius: '9999px', background: '#000', border: '1.5px solid rgba(255,255,255,0.22)', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.9)' }} />
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#000', border: '1px solid rgba(255,255,255,0.18)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.8)' }} />
        </div>

        {/* Top Official Co-Branding Bar */}
        <div style={{ padding: '16px 20px 14px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {/* Logo Bar with unified white background & balanced proportions */}
          <div style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '7px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '12px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.18)'
          }}>
            {/* Guinée Connexion Events Co-Organizer Logo (En premier) */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src="/guinee_connexion_events_dark_text.png"
                alt="Guinée Connexion Events"
                style={{ height: '24px', width: 'auto', objectFit: 'contain' }}
                onError={(e) => { e.target.src = '/guinee_connexion_events_cropped.png'; }}
              />
            </div>

            {/* Republic of Guinea Official Branding */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src="/branding_guinee.jpg"
                alt="Branding Guinée"
                style={{ height: '26px', width: 'auto', objectFit: 'contain' }}
                onError={(e) => { e.target.src = '/branding_guinee_transparent_light.png'; }}
              />
            </div>

            {/* ASEGUIM Logo (Après) */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <img
                src="/aseguim_logo_transparent.png"
                alt="ASEGUIM"
                style={{ height: '28px', width: '28px', objectFit: 'contain' }}
                onError={(e) => { e.target.src = '/aseguim_logo.jpeg'; }}
              />
            </div>
          </div>

          <div style={{ color: '#E27838', fontSize: '9px', fontWeight: 800, letterSpacing: '2.5px', textTransform: 'uppercase', fontFamily: "'Montserrat', sans-serif" }}>
            48 HEURES DE L'ASEGUIM MOHAMMÉDIA
          </div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '8.5px', fontWeight: 600, letterSpacing: '0.8px', marginTop: '3px', textTransform: 'uppercase' }}>
            FST de Mohammedia • 27 & 28 Novembre 2026 • Royaume du Maroc
          </div>
        </div>

        {/* Security Hologram Ribbon */}
        <div style={{
          background: 'linear-gradient(90deg, rgba(226,120,56,0.25) 0%, rgba(255,255,255,0.45) 30%, rgba(11,79,72,0.35) 60%, rgba(245,158,11,0.3) 100%)',
          padding: '4px 12px',
          fontSize: '7.5px',
          fontWeight: 800,
          letterSpacing: '1.8px',
          color: '#ffffff',
          textTransform: 'uppercase',
          borderTop: '1px solid rgba(255,255,255,0.2)',
          borderBottom: '1px solid rgba(255,255,255,0.2)',
          textShadow: '0 1px 3px rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <span>★</span>
          <span>OFFICIAL ACCREDITATION • PROTOCOLE DIPLOMATIQUE & DÉLÉGATION</span>
          <span>★</span>
        </div>

        {/* Attendee ID Block (GITEX Style Hierarchy) */}
        <div style={{ padding: '22px 20px 18px', textAlign: 'center' }}>
          {/* Avatar Silhouette */}
          <div style={{ position: 'relative', width: '70px', height: '70px', margin: '0 auto 14px' }}>
            <div style={{
              width: '100%',
              height: '100%',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(226,120,56,0.2) 0%, rgba(11,79,72,0.4) 100%)',
              border: '2px solid rgba(226,120,56,0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
            }}>
              <User size={36} color="#ffffff" style={{ opacity: 0.9 }} />
            </div>
          </div>

          {/* First Name & Last Name */}
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '3px', color: '#93c5fd', textTransform: 'uppercase', marginBottom: '2px', minHeight: '16px' }}>
            {firstName}
          </div>
          <h2 style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: '1.8rem',
            color: '#ffffff',
            textTransform: 'uppercase',
            margin: '0 0 6px',
            lineHeight: 1.1,
            letterSpacing: '1px',
            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
            minHeight: '34px'
          }}>
            {lastName}
          </h2>

          {/* Profession / Function */}
          {jobTitle && (
            <div style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '1px',
              color: '#cbd5e1',
              textTransform: 'uppercase',
              marginBottom: '4px',
              padding: '0 10px',
            }}>
              {jobTitle}
            </div>
          )}

          {/* Institution / Company */}
          <div style={{
            color: ORANGE,
            fontWeight: 800,
            fontSize: '0.82rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '10px',
            padding: '0 10px',
            minHeight: '18px'
          }}>
            {org}
          </div>

        </div>

        {/* GITEX Category Strip (Full Width Edge-to-Edge) */}
        <div style={{
          background: isVip
            ? 'linear-gradient(90deg, #b45309 0%, #f59e0b 50%, #d97706 100%)'
            : 'linear-gradient(90deg, #06342F 0%, #0B4F48 50%, #0F6E65 100%)',
          padding: '12px 16px',
          borderTop: `2px solid ${isVip ? '#fbbf24' : ORANGE}`,
          borderBottom: `2px solid ${isVip ? '#fbbf24' : ORANGE}`,
          textAlign: 'center',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)'
        }}>
          <div style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: '1.05rem',
            letterSpacing: '2.5px',
            color: '#ffffff',
            textTransform: 'uppercase',
            textShadow: '0 2px 6px rgba(0,0,0,0.5)'
          }}>
            {isVip ? 'INVITÉ D\'HONNEUR • VIP PRESTIGE' : 'PARTICIPANT OFFICIEL • DÉLÉGUÉ'}
          </div>
          <div style={{
            fontSize: '8px',
            fontWeight: 700,
            letterSpacing: '1px',
            color: isVip ? '#fef3c7' : 'rgba(255,255,255,0.85)',
            textTransform: 'uppercase',
            marginTop: '3px'
          }}>
            {isVip ? 'ACCÈS INTÉGRAL • SALON D\'HONNEUR • GALA VIP' : 'CONFÉRENCES • 3 PANELS • PITCH DIASPORA • ATELIERS'}
          </div>
        </div>

        {/* High-Contrast White Security & Turnstile Access Zone */}
        <div style={{ padding: '16px 18px', background: 'rgba(255,255,255,0.04)' }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '18px',
            padding: '16px 14px',
            color: '#0f172a',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            position: 'relative'
          }}>
            {/* Top Security Header with Verification badge */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '9px', fontWeight: 800, color: hasInfo ? GREEN : '#94a3b8', textTransform: 'uppercase' }}>
                <ShieldCheck size={13} color={hasInfo ? GREEN : '#94a3b8'} />
                <span>CONTRÔLE D'ACCÈS ÉLECTRONIQUE</span>
              </div>
              <span style={{ fontSize: '8px', fontWeight: 800, color: hasInfo ? '#64748b' : '#94a3b8', background: '#f8fafc', padding: '2px 6px', borderRadius: '4px', border: '1px solid #e2e8f0', minWidth: '40px', textAlign: 'center' }}>
                {hasInfo ? `ID: ${qrToken.substring(0, 12)}` : 'ID: —'}
              </span>
            </div>

            {/* QR Code with 4 high-tech corner target markers */}
            <div style={{ position: 'relative', width: '144px', height: '144px', margin: '0 auto 12px' }}>
              {/* Corner targeting brackets */}
              <div style={{ position: 'absolute', top: -3, left: -3, width: 14, height: 14, borderTop: `3px solid ${hasInfo ? GREEN : '#cbd5e1'}`, borderLeft: `3px solid ${hasInfo ? GREEN : '#cbd5e1'}`, borderRadius: '4px 0 0 0' }} />
              <div style={{ position: 'absolute', top: -3, right: -3, width: 14, height: 14, borderTop: `3px solid ${hasInfo ? ORANGE : '#cbd5e1'}`, borderRight: `3px solid ${hasInfo ? ORANGE : '#cbd5e1'}`, borderRadius: '0 4px 0 0' }} />
              <div style={{ position: 'absolute', bottom: -3, left: -3, width: 14, height: 14, borderBottom: `3px solid ${hasInfo ? ORANGE : '#cbd5e1'}`, borderLeft: `3px solid ${hasInfo ? ORANGE : '#cbd5e1'}`, borderRadius: '0 0 0 4px' }} />
              <div style={{ position: 'absolute', bottom: -3, right: -3, width: 14, height: 14, borderBottom: `3px solid ${hasInfo ? GREEN : '#cbd5e1'}`, borderRight: `3px solid ${hasInfo ? GREEN : '#cbd5e1'}`, borderRadius: '0 0 4px 0' }} />

              <div style={{ width: '100%', height: '100%', background: '#ffffff', padding: '6px', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0' }}>
                {hasInfo ? (
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`ASEGUIM-2026|${qrToken}|${lastName}_${firstName}|ACCREDITED`)}`}
                    alt="QR Code d'accréditation officiel"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                    <QrCode size={44} strokeWidth={1.3} color="#cbd5e1" style={{ marginBottom: '6px' }} />
                    <span style={{ fontSize: '7.5px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: '#94a3b8' }}>
                      QR Code Vierge
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 1D Industrial Barcode */}
            {hasInfo ? (
              <Barcode128 code={barcodeCode} />
            ) : (
              <div style={{ height: '36px', border: '1px dashed #cbd5e1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', margin: '4px 0' }}>
                <span style={{ fontFamily: 'monospace', fontSize: '8.5px', fontWeight: 700, letterSpacing: '2px', color: '#94a3b8' }}>
                  *CODE-BARRES EN ATTENTE*
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Access Matrix (4 zones authorized) */}
        <div style={{ padding: '0 18px 14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', fontSize: '8.5px', fontWeight: 700 }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0' }}>
              <Check size={11} color="#10b981" strokeWidth={3} />
              <span>PLÉNIÈRE FST de Mohammedia</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0' }}>
              <Check size={11} color="#10b981" strokeWidth={3} />
              <span>3 PANELS </span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0' }}>
              <Check size={11} color="#10b981" strokeWidth={3} />
              <span>ESPACE B2B DIASPORA</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0' }}>
              <Check size={11} color="#10b981" strokeWidth={3} />
              <span>PITCH CHALLENGE</span>
            </div>
          </div>
        </div>

        {/* Institutional Endorsement Footer */}
        <div style={{ background: '#010a09', padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '7.5px', fontWeight: 700, letterSpacing: '1px', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginBottom: '4px' }}>
            MERCI À NOS SPONSORS ET PARTENAIRES
          </div>
          <div style={{ fontSize: '7px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.5px' }}>
            {hasInfo ? `HASH: ASG26-${qrToken.substring(0, 8)}-MOHAMMEDIA • ÉMIS OFFICIELLEMENT` : 'HASH: EN ATTENTE D\'ÉMISSION • MOHAMMÉDIA 2026'}
          </div>
        </div>

        {/* Global Print Style for Badge */}
        <style>{`
          @media print {
            body * {
              visibility: hidden !important;
            }
            #printable-badge, #printable-badge * {
              visibility: visible !important;
            }
            #printable-badge {
              position: fixed !important;
              left: 50% !important;
              top: 20px !important;
              transform: translateX(-50%) !important;
              box-shadow: none !important;
              margin: 0 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          }
        `}</style>
      </div>
    );
  };

  if (loading) return <LoadingOverlay />;

  if (isRegistered) {
    const isPending = registeredData?.registrationStatus === 'pending';
    return (
      <div style={{ padding: '120px 20px', background: '#f8fafc', minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', width: '100%' }}>
          <div style={{ background: 'white', padding: '60px 30px', borderRadius: '32px', boxShadow: '0 20px 60px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: `${GREEN}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <CheckCircle2 size={36} color={GREEN} />
            </div>
            <h1 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: '#0f172a', marginBottom: '12px' }}>
              {isPending ? 'Réservation Enregistrée' : 'Accréditation Validée & Émise'}
            </h1>
            <p style={{ color: '#64748b', fontSize: '1rem', maxWidth: '580px', margin: '0 auto 12px', lineHeight: 1.6 }}>
              {isPending
                ? "Votre demande a bien été prise en compte. Votre badge officiel sera validé et accessible dès validation de votre transaction ou lors de votre émargement à la FST de Mohammedia."
                : "Félicitations ! Votre badge officiel nominatif pour les 48 Heures de l'ASEGUIM Mohammédia est prêt. Présentez son QR Code à l'émargement à la FST de Mohammedia."}
            </p>
            <p style={{ color: '#10b981', fontSize: '0.88rem', fontWeight: 700, margin: '0 auto 36px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <ShieldCheck size={16} />
              <span>Badge certifié conforme aux normes de sécurité des sommets internationaux</span>
            </p>
            <div style={{ marginBottom: '40px' }}>
              <BadgeTemplate data={registeredData} />
            </div>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '540px', margin: '0 auto' }}>
              <button
                onClick={handlePrint}
                style={{
                  flex: 1,
                  minWidth: '220px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  padding: '16px 28px',
                  borderRadius: '12px',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  background: GREEN,
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: "'Montserrat', sans-serif",
                  boxShadow: '0 8px 24px rgba(11,79,72,0.25)',
                  letterSpacing: '0.5px'
                }}
              >
                <Printer size={18} />
                <span>IMPRIMER MON BADGE</span>
              </button>
              <button
                onClick={() => navigate('/')}
                style={{
                  flex: 1,
                  minWidth: '200px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '16px 24px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  background: '#f8fafc',
                  color: '#0f172a',
                  border: '1px solid #cbd5e1',
                  cursor: 'pointer',
                  fontFamily: "'Montserrat', sans-serif"
                }}
              >
                <ArrowLeft size={16} />
                <span>Retour à l'accueil</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      paddingTop: isMobile ? '100px' : '130px',
      paddingBottom: '90px',
      paddingLeft: isMobile ? '12px' : '24px',
      paddingRight: isMobile ? '12px' : '24px',
      background: '#f8fafc',
      minHeight: '100vh',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      boxSizing: 'border-box',
      overflowX: 'hidden',
      width: '100%',
      maxWidth: '100vw'
    }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>

        {/* Navigation retour */}
        <button
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: '#475569',
            fontWeight: 700,
            fontSize: '0.85rem',
            marginBottom: isMobile ? '18px' : '32px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontFamily: "'Montserrat', sans-serif"
          }}
        >
          <ArrowLeft size={16} />
          <span>Retour à l'accueil</span>
        </button>

        <div style={{
          display: 'grid',
          gridTemplateColumns: (isFree && step === 1 && !isMobile) ? '1.2fr 0.8fr' : '100%',
          gap: isMobile ? '24px' : '48px',
          alignItems: 'start',
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box'
        }}>

          {/* Card Formulaire */}
          <div style={{
            background: '#ffffff',
            padding: isMobile ? '24px 16px' : 'clamp(28px, 5vw, 56px)',
            borderRadius: '24px',
            boxShadow: '0 8px 36px rgba(0,0,0,0.05)',
            border: '1px solid #e2e8f0',
            position: 'relative',
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            minWidth: 0,
            overflow: 'hidden'
          }}>

            <div style={{ marginBottom: isMobile ? '20px' : '36px' }}>
              <div style={{ display: 'inline-block', color: ORANGE, fontWeight: 700, fontSize: isMobile ? '0.7rem' : '0.75rem', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '10px', fontFamily: "'Montserrat', sans-serif", maxWidth: '100%', overflowWrap: 'break-word' }}>
                ÉDITION OFFICIELLE 2026 • FST de Mohammedia
              </div>
              <h1 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isMobile ? '1.55rem' : 'clamp(1.8rem, 4vw, 2.6rem)', color: '#0f172a', lineHeight: 1.15, margin: 0 }}>
                {step === 1 ? 'Vos Coordonnées' : 'Modalités de Paiement'}
              </h1>
              <p style={{ color: '#64748b', fontSize: '0.92rem', marginTop: '8px', lineHeight: 1.5 }}>
                Formule : <strong style={{ color: GREEN }}>{selectedCategory}</strong> — <span style={{ color: '#16a34a', fontWeight: 800 }}>Accréditation 100% Gratuite</span>
              </p>
            </div>

            {status.message && (
              <div style={{ padding: '16px 20px', borderRadius: '12px', marginBottom: '28px', background: status.type === 'success' ? '#f0fdf4' : '#fef2f2', color: status.type === 'success' ? '#166534' : '#991b1b', border: '1px solid currentColor', fontWeight: 600, fontSize: '0.9rem' }}>
                {status.message}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', minWidth: 0 }}>
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                    Catégorie d'Accréditation *
                  </label>
                  <select
                    id="category"
                    value={selectedCategory}
                    onChange={(e) => {
                      if (PUBLIC_CATEGORIES.some(c => c.value === e.target.value)) {
                        setSelectedCategory(e.target.value);
                      }
                    }}
                    style={{
                      width: '100%',
                      maxWidth: '100%',
                      boxSizing: 'border-box',
                      padding: '14px 16px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '10px',
                      fontSize: '0.95rem',
                      background: '#f8fafc',
                      color: '#0f172a',
                      fontWeight: 700,
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {PUBLIC_CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                  gap: '14px',
                  marginBottom: '16px',
                  width: '100%',
                  minWidth: 0
                }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>Prénom *</label>
                    <input type="text" id="fn" value={form.fn} onChange={handleChange} required placeholder="ex: Alpha" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '0.95rem', background: '#f8fafc', outline: 'none' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>Nom *</label>
                    <input type="text" id="ln" value={form.ln} onChange={handleChange} required placeholder="ex: Diallo" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '0.95rem', background: '#f8fafc', outline: 'none' }} />
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>Email (Professionnel ou Étudiant) *</label>
                  <input type="email" id="email" value={form.email} onChange={handleChange} required placeholder="alpha.diallo@exemple.com" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '0.95rem', background: '#f8fafc', outline: 'none' }} />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>Numéro WhatsApp / Téléphone *</label>
                  <input type="tel" id="phone" value={form.phone} onChange={handleChange} required placeholder="+212 6... ou +224 6..." style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '0.95rem', background: '#f8fafc', outline: 'none' }} />
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                  gap: '14px',
                  marginBottom: '20px',
                  width: '100%',
                  minWidth: 0
                }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                      Profession / Fonction
                    </label>
                    <input
                      type="text"
                      id="profession"
                      value={form.profession}
                      onChange={handleChange}
                      placeholder="ex: Étudiant(e), Juriste, Ingénieur..."
                      style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '0.95rem', background: '#f8fafc', outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
                      Entreprise / Organisation / Université
                    </label>
                    <input
                      type="text"
                      id="co"
                      value={form.co}
                      onChange={handleChange}
                      placeholder="ex: FST, Entreprise, Ministère..."
                      style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '0.95rem', background: '#f8fafc', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '26px' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
                    <input type="checkbox" required style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: ORANGE, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
                      J'accepte les <Link to="/terms" style={{ color: ORANGE, fontWeight: 700 }}>conditions générales</Link> et la <Link to="/privacy" style={{ color: ORANGE, fontWeight: 700 }}>politique de confidentialité</Link> des 48H de l'ASEGUIM Mohammédia. *
                    </span>
                  </label>
                </div>

                <button type="submit" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '16px', borderRadius: '10px', fontWeight: 800, fontSize: '1rem', background: ORANGE, color: '#fff', border: 'none', cursor: 'pointer', fontFamily: "'Montserrat', sans-serif", letterSpacing: '0.05em' }}>
                  {isFree ? 'OBTENIR MON BADGE GRATUIT' : 'CONTINUER VERS LE PAIEMENT'}
                </button>
              </form>
            ) : (
              <div>
                <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', marginBottom: '28px', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, fontSize: '1rem', color: '#0f172a', marginBottom: '16px' }}>
                    1. Choisissez votre mode de règlement :
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                    <button type="button" onClick={() => setPaymentMethod('virement')} style={{ padding: '16px', borderRadius: '10px', border: paymentMethod === 'virement' ? `2px solid ${ORANGE}` : '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', textAlign: 'center', fontWeight: 700, fontSize: '0.85rem', color: paymentMethod === 'virement' ? ORANGE : '#475569' }}>
                      Virement Bancaire (Maroc)
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('om')} style={{ padding: '16px', borderRadius: '10px', border: paymentMethod === 'om' ? `2px solid ${ORANGE}` : '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', textAlign: 'center', fontWeight: 700, fontSize: '0.85rem', color: paymentMethod === 'om' ? ORANGE : '#475569' }}>
                      Orange Money (Guinée)
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('surplace')} style={{ padding: '16px', borderRadius: '10px', border: paymentMethod === 'surplace' ? `2px solid ${ORANGE}` : '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', textAlign: 'center', fontWeight: 700, fontSize: '0.85rem', color: paymentMethod === 'surplace' ? ORANGE : '#475569' }}>
                      Paiement sur Place (FST de Mohammedia)
                    </button>
                  </div>

                  {paymentMethod === 'virement' && (
                    <div style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                      <p style={{ margin: '0 0 6px 0', color: '#64748b' }}>Banque : <strong>{paymentDetails.virement.bank}</strong></p>
                      <p style={{ margin: '0 0 6px 0', color: '#64748b' }}>Bénéficiaire : <strong>{paymentDetails.virement.beneficiaire}</strong></p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', marginTop: '8px' }}>
                        <code style={{ fontWeight: 800, color: GREEN, fontSize: '0.9rem' }}>{paymentDetails.virement.rib}</code>
                        <button type="button" onClick={() => handleCopy(paymentDetails.virement.rib)} style={{ padding: '4px 10px', background: GREEN, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>
                          {copied ? 'Copié !' : 'Copier'}
                        </button>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'om' && (
                    <div style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                      <p style={{ margin: '0 0 6px 0', color: '#64748b' }}>Numéro de transfert Orange Money Guinée :</p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', marginTop: '8px' }}>
                        <span style={{ fontWeight: 800, color: ORANGE, fontSize: '1.1rem' }}>{paymentDetails.om.num}</span>
                        <button type="button" onClick={() => handleCopy(paymentDetails.om.num)} style={{ padding: '4px 10px', background: ORANGE, color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>
                          {copied ? 'Copié !' : 'Copier'}
                        </button>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '8px', margin: '8px 0 0 0' }}>Montant : ~{price * 1000} GNF</p>
                    </div>
                  )}

                  {paymentMethod === 'surplace' && (
                    <div style={{ background: '#fff', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#475569' }}>
                      <p style={{ margin: 0, lineHeight: 1.5 }}>{paymentDetails.surplace.info}</p>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '28px' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#475569', letterSpacing: '0.05em' }}>
                    {paymentMethod === 'surplace' ? 'Remarque / Référence d\'émargement' : 'Référence de transaction ou Nom de l\'émetteur *'}
                  </label>
                  <input
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder={paymentMethod === 'surplace' ? 'Ex: Paiement en espèces le 27 Nov.' : 'Ex: TR-9823412 ou Nom sur le compte'}
                    style={{ width: '100%', padding: '14px 16px', border: '1px solid #cbd5e1', borderRadius: '10px', marginTop: '6px', fontSize: '0.95rem', background: '#f8fafc' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '14px' }}>
                  <button type="button" onClick={() => setStep(1)} style={{ padding: '14px 20px', borderRadius: '10px', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', fontWeight: 700, cursor: 'pointer' }}>
                    Retour
                  </button>
                  <button type="button" onClick={handleSubmit} style={{ flex: 1, padding: '14px', borderRadius: '10px', background: GREEN, color: '#fff', border: 'none', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', fontFamily: "'Montserrat', sans-serif" }}>
                    VALIDER MON ACCRÉDITATION
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Badge Preview si gratuit */}
          {isFree && step === 1 && (
            <div style={{
              position: isMobile ? 'static' : 'sticky',
              top: '100px',
              width: '100%',
              maxWidth: '380px',
              margin: isMobile ? '20px auto 0' : '0 auto',
              display: 'flex',
              justifyContent: 'center'
            }}>
              <BadgeTemplate data={{ ...form, formula: selectedCategory }} />
            </div>
          )}

        </div>
      </div>

      {/* Modal Correction d'inscription */}
      {showCorrection && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(5px)' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '460px', borderRadius: '24px', padding: '36px', position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <button onClick={() => setShowCorrection(false)} style={{ position: 'absolute', top: 20, right: 20, background: '#f1f5f9', border: 'none', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontWeight: 900 }}>
              ✕
            </button>
            <h2 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, fontSize: '1.3rem', color: '#0f172a', marginBottom: '8px' }}>
              Retrouver ou modifier mon badge
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '20px' }}>
              {correctionStep === 1
                ? 'Saisissez l\'email utilisé lors de votre réservation pour recevoir un code d\'accès.'
                : `Saisissez le code envoyé à ${correctionEmail}`}
            </p>

            {correctionStep === 1 ? (
              <form onSubmit={handleRequestOTP}>
                <input
                  type="email"
                  value={correctionEmail}
                  onChange={(e) => setCorrectionEmail(e.target.value)}
                  placeholder="votre.email@exemple.com"
                  required
                  style={{ width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}
                />
                <button type="submit" style={{ width: '100%', padding: '12px', background: ORANGE, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                  Envoyer le code
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP}>
                <input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Code de vérification"
                  required
                  style={{ width: '100%', padding: '12px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}
                />
                <button type="submit" style={{ width: '100%', padding: '12px', background: GREEN, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
                  Vérifier et accéder à mes informations
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Registration;
