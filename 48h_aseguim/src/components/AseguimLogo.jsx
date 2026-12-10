import React from 'react';

/**
 * Logo officiel ASEGUIM, Branding National Guinée & Vision Simandou 2040
 * Supporte le mode sombre (inverted={true}) pour le Footer et le mode clair pour le Header/Login
 */
const AseguimLogo = ({ inverted = false, showBranding = true, showSimandou = false, className = '', style = {} }) => {
  const primaryTextColor = inverted ? '#ffffff' : '#0B4F48';
  const orangeStroke = inverted ? '#fb923c' : '#E27838';
  const dividerColor = inverted ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.12)';

  return (
    <div
      className={`inline-flex items-center gap-1.5 sm:gap-3 select-none ${className}`}
      style={style}
    >
      {/* ── Logo officiel ASEGUIM ── */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <img
          src={inverted ? "/aseguim_logo_transparent.png" : "/aseguim_logo.jpeg"}
          alt="Logo Officiel ASEGUIM"
          className="h-7 w-7 sm:h-9 sm:w-9 object-contain rounded-md flex-shrink-0"
          style={{
            filter: inverted ? 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))' : 'none',
          }}
          onError={(e) => {
            e.currentTarget.src = "/aseguim_logo.jpeg";
          }}
        />

        {/* Textes institutionnels */}
        <div className="flex flex-col leading-tight">
          <span
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 800,
              color: primaryTextColor,
              letterSpacing: '-0.02em',
            }}
            className="text-[12px] sm:text-[15.5px]"
          >
            48 HEURES
          </span>
          <div className="flex items-center gap-1 sm:gap-1.5 mt-0.5">
            <span
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                color: orangeStroke,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
              className="text-[8.5px] sm:text-[11px]"
            >
              ASEGUIM
            </span>
            <span
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: inverted ? '#2dd4bf' : '#0B4F48',
              }}
              className="text-[6.5px] sm:text-[8px]"
            >
              MOHAMMÉDIA
            </span>
          </div>
        </div>
      </div>

      {showBranding && (
        <>
          {/* ── Séparateur technique ── */}
          <div
            className="w-[1px] h-5 sm:h-7 flex-shrink-0"
            style={{
              background: dividerColor,
            }}
          />

          {/* ── Branding National Guinée Officiel (Sans arrière-plan) ── */}
          <div className="flex items-center flex-shrink-0">
            <img
              src="/branding_guinee_clean_transparent.png"
              alt="Branding National Guinée"
              className="h-5 sm:h-7.5 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.src = "/branding_guinee.jpg";
              }}
            />
          </div>
        </>
      )}

      {showSimandou && (
        <>
          {/* ── Séparateur technique ── */}
          <div
            className="w-[1px] h-5 sm:h-7 flex-shrink-0"
            style={{
              background: dividerColor,
            }}
          />

          {/* ── Logo officiel Simandou 2040 (Sans arrière-plan, proportions équilibrées) ── */}
          <div className="flex items-center flex-shrink-0">
            <img
              src="/simandou_2024_transparent.png"
              alt="Programme Simandou 2040"
              className="h-5.5 sm:h-7.5 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.src = "/simandou_2024.png";
              }}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default AseguimLogo;
