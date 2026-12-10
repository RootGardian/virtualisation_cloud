import React from 'react';

/**
 * Gabarit Officiel du Rapport Stratégique d'Accréditation & Contrôle d'Accès
 * Déclenché par html2pdf dans l'espace Administration
 */
export const PDFReportTemplate = ({
  participants = [],
  totalAccredites = 0,
  j1Count = 0,
  j2Count = 0,
  totalPresents = 0,
  tauxPresence = 0
}) => {
  return (
    <div id="pdf-report" style={{ display: 'none', background: 'white', color: '#041f1c', fontFamily: 'Montserrat, sans-serif', padding: '25px', boxSizing: 'border-box' }}>
      <div style={{ borderBottom: '3px solid #E27838', paddingBottom: '30px', marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <img src="/aseguim_logo.jpeg" alt="ASEGUIM" style={{ height: '65px', width: '65px', objectFit: 'contain', borderRadius: '10px' }} />
          <div style={{ textAlign: 'right' }}>
            <img src="/branding_guinee.jpg" alt="Branding Guinée" style={{ height: '60px', objectFit: 'contain', borderRadius: '6px' }} />
          </div>
        </div>

        <div style={{ textAlign: 'center', margin: '40px 0' }}>
          <p style={{ color: '#E27838', fontWeight: 900, letterSpacing: '2px', textTransform: 'uppercase', fontSize: '12px', marginBottom: '10px' }}>
            RAPPORT STRATÉGIQUE D'ACCRÉDITATION &amp; CONTRÔLE D'ACCÈS
          </p>
          <h1 style={{ fontSize: '28px', fontWeight: 900, textTransform: 'uppercase', lineHeight: '1.2', color: '#041f1c', margin: '0 0 15px' }}>
            Les 48 Heures de l'ASEGUIM de Mohammédia
          </h1>
          <p style={{ fontSize: '14px', fontWeight: 700, color: '#0B4F48' }}>
            Édition Officielle 2026 • FST de Mohammedia, Royaume du Maroc
          </p>
          <p style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic', marginTop: '10px' }}>
            « Innovation, Leadership et Entrepreneuriat : la diaspora guinéenne à l'horizon Simandou 2040 »
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#475569', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
          <div>
            <b>Organisateurs :</b> Guinée Connexion Events &amp; ASEGUIM Mohammédia<br />
            <b>Parrain d'Honneur :</b> SOGUIBEC S.A.
          </div>
          <div style={{ textAlign: 'right' }}>
            <b>Date d'édition :</b> {new Date().toLocaleDateString('fr-FR')}<br />
            <b>Statut :</b> Accréditations 100% Gratuites Validées
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 900, textTransform: 'uppercase', color: '#0B4F48', borderBottom: '2px solid #0B4F48', paddingBottom: '6px', marginBottom: '15px' }}>
          1. Synthèse Globale des Flux d'Audience
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', marginBottom: '20px' }}>
          <thead>
            <tr style={{ background: '#041f1c', color: 'white' }}>
              <th style={{ padding: '8px 12px', textAlign: 'left' }}>INDICATEUR STRATÉGIQUE</th>
              <th style={{ padding: '8px 12px', textAlign: 'center' }}>VOLUME VALIDÉ</th>
              <th style={{ padding: '8px 12px', textAlign: 'right' }}>POURCENTAGE</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '8px 12px', fontWeight: 700 }}>Total Accréditations Confirmées</td>
              <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 900 }}>{totalAccredites}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 800, color: '#0B4F48' }}>100%</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <td style={{ padding: '8px 12px', fontWeight: 700 }}>Émargement Portiques Jour 1 (27 Nov)</td>
              <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 900 }}>{j1Count}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 800, color: '#E27838' }}>
                {totalAccredites > 0 ? Math.round((j1Count / totalAccredites) * 100) : 0}%
              </td>
            </tr>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '8px 12px', fontWeight: 700 }}>Émargement Portiques Jour 2 (28 Nov)</td>
              <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 900 }}>{j2Count}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 800, color: '#6366F1' }}>
                {totalAccredites > 0 ? Math.round((j2Count / totalAccredites) * 100) : 0}%
              </td>
            </tr>
            <tr style={{ background: '#ecfdf5' }}>
              <td style={{ padding: '8px 12px', fontWeight: 800, color: '#065f46' }}>Taux Global d'Émargement sur Site</td>
              <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 900, color: '#065f46' }}>{totalPresents}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 900, color: '#065f46' }}>{tauxPresence}%</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 2. REGISTRE NOMINATIF & DÉTAIL COMPLET DES PERSONNES INSCRITES */}
      <div style={{ marginBottom: '35px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 900, textTransform: 'uppercase', color: '#0B4F48', borderBottom: '2px solid #0B4F48', paddingBottom: '6px', marginBottom: '15px' }}>
          2. Registre Nominatif &amp; Informations Détaillées des Inscrits ({participants.length})
        </h2>
        {participants.length === 0 ? (
          <p style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic', padding: '15px 0' }}>
            Aucun participant enregistré dans la base de données.
          </p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px', marginBottom: '20px' }}>
            <thead>
              <tr style={{ background: '#041f1c', color: 'white', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                <th style={{ padding: '8px 8px', textAlign: 'center', width: '30px' }}>N°</th>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Participant</th>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Email &amp; Téléphone</th>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Profession / Fonction</th>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Établissement / Lieu</th>
                <th style={{ padding: '8px 10px', textAlign: 'left' }}>Catégorie Badge</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p, idx) => (
                <tr
                  key={p.id || idx}
                  style={{
                    borderBottom: '1px solid #e2e8f0',
                    background: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                    pageBreakInside: 'avoid'
                  }}
                >
                  <td style={{ padding: '7px 8px', textAlign: 'center', fontWeight: 800, color: '#64748b' }}>
                    {idx + 1}
                  </td>
                  <td style={{ padding: '7px 10px', fontWeight: 800, color: '#041f1c', fontSize: '9.5px' }}>
                    {p.nom} {p.prenom}
                  </td>
                  <td style={{ padding: '7px 10px', color: '#334155' }}>
                    <div style={{ wordBreak: 'break-all' }}>{p.email}</div>
                    <div style={{ color: '#0B4F48', fontWeight: 700, fontSize: '8.5px', marginTop: '1px' }}>{p.telephone || '—'}</div>
                  </td>
                  <td style={{ padding: '7px 10px', color: '#475569', fontWeight: 700 }}>
                    {p.poste || '—'}
                  </td>
                  <td style={{ padding: '7px 10px', color: '#041f1c', fontWeight: 600 }}>
                    {p.entreprise || '—'}
                  </td>
                  <td style={{ padding: '7px 10px', fontWeight: 700, color: '#E27838' }}>
                    {p.categorieBadge || p.formula || 'Pass Participant'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: '50px', borderTop: '1px solid #cbd5e1', paddingTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ textAlign: 'center', width: '45%' }}>
          <p style={{ fontSize: '11px', fontWeight: 800, color: '#041f1c', marginBottom: '40px' }}>Pour le Bureau Exécutif de l'ASEGUIM</p>
          <div style={{ borderBottom: '1px dashed #94a3b8', margin: '0 30px' }}></div>
        </div>
        <div style={{ textAlign: 'center', width: '45%' }}>
          <p style={{ fontSize: '11px', fontWeight: 800, color: '#041f1c', marginBottom: '40px' }}>Pour le Comité d'Organisation &amp; Partenaires</p>
          <div style={{ borderBottom: '1px dashed #94a3b8', margin: '0 30px' }}></div>
        </div>
      </div>
    </div>
  );
};

