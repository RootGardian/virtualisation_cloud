import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Users,
  Calendar,
  Layers,
  Sparkles,
  LogOut,
  Shield,
  KeyRound,
  Check,
  X,
  Menu,
  MapPin,
  Send,
  Printer,
  Mail,
  UserPlus,
  RefreshCw,
  Eye,
  CheckCircle,
  Copy,
  ChevronDown
} from 'lucide-react';
import AseguimLogo from '../components/AseguimLogo';
import {
  getStats,
  getParticipants,
  checkIn,
  issueStaffBadge,
  resendStaffBadge
} from '../services/api';
import { EVENT_CATEGORIES, getCategoryInfo } from './AdminDashboard';

const StaffDashboard = () => {
  const [activeTab, setActiveTab] = useState('scan'); // 'scan' | 'generate'
  const [stats, setStats] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showScanner, setShowScanner] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Scan Feedback States
  const [scanResult, setScanResult] = useState(null);

  // Badge Generation Form States
  const [badgeForm, setBadgeForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    poste: '',
    entreprise: '',
    round_table: 'Fintech, Banque & Climat des Affaires',
    categorie_badge: 'Pass VIP & Invité d\'Honneur',
    send_email: true
  });
  const [generateLoading, setGenerateLoading] = useState(false);
  const [generatedBadge, setGeneratedBadge] = useState(null);
  const [badgePreviewModal, setBadgePreviewModal] = useState(null);
  const [resendingId, setResendingId] = useState(null);
  const [notify, setNotify] = useState({ type: null, message: '' });

  const showNotify = (type, message) => {
    setNotify({ type, message });
    setTimeout(() => setNotify({ type: null, message: '' }), 6000);
  };

  const scannerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = 'unset';
    document.documentElement.style.overflow = 'unset';

    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    fetchData();
    window.scrollTo(0, 0);

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);

    const interval = setInterval(fetchData, 20000);
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen && window.innerWidth < 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const [s, p] = await Promise.all([getStats(), getParticipants()]);
      setStats(s);
      setParticipants(p || []);
    } catch (err) {
      if (err.status === 401 || err.message?.includes('401')) navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (token) => {
    if (!token) return;

    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (e) {
        console.warn("Scanner stopped:", e);
      }
      setShowScanner(false);
    }

    try {
      const res = await checkIn(token.trim());
      setScanResult({
        type: 'success',
        message: 'ACCRÉDITATION VALIDÉE',
        name: `${res.participant.prenom} ${res.participant.nom}`,
        category: res.participant.categorieBadge || 'Participant',
        roundTable: res.participant.roundTable
      });
      playBeep('success');
      fetchData();
    } catch (err) {
      playBeep('error');
      if (err.message?.includes('ALERTE') || err.message?.includes('déjà')) {
        setScanResult({
          type: 'warning',
          message: 'DÉJÀ ÉMARGÉ AUJOURD\'HUI !',
          name: err.participant ? `${err.participant.prenom} ${err.participant.nom}` : 'Badge déjà scanné ce jour',
          category: err.participant?.categorieBadge,
          roundTable: err.participant?.roundTable
        });
      } else {
        setScanResult({
          type: 'error',
          message: 'CODE NON VALIDE',
          name: 'Badge ou QR code non répertorié'
        });
      }
    }

    setTimeout(() => setScanResult(null), 3500);
    setManualToken('');
    setShowManualModal(false);
  };

  const startScanner = () => {
    setShowScanner(true);
    setTimeout(() => {
      const html5QrCode = new Html5Qrcode("reader");
      const config = { fps: 12, qrbox: { width: 260, height: 260 } };

      html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          handleCheckIn(decodedText);
        },
        () => { }
      ).catch(err => {
        console.error("Scanner start error:", err);
      });

      scannerRef.current = html5QrCode;
    }, 150);
  };

  const playBeep = (type) => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'success' ? 880 : 320, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) { }
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Submit Badge Generation
  const handleGenerateBadge = async (e) => {
    e.preventDefault();
    if (!badgeForm.prenom || !badgeForm.nom || !badgeForm.email) {
      showNotify('error', 'Veuillez renseigner au moins le prénom, nom et email.');
      return;
    }

    setGenerateLoading(true);
    try {
      const res = await issueStaffBadge({
        prenom: badgeForm.prenom.trim(),
        nom: badgeForm.nom.trim(),
        email: badgeForm.email.trim().toLowerCase(),
        telephone: badgeForm.telephone.trim(),
        poste: badgeForm.poste ? badgeForm.poste.trim() : '',
        entreprise: badgeForm.entreprise.trim(),
        round_table: badgeForm.round_table,
        categorie_badge: badgeForm.categorie_badge,
        send_email: badgeForm.send_email
      });

      setGeneratedBadge(res.participant);
      if (res.emailSent) {
        showNotify('success', `Badge généré avec succès ! Le badge officiel avec QR code a été envoyé par email à ${res.participant.email}.`);
      } else if (res.emailError) {
        showNotify('warning', `Badge généré avec succès dans la base. (Note envoi email : ${res.emailError})`);
      } else {
        showNotify('success', `Badge officiel émis pour ${res.participant.prenom} ${res.participant.nom}.`);
      }

      // Refresh list
      fetchData();
    } catch (err) {
      showNotify('error', err.message || 'Erreur lors de la génération du badge.');
    } finally {
      setGenerateLoading(false);
    }
  };

  const handleResend = async (participantId) => {
    setResendingId(participantId);
    try {
      const res = await resendStaffBadge(participantId);
      showNotify('success', res.message || 'Badge officiel renvoyé avec succès par email !');
      fetchData();
    } catch (err) {
      showNotify('error', err.message || 'Échec du renvoi de l\'email.');
    } finally {
      setResendingId(null);
    }
  };

  const filteredParticipants = participants.filter(p => {
    const q = searchQuery.toLowerCase();
    const fullName = `${p.nom || ''} ${p.prenom || ''}`.toLowerCase();
    const email = (p.email || '').toLowerCase();
    const phone = (p.telephone || '').toLowerCase();
    const org = (p.entreprise || '').toLowerCase();
    const token = (p.qrCodeToken || '').toLowerCase();

    return !q || fullName.includes(q) || email.includes(q) || phone.includes(q) || org.includes(q) || token.includes(q);
  });

  const todayDate = new Date().toISOString().split('T')[0];
  const presentTodayCount = stats?.presences_par_jour?.find(d => d.date === todayDate)?.count || 0;

  // Selected Category Info for Live Preview
  const selectedCatInfo = getCategoryInfo(badgeForm.categorie_badge);

  // Feedback Overlay
  const ScanFeedbackOverlay = () => {
    if (!scanResult) return null;

    const colors = {
      success: '#ffffff',
      warning: '#ffffff',
      error: '#ffffff'
    };

    const borderColors = {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444'
    };

    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'rgba(4, 31, 28, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 20000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'fadeIn 0.25s ease-out',
        color: '#041f1c',
        textAlign: 'center',
        padding: '20px 16px',
        boxSizing: 'border-box'
      }}>
        <div style={{
          background: colors[scanResult.type],
          border: `3px solid ${borderColors[scanResult.type]}`,
          borderRadius: '28px',
          padding: '32px 20px',
          maxWidth: '440px',
          width: '100%',
          boxSizing: 'border-box',
          boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
          overflow: 'hidden'
        }}>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
            {scanResult.type === 'success' && <CheckCircle2 size={76} color="#10b981" />}
            {scanResult.type === 'warning' && <AlertTriangle size={76} color="#f59e0b" />}
            {scanResult.type === 'error' && <XCircle size={76} color="#ef4444" />}
          </div>

          <h1 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontWeight: 900,
            fontSize: 'clamp(1.2rem, 5.2vw, 1.85rem)',
            letterSpacing: '-0.3px',
            lineHeight: 1.2,
            margin: '0 0 10px',
            textTransform: 'uppercase',
            color: borderColors[scanResult.type],
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            hyphens: 'none'
          }}>
            {scanResult.message}
          </h1>

          <p style={{
            fontSize: 'clamp(1.15rem, 4.5vw, 1.5rem)',
            fontWeight: 900,
            margin: '4px 0 12px',
            color: '#041f1c',
            fontFamily: 'Montserrat, sans-serif',
            wordBreak: 'break-word',
            lineHeight: 1.25
          }}>
            {scanResult.name}
          </p>

          {scanResult.category && (
            <div style={{
              display: 'inline-block',
              padding: '6px 16px',
              borderRadius: '50px',
              background: `${borderColors[scanResult.type]}15`,
              color: borderColors[scanResult.type],
              border: `1px solid ${borderColors[scanResult.type]}40`,
              fontSize: '0.78rem',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '14px',
              maxWidth: '100%',
              wordBreak: 'break-word'
            }}>
              {scanResult.category}
            </div>
          )}

          {scanResult.roundTable && (
            <div style={{
              marginTop: '10px',
              padding: '12px 16px',
              background: '#f8fafc',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              wordBreak: 'break-word'
            }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: '4px', color: '#64748b' }}>
                Accès Salle / Sessions :
              </span>
              <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0B4F48' }}>
                {scanResult.roundTable}
              </span>
            </div>
          )}

          <button
            onClick={() => setScanResult(null)}
            style={{
              marginTop: '24px',
              padding: '14px 28px',
              borderRadius: '50px',
              background: borderColors[scanResult.type],
              color: '#ffffff',
              border: 'none',
              fontWeight: 900,
              fontSize: '0.88rem',
              cursor: 'pointer',
              letterSpacing: '0.5px',
              width: '100%',
              maxWidth: '280px',
              boxShadow: `0 8px 20px ${borderColors[scanResult.type]}35`,
              transition: 'all 0.2s ease'
            }}
          >
            CONTINUER LE CONTRÔLE
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{
      background: '#f8fafc',
      minHeight: '100vh',
      color: '#041f1c',
      fontFamily: 'Inter, sans-serif',
      width: '100%'
    }}>
      <ScanFeedbackOverlay />

      {/* NAVBAR */}
      <nav style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        position: 'fixed',
        top: 0,
        width: '100%',
        zIndex: 1000,
        height: '76px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
      }}>
        <div
          className="max-w-[1440px] mx-auto px-4 sm:px-6 w-full flex justify-between items-center h-full"
          style={{
            maxWidth: '1440px',
            width: '100%',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingLeft: 'clamp(16px, 4vw, 32px)',
            paddingRight: 'clamp(16px, 4vw, 32px)',
            boxSizing: 'border-box'
          }}
        >
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 text-decoration-none flex-shrink-0">
              <img src="/aseguim_logo.jpeg" alt="ASEGUIM" className="h-9 w-9 sm:h-10 sm:w-10 object-contain rounded-lg shadow-sm" />
              <img src="/branding_guinee_clean_transparent.png" alt="Branding Guinée" className="h-6 sm:h-7 object-contain hidden sm:block" />
              <div className="w-[1px] h-6 bg-slate-200 hidden sm:block"></div>
              <img src="/simandou_2024_transparent.png" alt="Simandou 2040" className="h-7 sm:h-8 object-contain hidden md:block" />
            </Link>
            <div className="w-[1px] h-6 bg-slate-200 hidden sm:block"></div>
            <div className="truncate">
              <span className="font-black text-sm sm:text-base text-[#041f1c] tracking-wider uppercase font-montserrat">
                PORTIQUE<span className="text-[#E27838]">CONTRÔLE</span>
              </span>
              <span className="hidden sm:block text-[10px] text-slate-500 tracking-wider">
                FST de Mohammedia
              </span>
            </div>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            {(user?.role === 'admin' || user?.isSuperAdmin) && (
              <button
                onClick={() => navigate('/admin/dashboard')}
                style={{
                  padding: '9px 18px',
                  borderRadius: '50px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  color: '#0B4F48',
                  cursor: 'pointer'
                }}
              >
                TABLEAU DE BORD ADMIN
              </button>
            )}
            <button
              onClick={handleLogout}
              style={{
                background: '#E27838',
                color: 'white',
                border: 'none',
                padding: '9px 18px',
                borderRadius: '50px',
                fontWeight: 800,
                fontSize: '0.75rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(226, 120, 56, 0.2)'
              }}
            >
              <LogOut size={14} /> DÉCONNEXION
            </button>
          </div>

          {/* Mobile Burger Button */}
          <div className="flex md:hidden items-center gap-2">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              STAFF
            </span>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-800 transition-colors border border-slate-200 cursor-pointer"
              aria-label="Menu Mobile Staff"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* MOBILE STAFF MENU PLEIN ÉCRAN (Style exact Header / Simandou Summit) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[9999] bg-[#070A0F]/95 backdrop-blur-xl text-white flex flex-col justify-between overflow-y-auto overflow-x-hidden animate-in fade-in duration-200 md:hidden">
          {/* En-tête (Top Bar) avec logos officiels et croix blanche sleek */}
          <div className="relative z-10 h-[72px] sm:h-[80px] px-6 sm:px-10 border-b border-white/10 flex items-center justify-between flex-shrink-0">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center text-decoration-none">
              <AseguimLogo inverted={true} showBranding={false} />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="w-10 h-10 flex items-center justify-center text-white/80 hover:text-white active:scale-90 transition-all cursor-pointer bg-transparent border-none p-0"
              aria-label="Fermer le menu"
            >
              <X size={28} />
            </button>
          </div>

          {/* Corps de la Navigation (Aéré, liens pleine largeur style exact de la capture) */}
          <div className="relative z-10 px-6 sm:px-10 py-6 sm:py-8 flex-1 flex flex-col justify-between max-w-xl mx-auto w-full">
            <nav className="flex flex-col">
              {/* Accueil */}
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-5 border-b border-white/10 text-decoration-none text-white hover:text-emerald-400 transition-colors"
              >
                <span className="text-[17px] font-medium tracking-wide">Accueil</span>
              </Link>

              {/* Scanner & Émargement */}
              <div
                onClick={() => { setActiveTab('scan'); setMobileMenuOpen(false); }}
                className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
              >
                <span className={`text-[17px] font-medium tracking-wide ${activeTab === 'scan' ? 'text-emerald-400 font-semibold' : ''}`}>
                  Scanner &amp; Émargement
                </span>
                {activeTab === 'scan' && (
                  <div className="w-7 h-7 rounded-full bg-[#0B7A6A] flex items-center justify-center text-white shrink-0">
                    <Check size={15} />
                  </div>
                )}
              </div>

              {/* Émission Badges Invités */}
              <div
                onClick={() => { setActiveTab('generate'); setMobileMenuOpen(false); }}
                className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
              >
                <span className={`text-[17px] font-medium tracking-wide ${activeTab === 'generate' ? 'text-[#E27838] font-semibold' : ''}`}>
                  Émission Badges Invités
                </span>
                {activeTab === 'generate' && (
                  <div className="w-7 h-7 rounded-full bg-[#E27838] flex items-center justify-center text-white shrink-0">
                    <Check size={15} />
                  </div>
                )}
              </div>

              {/* Accès Admin si applicable */}
              {(user?.role === 'admin' || user?.isSuperAdmin) && (
                <div
                  onClick={() => { setMobileMenuOpen(false); navigate('/admin/dashboard'); }}
                  className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                >
                  <span className="text-[17px] font-medium tracking-wide">
                    Tableau de Bord Admin
                  </span>
                  <div className="w-7 h-7 rounded-full bg-[#0B7A6A] flex items-center justify-center text-white shrink-0">
                    <Shield size={14} />
                  </div>
                </div>
              )}
            </nav>

            {/* Boutons d'Action au bas du menu (Style exact capture) */}
            <div className="mt-auto pt-4 pb-16 sm:pb-20 flex flex-col gap-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  startScanner();
                }}
                className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0B4F48] to-[#0E6A60] hover:brightness-110 active:scale-[0.99] text-white font-bold text-base tracking-wide shadow-lg shadow-emerald-950/40 border border-emerald-400/30 transition-all text-decoration-none cursor-pointer"
              >
                <span>Scanner Badge QR Code</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowManualModal(true);
                }}
                className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] active:scale-[0.99] text-white/90 hover:text-white font-semibold text-base tracking-wide border border-white/20 transition-all text-decoration-none cursor-pointer"
              >
                <span>Saisie manuelle du code</span>
              </button>

              <button
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="w-full inline-flex items-center justify-center py-3 px-6 rounded-2xl bg-red-600/20 hover:bg-red-600/30 active:scale-[0.99] text-red-400 hover:text-red-300 font-bold text-sm sm:text-base tracking-wide border border-red-500/30 transition-all text-decoration-none cursor-pointer"
              >
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div
        className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 pb-16"
        style={{
          maxWidth: '1440px',
          width: '100%',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingTop: 'clamp(100px, 14vw, 120px)',
          paddingLeft: 'clamp(16px, 4vw, 32px)',
          paddingRight: 'clamp(16px, 4vw, 32px)',
          boxSizing: 'border-box'
        }}
      >

        {/* NOTIFICATION BANNER */}
        {notify.message && (
          <div style={{
            padding: '16px 20px',
            borderRadius: '16px',
            marginBottom: '25px',
            fontSize: '0.9rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: notify.type === 'success' ? '#ecfdf5' : notify.type === 'warning' ? '#fff7ed' : '#fef2f2',
            color: notify.type === 'success' ? '#065f46' : notify.type === 'warning' ? '#c2410c' : '#991b1b',
            border: `1.5px solid ${notify.type === 'success' ? '#a7f3d0' : notify.type === 'warning' ? '#fed7aa' : '#fecaca'}`,
            boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
          }}>
            {notify.type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
            <span style={{ flex: 1 }}>{notify.message}</span>
            <button
              onClick={() => setNotify({ type: null, message: '' })}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: '4px' }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* DESKTOP DASHBOARD TABS BAR */}
        <div className="hidden md:flex gap-2.5 border-b-2 border-slate-200 mb-8 overflow-x-auto pb-0.5">
          <button
            onClick={() => setActiveTab('scan')}
            style={{
              padding: '14px 24px',
              fontSize: '0.95rem',
              fontWeight: 900,
              cursor: 'pointer',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'scan' ? '3px solid #0B4F48' : '3px solid transparent',
              color: activeTab === 'scan' ? '#0B4F48' : '#64748b',
              marginBottom: '-2px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap'
            }}
          >
            <QrCode size={20} color={activeTab === 'scan' ? '#0B4F48' : '#94a3b8'} />
            ÉMARGEMENT & SCAN PORTIQUE
          </button>

          <button
            onClick={() => setActiveTab('generate')}
            style={{
              padding: '14px 24px',
              fontSize: '0.95rem',
              fontWeight: 900,
              cursor: 'pointer',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'generate' ? '3px solid #E27838' : '3px solid transparent',
              color: activeTab === 'generate' ? '#E27838' : '#64748b',
              marginBottom: '-2px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap'
            }}
          >
            <Sparkles size={20} color={activeTab === 'generate' ? '#E27838' : '#94a3b8'} />
            ÉMISSION BADGES INVITÉS
            <span style={{
              fontSize: '0.65rem',
              padding: '3px 9px',
              borderRadius: '50px',
              background: '#fff7ed',
              color: '#c2410c',
              border: '1px solid #fed7aa',
              fontWeight: 900,
              letterSpacing: '0.5px'
            }}>
              EMAIL DIRECT
            </span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1 : ÉMARGEMENT & SCAN PORTIQUE                            */}
        {/* ============================================================== */}
        {activeTab === 'scan' && (
          <div>
            {/* HEADER GREETING */}
            <div style={{ marginBottom: '30px', paddingTop: '16px', scrollMarginTop: '110px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 14px', borderRadius: '50px', background: '#ecfdf5', color: '#065f46', fontSize: '0.75rem', fontWeight: 800, marginBottom: '10px', border: '1px solid #a7f3d0' }}>
                <MapPin size={14} color="#0B4F48" /> Portiques d'Accueil • Entrée Principale
              </div>
              <h1 style={{ fontFamily: 'Syne, Montserrat, sans-serif', fontWeight: 900, fontSize: 'clamp(1.5rem, 5vw, 2.2rem)', margin: 0, textTransform: 'uppercase', color: '#041f1c', letterSpacing: '-0.5px', wordBreak: 'break-word' }}>
                Émargement & <span style={{ color: '#E27838' }}>Contrôle d'Accès</span>
              </h1>
              <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
                Agent en service : <b>{user?.nom || user?.name || user?.email || 'Équipe Staff ASEGUIM'}</b>
              </p>
            </div>

            {/* SCAN BUTTONS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '15px', marginBottom: '30px' }}>
              <button
                onClick={startScanner}
                style={{
                  padding: '24px 20px',
                  borderRadius: '20px',
                  fontSize: '1.05rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  background: '#0B4F48',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 8px 25px rgba(11, 79, 72, 0.25)',
                  transition: 'all 0.2s ease'
                }}
              >
                <QrCode size={24} color="#E27838" /> SCANNER BADGE QR CODE
              </button>

              <button
                onClick={() => setShowManualModal(true)}
                style={{
                  padding: '24px 20px',
                  borderRadius: '20px',
                  fontSize: '1.05rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  background: '#ffffff',
                  color: '#041f1c',
                  border: '1.5px solid #e2e8f0',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(4,31,28,0.03)'
                }}
              >
                <KeyRound size={22} color="#0B4F48" /> SAISIE MANUELLE DU CODE
              </button>
            </div>

            {/* METRICS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '35px' }}>
              <div style={{
                background: '#ffffff',
                padding: '22px',
                borderRadius: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                  <Users size={16} color="#0B4F48" /> Inscrits Confirmés
                </div>
                <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif', marginTop: '6px' }}>
                  {stats?.total_inscrits || participants.length || 0}
                </div>
              </div>

              <div style={{
                background: '#ffffff',
                padding: '22px',
                borderRadius: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                  <CheckCircle2 size={16} color="#0B4F48" /> Présents Aujourd'hui
                </div>
                <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif', marginTop: '6px' }}>
                  {presentTodayCount}
                </div>
              </div>

              <div style={{
                background: '#ffffff',
                padding: '22px',
                borderRadius: '20px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                  <Layers size={16} color="#0B4F48" /> Scans Effectués
                </div>
                <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif', marginTop: '6px' }}>
                  {stats?.total_scans_event || 0}
                </div>
              </div>
            </div>

            {/* SEARCH AND PARTICIPANTS */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
              border: '1px solid #e2e8f0',
              overflow: 'hidden'
            }}>
              <div style={{ padding: '16px clamp(14px, 3vw, 25px)', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    placeholder="Recherche rapide nom, email, tél ou code ASG26..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 16px 14px 45px',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '14px',
                      outline: 'none',
                      fontSize: '0.9rem',
                      background: '#f8fafc',
                      color: '#041f1c',
                      fontWeight: 600,
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* TABLE */}
              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '6px' }}>
                <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <tr style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      <th style={{ padding: '16px 25px' }}>PARTICIPANT</th>
                      <th style={{ padding: '16px' }}>FORMULE & SESSIONS</th>
                      <th style={{ padding: '16px' }}>STATUT JOUR</th>
                      <th style={{ padding: '16px 25px', textAlign: 'right' }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParticipants.length > 0 ? (
                      filteredParticipants.map(p => {
                        const catInfo = getCategoryInfo(p.categorieBadge);
                        return (
                          <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '16px 25px' }}>
                              <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.95rem' }}>
                                {p.nom} {p.prenom}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                                {p.entreprise || 'Délégation'} • {p.email}
                              </div>
                            </td>

                            <td style={{ padding: '16px' }}>
                              <span style={{
                                fontSize: '0.65rem',
                                fontWeight: 900,
                                padding: '3px 10px',
                                borderRadius: '50px',
                                background: catInfo.bg,
                                color: catInfo.color,
                                border: `1px solid ${catInfo.border}`,
                                display: 'inline-block',
                                marginBottom: '4px'
                              }}>
                                {p.categorieBadge || 'Participant'}
                              </span>
                              {p.roundTable && (
                                <div style={{ fontSize: '0.7rem', color: '#0B4F48', fontWeight: 700 }}>
                                  {p.roundTable}
                                </div>
                              )}
                            </td>

                            <td style={{ padding: '16px' }}>
                              <span style={{
                                fontSize: '0.7rem',
                                fontWeight: 900,
                                padding: '5px 12px',
                                borderRadius: '50px',
                                background: p.isCheckedInToday ? '#ecfdf5' : '#f8fafc',
                                color: p.isCheckedInToday ? '#065f46' : '#64748b',
                                border: p.isCheckedInToday ? '1px solid #a7f3d0' : '1px solid #e2e8f0'
                              }}>
                                {p.isCheckedInToday ? 'ÉMARGÉ AUJ.' : 'EN ATTENTE'}
                              </span>
                            </td>

                            <td style={{ padding: '16px 25px', textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                <button
                                  onClick={() => setBadgePreviewModal(p)}
                                  title="Aperçu & Impression du Badge"
                                  style={{
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    background: '#f8fafc',
                                    color: '#041f1c',
                                    border: '1px solid #e2e8f0',
                                    fontWeight: 800,
                                    fontSize: '0.75rem',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                  }}
                                >
                                  <Eye size={14} color="#0B4F48" /> Badge
                                </button>

                                {!p.isCheckedInToday ? (
                                  <button
                                    onClick={() => handleCheckIn(p.qrCodeToken || p.id.toString())}
                                    style={{
                                      padding: '9px 18px',
                                      borderRadius: '10px',
                                      background: '#0B4F48',
                                      color: 'white',
                                      border: 'none',
                                      fontWeight: 900,
                                      fontSize: '0.75rem',
                                      cursor: 'pointer',
                                      boxShadow: '0 4px 15px rgba(11, 79, 72, 0.25)'
                                    }}
                                  >
                                    VALIDER ENTRÉE
                                  </button>
                                ) : (
                                  <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '0 8px' }}>
                                    <Check size={16} /> ÉMARGÉ
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ padding: '50px 20px', textAlign: 'center', color: '#64748b' }}>
                          Aucun participant correspondant trouvé.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2 : ÉMISSION DE BADGES INVITÉS & ENVOI EMAIL               */}
        {/* ============================================================== */}
        {activeTab === 'generate' && (
          <div>
            {/* HEADER */}
            <div style={{ marginBottom: '30px', paddingTop: '16px', scrollMarginTop: '110px' }}>
              <h1 style={{ fontFamily: 'Syne, Montserrat, sans-serif', fontWeight: 900, fontSize: 'clamp(1.5rem, 5vw, 2.2rem)', margin: 0, textTransform: 'uppercase', color: '#041f1c', letterSpacing: '-0.5px', wordBreak: 'break-word' }}>
                Émission de Badges & <span style={{ color: '#E27838' }}>Envoi par Mail</span>
              </h1>
              <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
                Générez des accréditations officielles pour vos invités, délégations, VIP et intervenants avec transmission immédiate par email.
              </p>
            </div>

            {/* MAIN 2-COLUMN SECTION : FORM (LEFT) + LIVE PREVIEW (RIGHT) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px', alignItems: 'start', marginBottom: '40px' }}>

              {/* LEFT FORM */}
              <div style={{
                background: '#ffffff',
                padding: 'clamp(16px, 4vw, 32px)',
                borderRadius: '24px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
                overflow: 'hidden'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UserPlus size={22} color="#0B4F48" />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900, color: '#041f1c', textTransform: 'uppercase' }}>
                      Formulaire d'Accréditation Invité
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Remplissez les détails pour créer et transmettre le badge
                    </span>
                  </div>
                </div>

                <form onSubmit={handleGenerateBadge}>
                  {/* PRÉNOM & NOM */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Prénom <span style={{ color: '#E27838' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Fodé, Mamadou..."
                        value={badgeForm.prenom}
                        onChange={(e) => setBadgeForm({ ...badgeForm, prenom: e.target.value })}
                        required
                        style={{
                          width: '100%',
                          padding: '13px 15px',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '12px',
                          outline: 'none',
                          fontSize: '0.9rem',
                          background: '#f8fafc',
                          color: '#041f1c',
                          fontWeight: 700,
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Nom <span style={{ color: '#E27838' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Camara, Diallo..."
                        value={badgeForm.nom}
                        onChange={(e) => setBadgeForm({ ...badgeForm, nom: e.target.value })}
                        required
                        style={{
                          width: '100%',
                          padding: '13px 15px',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '12px',
                          outline: 'none',
                          fontSize: '0.9rem',
                          background: '#f8fafc',
                          color: '#041f1c',
                          fontWeight: 700,
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  {/* EMAIL (REQUIS POUR ENVOI) */}
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Adresse Email de l'Invité <span style={{ color: '#E27838' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                      <input
                        type="email"
                        placeholder="invite.officiel@organisation.org"
                        value={badgeForm.email}
                        onChange={(e) => setBadgeForm({ ...badgeForm, email: e.target.value })}
                        required
                        style={{
                          width: '100%',
                          padding: '13px 15px 13px 42px',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '12px',
                          outline: 'none',
                          fontSize: '0.9rem',
                          background: '#f8fafc',
                          color: '#041f1c',
                          fontWeight: 700,
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  {/* TÉLÉPHONE & ORGANISATION */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Téléphone
                      </label>
                      <input
                        type="text"
                        placeholder="+212 6... / +224 6..."
                        value={badgeForm.telephone}
                        onChange={(e) => setBadgeForm({ ...badgeForm, telephone: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '13px 15px',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '12px',
                          outline: 'none',
                          fontSize: '0.9rem',
                          background: '#f8fafc',
                          color: '#041f1c',
                          fontWeight: 700,
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Profession / Fonction
                      </label>
                      <input
                        type="text"
                        placeholder="Juriste, Cadre, Étudiant..."
                        value={badgeForm.poste}
                        onChange={(e) => setBadgeForm({ ...badgeForm, poste: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '13px 15px',
                          border: '1.5px solid #cbd5e1',
                          borderRadius: '12px',
                          outline: 'none',
                          fontSize: '0.9rem',
                          background: '#f8fafc',
                          color: '#041f1c',
                          fontWeight: 700,
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Établissement / Lieu de travail ou d'études
                    </label>
                    <input
                      type="text"
                      placeholder="FST, Entreprise, Ministère, Cabinet..."
                      value={badgeForm.entreprise}
                      onChange={(e) => setBadgeForm({ ...badgeForm, entreprise: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '13px 15px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '12px',
                        outline: 'none',
                        fontSize: '0.9rem',
                        background: '#f8fafc',
                        color: '#041f1c',
                        fontWeight: 700,
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* CATÉGORIE DU BADGE (ALL CATEGORIES) */}
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Catégorie Officielle du Badge <span style={{ color: '#E27838' }}>*</span>
                    </label>
                    <select
                      value={badgeForm.categorie_badge}
                      onChange={(e) => setBadgeForm({ ...badgeForm, categorie_badge: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '12px',
                        outline: 'none',
                        fontSize: '0.9rem',
                        background: '#f8fafc',
                        color: '#041f1c',
                        fontWeight: 800,
                        cursor: 'pointer',
                        boxSizing: 'border-box'
                      }}
                    >
                      {EVENT_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* TABLE RONDE / SESSION */}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Session ou Table Ronde Principale
                    </label>
                    <select
                      value={badgeForm.round_table}
                      onChange={(e) => setBadgeForm({ ...badgeForm, round_table: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '13px 16px',
                        border: '1.5px solid #cbd5e1',
                        borderRadius: '12px',
                        outline: 'none',
                        fontSize: '0.85rem',
                        background: '#f8fafc',
                        color: '#041f1c',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Fintech, Banque & Climat des Affaires">Fintech, Banque & Climat des Affaires (27 Nov - 14h)</option>
                      <option value="Mines, Énergie & Horizon Simandou 2040">Mines, Énergie & Horizon Simandou 2040 (27 Nov - 16h)</option>
                      <option value="Agrobusiness & Souveraineté Alimentaire">Agrobusiness & Souveraineté Alimentaire (28 Nov - 10h)</option>
                      <option value="Startups, Tech & Diaspora Challenge">Startups, Tech & Diaspora Challenge (28 Nov - 14h)</option>
                      <option value="Toutes les sessions plénières (Accès Libre VIP)">Toutes les sessions plénières (Accès Libre VIP)</option>
                    </select>
                  </div>

                  {/* CHECKBOX ENVOI EMAIL */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    background: '#f8fafc',
                    padding: '14px 16px',
                    borderRadius: '14px',
                    border: '1.5px solid #e2e8f0',
                    cursor: 'pointer',
                    marginBottom: '24px'
                  }}>
                    <input
                      type="checkbox"
                      checked={badgeForm.send_email}
                      onChange={(e) => setBadgeForm({ ...badgeForm, send_email: e.target.checked })}
                      style={{ width: '18px', height: '18px', accentColor: '#0B4F48', cursor: 'pointer' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#041f1c' }}>
                        Envoyer le badge officiel par email immédiatement à l'invité
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        L'invité recevra son e-mail de confirmation avec QR code d'accès sécurisé en pièce jointe.
                      </div>
                    </div>
                  </label>

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    disabled={generateLoading}
                    style={{
                      width: '100%',
                      padding: '16px 20px',
                      borderRadius: '14px',
                      background: generateLoading ? '#94a3b8' : '#0B4F48',
                      color: 'white',
                      border: 'none',
                      fontWeight: 900,
                      fontSize: '0.95rem',
                      cursor: generateLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '10px',
                      boxShadow: '0 8px 25px rgba(11, 79, 72, 0.25)',
                      transition: 'all 0.2s ease',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    {generateLoading ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" /> ÉMISSION ET TRANSMISSION EN COURS...
                      </>
                    ) : (
                      <>
                        <Send size={18} color="#E27838" /> GÉNÉRER & TRANSMETTRE LE BADGE PAR EMAIL
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* RIGHT LIVE BADGE PREVIEW */}
              <div>
                <div style={{
                  background: '#ffffff',
                  padding: '24px',
                  borderRadius: '24px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
                  textAlign: 'center'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Aperçu Direct du Badge Émis
                    </span>
                    <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '50px', background: '#ecfdf5', color: '#065f46', fontWeight: 800 }}>
                      FORMAT GITEX AFRICA
                    </span>
                  </div>

                  {/* BADGE CARD CONTAINER */}
                  <div style={{
                    background: '#ffffff',
                    borderRadius: '20px',
                    border: '2px solid #0B4F48',
                    overflow: 'hidden',
                    boxShadow: '0 12px 35px rgba(0,0,0,0.08)',
                    position: 'relative'
                  }}>
                    {/* LANYARD HOLE */}
                    <div style={{ background: '#f1f5f9', padding: '8px 0', borderBottom: '1px dashed #cbd5e1' }}>
                      <div style={{ width: '42px', height: '8px', background: '#94a3b8', borderRadius: '10px', margin: '0 auto' }}></div>
                    </div>

                    {/* BADGE TOP BAR WITH LOGOS */}
                    <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', background: '#ffffff', gap: '8px' }}>
                      <img src="/guinee_connexion_events_dark_text.png" alt="Guinée Connexion Events" style={{ height: '24px', width: 'auto', objectFit: 'contain' }} onError={(e) => { e.target.src = '/guinee_connexion_events_cropped.png'; }} />
                      <img src="/branding_guinee.jpg" alt="Branding Guinée" style={{ height: '26px', width: 'auto', objectFit: 'contain' }} />
                      <img src="/aseguim_logo_transparent.png" alt="ASEGUIM" style={{ height: '28px', width: '28px', objectFit: 'contain' }} onError={(e) => { e.target.src = '/aseguim_logo.jpeg'; }} />
                    </div>

                    {/* CATEGORY BANNER WITH DYNAMIC ACCENT */}
                    <div style={{
                      background: selectedCatInfo.gradient,
                      color: 'white',
                      padding: '8px 12px',
                      fontWeight: 900,
                      fontSize: '0.82rem',
                      letterSpacing: '1.5px',
                      textTransform: 'uppercase'
                    }}>
                      {selectedCatInfo.short}
                    </div>

                    {/* BADGE BODY */}
                    <div style={{ padding: '24px 20px 20px' }}>
                      <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                        {badgeForm.prenom || badgeForm.nom ? `${badgeForm.prenom} ${badgeForm.nom}` : 'Prénom & Nom Invité'}
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#E27838', marginTop: '4px' }}>
                        {badgeForm.poste ? `${badgeForm.poste} • ` : ''}{badgeForm.entreprise || 'Organisation / Délégation d\'Honneur'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                        {badgeForm.email || 'invite@organisation.org'}
                      </div>

                      {/* QR CODE PREVIEW */}
                      <div style={{
                        margin: '18px auto 8px',
                        width: '140px',
                        height: '140px',
                        background: '#f8fafc',
                        padding: '10px',
                        borderRadius: '16px',
                        border: '1.5px solid #e2e8f0',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
                      }}>
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
                            generatedBadge?.qrCodeToken || 'PREVIEW-ASG26-INVITE'
                          )}`}
                          alt="QR Code"
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      </div>
                      <div style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.85rem', color: '#0B4F48', letterSpacing: '1px' }}>
                        {generatedBadge?.qrCodeToken || 'ASG26-INVITE-2026'}
                      </div>
                    </div>

                    {/* BADGE FOOTER */}
                    <div style={{ background: '#041f1c', color: 'white', padding: '10px 15px', fontSize: '0.65rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>📍 FST de Mohammedia</span>
                      <span>27-28 NOVEMBRE 2026</span>
                    </div>
                  </div>

                  {/* QUICK ACTIONS FOR GENERATED BADGE */}
                  {generatedBadge && (
                    <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => setBadgePreviewModal(generatedBadge)}
                        style={{
                          flex: 1,
                          padding: '12px',
                          borderRadius: '12px',
                          background: '#0B4F48',
                          color: 'white',
                          border: 'none',
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Printer size={15} /> IMPRIMER
                      </button>

                      <button
                        onClick={() => handleResend(generatedBadge.id)}
                        disabled={resendingId === generatedBadge.id}
                        style={{
                          flex: 1,
                          padding: '12px',
                          borderRadius: '12px',
                          background: '#f8fafc',
                          color: '#041f1c',
                          border: '1px solid #cbd5e1',
                          fontWeight: 800,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        {resendingId === generatedBadge.id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <Send size={14} color="#E27838" />
                        )}
                        RENVOYER MAIL
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RECENT GUEST BADGES LIST */}
            <div style={{
              background: '#ffffff',
              borderRadius: '24px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
              overflow: 'hidden'
            }}>
              <div style={{ padding: '16px clamp(14px, 3vw, 25px)', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900, textTransform: 'uppercase', color: '#041f1c' }}>
                    Accréditations Confirmées & Invités ({participants.length})
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Liste complète avec statut d'envoi du mail et réémission à la demande
                  </span>
                </div>
                <button
                  onClick={fetchData}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    background: '#f8fafc',
                    color: '#041f1c',
                    border: '1px solid #e2e8f0',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <RefreshCw size={13} /> ACTUALISER
                </button>
              </div>

              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '6px' }}>
                <table style={{ width: '100%', minWidth: '750px', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <tr style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      <th style={{ padding: '16px 25px' }}>INVITÉ / TITRE</th>
                      <th style={{ padding: '16px' }}>CATÉGORIE</th>
                      <th style={{ padding: '16px' }}>CODE BADGE</th>
                      <th style={{ padding: '16px' }}>EMAIL STATUT</th>
                      <th style={{ padding: '16px 25px', textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.length > 0 ? (
                      participants.slice(0, 15).map(p => {
                        const catInfo = getCategoryInfo(p.categorieBadge);
                        return (
                          <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '16px 25px' }}>
                              <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.95rem' }}>
                                {p.nom} {p.prenom}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                                {p.entreprise || 'Invité Officiel'} • {p.email}
                              </div>
                            </td>

                            <td style={{ padding: '16px' }}>
                              <span style={{
                                fontSize: '0.65rem',
                                fontWeight: 900,
                                padding: '3px 10px',
                                borderRadius: '50px',
                                background: catInfo.bg,
                                color: catInfo.color,
                                border: `1px solid ${catInfo.border}`,
                                display: 'inline-block'
                              }}>
                                {p.categorieBadge || 'Participant'}
                              </span>
                            </td>

                            <td style={{ padding: '16px', fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 800, color: '#0B4F48' }}>
                              {p.qrCodeToken || `ASG26-${p.id}`}
                            </td>

                            <td style={{ padding: '16px' }}>
                              <span style={{
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                padding: '4px 10px',
                                borderRadius: '50px',
                                background: p.emailSent ? '#ecfdf5' : '#fff7ed',
                                color: p.emailSent ? '#065f46' : '#c2410c',
                                border: p.emailSent ? '1px solid #a7f3d0' : '1px solid #fed7aa',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}>
                                {p.emailSent ? <Check size={12} /> : <Mail size={12} />}
                                {p.emailSent ? 'Email Transmis' : 'En Attente'}
                              </span>
                            </td>

                            <td style={{ padding: '16px 25px', textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '8px' }}>
                                <button
                                  onClick={() => setBadgePreviewModal(p)}
                                  title="Aperçu & Impression du Badge"
                                  style={{
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    background: '#f8fafc',
                                    color: '#041f1c',
                                    border: '1px solid #e2e8f0',
                                    fontWeight: 800,
                                    fontSize: '0.75rem',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                  }}
                                >
                                  <Eye size={13} color="#0B4F48" /> Badge
                                </button>

                                <button
                                  onClick={() => handleResend(p.id)}
                                  disabled={resendingId === p.id}
                                  title="Renvoyer le Badge par Email"
                                  style={{
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    background: '#0B4F48',
                                    color: 'white',
                                    border: 'none',
                                    fontWeight: 800,
                                    fontSize: '0.75rem',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                  }}
                                >
                                  {resendingId === p.id ? (
                                    <RefreshCw size={13} className="animate-spin" />
                                  ) : (
                                    <Send size={13} color="#E27838" />
                                  )}
                                  Mail
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                          Aucun invité enregistré pour le moment.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* FULL PRINTABLE BADGE MODAL */}
      {badgePreviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(4, 31, 28, 0.75)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '28px',
            padding: '30px',
            maxWidth: '440px',
            width: '100%',
            boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
            position: 'relative'
          }}>
            <button
              onClick={() => setBadgePreviewModal(null)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={18} color="#64748b" />
            </button>

            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', fontWeight: 900, textTransform: 'uppercase', color: '#041f1c', textAlign: 'center', letterSpacing: '0.5px' }}>
              Badge Officiel d'Accréditation
            </h3>

            {/* BADGE CONTAINER */}
            {(() => {
              const p = badgePreviewModal;
              const catInfo = getCategoryInfo(p.categorieBadge);
              const qrData = p.qrCodeToken || `ASG26-${p.id}`;
              return (
                <div style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  border: '2px solid #0B4F48',
                  overflow: 'hidden',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
                  position: 'relative',
                  textAlign: 'center'
                }}>
                  <div style={{ background: '#f1f5f9', padding: '8px 0', borderBottom: '1px dashed #cbd5e1' }}>
                    <div style={{ width: '40px', height: '8px', background: '#94a3b8', borderRadius: '10px', margin: '0 auto' }}></div>
                  </div>

                  <div style={{ padding: '10px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', background: '#ffffff', gap: '8px' }}>
                    <img src="/guinee_connexion_events_dark_text.png" alt="Guinée Connexion Events" style={{ height: '24px', width: 'auto', objectFit: 'contain' }} onError={(e) => { e.target.src = '/guinee_connexion_events_cropped.png'; }} />
                    <img src="/branding_guinee.jpg" alt="Branding Guinée" style={{ height: '26px', width: 'auto', objectFit: 'contain' }} />
                    <img src="/aseguim_logo_transparent.png" alt="ASEGUIM" style={{ height: '28px', width: '28px', objectFit: 'contain' }} onError={(e) => { e.target.src = '/aseguim_logo.jpeg'; }} />
                  </div>

                  <div style={{
                    background: catInfo.gradient,
                    color: 'white',
                    padding: '8px',
                    fontWeight: 900,
                    fontSize: '0.85rem',
                    letterSpacing: '2px',
                    textTransform: 'uppercase'
                  }}>
                    {catInfo.short}
                  </div>

                  <div style={{ padding: '20px' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                      {p.prenom} {p.nom}
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#E27838', marginTop: '4px' }}>
                      {p.poste ? `${p.poste} • ` : ''}{p.entreprise || "Délégation d'Honneur"}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                      {p.email}
                    </div>

                    <div style={{ margin: '20px auto 10px', width: '140px', height: '140px', background: '#f8fafc', padding: '10px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(qrData)}`}
                        alt="QR Code"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.8rem', color: '#041f1c', letterSpacing: '1px' }}>
                      {qrData}
                    </div>
                  </div>

                  <div style={{ background: '#041f1c', color: 'white', padding: '10px 15px', fontSize: '0.65rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>📍 FST de Mohammedia</span>
                    <span>27-28 NOVEMBRE 2026</span>
                  </div>
                </div>
              );
            })()}

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                onClick={() => window.print()}
                style={{ flex: 1, padding: '14px', borderRadius: '14px', background: '#0B4F48', color: 'white', border: 'none', fontWeight: 900, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Printer size={16} /> IMPRIMER BADGE
              </button>
              <button
                onClick={() => setBadgePreviewModal(null)}
                style={{ flex: 1, padding: '14px', borderRadius: '14px', background: '#f1f5f9', color: '#475569', border: 'none', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}
              >
                FERMER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DÉCONNEXION IN-APP */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(4, 31, 28, 0.75)',
          backdropFilter: 'blur(8px)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#ffffff',
            padding: '32px 28px',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '380px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
            textAlign: 'center',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <LogOut size={26} color="#ef4444" />
            </div>
            <h3 style={{
              margin: '0 0 8px',
              fontSize: '1.25rem',
              fontWeight: 900,
              color: '#041f1c',
              fontFamily: 'Montserrat, sans-serif'
            }}>
              Déconnexion
            </h3>
            <p style={{
              margin: '0 0 24px',
              fontSize: '0.88rem',
              color: '#64748b',
              lineHeight: 1.5
            }}>
              Êtes-vous sûr de vouloir vous déconnecter de votre session ?
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '14px',
                  background: '#f1f5f9',
                  border: 'none',
                  color: '#475569',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '14px',
                  background: '#ef4444',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(239, 68, 68, 0.3)'
                }}
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SAISIE MANUELLE */}
      {showManualModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(4, 31, 28, 0.75)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '420px', borderRadius: '28px', padding: '35px', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.2)' }}>
            <h3 style={{ fontWeight: 900, textTransform: 'uppercase', margin: '0 0 10px', color: '#041f1c' }}>
              Saisie Manuelle Code Pass
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '20px' }}>
              Entrez l'identifiant badge (ex: ASG26-... ou code du pass)
            </p>
            <input
              type="text"
              placeholder="Code du participant..."
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              autoFocus
              style={{
                width: '100%',
                padding: '16px',
                border: '1.5px solid #e2e8f0',
                borderRadius: '14px',
                outline: 'none',
                fontSize: '1.2rem',
                textAlign: 'center',
                fontWeight: 800,
                marginBottom: '20px',
                background: '#f8fafc',
                color: '#041f1c',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => handleCheckIn(manualToken)}
                style={{ flex: 2, padding: '16px', borderRadius: '12px', background: '#0B4F48', color: 'white', border: 'none', fontWeight: 900, cursor: 'pointer' }}
              >
                VALIDER
              </button>
              <button
                onClick={() => setShowManualModal(false)}
                style={{ flex: 1, padding: '16px', borderRadius: '12px', background: '#f1f5f9', color: '#475569', border: 'none', fontWeight: 800, cursor: 'pointer' }}
              >
                ANNULER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCANNER CAMERA MODAL */}
      {showScanner && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ width: '100%', maxWidth: '480px', textAlign: 'center' }}>
            <div style={{ color: 'white', marginBottom: '15px', fontWeight: 900, fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Présentez le Badge GITEX devant la caméra
            </div>
            <div id="reader" style={{ background: '#ffffff', borderRadius: '24px', overflow: 'hidden', minHeight: '300px' }}></div>
            <button
              onClick={async () => {
                if (scannerRef.current) {
                  try { await scannerRef.current.stop(); } catch (e) { }
                }
                setShowScanner(false);
              }}
              style={{ width: '100%', padding: '16px', background: '#ffffff', color: '#041f1c', border: 'none', marginTop: '20px', borderRadius: '14px', fontWeight: 900, textTransform: 'uppercase', cursor: 'pointer' }}
            >
              FERMER LA CAMÉRA
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default StaffDashboard;
