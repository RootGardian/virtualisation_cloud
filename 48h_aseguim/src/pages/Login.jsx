import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, verify2FA, get2FASetup, verify2FASetup, changePassword } from '../services/api';
import AseguimLogo from '../components/AseguimLogo';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

const ORANGE = '#E27838';
const GREEN = '#0B4F48';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mfaToken, setMfaToken] = useState(null);
  const [twoFACode, setTwoFACode] = useState('');
  const [setupMode, setSetupMode] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [showQrCode, setShowQrCode] = useState(false);

  // Password change state
  const [passwordChangeMode, setPasswordChangeMode] = useState(false);
  const [tempToken, setTempToken] = useState(null);
  const [tempUser, setTempUser] = useState(null);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const goToDashboard = (user) => {
    if (user.role === 'admin' || user.isSuperAdmin) {
      navigate('/admin/dashboard');
    } else {
      navigate('/staff/dashboard');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      
      // --- MFA / 2FA DÉSACTIVÉ CÔTÉ FRONTEND ---
      /*
      if (data.requires2FASetup) {
        const setupData = await get2FASetup(data.mfaToken);
        setQrCode(setupData.qrCodeDataUrl);
        setSetupSecret(setupData.secret);
        setMfaToken(data.mfaToken);
        setSetupMode(true);
        setShowQrCode(false);
        setLoading(false);
        return;
      }

      if (data.requires2FA) {
        setMfaToken(data.mfaToken);
        setLoading(false);
        return;
      }
      */

      // Check if password change is required
      if (data.user?.requiresPasswordChange) {
        localStorage.setItem('token', data.token);
        setTempToken(data.token);
        setTempUser(data.user);
        setOldPassword(password);
        setPasswordChangeMode(true);
        setLoading(false);
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      setTimeout(() => goToDashboard(data.user), 1000);
    } catch (err) {
      setError(err.message || 'Identifiants invalides');
      setLoading(false);
    }
  };

  const handle2FAVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let data;
      if (setupMode) {
        data = await verify2FASetup(mfaToken, twoFACode);
      } else {
        data = await verify2FA(mfaToken, twoFACode);
      }
      
      // After 2FA, check if password change needed
      if (data.user?.requiresPasswordChange) {
        localStorage.setItem('token', data.token);
        setTempToken(data.token);
        setTempUser(data.user);
        setPasswordChangeMode(true);
        setMfaToken(null);
        setSetupMode(false);
        setLoading(false);
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      setTimeout(() => goToDashboard(data.user), 1000);
    } catch (err) {
      setError(err.message || 'Code 2FA invalide');
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (newPassword === oldPassword) {
      setError('Le nouveau mot de passe doit être différent de l\'ancien.');
      return;
    }

    setLoading(true);
    try {
      await changePassword(oldPassword, newPassword, confirmPassword);
      
      // Update user in storage to mark password as changed
      const updatedUser = { ...tempUser, requiresPasswordChange: false };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setTimeout(() => goToDashboard(updatedUser), 1000);
    } catch (err) {
      setError(err.message || 'Erreur lors du changement de mot de passe');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#041f1c', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <img src="/aseguim_logo.jpeg" alt="ASEGUIM" className="rotating-logo" style={{ height: '80px', width: '80px', borderRadius: '16px', objectFit: 'contain', marginBottom: '25px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }} />
        <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, color: '#ffffff', fontSize: '1.1rem', letterSpacing: '1px', textTransform: 'uppercase' }}>
          {passwordChangeMode ? 'Mise à jour...' : setupMode ? 'Activation 2FA...' : mfaToken ? 'Vérification 2FA...' : 'Authentification Sécurisée...'}
        </h2>
        <style>{`
          @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .rotating-logo { animation: rotate 3s linear infinite; }
        `}</style>
      </div>
    );
  }

  // Determine current view
  const getTitle = () => {
    if (passwordChangeMode) return { main: 'Nouveau', accent: 'Mot de passe' };
    // if (setupMode) return { main: 'Activation', accent: '2FA' };
    // if (mfaToken) return { main: 'Double', accent: 'Sécurité' };
    return { main: 'Espace', accent: 'Gestion' };
  };

  const getSubtitle = () => {
    if (passwordChangeMode) return 'Pour des raisons de sécurité, vous devez changer votre mot de passe temporaire.';
    // if (setupMode) {
    //   if (!showQrCode) return 'Téléchargez et configurez l\'application Google Authenticator avant de continuer.';
    //   return 'Scannez ce QR Code avec Google Authenticator pour sécuriser votre compte.';
    // }
    // if (mfaToken) return 'Saisissez le code de votre application Google Authenticator.';
    return 'Connectez-vous pour accéder au portail.';
  };

  const title = getTitle();

  return (
    <div style={{ padding: '60px 20px', background: '#f8fafc', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'white', padding: '40px 30px', borderRadius: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.06)', width: '100%', maxWidth: '440px', border: '1px solid #e2e8f0', animation: 'fadeInUp 0.6s ease-out' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-block', marginBottom: '20px' }}>
            <AseguimLogo showSimandou={true} />
          </div>
          
          {passwordChangeMode && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fffbeb', border: '1px solid #fef3c7', padding: '8px 20px', borderRadius: '50px', marginBottom: '20px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#92400e', textTransform: 'uppercase', letterSpacing: '1px' }}>Action obligatoire</span>
            </div>
          )}
          
          <h1 style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: '1.6rem', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '-0.5px', margin: 0 }}>
            {title.main} <span style={{ color: ORANGE }}>{title.accent}</span>
          </h1>
          <p style={{ color: '#64748b', marginTop: '10px', fontSize: '0.9rem' }}>
            {getSubtitle()}
          </p>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', color: '#991b1b', padding: '15px 20px', borderRadius: '15px', marginBottom: '25px', border: '1px solid #ef4444', fontSize: '0.9rem', fontWeight: 600, animation: 'shake 0.4s ease-in-out', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <span>{error}</span>
          </div>
        )}

        {setupMode && !showQrCode && (
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ background: '#eff6ff', padding: '20px', borderRadius: '15px', border: '1px solid #bfdbfe', marginBottom: '20px', textAlign: 'left' }}>
              <h3 style={{ fontSize: '1rem', color: '#1e3a8a', marginTop: 0, marginBottom: '10px' }}>Configuration requise</h3>
              <p style={{ fontSize: '0.85rem', color: '#334155', lineHeight: '1.5', margin: '0 0 10px 0' }}>
                1. Téléchargez l'application <strong>Google Authenticator</strong> sur votre téléphone.
              </p>
              <p style={{ fontSize: '0.85rem', color: '#334155', lineHeight: '1.5', margin: '0 0 10px 0' }}>
                2. Ouvrez l'application et appuyez sur le bouton <strong>+</strong> pour ajouter un compte.
              </p>
              <p style={{ fontSize: '0.85rem', color: '#334155', lineHeight: '1.5', margin: '0' }}>
                3. Choisissez de scanner un code QR ou saisissez la clé manuellement.
              </p>
            </div>
            <button 
              type="button" 
              onClick={() => setShowQrCode(true)}
              style={{ width: '100%', padding: '20px', borderRadius: '15px', fontWeight: 900, fontSize: '1rem', background: '#f59e0b', color: 'white', border: 'none', cursor: 'pointer', boxShadow: '0 10px 30px rgba(245, 158, 11, 0.2)' }}
            >
              J'AI COMPRIS, AFFICHER LE QR CODE
            </button>
            <button type="button" onClick={() => { setMfaToken(null); setSetupMode(false); setTwoFACode(''); }} style={{ width: '100%', marginTop: '15px', background: 'none', border: 'none', color: '#64748b', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}>Annuler</button>
          </div>
        )}

        {/* QR Code display for 2FA setup */}
        {setupMode && showQrCode && (
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '20px', display: 'inline-block', border: '1px solid #f1f5f9', marginBottom: '20px' }}>
              <img src={qrCode} alt="QR Code" style={{ width: '200px', height: '200px' }} />
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', marginBottom: '5px' }}>Code secret (manuel) :</div>
            <div style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.9rem', color: 'var(--bem-blue-night)', background: '#f1f5f9', padding: '10px', borderRadius: '10px' }}>{setupSecret}</div>
          </div>
        )}

        {/* PASSWORD CHANGE FORM */}
        {passwordChangeMode ? (
          <form onSubmit={handlePasswordChange}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', color: 'var(--bem-blue-night)', letterSpacing: '1px', marginBottom: '10px', paddingLeft: '5px' }}>Ancien mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? "text" : "password"} value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required placeholder="Votre mot de passe actuel" style={{ width: '100%', padding: '18px 25px', border: '2px solid #f1f5f9', borderRadius: '15px', outline: 'none', fontSize: '1rem', background: '#f8fafc', boxSizing: 'border-box' }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}>
                  {showPassword ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>}
                </button>
              </div>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', color: 'var(--bem-blue-night)', letterSpacing: '1px', marginBottom: '10px', paddingLeft: '5px' }}>Nouveau mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input type={showNewPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required placeholder="Minimum 8 caractères" style={{ width: '100%', padding: '18px 25px', border: '2px solid #f1f5f9', borderRadius: '15px', outline: 'none', fontSize: '1rem', background: '#f8fafc', boxSizing: 'border-box' }} />
                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}>
                  {showNewPassword ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>}
                </button>
              </div>
            </div>
            <div style={{ marginBottom: '35px' }}>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', color: 'var(--bem-blue-night)', letterSpacing: '1px', marginBottom: '10px', paddingLeft: '5px' }}>Confirmer le mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Retapez votre mot de passe" style={{ width: '100%', padding: '18px 25px', border: '2px solid #f1f5f9', borderRadius: '15px', outline: 'none', fontSize: '1rem', background: '#f8fafc', boxSizing: 'border-box' }} />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}>
                  {showConfirmPassword ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>}
                </button>
              </div>
            </div>
            <button type="submit" style={{ width: '100%', padding: '20px', borderRadius: '15px', fontWeight: 900, fontSize: '1rem', background: '#f59e0b', color: 'white', border: 'none', cursor: 'pointer', boxShadow: '0 10px 30px rgba(245, 158, 11, 0.2)' }}>CHANGER MON MOT DE PASSE</button>
            
            <div style={{ marginTop: '25px', padding: '15px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', lineHeight: 1.5 }}>
                <b>Critères :</b> Minimum 8 caractères. Différent de l'ancien mot de passe.
              </p>
            </div>
          </form>
        ) : (
          /* LOGIN FORM DIRECT (SANS MFA) */
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', color: '#0f172a', letterSpacing: '1px', marginBottom: '10px', paddingLeft: '5px' }}>Email d'accès</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="staff@48h-aseguim.org" style={{ width: '100%', padding: '16px 20px', border: '1.5px solid #cbd5e1', borderRadius: '12px', outline: 'none', fontSize: '0.95rem', background: '#f8fafc', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '30px' }}>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', color: '#0f172a', letterSpacing: '1px', marginBottom: '10px', paddingLeft: '5px' }}>Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" style={{ width: '100%', padding: '16px 20px', border: '1.5px solid #cbd5e1', borderRadius: '12px', outline: 'none', fontSize: '0.95rem', background: '#f8fafc', boxSizing: 'border-box' }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center' }}>
                  {showPassword ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                fontWeight: 800,
                fontSize: '0.95rem',
                background: GREEN,
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                fontFamily: "'Montserrat', sans-serif",
                letterSpacing: '1px',
                transition: 'opacity 0.2s',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'CONNEXION...' : 'ACCÉDER AU PORTAIL'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Link to="/" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
                ← Retour au site officiel
              </Link>
            </div>
          </form>
        )}
      </div>
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); } 20%, 40%, 60%, 80% { transform: translateX(5px); } }
      `}</style>
    </div>
  );
};

export default Login;
