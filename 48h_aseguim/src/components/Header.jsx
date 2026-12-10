import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Calendar,
  MapPin,
  Ticket,
  Sparkles,
  Award,
  Users,
  Clock,
  ArrowRight,
  ArrowUpRight
} from 'lucide-react';
import AseguimLogo from './AseguimLogo';

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [mobileDropdown, setMobileDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setMobileOpen(false);
    setOpenDropdown(false);
    setMobileDropdown(null);
  };

  const handleSectionNav = (e, sectionId) => {
    e.preventDefault();
    closeAll();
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

  const programmeItems = [
    {
      label: "Programme Officiel des 48H",
      id: "programme",
      desc: "Déroulé chronologique des deux journées",
      icon: Clock,
      color: "#E27838"
    },
    {
      label: "Les 3 Panels Stratégiques",
      id: "programme",
      desc: "Leadership, investissement & formation Simandou 2040",
      icon: Sparkles,
      color: "#0f766e"
    },
    {
      label: "Intervenants & Experts",
      id: "intervenants",
      desc: "Ministres, chefs d'entreprise & personnalités d'honneur",
      icon: Award,
      color: "#2563eb"
    },
    {
      label: "Pitch Diaspora Challenge",
      id: "pitch",
      desc: "Compétition de startups & projets innovants diaspora",
      icon: Users,
      color: "#d97706"
    },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 transition-all duration-200">

        {/* ── 2. NAVBAR PRINCIPALE (Aérée, Moderne, Sans Bordures Lourdes) ── */}
        <div
          className={`w-full transition-all duration-200 ${scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-slate-200/90'
            : 'bg-white border-b border-slate-200/70 shadow-sm'
            }`}
          style={{ height: '72px' }}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-1 sm:gap-4">

            {/* Logo officiel (ASEGUIM + Branding Guinée) */}
            <Link
              to="/"
              onClick={closeAll}
              className="flex-shrink-0 focus:outline-none transition-transform hover:opacity-95 text-decoration-none"
            >
              <AseguimLogo />
            </Link>

            {/* ── Navigation Desktop épurée ── */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-8">

              {/* Accueil */}
              <a
                href="#accueil"
                onClick={(e) => handleSectionNav(e, 'accueil')}
                className="text-[13.5px] font-semibold text-slate-700 hover:text-[#E27838] transition-colors duration-150 py-2 focus:outline-none text-decoration-none"
              >
                Accueil
              </a>

              {/* Vision Simandou 2040 */}
              <a
                href="#vision"
                onClick={(e) => handleSectionNav(e, 'vision')}
                className="text-[13.5px] font-semibold text-slate-700 hover:text-[#E27838] transition-colors duration-150 py-2 focus:outline-none text-decoration-none"
              >
                Vision 2040
              </a>

              {/* Programme avec Dropdown */}
              {<div
                style={{ position: 'relative' }}
                onMouseEnter={() => setOpenDropdown(true)}
                onMouseLeave={() => setOpenDropdown(false)}
              >
                <a
                  href="#programme"
                  onClick={(e) => handleSectionNav(e, 'programme')}
                  className="text-[13.5px] font-semibold text-slate-700 hover:text-[#E27838] transition-colors duration-150 py-2 focus:outline-none text-decoration-none"
                >
                  Programme
                </a>



              </div>}

              {/* Parrain d'Honneur */}
              <a
                href="#parrain"
                onClick={(e) => handleSectionNav(e, 'parrain')}
                className="text-[13.5px] font-semibold text-slate-700 hover:text-[#E27838] transition-colors duration-150 py-2 focus:outline-none text-decoration-none"
              >
                Parrain d'Honneur
              </a>

              {/* Partenaires */}
              <a
                href="#partenaires"
                onClick={(e) => handleSectionNav(e, 'partenaires')}
                className="text-[13.5px] font-semibold text-slate-700 hover:text-[#E27838] transition-colors duration-150 py-2 focus:outline-none text-decoration-none"
              >
                Partenaires &amp; Sponsoring
              </a>

              {/* Pass & Billetterie */}
              <Link
                to="/tickets"
                onClick={closeAll}
                className="text-[13.5px] font-semibold text-slate-700 hover:text-[#E27838] transition-colors duration-150 py-2 focus:outline-none text-decoration-none"
              >
                Pass &amp; Billetterie
              </Link>
            </nav>

            {/* ── Côté Droit : Logo Simandou 2040 & Menu Mobile ── */}
            <div className="flex items-center gap-1.5 sm:gap-4 lg:ml-4 flex-shrink-0">
              {/* Logo officiel Simandou 2040 (sans arrière-plan, proportions équilibrées mobile et web) */}
              <a
                href="#vision"
                onClick={(e) => handleSectionNav(e, 'vision')}
                className="flex items-center flex-shrink-0 hover:opacity-95 transition-all duration-150 py-1"
                title="Programme Simandou 2040"
              >
                <img
                  src="/simandou_2024_transparent.png"
                  alt="Programme Simandou 2040"
                  className="h-6 sm:h-9 md:h-11 w-auto object-contain transition-transform hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = "/simandou_2024.png";
                  }}
                />
              </a>

              {/* ── Bouton Menu Mobile ── */}
              <button
                className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors bg-transparent border-none cursor-pointer flex-shrink-0"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Menu Mobile"
              >
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

          </div>
        </div>

        {/* ── 3. MENU MOBILE PLEIN ÉCRAN NOIR IMMERSIF (STYLE EXACT SIMANDOU SUMMIT) ── */}
        {mobileOpen && (
          <div className="fixed inset-0 z-[9999] bg-[#070A0F]/95 backdrop-blur-xl text-white flex flex-col justify-between overflow-y-auto overflow-x-hidden animate-in fade-in duration-200">
            {/* En-tête (Top Bar) avec logos officiels et croix blanche sleek */}
            <div className="relative z-10 h-[72px] sm:h-[80px] px-4 sm:px-10 border-b border-white/10 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3.5">
                <Link to="/" onClick={closeAll} className="flex items-center text-decoration-none">
                  <AseguimLogo inverted={true} showBranding={false} />
                </Link>
                <div className="w-[1px] h-6 bg-white/20" />
                <a href="#vision" onClick={(e) => handleSectionNav(e, 'vision')} className="flex items-center">
                  <img
                    src="/simandou_2024_transparent.png"
                    alt="Programme Simandou 2040"
                    className="h-8 sm:h-10 w-auto object-contain"
                    onError={(e) => { e.currentTarget.src = "/simandou_2024.png"; }}
                  />
                </a>
              </div>
              <button
                onClick={closeAll}
                className="w-10 h-10 flex items-center justify-center text-white/80 hover:text-white active:scale-90 transition-all cursor-pointer bg-transparent border-none p-0"
                aria-label="Fermer le menu"
              >
                <X size={28} />
              </button>
            </div>

            {/* Corps de la Navigation (Aéré avec de l'espace vertical, liens bien espacés) */}
            <div className="relative z-10 px-6 sm:px-10 py-6 sm:py-8 flex-1 flex flex-col justify-between max-w-xl mx-auto w-full">
              <nav className="flex flex-col">
                {/* Accueil */}
                <a
                  href="#accueil"
                  onClick={(e) => handleSectionNav(e, 'accueil')}
                  className="flex items-center justify-between py-5 border-b border-white/10 text-decoration-none text-white hover:text-emerald-400 transition-colors"
                >
                  <span className="text-[17px] font-medium tracking-wide">Accueil</span>
                </a>

                {/* Vision Simandou 2040 */}
                <a
                  href="#vision"
                  onClick={(e) => handleSectionNav(e, 'vision')}
                  className="flex items-center justify-between py-5 border-b border-white/10 text-decoration-none text-white hover:text-emerald-400 transition-colors"
                >
                  <span className="text-[17px] font-medium tracking-wide">Vision Simandou 2040</span>
                </a>

                {/* Participation (Dropdown avec bouton rond vert) */}
                <div className="border-b border-white/10">
                  <div
                    onClick={() => setMobileDropdown(mobileDropdown === 'participation' ? null : 'participation')}
                    className="flex items-center justify-between py-5 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                  >
                    <span className="text-[17px] font-medium tracking-wide">Participation</span>
                    <div
                      className="w-7 h-7 rounded-full bg-[#0B7A6A] hover:bg-[#0E907D] flex items-center justify-center text-white shrink-0 transition-transform duration-200"
                      style={{ transform: mobileDropdown === 'participation' ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                      <ChevronDown size={16} />
                    </div>
                  </div>
                  {mobileDropdown === 'participation' && (
                    <div className="pb-5 pl-4 space-y-3.5 flex flex-col animate-in fade-in duration-150">
                      <Link
                        to="/registration"
                        onClick={closeAll}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>Demander mon Accréditation (Gratuit)</span>
                      </Link>
                      <Link
                        to="/tickets"
                        onClick={closeAll}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>Pass VIP &amp; Billetterie Officielle</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Programme & 3 Panels  */}
                {<div className="border-b border-white/10">
                  <div
                    onClick={() => setMobileDropdown(mobileDropdown === 'programme' ? null : 'programme')}
                    className="flex items-center justify-between py-5 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                  >
                    <span className="text-[17px] font-medium tracking-wide">Programme &amp; 3 Panels</span>
                    <div
                      className="w-7 h-7 rounded-full bg-[#0B7A6A] hover:bg-[#0E907D] flex items-center justify-center text-white shrink-0 transition-transform duration-200"
                      style={{ transform: mobileDropdown === 'programme' ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                      <ChevronDown size={16} />
                    </div>
                  </div>
                  {mobileDropdown === 'programme' && (
                    <div className="pb-5 pl-4 space-y-3.5 flex flex-col animate-in fade-in duration-150">
                      <a
                        href="#programme"
                        onClick={(e) => handleSectionNav(e, 'programme')}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>Programme Officiel des 48H</span>
                      </a>
                      <a
                        href="#programme"
                        onClick={(e) => handleSectionNav(e, 'programme')}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                        <span>Les 3 Panels </span>
                      </a>
                      <a
                        href="#intervenants"
                        onClick={(e) => handleSectionNav(e, 'intervenants')}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                        <span>Intervenants &amp; Personnalités</span>
                      </a>
                    </div>
                  )}
                </div>}

                {/* Parrain d'Honneur */}
                <a
                  href="#parrain"
                  onClick={(e) => handleSectionNav(e, 'parrain')}
                  className="flex items-center justify-between py-5 border-b border-white/10 text-decoration-none text-white hover:text-emerald-400 transition-colors"
                >
                  <span className="text-[17px] font-medium tracking-wide">Parrain d'Honneur (Bakary DIABY)</span>
                </a>

                {/* Pitch Diaspora Challenge */}
                <a
                  href="#pitch"
                  onClick={(e) => handleSectionNav(e, 'pitch')}
                  className="flex items-center justify-between py-5 border-b border-white/10 text-decoration-none text-white hover:text-emerald-400 transition-colors"
                >
                  <span className="text-[17px] font-medium tracking-wide">Pitch Diaspora Challenge</span>
                </a>

                {/* Sponsoring/Exposition (Dropdown) */}
                <div className="border-b border-white/10">
                  <div
                    onClick={() => setMobileDropdown(mobileDropdown === 'sponsoring' ? null : 'sponsoring')}
                    className="flex items-center justify-between py-5 cursor-pointer text-white hover:text-emerald-400 transition-colors select-none"
                  >
                    <span className="text-[17px] font-medium tracking-wide">Sponsoring / Exposition</span>
                    <div
                      className="w-7 h-7 rounded-full bg-[#0B7A6A] hover:bg-[#0E907D] flex items-center justify-center text-white shrink-0 transition-transform duration-200"
                      style={{ transform: mobileDropdown === 'sponsoring' ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    >
                      <ChevronDown size={16} />
                    </div>
                  </div>
                  {mobileDropdown === 'sponsoring' && (
                    <div className="pb-5 pl-4 space-y-3.5 flex flex-col animate-in fade-in duration-150">
                      <a
                        href="#partenaires"
                        onClick={(e) => handleSectionNav(e, 'partenaires')}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>Packs Sponsoring &amp; Stands B2B</span>
                      </a>
                      <Link
                        to="/registration"
                        onClick={closeAll}
                        className="text-[15px] text-white/70 hover:text-emerald-400 transition-colors text-decoration-none flex items-center gap-2.5 py-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>Devenir Partenaire Officiel</span>
                      </Link>
                    </div>
                  )}
                </div>
              </nav>

              {/* Boutons d'Action au bas du menu (Remontés avec une marge inférieure de sécurité généreuse) */}
              <div className="mt-auto pt-4 pb-16 sm:pb-20 flex flex-col gap-3">
                <Link
                  to="/registration"
                  onClick={closeAll}
                  className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0B4F48] to-[#0E6A60] hover:brightness-110 active:scale-[0.99] text-white font-bold text-base tracking-wide shadow-lg shadow-emerald-950/40 border border-emerald-400/30 transition-all text-decoration-none"
                >
                  <span>S'inscrire dès maintenant</span>
                </Link>

                <a
                  href="#partenaires"
                  onClick={(e) => handleSectionNav(e, 'partenaires')}
                  className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] active:scale-[0.99] text-white/90 hover:text-white font-semibold text-base tracking-wide border border-white/20 transition-all text-decoration-none"
                >
                  <span>Devenez partenaire / sponsor</span>
                </a>

                <Link
                  to="/login"
                  onClick={closeAll}
                  className="w-full inline-flex items-center justify-center py-3 px-6 rounded-2xl bg-white/[0.05] hover:bg-white/[0.12] active:scale-[0.99] text-white/80 hover:text-white font-semibold text-sm sm:text-base tracking-wide border border-white/15 transition-all text-decoration-none"
                >
                  <span>Accès Staff &amp; Protocole</span>
                </Link>
              </div>
            </div>
          </div>
        )}

      </header>

      {/* ── Spacer pour compenser le header fixe (72px nav) ── */}
      <div className="h-[72px]" />
    </>
  );
};

export default Header;
