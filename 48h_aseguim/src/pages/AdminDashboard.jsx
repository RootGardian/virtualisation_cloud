import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import {
  Users,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Mail,
  Search,
  Filter,
  Shield,
  UserCheck,
  UserPlus,
  LogOut,
  Calendar,
  MapPin,
  Sparkles,
  QrCode,
  Edit,
  Trash2,
  KeyRound,
  Send,
  AlertCircle,
  Menu,
  X,
  BarChart3,
  Award,
  Layers,
  Check,
  Copy,
  ChevronDown,
  Loader2
} from 'lucide-react';
import AseguimLogo from '../components/AseguimLogo';
import {
  getStats,
  getParticipants,
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getAdmins,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  sendTeamCredentials,
  exportCSV,
  updateParticipantStatus,
  resendBadgeEmail,
  updateParticipantAdmin,
  resetPassword,
  triggerProgramEmail,
  triggerJourJEmail,
  triggerFeedbackEmail
} from '../services/api';
import { PDFReportTemplate } from '../components/admin/PDFReportTemplate';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// OFFICIELLES CATÉGORIES DU SOMMET ASEGUIM 2026 AVEC COULEURS DISTINCTIVES
export const EVENT_CATEGORIES = [
  {
    id: "Pass VIP & Invité d'Honneur",
    label: "Pass VIP & Invité d'Honneur (Autorités & Diplomates)",
    short: "VIP & INVITÉ D'HONNEUR",
    bg: "#fffbeb",
    border: "#fde68a",
    color: "#b45309",
    badgeColor: "#D97706",
    gradient: "linear-gradient(135deg, #F59E0B, #D97706, #B45309)",
    description: "Accès Salon VIP, Cocktail Officiel & Plénières"
  },
  {
    id: "Intervenant & Panéliste",
    label: "Intervenant & Panéliste (Conférencier, Expert Simandou)",
    short: "INTERVENANT / EXPERT",
    bg: "#eff6ff",
    border: "#bfdbfe",
    color: "#1d4ed8",
    badgeColor: "#1D4ED8",
    gradient: "linear-gradient(135deg, #3B82F6, #1D4ED8, #1E40AF)",
    description: "Accès Tribune Officielle & Salon Orateurs"
  },
  {
    id: "Entreprise & Partenaire",
    label: "Entreprise & Partenaire (Sponsor, Délégation B2B)",
    short: "ENTREPRISE / SPONSOR",
    bg: "#fff7ed",
    border: "#fed7aa",
    color: "#c2410c",
    badgeColor: "#EA580C",
    gradient: "linear-gradient(135deg, #FB923C, #EA580C, #C2410C)",
    description: "Accès Espace B2B & Networking Partenaires"
  },
  {
    id: "Pass Participant Officiel",
    label: "Pass Participant Officiel (Étudiant, Cadre & Membre)",
    short: "PARTICIPANT OFFICIEL",
    bg: "#ecfdf5",
    border: "#a7f3d0",
    color: "#065f46",
    badgeColor: "#059669",
    gradient: "linear-gradient(135deg, #10B981, #0B4F48, #041F1C)",
    description: "Accès Conférences Plénières & Ateliers"
  },
  {
    id: "Pitch Diaspora Challenge",
    label: "Pitch Diaspora Challenge (Candidat / Porteur de projet)",
    short: "PITCH CHALLENGE",
    bg: "#faf5ff",
    border: "#e9d5ff",
    color: "#7e22ce",
    badgeColor: "#9333EA",
    gradient: "linear-gradient(135deg, #C084FC, #9333EA, #6B21A8)",
    description: "Accès Pitch Room & Scène Démo Startup"
  },
  {
    id: "Presse & Médias",
    label: "Presse & Médias (Journaliste accrédité)",
    short: "PRESSE & MÉDIAS",
    bg: "#ecfeff",
    border: "#a5f3fc",
    color: "#0e7490",
    badgeColor: "#0891B2",
    gradient: "linear-gradient(135deg, #22D3EE, #0891B2, #0E7490)",
    description: "Accès Espace Presse & Interviews"
  },
  {
    id: "Organisation & Staff",
    label: "Organisation & Staff (Comité ASEGUIM & Portiques)",
    short: "ORGANISATION / STAFF",
    bg: "#f1f5f9",
    border: "#cbd5e1",
    color: "#0f172a",
    badgeColor: "#1E293B",
    gradient: "linear-gradient(135deg, #475569, #1E293B, #0F172A)",
    description: "Accès Régie Technique & Contrôle Portiques"
  }
];

export const getCategoryInfo = (catString = '') => {
  const c = (catString || '').toLowerCase().trim();
  if (!c) {
    return EVENT_CATEGORIES[3]; // Participant Officiel
  }
  if (c.includes('vip') || c.includes('honneur')) {
    return EVENT_CATEGORIES[0];
  }
  if (c.includes('intervenant') || c.includes('panéliste') || c.includes('paneliste') || c.includes('expert') || c.includes('speaker')) {
    return EVENT_CATEGORIES[1];
  }
  if (c.includes('entreprise') || c.includes('partenaire') || c.includes('sponsor') || c.includes('exposant') || c.includes('pack')) {
    return EVENT_CATEGORIES[2];
  }
  if (c.includes('pitch') || c.includes('challenge') || c.includes('startup')) {
    return EVENT_CATEGORIES[4];
  }
  if (c.includes('presse') || c.includes('média') || c.includes('media') || c.includes('journal')) {
    return EVENT_CATEGORIES[5];
  }
  if (c.includes('staff') || c.includes('organisation') || c.includes('comité') || c.includes('comite')) {
    return EVENT_CATEGORIES[6];
  }
  return {
    ...EVENT_CATEGORIES[3],
    id: catString,
    label: catString
  };
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [presenceFilter, setPresenceFilter] = useState('all');
  const [staffList, setStaffList] = useState([]);
  const [adminsList, setAdminsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [editCategory, setEditCategory] = useState('');
  const [user, setUser] = useState(null);
  const [notify, setNotify] = useState({ type: null, message: '' });
  const [showResetPwdModal, setShowResetPwdModal] = useState(null);
  const [userAccountModal, setUserAccountModal] = useState({ isOpen: false, mode: 'create_staff', data: null });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState('cards');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [sendingEmailId, setSendingEmailId] = useState(null);
  const [broadcasting, setBroadcasting] = useState(null);
  const [confirmBroadcast, setConfirmBroadcast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const navigate = useNavigate();

  const handleExecuteDelete = async () => {
    if (!confirmDelete) return;
    const { type, id, name } = confirmDelete;
    setConfirmDelete(null);

    try {
      if (type === 'staff') {
        await deleteStaff(id);
        showNotify('success', `Compte staff ${name} supprimé avec succès`);
      } else if (type === 'admin') {
        await deleteAdmin(id);
        showNotify('success', `Compte administrateur ${name} supprimé avec succès`);
      }
      fetchData();
    } catch (err) {
      showNotify('error', err.message || 'Erreur lors de la suppression');
    }
  };

  const showNotify = (type, message) => {
    setNotify({ type, message });
    setTimeout(() => setNotify({ type: null, message: '' }), 5000);
  };

  const handleExecuteBroadcast = async () => {
    if (!confirmBroadcast) return;
    const type = confirmBroadcast.type;
    setConfirmBroadcast(null);
    setBroadcasting(type);

    try {
      if (type === 'program') {
        const res = await triggerProgramEmail();
        showNotify('success', res.message || 'Diffusion du programme officiel (J-1) initiée avec succès !');
      } else if (type === 'jourj') {
        const res = await triggerJourJEmail();
        showNotify('success', res.message || "Notification d'ouverture Jour J transmise avec succès !");
      } else if (type === 'feedback') {
        const res = await triggerFeedbackEmail();
        showNotify('success', res.message || 'Diffusion des actes et remerciements initiée !');
      }
    } catch (err) {
      console.error('[BROADCAST ERROR]', err);
      showNotify('error', err.message || 'Erreur lors de la diffusion des emails');
    } finally {
      setBroadcasting(null);
    }
  };

  const handleResendBadge = async (p) => {
    if (!p) return;
    if (!p.email) {
      showNotify('error', 'Ce participant n\'a pas d\'adresse email renseignée.');
      return;
    }
    setSendingEmailId(p.id);
    try {
      await resendBadgeEmail(p.email, p.id);
      showNotify('success', `Badge officiel renvoyé avec succès à ${p.email} !`);
    } catch (err) {
      console.error('[RESEND ERROR]', err);
      showNotify('error', err.message || 'Erreur lors du renvoi de l\'email');
    } finally {
      setSendingEmailId(null);
    }
  };

  useEffect(() => {
    document.body.style.overflow = 'unset';
    document.documentElement.style.overflow = 'unset';

    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);

    const interval = setInterval(() => fetchData(true), 60000);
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
    fetchData();
    window.scrollTo(0, 0);
  }, [activeTab]);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      if (activeTab === 'stats' || activeTab === 'participants') {
        const [s, p] = await Promise.all([getStats(), getParticipants()]);
        setStats(s);
        setParticipants(p || []);
      } else if (activeTab === 'staff') {
        const st = await getStaff();
        setStaffList(st || []);
      } else if (activeTab === 'admins') {
        const ad = await getAdmins();
        setAdminsList(ad || []);
      }
      setError(null);
    } catch (err) {
      console.error('[FETCH ERROR]', err);
      setError(err.message);
      if (err.status === 401 || err.message?.includes('401')) navigate('/login');
    } finally {
      if (!silent) setTimeout(() => setLoading(false), 300);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateParticipantStatus(id, status);
      showNotify('success', 'Statut mis à jour avec succès.');
      fetchData(true);
    } catch (err) {
      showNotify('error', err.message);
    }
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleExportCSV = async () => {
    try {
      if (participants && participants.length > 0) {
        let csv = '\ufeff';
        csv += 'N°;Nom;Prénom;Email;Téléphone;Profession / Fonction;Établissement / Lieu de travail;Catégorie Badge;Statut Inscription;Émargement;Date Émargement;Table Ronde / Session;Moyen de Paiement;ID Transaction;Jeton QR Code;Date Inscription\n';
        participants.forEach((p, index) => {
          const dateStr = p.createdAt ? new Date(p.createdAt).toLocaleString('fr-FR') : '';
          const checkinDateStr = p.checkedInAt ? new Date(p.checkedInAt).toLocaleString('fr-FR') : (p.isCheckedIn ? 'Validé' : 'Non émargé');
          const phone = p.telephone ? `="${p.telephone}"` : '';
          const clean = (val) => (val || '').toString().replace(/;/g, ',').replace(/\n/g, ' ').replace(/\r/g, '');
          const status = p.registrationStatus === 'confirmed' ? 'Confirmé' : (p.registrationStatus === 'pending' ? 'En attente' : (p.registrationStatus || ''));
          csv += `${index + 1};${clean(p.nom)};${clean(p.prenom)};${clean(p.email)};${phone};${clean(p.poste)};${clean(p.entreprise)};${clean(p.categorieBadge)};${status};${p.isCheckedIn ? 'PRÉSENT' : 'NON ÉMARGÉ'};${checkinDateStr};${clean(p.roundTable)};${clean(p.paymentMethod)};${clean(p.transactionId)};${clean(p.qrCodeToken)};${dateStr}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `registre_participants_aseguim_2026.csv`;
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
        showNotify('success', `Export Excel (.CSV) généré avec succès pour ${participants.length} inscrits !`);
      } else {
        await exportCSV();
        showNotify('success', 'Export Excel (.CSV) téléchargé avec succès !');
      }
    } catch (err) {
      showNotify('error', err.message || "Erreur lors de l'export Excel");
    }
  };

  const downloadPDFReport = () => {
    const element = document.getElementById('pdf-report');
    if (!element) return;
    element.style.display = 'block';

    const opt = {
      margin: [15, 12, 15, 12],
      filename: `Rapport_Executif_48H_ASEGUIM_${new Date().toLocaleDateString('fr-FR').replace(/\//g, '-')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: 'css', before: '.html2pdf__page-break' }
    };

    html2pdf().from(element).set(opt).toPdf().get('pdf').then((pdf) => {
      const totalPages = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8);
        pdf.setTextColor(4, 31, 28);
        if (i > 1) {
          pdf.text("RAPPORT EXÉCUTIF - LES 48 HEURES DE L'ASEGUIM MOHAMMÉDIA 2026", 12, 10);
          pdf.setDrawColor(226, 120, 56);
          pdf.setLineWidth(0.4);
          pdf.line(12, 13, pdf.internal.pageSize.width - 12, 13);
        }
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.4);
        pdf.line(12, pdf.internal.pageSize.height - 12, pdf.internal.pageSize.width - 12, pdf.internal.pageSize.height - 12);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 116, 139);
        pdf.text("Document Officiel Confidentiel - ASEGUIM Mohammédia 2026", 12, pdf.internal.pageSize.height - 8);
        pdf.text(`Page ${i} / ${totalPages}`, pdf.internal.pageSize.width - 25, pdf.internal.pageSize.height - 8);
      }
    }).save().then(() => {
      element.style.display = 'none';
    });
  };

  const COLORS = ['#0B4F48', '#E27838', '#10B981', '#6366F1', '#D4AF37', '#0EA5E9'];
  const categoryData = stats?.stats_par_categorie ? stats.stats_par_categorie.map(c => ({ name: c.categorie_badge, value: c.total })) : [];

  const roundTableData = (() => {
    const counts = participants.reduce((acc, p) => {
      if (p.roundTable) {
        p.roundTable.split(' | ').forEach(t => {
          const name = t.split(' (')[0].trim();
          if (name) acc[name] = (acc[name] || 0) + 1;
        });
      }
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  })();

  const tabs = [
    { id: 'stats', label: 'Statistiques & Émargement', icon: <BarChart3 size={17} /> },
    { id: 'participants', label: 'Registre des Accréditations', icon: <Users size={17} /> },
    { id: 'staff', label: 'Équipe Staff & Portiques', icon: <UserCheck size={17} /> },
    { id: 'admins', label: 'Administrateurs', icon: <Shield size={17} /> },
  ];

  const totalAccredites = stats?.total_inscrits || participants.length || 0;
  const totalPresents = stats?.total_present || participants.filter(p => p.isCheckedIn).length || 0;
  const tauxPresence = totalAccredites > 0 ? Math.round((totalPresents / totalAccredites) * 100) : 0;
  const totalScans = stats?.total_scans_event || 0;

  const j1Count = stats?.presences_par_jour?.find(d => d.date === '2026-11-27')?.count || 0;
  const j2Count = stats?.presences_par_jour?.find(d => d.date === '2026-11-28')?.count || 0;

  const filteredParticipants = participants.filter(p => {
    const fullName = `${p.nom || ''} ${p.prenom || ''}`.toLowerCase();
    const email = (p.email || '').toLowerCase();
    const phone = (p.telephone || '').toLowerCase();
    const org = (p.entreprise || '').toLowerCase();
    const job = (p.poste || '').toLowerCase();
    const q = searchQuery.toLowerCase();

    const matchesSearch = !q || fullName.includes(q) || email.includes(q) || phone.includes(q) || org.includes(q) || job.includes(q);

    const cat = (p.categorieBadge || '').toLowerCase();
    const fCat = categoryFilter.toLowerCase();
    let matchesCat = true;
    if (categoryFilter !== 'all') {
      if (fCat === 'vip') matchesCat = cat.includes('vip') || cat.includes('honneur');
      else if (fCat === 'participant') matchesCat = cat.includes('participant') || cat.includes('étudiant') || cat.includes('standard') || cat.includes('membre');
      else if (fCat === 'intervenant') matchesCat = cat.includes('intervenant') || cat.includes('panéliste') || cat.includes('expert');
      else if (fCat === 'entreprise') matchesCat = cat.includes('entreprise') || cat.includes('partenaire') || cat.includes('sponsor') || cat.includes('pack') || cat.includes('exposant');
      else if (fCat === 'pitch') matchesCat = cat.includes('pitch') || cat.includes('challenge');
      else if (fCat === 'presse') matchesCat = cat.includes('presse') || cat.includes('média') || cat.includes('media');
      else if (fCat === 'staff') matchesCat = cat.includes('staff') || cat.includes('organisation');
      else matchesCat = cat.includes(fCat);
    }

    let matchesPresence = true;
    if (presenceFilter === 'present') matchesPresence = p.isCheckedIn;
    if (presenceFilter === 'absent') matchesPresence = !p.isCheckedIn;

    return matchesSearch && matchesCat && matchesPresence;
  });

  const renderStats = () => (
    <div style={{ animation: 'fadeIn 0.35s ease-out' }}>
      {/* KPI METRIC CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <MetricCard
          icon={<Users size={22} color="#0B4F48" />}
          label="Total Accréditations"
          value={totalAccredites}
          badge="100% Confirmées"
          badgeColor="#0B4F48"
          borderColor="#e2e8f0"
        />
        <MetricCard
          icon={<CheckCircle2 size={22} color="#10b981" />}
          label="Émargés sur Site"
          value={totalPresents}
          badge={`${tauxPresence}% Présence`}
          badgeColor="#10b981"
          borderColor="#e2e8f0"
        />
        <MetricCard
          icon={<Calendar size={22} color="#E27838" />}
          label="Jour 1 : Panels & Pitch"
          value={j1Count}
          badge="Ven 27 Nov"
          badgeColor="#E27838"
          borderColor="#e2e8f0"
        />
        <MetricCard
          icon={<Award size={22} color="#D4AF37" />}
          label="Jour 2 : Salon & Gala"
          value={j2Count}
          badge="Sam 28 Nov"
          badgeColor="#D4AF37"
          borderColor="#e2e8f0"
        />
        <MetricCard
          icon={<Layers size={22} color="#6366F1" />}
          label="Cumul Scans Portiques"
          value={totalScans}
          badge="FST"
          badgeColor="#6366F1"
          borderColor="#e2e8f0"
        />
      </div>

      {/* SUIVI D'ÉMARGEMENT PAR JOUR */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '24px',
        padding: '30px',
        boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></span>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, textTransform: 'uppercase', color: '#041f1c', fontFamily: 'Montserrat, sans-serif', letterSpacing: '0.5px' }}>
                Contrôle des Accès Portiques • FST de Mohammedia
              </h3>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              Monitoring du flux physique des délégations et participants en temps réel
            </p>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, padding: '6px 14px', borderRadius: '50px', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0' }}>
            Portiques Opérationnels
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px' }}>
          {/* Jour 1 Card */}
          <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#0B4F48', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                JOUR 1 • VENDREDI 27 NOVEMBRE
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>3 Panels & Challenge</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>{j1Count}</span>
              <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>/ {totalAccredites} accrédités</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '50px', overflow: 'hidden' }}>
              <div style={{ width: `${totalAccredites > 0 ? (j1Count / totalAccredites) * 100 : 0}%`, height: '100%', background: '#0B4F48', borderRadius: '50px', transition: 'width 0.6s ease' }}></div>
            </div>
          </div>

          {/* Jour 2 Card */}
          <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#E27838', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                JOUR 2 • SAMEDI 28 NOVEMBRE
              </span>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>Salon B2B & Soirée Gala</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>{j2Count}</span>
              <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>/ {totalAccredites} accrédités</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '50px', overflow: 'hidden' }}>
              <div style={{ width: `${totalAccredites > 0 ? (j2Count / totalAccredites) * 100 : 0}%`, height: '100%', background: '#E27838', borderRadius: '50px', transition: 'width 0.6s ease' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* CHARTS & ACTIONS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '25px', marginBottom: '30px' }}>
        {/* CHART 1 */}
        <WhiteCard title="RÉPARTITION PAR CATÉGORIE DE BADGE">
          <div style={{ height: '250px', position: 'relative' }}>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                    {categoryData.map((entry, idx) => {
                      const info = getCategoryInfo(entry.name);
                      return <Cell key={`cell-${idx}`} fill={info.badgeColor || COLORS[idx % COLORS.length]} />;
                    })}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#041f1c', border: '1px solid #0B4F48', borderRadius: '12px', color: '#fff', fontSize: '0.8rem', fontWeight: 700 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                Aucune donnée d'accréditation enregistrée
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '15px', justifyContent: 'center' }}>
            {categoryData.map((cat, idx) => {
              const info = getCategoryInfo(cat.name);
              return (
                <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: info.badgeColor || COLORS[idx % COLORS.length] }}></span>
                  <span>{cat.name} ({cat.value})</span>
                </div>
              );
            })}
          </div>
        </WhiteCard>

        {/* CHART 2 */}
        <WhiteCard title="CHOIX DES TABLES RONDES (HORIZON SIMANDOU)">
          <div style={{ height: '250px', position: 'relative' }}>
            {roundTableData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={roundTableData} innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                    {roundTableData.map((_, idx) => (
                      <Cell key={`cell-rt-${idx}`} fill={COLORS[(idx + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#041f1c', border: '1px solid #0B4F48', borderRadius: '12px', color: '#fff', fontSize: '0.8rem', fontWeight: 700 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                Aucun panel encore sélectionné
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '15px', justifyContent: 'center' }}>
            {roundTableData.map((rt, idx) => (
              <div key={rt.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: COLORS[(idx + 2) % COLORS.length] }}></span>
                <span>{rt.name} ({rt.value})</span>
              </div>
            ))}
          </div>
        </WhiteCard>

        {/* GLOBAL ACTIONS */}
        <WhiteCard title="ACTIONS STRATÉGIQUES">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%', justifyContent: 'center' }}>
            <button
              onClick={handleExportCSV}
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: '16px',
                fontWeight: 800,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: '#0B4F48',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(11, 79, 72, 0.25)',
                transition: 'all 0.2s ease'
              }}
            >
              <Download size={18} /> EXPORTER REGISTRE EXCEL (.CSV)
            </button>

            <button
              onClick={downloadPDFReport}
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: '16px',
                fontWeight: 800,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                background: '#f8fafc',
                color: '#041f1c',
                border: '1.5px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <FileText size={18} color="#E27838" /> GÉNÉRER RAPPORT EXÉCUTIF PDF
            </button>

            <div style={{ margin: '10px 0 4px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={13} color="#E27838" /> DIFFUSION PROTOCOLAIRE (ORDRE CHRONOLOGIQUE)
              </div>
            </div>

            {/* 1. J-1 : PROGRAMME & RAPPEL */}
            <button
              onClick={() => {
                setConfirmBroadcast({
                  type: 'program',
                  title: 'Diffuser le Programme Officiel (J-1)',
                  message: "Confirmez-vous la diffusion du programme officiel et du rappel protocolaire à l'ensemble des participants enregistrés ?"
                });
              }}
              disabled={broadcasting !== null}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '14px',
                fontWeight: 800,
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                background: '#FEF9C3',
                color: '#854D0E',
                border: '1.5px solid #FDE047',
                cursor: broadcasting ? 'wait' : 'pointer',
                opacity: broadcasting && broadcasting !== 'program' ? 0.6 : 1,
                transition: 'all 0.2s ease'
              }}
            >
              {broadcasting === 'program' ? (
                <>
                  <Loader2 size={16} className="animate-spin" color="#854D0E" />
                  <span>DIFFUSION EN COURS...</span>
                </>
              ) : (
                <>
                  <Mail size={16} color="#854D0E" />
                  <span>1. DIFFUSER PROGRAMME &amp; RAPPEL (J-1)</span>
                </>
              )}
            </button>

            {/* 2. JOUR J : OUVERTURE DES ACCÈS */}
            <button
              onClick={() => {
                setConfirmBroadcast({
                  type: 'jourj',
                  title: "Notification d'Ouverture des Accès (Jour J)",
                  message: "Confirmez-vous l'envoi de la notification d'ouverture des portiques et des accès Jour J à l'ensemble des inscrits ?"
                });
              }}
              disabled={broadcasting !== null}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '14px',
                fontWeight: 800,
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                background: '#ECFDF5',
                color: '#065F46',
                border: '1.5px solid #A7F3D0',
                cursor: broadcasting ? 'wait' : 'pointer',
                opacity: broadcasting && broadcasting !== 'jourj' ? 0.6 : 1,
                transition: 'all 0.2s ease'
              }}
            >
              {broadcasting === 'jourj' ? (
                <>
                  <Loader2 size={16} className="animate-spin" color="#065F46" />
                  <span>NOTIFICATION EN COURS...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} color="#065F46" />
                  <span>2. NOTIFIER L'OUVERTURE DES ACCÈS (JOUR J)</span>
                </>
              )}
            </button>

            {/* 3. POST-SOMMET : ACTES & REMERCIEMENTS (LE DERNIER MAIL) */}
            <button
              onClick={() => {
                setConfirmBroadcast({
                  type: 'feedback',
                  title: 'Diffuser les Actes & Remerciements',
                  message: "Confirmez-vous la diffusion officielle du livre blanc, des synthèses et des remerciements aux participants ?"
                });
              }}
              disabled={broadcasting !== null}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '14px',
                fontWeight: 800,
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                background: '#041f1c',
                color: '#fff',
                border: 'none',
                cursor: broadcasting ? 'wait' : 'pointer',
                opacity: broadcasting && broadcasting !== 'feedback' ? 0.6 : 1,
                boxShadow: '0 4px 15px rgba(4, 31, 28, 0.2)',
                transition: 'all 0.2s ease'
              }}
            >
              {broadcasting === 'feedback' ? (
                <>
                  <Loader2 size={16} className="animate-spin" color="#E27838" />
                  <span>DIFFUSION EN COURS...</span>
                </>
              ) : (
                <>
                  <Mail size={16} color="#E27838" />
                  <span>3. DIFFUSER LES ACTES &amp; REMERCIEMENTS</span>
                </>
              )}
            </button>

            <div style={{ marginTop: '10px', padding: '12px', borderRadius: '12px', background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: '0.75rem', color: '#065f46', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} color="#0B4F48" />
              <span>Accréditations 100% gratuites sous le haut patronage de l'ASEGUIM.</span>
            </div>
          </div>
        </WhiteCard>
      </div>
    </div>
  );

  const renderParticipantsList = () => {
    const categories = [
      { id: 'all', label: 'Toutes Catégories' },
      { id: 'participant', label: 'Participants Officiels' },
      { id: 'vip', label: 'VIP & Invités d\'Honneur' },
      { id: 'intervenant', label: 'Intervenants & Panélistes' },
      { id: 'entreprise', label: 'Entreprises & Sponsors' },
      { id: 'pitch', label: 'Pitch Challenge' },
      { id: 'presse', label: 'Presse & Médias' },
      { id: 'staff', label: 'Organisation & Staff' }
    ];

    return (
      <div style={{ animation: 'fadeIn 0.35s ease-out' }}>
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '24px',
          boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
          overflow: 'hidden'
        }}>
          {/* SEARCH & FILTERS HEADER */}
          <div style={{ padding: '20px clamp(14px, 3vw, 25px)', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontWeight: 900, textTransform: 'uppercase', fontSize: '1.2rem', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                  Registre des Accrédités ({filteredParticipants.length})
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  Contrôle des accréditations officielles pour l'accès aux salles de la FST de Mohammedia
                </p>
              </div>

              {/* SEARCH INPUT */}
              <div style={{ position: 'relative', width: '340px', maxWidth: '100%' }}>
                <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Nom, email, délégation, tél..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 45px',
                    borderRadius: '14px',
                    border: '1.5px solid #e2e8f0',
                    outline: 'none',
                    fontSize: '0.85rem',
                    background: '#f8fafc',
                    color: '#041f1c',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* FILTER PILLS */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div
                className="no-scrollbar"
                style={{
                  display: 'flex',
                  gap: '8px',
                  overflowX: 'auto',
                  paddingBottom: '4px',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch',
                  maxWidth: '100%'
                }}
              >
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryFilter(cat.id)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '50px',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      border: categoryFilter === cat.id ? '1px solid #0B4F48' : '1px solid #e2e8f0',
                      background: categoryFilter === cat.id ? '#0B4F48' : '#f8fafc',
                      color: categoryFilter === cat.id ? '#ffffff' : '#475569',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div
                className="no-scrollbar"
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  overflowX: 'auto',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch',
                  maxWidth: '100%',
                  paddingBottom: '2px'
                }}
              >
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  Émargement :
                </span>
                {['all', 'present', 'absent'].map(st => (
                  <button
                    key={st}
                    onClick={() => setPresenceFilter(st)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '50px',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      border: presenceFilter === st ? '1.5px solid #E27838' : '1px solid #e2e8f0',
                      background: presenceFilter === st ? '#fff7ed' : '#ffffff',
                      color: presenceFilter === st ? '#c2410c' : '#64748b',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {st === 'all' ? 'TOUS' : st === 'present' ? 'PRÉSENT' : 'NON ÉMARGÉ'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* MOBILE VIEW TOGGLE: Cards vs Table (hidden on PC) */}
          <div className="flex md:hidden flex-col gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200/70">
            <div className="grid grid-cols-2 p-1.5 bg-slate-200/80 rounded-2xl gap-2">
              <button
                type="button"
                onClick={() => setMobileViewMode('cards')}
                className={`py-3.5 px-4 rounded-xl text-sm sm:text-base font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${mobileViewMode === 'cards'
                  ? 'bg-[#0B4F48] text-white shadow-md shadow-emerald-950/20'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
                  }`}
              >
                <Layers size={18} />
                <span>Vue Cartes</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-black leading-none ${mobileViewMode === 'cards' ? 'bg-white/20 text-white' : 'bg-slate-300 text-slate-800'
                  }`}>
                  {filteredParticipants.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMobileViewMode('table')}
                className={`py-3.5 px-4 rounded-xl text-sm sm:text-base font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${mobileViewMode === 'table'
                  ? 'bg-[#0B4F48] text-white shadow-md shadow-emerald-950/20'
                  : 'text-slate-700 hover:text-slate-900 hover:bg-white/50'
                  }`}
              >
                <FileText size={18} />
                <span>Vue Tableau</span>
              </button>
            </div>
          </div>

          {/* TABLE (visible on PC always; on mobile when mobileViewMode === 'table') */}
          <div
            className={mobileViewMode === 'table' ? 'block' : 'hidden md:block'}
            style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}
          >
            {/* MOBILE HORIZONTAL SCROLL HINT */}
            <div className="flex md:hidden items-center justify-between px-4 py-2 bg-emerald-50/60 border-b border-emerald-100/70 text-[11px] text-emerald-800 font-semibold">
              <span>↔ Glissez vers la droite pour voir toutes les colonnes</span>
            </div>
            <table style={{ width: '100%', minWidth: '850px', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <tr style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <th style={{ padding: '18px 25px' }}>PARTICIPANT & DÉLÉGATION</th>
                  <th style={{ padding: '18px' }}>COORDONNÉES</th>
                  <th style={{ padding: '18px' }}>FORMULE ACCRÉDITATION</th>
                  <th style={{ padding: '18px' }}>SESSIONS RÉSERVÉES</th>
                  <th style={{ padding: '18px' }}>STATUT ÉMARGEMENT</th>
                  <th style={{ padding: '18px 25px', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.length > 0 ? (
                  filteredParticipants.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s ease' }}>
                      <td style={{ padding: '18px 25px' }}>
                        <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.95rem' }}>
                          {p.nom} {p.prenom}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px', fontWeight: 600 }}>
                          {p.poste ? `${p.poste} • ` : ''}{p.entreprise || 'Délégation Officielle / Indépendant'}
                        </div>
                      </td>

                      <td style={{ padding: '18px' }}>
                        <div style={{ fontSize: '0.8rem', color: '#1e293b', fontWeight: 600 }}>{p.email}</div>
                        <div style={{ fontSize: '0.75rem', color: '#0B4F48', fontWeight: 700, marginTop: '2px' }}>
                          {p.telephone || '---'}
                        </div>
                      </td>

                      <td style={{ padding: '18px' }}>
                        {(() => {
                          const catInfo = getCategoryInfo(p.categorieBadge);
                          return (
                            <span style={{
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              padding: '5px 12px',
                              borderRadius: '50px',
                              display: 'inline-block',
                              border: `1px solid ${catInfo.border}`,
                              background: catInfo.bg,
                              color: catInfo.color
                            }}>
                              {p.categorieBadge || catInfo.id}
                            </span>
                          );
                        })()}
                      </td>

                      <td style={{ padding: '18px', maxWidth: '240px' }}>
                        {p.roundTable ? (
                          <div style={{ fontSize: '0.75rem', color: '#0B4F48', fontWeight: 700, lineHeight: 1.3 }}>
                            {p.roundTable.split(' | ').map((t, idx) => (
                              <div key={idx} style={{ marginBottom: '2px' }}>• {t.split(' (')[0]}</div>
                            ))}
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>Toutes sessions</span>
                        )}
                      </td>

                      <td style={{ padding: '18px' }}>
                        <button
                          onClick={() => handleStatusUpdate(p.id, p.isCheckedIn ? 'absent' : 'confirmed')}
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 900,
                            padding: '6px 14px',
                            borderRadius: '50px',
                            border: '1px solid',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: p.isCheckedIn ? '#ecfdf5' : '#f8fafc',
                            borderColor: p.isCheckedIn ? '#a7f3d0' : '#e2e8f0',
                            color: p.isCheckedIn ? '#065f46' : '#64748b'
                          }}
                          title="Cliquer pour basculer la présence"
                        >
                          {p.isCheckedIn ? <CheckCircle2 size={14} color="#065f46" /> : <Clock size={14} color="#94a3b8" />}
                          {p.isCheckedIn ? 'ÉMARGÉ' : 'EN ATTENTE'}
                        </button>
                      </td>

                      <td style={{ padding: '18px 25px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                          <button
                            onClick={() => {
                              setSelectedParticipant(p);
                              setShowBadgeModal(true);
                            }}
                            style={{
                              background: '#f8fafc',
                              color: '#041f1c',
                              border: '1px solid #e2e8f0',
                              padding: '8px 12px',
                              borderRadius: '10px',
                              fontWeight: 800,
                              fontSize: '0.75rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                            title="Aperçu du Badge GITEX"
                          >
                            <QrCode size={14} color="#E27838" /> BADGE
                          </button>

                          <button
                            onClick={() => handleResendBadge(p)}
                            disabled={sendingEmailId === p.id}
                            style={{
                              background: '#0B4F48',
                              color: '#ffffff',
                              border: 'none',
                              padding: '8px 12px',
                              borderRadius: '10px',
                              fontWeight: 800,
                              fontSize: '0.75rem',
                              cursor: sendingEmailId === p.id ? 'wait' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              opacity: sendingEmailId === p.id ? 0.75 : 1,
                              transition: 'all 0.2s ease',
                              minWidth: '38px',
                              minHeight: '34px'
                            }}
                            title="Renvoyer le Badge par Email"
                          >
                            {sendingEmailId === p.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Mail size={14} />
                            )}
                          </button>

                          <button
                            onClick={() => {
                              setSelectedParticipant(p);
                              const info = getCategoryInfo(p.categorieBadge);
                              setEditCategory(p.categorieBadge || info.id);
                              setShowEditModal(true);
                            }}
                            style={{
                              background: '#f1f5f9',
                              color: '#475569',
                              border: 'none',
                              padding: '8px 10px',
                              borderRadius: '10px',
                              cursor: 'pointer'
                            }}
                            title="Modifier les informations"
                          >
                            <Edit size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
                      <AlertCircle size={32} color="#94a3b8" style={{ marginBottom: '10px' }} />
                      <div style={{ fontWeight: 800, fontSize: '1rem', color: '#041f1c' }}>Aucun participant trouvé</div>
                      <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>Modifiez vos critères de recherche ou de filtre.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}
          <div
            className={mobileViewMode === 'cards' ? 'block md:hidden' : 'hidden md:hidden'}
            style={{ padding: '16px clamp(12px, 3vw, 20px)' }}
          >
            {filteredParticipants.length === 0 ? (
              <div style={{
                padding: '45px 20px',
                textAlign: 'center',
                background: '#f8fafc',
                borderRadius: '18px',
                border: '1.5px dashed #cbd5e1',
                margin: '6px 0'
              }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  background: '#ecfdf5',
                  color: '#0B4F48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px'
                }}>
                  <AlertCircle size={24} />
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                  Aucun participant trouvé
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  Modifiez vos critères de recherche ou de filtre.
                </p>
              </div>
            ) : (
              filteredParticipants.map(p => (
                <div key={p.id} style={{ background: '#f8fafc', padding: '18px 16px', borderRadius: '18px', marginBottom: '15px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 900, padding: '4px 12px', borderRadius: '50px', background: '#0B4F48', color: '#ffffff' }}>
                      {p.categorieBadge || 'Participant'}
                    </span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 900, color: p.isCheckedIn ? '#065f46' : '#64748b' }}>
                      {p.isCheckedIn ? '● PRÉSENT' : '○ EN ATTENTE'}
                    </span>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#041f1c', marginBottom: '4px' }}>
                    {p.nom} {p.prenom}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '12px' }}>
                    {p.entreprise || 'Délégation'} • {p.email} • {p.telephone}
                  </div>
                  {p.roundTable && (
                    <div style={{ fontSize: '0.75rem', color: '#0B4F48', background: '#ecfdf5', padding: '8px 12px', borderRadius: '10px', marginBottom: '15px' }}>
                      📌 {p.roundTable}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => { setSelectedParticipant(p); setShowBadgeModal(true); }}
                      style={{ flex: 1, padding: '10px', borderRadius: '10px', background: '#ffffff', border: '1px solid #e2e8f0', fontWeight: 800, fontSize: '0.75rem', color: '#041f1c', cursor: 'pointer' }}
                    >
                      VOIR BADGE
                    </button>
                    <button
                      onClick={() => handleResendBadge(p)}
                      disabled={sendingEmailId === p.id}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '10px',
                        background: '#0B4F48',
                        color: '#ffffff',
                        border: 'none',
                        fontWeight: 800,
                        fontSize: '0.75rem',
                        cursor: sendingEmailId === p.id ? 'wait' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        opacity: sendingEmailId === p.id ? 0.75 : 1,
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {sendingEmailId === p.id ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>ENVOI...</span>
                        </>
                      ) : (
                        <>
                          <Mail size={13} />
                          <span>RENVOYER EMAIL</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedParticipant(p);
                        const info = getCategoryInfo(p.categorieBadge);
                        setEditCategory(p.categorieBadge || info.id);
                        setShowEditModal(true);
                      }}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: '#f1f5f9',
                        color: '#475569',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Modifier les informations"
                    >
                      <Edit size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  // GITEX BADGE MODAL
  const renderBadgeModal = () => {
    if (!showBadgeModal || !selectedParticipant) return null;
    const p = selectedParticipant;
    const catInfo = getCategoryInfo(p.categorieBadge);
    const cat = catInfo.short || p.categorieBadge || 'PARTICIPANT';
    const qrData = p.qrCodeToken || `ASG26-${p.id}`;

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(4, 31, 28, 0.75)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', width: '100%', maxWidth: '420px', borderRadius: '28px', padding: '25px', boxShadow: '0 25px 60px rgba(0,0,0,0.25)', position: 'relative', animation: 'fadeInUp 0.3s ease-out' }}>
          <button
            onClick={() => setShowBadgeModal(false)}
            style={{ position: 'absolute', top: '15px', right: '15px', background: '#f1f5f9', border: 'none', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} color="#64748b" />
          </button>

          <h3 style={{ margin: '0 0 15px', fontSize: '1rem', fontWeight: 900, textTransform: 'uppercase', color: '#041f1c', textAlign: 'center', letterSpacing: '0.5px' }}>
            Aperçu Badge Officiel GITEX
          </h3>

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

            <div style={{ padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
              <img src="/aseguim_logo.jpeg" alt="ASEGUIM" style={{ height: '36px', width: '36px', objectFit: 'contain', borderRadius: '8px' }} />
              <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#041f1c', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                48H ASEGUIM 2026
              </div>
              <img src="/branding_guinee.jpg" alt="Branding Guinée" style={{ height: '30px', objectFit: 'contain', borderRadius: '4px' }} />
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
              {cat}
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                {p.prenom} {p.nom}
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#E27838', marginTop: '4px' }}>
                {p.entreprise || "Délégation d'Honneur"}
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

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              onClick={() => window.print()}
              style={{ flex: 1, padding: '14px', borderRadius: '14px', background: '#0B4F48', color: 'white', border: 'none', fontWeight: 900, fontSize: '0.85rem', cursor: 'pointer' }}
            >
              IMPRIMER BADGE
            </button>
            <button
              onClick={() => setShowBadgeModal(false)}
              style={{ flex: 1, padding: '14px', borderRadius: '14px', background: '#f1f5f9', color: '#475569', border: 'none', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}
            >
              FERMER
            </button>
          </div>
        </div>
      </div>
    );
  };

  // PDF REPORT
  const renderPDFReport = () => (
    <PDFReportTemplate
      participants={participants}
      totalAccredites={totalAccredites}
      j1Count={j1Count}
      j2Count={j2Count}
      totalPresents={totalPresents}
      tauxPresence={tauxPresence}
    />
  );

  return (
    <>
      {notify.message && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10000,
          background: notify.type === 'success' ? '#10b981' : '#ef4444',
          color: 'white',
          padding: '12px 30px',
          borderRadius: '50px',
          fontWeight: 800,
          fontSize: '0.85rem',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          {notify.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{notify.message}</span>
        </div>
      )}

      <div style={{
        background: '#f8fafc',
        minHeight: '100vh',
        color: '#041f1c',
        fontFamily: 'Inter, sans-serif',
        width: '100%'
      }}>
        {/* EXECUTIVE WHITE/LIGHT NAVBAR */}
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
            className="w-full flex justify-between items-center h-full px-4 sm:px-6"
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
                  ADMIN<span className="text-[#E27838]">PORTAL</span>
                </span>
                <span className="hidden sm:block text-[10px] text-slate-500 tracking-wider">
                  48H ASEGUIM MOHAMMÉDIA 2026
                </span>
              </div>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden md:flex items-center gap-2.5">
              <button
                onClick={() => navigate('/staff/dashboard')}
                style={{
                  padding: '9px 18px',
                  borderRadius: '50px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  color: '#0B4F48',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <QrCode size={14} color="#E27838" /> VUE STAFF SCANNER
              </button>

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
                ADMIN
              </span>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-800 transition-colors border border-slate-200 cursor-pointer"
                aria-label="Menu Mobile Admin"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </nav>

        {/* MOBILE ADMIN MENU PLEIN ÉCRAN (Style exact Header / Simandou Summit) */}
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

                {/* Statistiques & Émargement */}
                <div
                  onClick={() => { setActiveTab('stats'); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                >
                  <span className={`text-[17px] font-medium tracking-wide ${activeTab === 'stats' ? 'text-emerald-400 font-semibold' : ''}`}>
                    Statistiques &amp; Émargement
                  </span>
                  {activeTab === 'stats' && (
                    <div className="w-7 h-7 rounded-full bg-[#0B7A6A] flex items-center justify-center text-white shrink-0">
                      <Check size={15} />
                    </div>
                  )}
                </div>

                {/* Registre des Accréditations */}
                <div
                  onClick={() => { setActiveTab('participants'); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                >
                  <span className={`text-[17px] font-medium tracking-wide ${activeTab === 'participants' ? 'text-emerald-400 font-semibold' : ''}`}>
                    Registre des Accréditations
                  </span>
                  {activeTab === 'participants' && (
                    <div className="w-7 h-7 rounded-full bg-[#0B7A6A] flex items-center justify-center text-white shrink-0">
                      <Check size={15} />
                    </div>
                  )}
                </div>

                {/* Équipe Staff & Portiques */}
                <div
                  onClick={() => { setActiveTab('staff'); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                >
                  <span className={`text-[17px] font-medium tracking-wide ${activeTab === 'staff' ? 'text-emerald-400 font-semibold' : ''}`}>
                    Équipe Staff &amp; Portiques
                  </span>
                  {activeTab === 'staff' && (
                    <div className="w-7 h-7 rounded-full bg-[#0B7A6A] flex items-center justify-center text-white shrink-0">
                      <Check size={15} />
                    </div>
                  )}
                </div>

                {/* Administrateurs */}
                <div
                  onClick={() => { setActiveTab('admins'); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center justify-between py-5 border-b border-white/10 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                >
                  <span className={`text-[17px] font-medium tracking-wide ${activeTab === 'admins' ? 'text-emerald-400 font-semibold' : ''}`}>
                    Administrateurs
                  </span>
                  {activeTab === 'admins' && (
                    <div className="w-7 h-7 rounded-full bg-[#0B7A6A] flex items-center justify-center text-white shrink-0">
                      <Check size={15} />
                    </div>
                  )}
                </div>

              </nav>

              {/* Boutons d'Action au bas du menu (Style exact capture) */}
              <div className="mt-auto pt-4 pb-16 sm:pb-20 flex flex-col gap-3">
                <button
                  onClick={() => { setMobileMenuOpen(false); navigate('/staff/dashboard'); }}
                  className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0B4F48] to-[#0E6A60] hover:brightness-110 active:scale-[0.99] text-white font-bold text-base tracking-wide shadow-lg shadow-emerald-950/40 border border-emerald-400/30 transition-all text-decoration-none cursor-pointer"
                >
                  <span>Vue Staff Scanner</span>
                </button>

                <button
                  onClick={() => { setMobileMenuOpen(false); setShowModal(true); }}
                  className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] active:scale-[0.99] text-white/90 hover:text-white font-semibold text-base tracking-wide border border-white/20 transition-all text-decoration-none cursor-pointer"
                >
                  <span>Envoyer identifiants équipe</span>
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

        {/* MAIN BODY */}
        <div
          className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 pb-16"
          style={{
            maxWidth: '1440px',
            width: '100%',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingTop: 'clamp(100px, 14vw, 130px)',
            paddingLeft: 'clamp(16px, 4vw, 32px)',
            paddingRight: 'clamp(16px, 4vw, 32px)',
            boxSizing: 'border-box'
          }}
        >
          {/* HEADER TITLE */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '35px', flexWrap: 'wrap', gap: '15px', paddingTop: '16px', scrollMarginTop: '110px' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 14px', borderRadius: '50px', background: '#ecfdf5', color: '#065f46', fontSize: '0.75rem', fontWeight: 800, marginBottom: '10px', border: '1px solid #a7f3d0' }}>
                <Sparkles size={14} color="#0B4F48" /> Direction Exécutive & Haut Patronage
              </div>
              <h1 style={{ fontFamily: 'Syne, Montserrat, sans-serif', fontWeight: 900, fontSize: 'clamp(1.6rem, 5vw, 2.4rem)', margin: 0, textTransform: 'uppercase', color: '#041f1c', letterSpacing: '-0.5px', wordBreak: 'break-word', lineHeight: 1.2 }}>
                Tableau de <span style={{ color: '#E27838' }}>Bord</span>
              </h1>
              <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
                Connecté : <b>{user?.nom || user?.email || 'Administrateur ASEGUIM'}</b> ({user?.isSuperAdmin ? 'Super Administrateur' : 'Admin'})
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              style={{
                background: '#0B4F48',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '16px',
                fontWeight: 800,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 15px rgba(11, 79, 72, 0.25)'
              }}
            >
              <Send size={16} /> ENVOYER IDENTIFIANTS ÉQUIPE
            </button>
          </div>

          {/* DESKTOP TABS (Caché sur mobile car accessible via le menu burger) */}
          <div className="hidden md:flex gap-2 sm:gap-2.5 mb-8 overflow-x-auto pb-2 scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 22px',
                  background: activeTab === tab.id ? '#0B4F48' : '#ffffff',
                  color: activeTab === tab.id ? '#ffffff' : '#475569',
                  border: activeTab === tab.id ? '1px solid #0B4F48' : '1px solid #e2e8f0',
                  borderRadius: '50px',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  boxShadow: activeTab === tab.id ? '0 4px 15px rgba(11, 79, 72, 0.2)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENTS */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '100px 0' }}>
              <img src="/aseguim_logo.jpeg" alt="Loading" className="rotating-logo" style={{ height: '70px', width: '70px', borderRadius: '16px', marginBottom: '20px' }} />
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', letterSpacing: '1px' }}>
                CHARGEMENT DU PORTAIL DIRECTION...
              </div>
            </div>
          ) : (
            <div>
              {activeTab === 'stats' && renderStats()}
              {activeTab === 'participants' && renderParticipantsList()}

              {/* STAFF TAB */}
              {activeTab === 'staff' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', animation: 'fadeIn 0.35s ease-out' }}>
                  <div style={{
                    background: '#ffffff',
                    padding: 'clamp(18px, 4vw, 30px)',
                    borderRadius: '24px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                    overflow: 'hidden'
                  }}>
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                        <h2 style={{ margin: 0, fontWeight: 900, fontSize: 'clamp(1.05rem, 3.5vw, 1.25rem)', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                          Équipe Staff &amp; Portiques d'Accès
                        </h2>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, padding: '4px 12px', borderRadius: '50px', background: '#ecfdf5', color: '#0B4F48', border: '1px solid #a7f3d0', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          {staffList.length} Opérateur{staffList.length > 1 ? 's' : ''}
                        </span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.4 }}>
                        Gestion des opérateurs habilités à scanner les badges QR Code et valider les accès aux portiques de la FST de Mohammedia.
                      </p>
                    </div>

                    <button
                      onClick={() => setUserAccountModal({ isOpen: true, mode: 'create_staff', data: null })}
                      className="w-full sm:w-auto justify-center"
                      style={{
                        padding: '12px 22px',
                        borderRadius: '14px',
                        background: '#0B4F48',
                        color: 'white',
                        border: 'none',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 15px rgba(11, 79, 72, 0.25)',
                        transition: 'transform 0.15s'
                      }}
                    >
                      <UserPlus size={16} /> AJOUTER UN AGENT STAFF
                    </button>
                  </div>

                  <WhiteCard title={`Agents Portiques Enregistrés (${staffList.length})`}>
                    {/* DESKTOP TABLE (UNTOUCHED ON PC) */}
                    <div className="hidden md:block" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '6px' }}>
                      <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <tr style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            <th style={{ padding: '14px 16px' }}>AGENT STAFF</th>
                            <th style={{ padding: '14px 16px' }}>EMAIL DE CONNEXION</th>
                            <th style={{ padding: '14px 16px' }}>RÔLE &amp; ACCÈS</th>
                            <th style={{ padding: '14px 16px' }}>ENREGISTRÉ LE</th>
                            <th style={{ padding: '14px 16px', textAlign: 'right' }}>ACTIONS DE GESTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staffList.length === 0 ? (
                            <tr>
                              <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                                Aucun agent staff enregistré pour le moment. Cliquez sur "Ajouter un agent staff".
                              </td>
                            </tr>
                          ) : (
                            staffList.map(s => {
                              const initials = (s.name || 'Staff').substring(0, 2).toUpperCase();
                              return (
                                <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                      <div style={{
                                        width: '38px',
                                        height: '38px',
                                        borderRadius: '10px',
                                        background: '#0B4F48',
                                        color: '#ffffff',
                                        fontWeight: 900,
                                        fontSize: '0.85rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                      }}>
                                        {initials}
                                      </div>
                                      <div>
                                        <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.92rem' }}>
                                          {s.name}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                          ID: #{s.id} • Opérateur Portique
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600 }}>
                                        {s.email}
                                      </span>
                                      <button
                                        onClick={() => {
                                          navigator.clipboard.writeText(s.email);
                                          showNotify('success', 'Email copié dans le presse-papier !');
                                        }}
                                        title="Copier l'email"
                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
                                      >
                                        <Copy size={13} />
                                      </button>
                                    </div>
                                  </td>

                                  <td style={{ padding: '14px 16px' }}>
                                    <span style={{
                                      fontSize: '0.7rem',
                                      fontWeight: 800,
                                      padding: '4px 10px',
                                      borderRadius: '50px',
                                      background: '#ecfdf5',
                                      color: '#065f46',
                                      border: '1px solid #a7f3d0',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '5px'
                                    }}>
                                      <QrCode size={12} /> SCANNER EN DIRECT
                                    </span>
                                  </td>

                                  <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: '#64748b' }}>
                                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                  </td>

                                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                      <button
                                        onClick={() => setUserAccountModal({ isOpen: true, mode: 'edit_staff', data: s })}
                                        title="Modifier les coordonnées du staff"
                                        style={{
                                          background: '#f0fdf4',
                                          color: '#166534',
                                          border: '1px solid #bbf7d0',
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          fontWeight: 800,
                                          fontSize: '0.72rem',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <Edit size={13} /> MODIFIER
                                      </button>

                                      <button
                                        onClick={() => setShowResetPwdModal({ id: s.id, name: s.name, role: 'staff' })}
                                        title="Réinitialiser le mot de passe"
                                        style={{
                                          background: '#fef3c7',
                                          color: '#92400e',
                                          border: '1px solid #fde68a',
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          fontWeight: 800,
                                          fontSize: '0.72rem',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <KeyRound size={13} /> MDP
                                      </button>

                                      <button
                                        onClick={() => setConfirmDelete({ type: 'staff', id: s.id, name: s.name, email: s.email })}
                                        title="Supprimer ce compte"
                                        style={{
                                          color: '#ef4444',
                                          background: '#fef2f2',
                                          border: '1px solid #fecaca',
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          cursor: 'pointer',
                                          fontWeight: 800,
                                          fontSize: '0.72rem',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <Trash2 size={13} /> SUPPRIMER
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* MOBILE VIEW (CARDS & RESPONSIVE EMPTY STATE) */}
                    <div className="block md:hidden">
                      {staffList.length === 0 ? (
                        <div style={{
                          padding: '36px 16px',
                          textAlign: 'center',
                          background: '#f8fafc',
                          borderRadius: '16px',
                          border: '1.5px dashed #cbd5e1',
                          margin: '4px 0'
                        }}>
                          <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '14px',
                            background: '#ecfdf5',
                            color: '#0B4F48',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 12px'
                          }}>
                            <UserPlus size={22} />
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                            Aucun agent staff enregistré
                          </div>
                          <p style={{ margin: '6px auto 16px', fontSize: '0.8rem', color: '#64748b', maxWidth: '280px', lineHeight: 1.4 }}>
                            Ajoutez des membres de votre équipe pour leur confier le contrôle des portiques d'accès.
                          </p>
                          <button
                            type="button"
                            onClick={() => setUserAccountModal({ isOpen: true, mode: 'create_staff', data: null })}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '7px',
                              padding: '10px 18px',
                              borderRadius: '12px',
                              background: '#0B4F48',
                              color: '#ffffff',
                              fontWeight: 800,
                              fontSize: '0.78rem',
                              border: 'none',
                              cursor: 'pointer',
                              boxShadow: '0 4px 12px rgba(11,79,72,0.2)'
                            }}
                          >
                            <UserPlus size={15} /> Ajouter un premier agent
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {staffList.map(s => {
                            const initials = (s.name || 'Staff').substring(0, 2).toUpperCase();
                            return (
                              <div
                                key={s.id}
                                style={{
                                  background: '#f8fafc',
                                  padding: '16px',
                                  borderRadius: '16px',
                                  border: '1px solid #e2e8f0',
                                  boxShadow: '0 2px 6px -2px rgba(0,0,0,0.03)'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                    <div style={{
                                      width: '38px',
                                      height: '38px',
                                      borderRadius: '10px',
                                      background: '#0B4F48',
                                      color: '#ffffff',
                                      fontWeight: 900,
                                      fontSize: '0.85rem',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0
                                    }}>
                                      {initials}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.92rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {s.name}
                                      </div>
                                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                        ID: #{s.id} • Opérateur Portique
                                      </div>
                                    </div>
                                  </div>
                                  <span style={{
                                    fontSize: '0.68rem',
                                    fontWeight: 800,
                                    padding: '3px 8px',
                                    borderRadius: '50px',
                                    background: '#ecfdf5',
                                    color: '#065f46',
                                    border: '1px solid #a7f3d0',
                                    whiteSpace: 'nowrap',
                                    flexShrink: 0,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}>
                                    <QrCode size={11} /> SCANNER
                                  </span>
                                </div>

                                <div style={{
                                  background: '#ffffff',
                                  padding: '10px 12px',
                                  borderRadius: '10px',
                                  border: '1px solid #e2e8f0',
                                  marginBottom: '12px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '4px'
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#1e293b', fontWeight: 600, wordBreak: 'break-all' }}>
                                      {s.email}
                                    </span>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(s.email);
                                        showNotify('success', 'Email copié dans le presse-papier !');
                                      }}
                                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
                                      title="Copier l'email"
                                    >
                                      <Copy size={13} />
                                    </button>
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                                    Inscrit le : {s.createdAt ? new Date(s.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                  </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                                  <button
                                    onClick={() => setUserAccountModal({ isOpen: true, mode: 'edit_staff', data: s })}
                                    style={{
                                      padding: '8px 4px',
                                      borderRadius: '8px',
                                      background: '#f0fdf4',
                                      color: '#166534',
                                      border: '1px solid #bbf7d0',
                                      fontWeight: 800,
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Edit size={12} /> MODIFIER
                                  </button>
                                  <button
                                    onClick={() => setShowResetPwdModal({ id: s.id, name: s.name, role: 'staff' })}
                                    style={{
                                      padding: '8px 4px',
                                      borderRadius: '8px',
                                      background: '#fef3c7',
                                      color: '#92400e',
                                      border: '1px solid #fde68a',
                                      fontWeight: 800,
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <KeyRound size={12} /> MDP
                                  </button>
                                  <button
                                    onClick={() => setConfirmDelete({ type: 'staff', id: s.id, name: s.name, email: s.email })}
                                    style={{
                                      padding: '8px 4px',
                                      borderRadius: '8px',
                                      background: '#fef2f2',
                                      color: '#ef4444',
                                      border: '1px solid #fecaca',
                                      fontWeight: 800,
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Trash2 size={12} /> SUPPRIMER
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </WhiteCard>
                </div>
              )}

              {/* ADMINS TAB */}
              {activeTab === 'admins' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', animation: 'fadeIn 0.35s ease-out' }}>
                  <div style={{
                    background: '#ffffff',
                    padding: 'clamp(18px, 4vw, 30px)',
                    borderRadius: '24px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                    overflow: 'hidden'
                  }}>
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                        <h2 style={{ margin: 0, fontWeight: 900, fontSize: 'clamp(1.05rem, 3.5vw, 1.25rem)', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                          Administrateurs de la Plateforme
                        </h2>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, padding: '4px 12px', borderRadius: '50px', background: '#f8fafc', color: '#041f1c', border: '1px solid #cbd5e1', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          {adminsList.length} Administrateur{adminsList.length > 1 ? 's' : ''}
                        </span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.4 }}>
                        Gestion des comptes administrateurs avec accès complet au tableau de bord, exports de données et configuration du sommet.
                      </p>
                    </div>

                    <button
                      onClick={() => setUserAccountModal({ isOpen: true, mode: 'create_admin', data: null })}
                      className="w-full sm:w-auto justify-center"
                      style={{
                        padding: '12px 22px',
                        borderRadius: '14px',
                        background: '#041f1c',
                        color: 'white',
                        border: 'none',
                        fontWeight: 900,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 15px rgba(4, 31, 28, 0.25)',
                        transition: 'transform 0.15s'
                      }}
                    >
                      <UserPlus size={16} /> NOUVEL ADMINISTRATEUR
                    </button>
                  </div>

                  <WhiteCard title={`Administrateurs ASEGUIM Enregistrés (${adminsList.length})`}>
                    {/* DESKTOP TABLE (UNTOUCHED ON PC) */}
                    <div className="hidden md:block" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '6px' }}>
                      <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <tr style={{ fontSize: '0.7rem', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            <th style={{ padding: '14px 16px' }}>ADMINISTRATEUR</th>
                            <th style={{ padding: '14px 16px' }}>EMAIL ADMINISTRATIF</th>
                            <th style={{ padding: '14px 16px' }}>PRIVILÈGE</th>
                            <th style={{ padding: '14px 16px' }}>ENREGISTRÉ LE</th>
                            <th style={{ padding: '14px 16px', textAlign: 'right' }}>ACTIONS DE GESTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adminsList.length === 0 ? (
                            <tr>
                              <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                                Aucun administrateur trouvé.
                              </td>
                            </tr>
                          ) : (
                            adminsList.map(a => {
                              const initials = (a.name || a.email || 'AD').substring(0, 2).toUpperCase();
                              const isSelf = user?.id === a.id;
                              return (
                                <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                  <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                      <div style={{
                                        width: '38px',
                                        height: '38px',
                                        borderRadius: '10px',
                                        background: a.isSuperAdmin ? '#E27838' : '#041f1c',
                                        color: '#ffffff',
                                        fontWeight: 900,
                                        fontSize: '0.85rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                      }}>
                                        {initials}
                                      </div>
                                      <div>
                                        <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          {a.name || a.email}
                                          {isSelf && (
                                            <span style={{ fontSize: '0.65rem', background: '#f1f5f9', color: '#0B4F48', padding: '2px 8px', borderRadius: '50px', fontWeight: 900 }}>
                                              VOUS
                                            </span>
                                          )}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                          ID: #{a.id} • Accès Intégral Plateforme
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600 }}>
                                        {a.email}
                                      </span>
                                      <button
                                        onClick={() => {
                                          navigator.clipboard.writeText(a.email);
                                          showNotify('success', 'Email copié !');
                                        }}
                                        title="Copier l'email"
                                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
                                      >
                                        <Copy size={13} />
                                      </button>
                                    </div>
                                  </td>

                                  <td style={{ padding: '14px 16px' }}>
                                    {a.isSuperAdmin ? (
                                      <span style={{
                                        fontSize: '0.7rem',
                                        fontWeight: 900,
                                        padding: '4px 10px',
                                        borderRadius: '50px',
                                        background: '#fff7ed',
                                        color: '#c2410c',
                                        border: '1px solid #fed7aa',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                      }}>
                                        <Shield size={12} color="#E27838" /> SUPER ADMIN
                                      </span>
                                    ) : (
                                      <span style={{
                                        fontSize: '0.7rem',
                                        fontWeight: 900,
                                        padding: '4px 10px',
                                        borderRadius: '50px',
                                        background: '#ecfdf5',
                                        color: '#065f46',
                                        border: '1px solid #a7f3d0',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                      }}>
                                        <Shield size={12} color="#10b981" /> ADMINISTRATEUR
                                      </span>
                                    )}
                                  </td>

                                  <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: '#64748b' }}>
                                    {a.createdAt ? new Date(a.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                  </td>

                                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                                      <button
                                        onClick={() => setUserAccountModal({ isOpen: true, mode: 'edit_admin', data: a })}
                                        title="Modifier les coordonnées de cet administrateur"
                                        style={{
                                          background: '#f0fdf4',
                                          color: '#166534',
                                          border: '1px solid #bbf7d0',
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          fontWeight: 800,
                                          fontSize: '0.72rem',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <Edit size={13} /> MODIFIER
                                      </button>

                                      <button
                                        onClick={() => setShowResetPwdModal({ id: a.id, name: a.name || a.email, role: 'admin' })}
                                        title="Réinitialiser le mot de passe"
                                        style={{
                                          background: '#fef3c7',
                                          color: '#92400e',
                                          border: '1px solid #fde68a',
                                          padding: '7px 12px',
                                          borderRadius: '8px',
                                          fontWeight: 800,
                                          fontSize: '0.72rem',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '5px'
                                        }}
                                      >
                                        <KeyRound size={13} /> MDP
                                      </button>

                                      {!isSelf && (
                                        <button
                                          onClick={() => setConfirmDelete({ type: 'admin', id: a.id, name: a.name || a.email, email: a.email })}
                                          title="Supprimer cet administrateur"
                                          style={{
                                            color: '#ef4444',
                                            background: '#fef2f2',
                                            border: '1px solid #fecaca',
                                            padding: '7px 12px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 800,
                                            fontSize: '0.72rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                          }}
                                        >
                                          <Trash2 size={13} /> SUPPRIMER
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* MOBILE VIEW FOR ADMINS */}
                    <div className="block md:hidden">
                      {adminsList.length === 0 ? (
                        <div style={{
                          padding: '36px 16px',
                          textAlign: 'center',
                          background: '#f8fafc',
                          borderRadius: '16px',
                          border: '1.5px dashed #cbd5e1',
                          margin: '4px 0'
                        }}>
                          <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '14px',
                            background: '#f1f5f9',
                            color: '#041f1c',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 12px'
                          }}>
                            <Shield size={22} />
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                            Aucun administrateur trouvé
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {adminsList.map(a => {
                            const initials = (a.name || a.email || 'AD').substring(0, 2).toUpperCase();
                            const isSelf = user?.id === a.id;
                            return (
                              <div
                                key={a.id}
                                style={{
                                  background: '#f8fafc',
                                  padding: '16px',
                                  borderRadius: '16px',
                                  border: '1px solid #e2e8f0',
                                  boxShadow: '0 2px 6px -2px rgba(0,0,0,0.03)'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                    <div style={{
                                      width: '38px',
                                      height: '38px',
                                      borderRadius: '10px',
                                      background: a.isSuperAdmin ? '#E27838' : '#041f1c',
                                      color: '#ffffff',
                                      fontWeight: 900,
                                      fontSize: '0.85rem',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0
                                    }}>
                                      {initials}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                      <div style={{ fontWeight: 800, color: '#041f1c', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                          {a.name || a.email}
                                        </span>
                                        {isSelf && (
                                          <span style={{ fontSize: '0.62rem', background: '#f1f5f9', color: '#0B4F48', padding: '1px 6px', borderRadius: '50px', fontWeight: 900, flexShrink: 0 }}>
                                            VOUS
                                          </span>
                                        )}
                                      </div>
                                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                        ID #{a.id} • Accès Intégral
                                      </div>
                                    </div>
                                  </div>
                                  <span style={{
                                    fontSize: '0.68rem',
                                    fontWeight: 900,
                                    padding: '3px 8px',
                                    borderRadius: '50px',
                                    background: a.isSuperAdmin ? '#fff7ed' : '#ecfdf5',
                                    color: a.isSuperAdmin ? '#c2410c' : '#065f46',
                                    border: a.isSuperAdmin ? '1px solid #fed7aa' : '1px solid #a7f3d0',
                                    whiteSpace: 'nowrap',
                                    flexShrink: 0,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}>
                                    <Shield size={11} color={a.isSuperAdmin ? '#E27838' : '#10b981'} /> {a.isSuperAdmin ? 'SUPER ADMIN' : 'ADMIN'}
                                  </span>
                                </div>

                                <div style={{
                                  background: '#ffffff',
                                  padding: '10px 12px',
                                  borderRadius: '10px',
                                  border: '1px solid #e2e8f0',
                                  marginBottom: '12px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '4px'
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#1e293b', fontWeight: 600, wordBreak: 'break-all' }}>
                                      {a.email}
                                    </span>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(a.email);
                                        showNotify('success', 'Email copié !');
                                      }}
                                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
                                      title="Copier l'email"
                                    >
                                      <Copy size={13} />
                                    </button>
                                  </div>
                                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                                    Inscrit le : {a.createdAt ? new Date(a.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                  </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: isSelf ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: '6px' }}>
                                  <button
                                    onClick={() => setUserAccountModal({ isOpen: true, mode: 'edit_admin', data: a })}
                                    style={{
                                      padding: '8px 4px',
                                      borderRadius: '8px',
                                      background: '#f0fdf4',
                                      color: '#166534',
                                      border: '1px solid #bbf7d0',
                                      fontWeight: 800,
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Edit size={12} /> MODIFIER
                                  </button>
                                  <button
                                    onClick={() => setShowResetPwdModal({ id: a.id, name: a.name || a.email, role: 'admin' })}
                                    style={{
                                      padding: '8px 4px',
                                      borderRadius: '8px',
                                      background: '#fef3c7',
                                      color: '#92400e',
                                      border: '1px solid #fde68a',
                                      fontWeight: 800,
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <KeyRound size={12} /> MDP
                                  </button>
                                  {!isSelf && (
                                    <button
                                      onClick={() => setConfirmDelete({ type: 'admin', id: a.id, name: a.name || a.email, email: a.email })}
                                      style={{
                                        padding: '8px 4px',
                                        borderRadius: '8px',
                                        background: '#fef2f2',
                                        color: '#ef4444',
                                        border: '1px solid #fecaca',
                                        fontWeight: 800,
                                        fontSize: '0.7rem',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '4px'
                                      }}
                                    >
                                      <Trash2 size={12} /> SUPPRIMER
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </WhiteCard>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MODAL TRANSMETTRE ACCÈS */}
        {showModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(4, 31, 28, 0.75)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: '#ffffff', width: '100%', maxWidth: '420px', borderRadius: '28px', padding: '35px', boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}>
              <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, margin: '0 0 15px', color: '#041f1c' }}>
                Transmettre des Accès
              </h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await sendTeamCredentials({
                    recipientEmail: e.target.re.value,
                    loginEmail: e.target.le.value,
                    tempPassword: e.target.tp.value
                  });
                  showNotify('success', 'Identifiants envoyés par email !');
                  setShowModal(false);
                } catch (err) {
                  showNotify('error', err.message);
                }
              }}>
                <LightInput name="re" placeholder="Email destinataire (ex: staff@aseguim.org)" required />
                <LightInput name="le" placeholder="Email de connexion portail" required />
                <LightInput name="tp" placeholder="Mot de passe temporaire" required />
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button type="submit" style={{ flex: 2, padding: '14px', borderRadius: '12px', background: '#0B4F48', color: 'white', border: 'none', fontWeight: 900, cursor: 'pointer' }}>
                    ENVOYER PAR EMAIL
                  </button>
                  <button onClick={() => setShowModal(false)} type="button" style={{ flex: 1, border: 'none', background: '#f1f5f9', color: '#475569', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    ANNULER
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL MODIFIER PARTICIPANT */}
        {showEditModal && selectedParticipant && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(4, 31, 28, 0.75)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: '#ffffff', padding: '35px', borderRadius: '28px', width: '100%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
              <h2 style={{ margin: '0 0 20px', fontWeight: 900, fontSize: '1.3rem', textTransform: 'uppercase', color: '#041f1c' }}>
                Modifier l'Accréditation
              </h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                try {
                  await updateParticipantAdmin(selectedParticipant.id, Object.fromEntries(formData));
                  fetchData(true);
                  setShowEditModal(false);
                  showNotify('success', 'Participant mis à jour !');
                } catch (err) {
                  showNotify('error', err.message);
                }
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <LightInput name="prenom" placeholder="Prénom" defaultValue={selectedParticipant.prenom} required />
                  <LightInput name="nom" placeholder="Nom" defaultValue={selectedParticipant.nom} required />
                </div>
                <LightInput name="email" type="email" placeholder="Email" defaultValue={selectedParticipant.email} required />
                <LightInput name="telephone" placeholder="Téléphone" defaultValue={selectedParticipant.telephone} required />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <LightInput name="poste" placeholder="Profession / Fonction" defaultValue={selectedParticipant.poste} />
                  <LightInput name="entreprise" placeholder="Établissement / Lieu de travail" defaultValue={selectedParticipant.entreprise} />
                </div>

                <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  CATÉGORIE OFFICIELLE DE BADGE
                </label>
                <select
                  name="categorie_badge"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '12px',
                    outline: 'none',
                    marginBottom: '20px',
                    fontSize: '0.9rem',
                    background: '#f8fafc',
                    color: '#041f1c',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {EVENT_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                  {!EVENT_CATEGORIES.some(c => c.id === editCategory) && editCategory && (
                    <option value={editCategory}>{editCategory}</option>
                  )}
                </select>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" style={{ flex: 2, padding: '14px', borderRadius: '12px', background: '#0B4F48', color: 'white', border: 'none', fontWeight: 900, cursor: 'pointer' }}>
                    ENREGISTRER
                  </button>
                  <button onClick={() => setShowEditModal(false)} type="button" style={{ flex: 1, border: 'none', background: '#f1f5f9', color: '#475569', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    ANNULER
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL RESET MDP */}
        {showResetPwdModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(4, 31, 28, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: '#ffffff', padding: '35px', borderRadius: '28px', width: '100%', maxWidth: '420px', boxShadow: '0 25px 60px rgba(0,0,0,0.25)', textAlign: 'center' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                <KeyRound size={24} color="#f59e0b" />
              </div>
              <h2 style={{ margin: '0 0 10px', fontWeight: 900, fontSize: '1.3rem', color: '#041f1c' }}>
                Réinitialiser Mot de passe
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '20px' }}>
                Nouveau mot de passe pour <b>{showResetPwdModal.name}</b>.
              </p>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const pwd = e.target.newpwd.value;
                if (pwd.length < 6) {
                  showNotify('error', 'Minimum 6 caractères requis.');
                  return;
                }
                try {
                  await resetPassword(showResetPwdModal.id, showResetPwdModal.role, pwd);
                  showNotify('success', `Mot de passe réinitialisé pour ${showResetPwdModal.name}`);
                  setShowResetPwdModal(null);
                } catch (err) {
                  showNotify('error', err.message);
                }
              }}>
                <LightPasswordInput name="newpwd" placeholder="Nouveau mot de passe" required autoFocus />
                <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                  <button type="submit" style={{ flex: 2, padding: '14px', borderRadius: '12px', fontWeight: 900, background: '#f59e0b', color: 'white', border: 'none', cursor: 'pointer' }}>
                    VALIDER
                  </button>
                  <button onClick={() => setShowResetPwdModal(null)} type="button" style={{ flex: 1, border: 'none', background: '#f1f5f9', color: '#475569', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    ANNULER
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL CRÉATION / MODIFICATION UTILISATEUR (STAFF & ADMIN) */}
        {userAccountModal.isOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(4, 31, 28, 0.75)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: '#ffffff', padding: '35px', borderRadius: '28px', width: '100%', maxWidth: '460px', boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ margin: '0 0 6px', fontWeight: 900, fontSize: '1.3rem', color: '#041f1c', fontFamily: 'Montserrat, sans-serif' }}>
                    {userAccountModal.mode === 'create_staff' && 'Nouvel Agent Staff'}
                    {userAccountModal.mode === 'edit_staff' && "Modifier l'Agent Staff"}
                    {userAccountModal.mode === 'create_admin' && 'Nouvel Administrateur'}
                    {userAccountModal.mode === 'edit_admin' && "Modifier l'Administrateur"}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                    {userAccountModal.mode.includes('staff')
                      ? "Accès portique pour le scan direct et l'émargement en temps réel."
                      : "Accès haute autorité avec contrôle du tableau de bord exécutif."}
                  </p>
                </div>
                <button
                  onClick={() => setUserAccountModal({ isOpen: false, mode: 'create_staff', data: null })}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const name = formData.get('name');
                const email = formData.get('email');
                const password = formData.get('password');

                try {
                  if (userAccountModal.mode === 'create_staff') {
                    if (!password || password.length < 6) throw new Error('Mot de passe de 6 caractères minimum requis.');
                    await createStaff({ name, email, password });
                    showNotify('success', `Compte staff ${name} créé avec succès !`);
                  } else if (userAccountModal.mode === 'edit_staff') {
                    const payload = { name, email };
                    if (password && password.trim()) {
                      if (password.trim().length < 6) throw new Error('Le nouveau mot de passe doit faire au moins 6 caractères.');
                      payload.password = password.trim();
                    }
                    await updateStaff(userAccountModal.data.id, payload);
                    showNotify('success', `Compte staff ${name} mis à jour avec succès !`);
                  } else if (userAccountModal.mode === 'create_admin') {
                    if (!password || password.length < 6) throw new Error('Mot de passe de 6 caractères minimum requis.');
                    await createAdmin({ name, email, password });
                    showNotify('success', `Compte administrateur ${name} créé avec succès !`);
                  } else if (userAccountModal.mode === 'edit_admin') {
                    const payload = { name, email };
                    if (password && password.trim()) {
                      if (password.trim().length < 6) throw new Error('Le nouveau mot de passe doit faire au moins 6 caractères.');
                      payload.password = password.trim();
                    }
                    await updateAdmin(userAccountModal.data.id, payload);
                    showNotify('success', `Compte administrateur ${name} mis à jour avec succès !`);
                  }

                  fetchData();
                  setUserAccountModal({ isOpen: false, mode: 'create_staff', data: null });
                } catch (err) {
                  showNotify('error', err.message);
                }
              }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  NOM COMPLET
                </label>
                <LightInput
                  name="name"
                  placeholder="ex: Mamadou Diallo"
                  defaultValue={userAccountModal.data?.name || ''}
                  required
                />

                <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  EMAIL DE CONNEXION
                </label>
                <LightInput
                  name="email"
                  type="email"
                  placeholder="ex: m.diallo@aseguim.org"
                  defaultValue={userAccountModal.data?.email || ''}
                  required
                />

                <label style={{ fontSize: '0.75rem', fontWeight: 900, color: '#475569', display: 'block', marginBottom: '6px' }}>
                  {userAccountModal.mode.startsWith('edit') ? 'NOUVEAU MOT DE PASSE (OPTIONNEL)' : 'MOT DE PASSE INITIAL'}
                </label>
                <LightPasswordInput
                  name="password"
                  placeholder={userAccountModal.mode.startsWith('edit') ? "Laisser vide pour conserver l'actuel" : 'Minimum 6 caractères'}
                  required={userAccountModal.mode.startsWith('create')}
                />

                <div style={{ display: 'flex', gap: '12px', marginTop: '25px' }}>
                  <button
                    type="submit"
                    style={{
                      flex: 2,
                      padding: '14px',
                      borderRadius: '12px',
                      background: userAccountModal.mode.includes('admin') ? '#041f1c' : '#0B4F48',
                      color: 'white',
                      border: 'none',
                      fontWeight: 900,
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    {userAccountModal.mode.startsWith('create') ? 'CRÉER LE COMPTE' : 'ENREGISTRER LES MODIFICATIONS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserAccountModal({ isOpen: false, mode: 'create_staff', data: null })}
                    style={{
                      flex: 1,
                      border: 'none',
                      background: '#f1f5f9',
                      color: '#475569',
                      borderRadius: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    ANNULER
                  </button>
                </div>
              </form>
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
              animation: 'fadeInUp 0.2s ease-out'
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

        {/* MODAL CONFIRMATION DIFFUSION PROTOCOLAIRE IN-APP */}
        {confirmBroadcast && (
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
              padding: '34px 28px',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '440px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
              textAlign: 'center',
              animation: 'fadeInUp 0.2s ease-out',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '18px',
                background: '#fff7ed',
                border: '1px solid #fed7aa',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                color: '#E27838'
              }}>
                <Send size={26} />
              </div>
              <h3 style={{
                margin: '0 0 10px',
                fontSize: '1.25rem',
                fontWeight: 900,
                color: '#041f1c',
                fontFamily: 'Montserrat, sans-serif'
              }}>
                {confirmBroadcast.title}
              </h3>
              <p style={{
                margin: '0 0 24px',
                fontSize: '0.88rem',
                color: '#64748b',
                lineHeight: 1.6
              }}>
                {confirmBroadcast.message}
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setConfirmBroadcast(null)}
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
                  onClick={handleExecuteBroadcast}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: '14px',
                    background: '#0B4F48',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(11, 79, 72, 0.3)'
                  }}
                >
                  Confirmer l'envoi
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL SUPPRESSION COMPTE IN-APP */}
        {confirmDelete && (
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
              padding: '32px 24px',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '420px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
              textAlign: 'center',
              animation: 'fadeInUp 0.2s ease-out',
              border: '1px solid #fee2e2'
            }}>
              <div style={{
                width: '58px',
                height: '58px',
                borderRadius: '18px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                color: '#ef4444'
              }}>
                <AlertTriangle size={28} />
              </div>
              <h3 style={{
                margin: '0 0 10px',
                fontSize: '1.2rem',
                fontWeight: 900,
                color: '#041f1c',
                fontFamily: 'Montserrat, sans-serif'
              }}>
                Confirmer la suppression
              </h3>
              <p style={{
                margin: '0 0 24px',
                fontSize: '0.88rem',
                color: '#64748b',
                lineHeight: 1.5
              }}>
                Êtes-vous certain de vouloir supprimer le compte {confirmDelete.type === 'staff' ? 'staff' : 'administrateur'} de <b>{confirmDelete.name}</b> ({confirmDelete.email}) ?
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '12px',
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
                  onClick={handleExecuteDelete}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '12px',
                    background: '#ef4444',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)'
                  }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
        {renderBadgeModal()}

        {/* PDF REPORT HIDDEN */}
        {renderPDFReport()}

        <style>{`
          @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes fadeInUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
          .rotating-logo { animation: rotate 2.5s linear infinite; }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
      </div>
    </>
  );
};

// LIGHT EXECUTIVE UI COMPONENTS
const MetricCard = ({ icon, label, value, badge, badgeColor, borderColor }) => (
  <div style={{
    background: '#ffffff',
    border: `1px solid ${borderColor || '#e2e8f0'}`,
    padding: '24px',
    borderRadius: '20px',
    boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
      <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <span style={{ fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', padding: '4px 10px', borderRadius: '50px', background: `${badgeColor}15`, color: badgeColor, border: `1px solid ${badgeColor}30` }}>
        {badge}
      </span>
    </div>
    <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#041f1c', fontFamily: 'Montserrat, sans-serif', lineHeight: 1 }}>
      {value}
    </div>
    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', marginTop: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
      {label}
    </div>
  </div>
);

const WhiteCard = ({ title, children }) => (
  <div style={{
    background: '#ffffff',
    borderRadius: '24px',
    padding: 'clamp(16px, 4vw, 28px)',
    boxShadow: '0 4px 20px -2px rgba(4,31,28,0.05)',
    border: '1px solid #e2e8f0',
    overflow: 'hidden'
  }}>
    <h4 style={{ margin: '0 0 20px', fontSize: '0.85rem', fontWeight: 900, textTransform: 'uppercase', color: '#041f1c', letterSpacing: '0.5px' }}>
      {title}
    </h4>
    {children}
  </div>
);

const LightInput = ({ ...props }) => (
  <input
    {...props}
    style={{
      width: '100%',
      padding: '14px 16px',
      border: '1.5px solid #e2e8f0',
      borderRadius: '12px',
      outline: 'none',
      marginBottom: '12px',
      fontSize: '0.9rem',
      background: '#f8fafc',
      color: '#041f1c',
      boxSizing: 'border-box'
    }}
  />
);

const LightPasswordInput = ({ ...props }) => {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative', marginBottom: '12px' }}>
      <input
        {...props}
        type={show ? "text" : "password"}
        style={{
          width: '100%',
          padding: '14px 45px 14px 16px',
          border: '1.5px solid #e2e8f0',
          borderRadius: '12px',
          outline: 'none',
          fontSize: '0.9rem',
          background: '#f8fafc',
          color: '#041f1c',
          boxSizing: 'border-box'
        }}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        style={{
          position: 'absolute',
          right: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#94a3b8',
          fontSize: '0.75rem',
          fontWeight: 800
        }}
      >
        {show ? 'CACHER' : 'VOIR'}
      </button>
    </div>
  );
};

export default AdminDashboard;