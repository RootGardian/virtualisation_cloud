const API_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : 'http://localhost:3000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const login = async (email, password) => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Échec de la connexion');
  }
  const data = await response.json();
  if (data.token) localStorage.setItem('token', data.token);
  return data;
};

export const verify2FA = async (mfaToken, code) => {
  const response = await fetch(`${API_URL}/2fa/authenticate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mfaToken, code }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Code 2FA invalide');
  }
  return await response.json();
};

export const get2FASetup = async (mfaToken) => {
  const response = await fetch(`${API_URL}/2fa/setup`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${mfaToken}` }
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors du chargement de la 2FA');
  }
  return await response.json();
};

export const verify2FASetup = async (mfaToken, code) => {
  const response = await fetch(`${API_URL}/2fa/verify-enable`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${mfaToken}`
    },
    body: JSON.stringify({ code }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Code de configuration invalide');
  }
  return await response.json();
};

export const registerParticipant = async (data) => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de l\'inscription');
  }
  return await response.json();
};

export const getStats = async () => {
  const response = await fetch(`${API_URL}/admin/stats`, { headers: getHeaders() });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.message || 'Erreur lors de la récupération des statistiques');
    error.status = response.status;
    throw error;
  }
  return await response.json();
};

export const checkIn = async (token) => {
  const response = await fetch(`${API_URL}/admin/checkin/${token}`, {
    method: 'POST',
    headers: getHeaders()
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors du check-in');
  }
  return await response.json();
};

export const issueStaffBadge = async (badgeData) => {
  const response = await fetch(`${API_URL}/staff/issue-badge`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(badgeData)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la génération du badge');
  }
  return await response.json();
};

export const resendStaffBadge = async (participantId) => {
  const response = await fetch(`${API_URL}/staff/resend-badge/${participantId}`, {
    method: 'POST',
    headers: getHeaders()
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors du renvoi du badge');
  }
  return await response.json();
};

export const getParticipants = async () => {
  const response = await fetch(`${API_URL}/admin/participants`, { headers: getHeaders() });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.message || 'Erreur lors de la récupération des participants');
    error.status = response.status;
    throw error;
  }
  return await response.json();
};

export const getAuditLogs = async () => {
  const response = await fetch(`${API_URL}/admin/audit-logs`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Erreur lors de la récupération des logs');
  return await response.json();
};

export const getStaff = async () => {
  const response = await fetch(`${API_URL}/admin/staff`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Erreur lors de la récupération du staff');
  return await response.json();
};

export const createStaff = async (data) => {
  const response = await fetch(`${API_URL}/admin/staff`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la création du staff');
  }
  return await response.json();
};

export const updateStaff = async (id, data) => {
  const response = await fetch(`${API_URL}/admin/staff/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la mise à jour du staff');
  }
  return await response.json();
};

export const deleteStaff = async (id) => {
  const response = await fetch(`${API_URL}/admin/staff/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la suppression');
  }
  return await response.json();
};

export const getAdmins = async () => {
  const response = await fetch(`${API_URL}/admin/admins`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Erreur lors de la récupération des admins');
  return await response.json();
};

export const createAdmin = async (data) => {
  const response = await fetch(`${API_URL}/admin/admins`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la création de l\'admin');
  }
  return await response.json();
};

export const updateAdmin = async (id, data) => {
  const response = await fetch(`${API_URL}/admin/admins/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la mise à jour de l\'administrateur');
  }
  return await response.json();
};

export const deleteAdmin = async (id) => {
  const response = await fetch(`${API_URL}/admin/admins/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la suppression');
  }
  return await response.json();
};

export const sendTeamCredentials = async (data) => {
  const response = await fetch(`${API_URL}/admin/send-team-credentials`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Erreur lors de l\'envoi des identifiants');
  return await response.json();
};

export const triggerReminders = async (password) => {
  const response = await fetch(`${API_URL}/admin/trigger-reminders`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ password })
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Erreur lors du déclenchement des rappels');
  }
  return await response.json();
};

export const triggerProgramEmail = async () => {
  const response = await fetch(`${API_URL}/admin/send-program`, {
    method: 'POST',
    headers: getHeaders()
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Erreur lors de l'envoi du programme");
  }
  return await response.json();
};

export const triggerJourJEmail = async () => {
  const response = await fetch(`${API_URL}/admin/send-jour-j`, {
    method: 'POST',
    headers: getHeaders()
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Erreur lors de l'envoi des notifications Jour J");
  }
  return await response.json();
};

export const triggerFeedbackEmail = async () => {
  const response = await fetch(`${API_URL}/admin/send-feedback`, {
    method: 'POST',
    headers: getHeaders()
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Erreur lors de l'envoi des feedbacks");
  }
  return await response.json();
};

export const reset2FA = async (userId, role) => {
  const response = await fetch(`${API_URL}/admin/2fa/reset`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ userId, role })
  });
  if (!response.ok) throw new Error('Erreur lors de la réinitialisation 2FA');
  return await response.json();
};

export const resendBadgeEmail = async (email, id) => {
  const payload = {};
  if (email) payload.email = email;
  if (id) payload.id = id;

  try {
    const response = await fetch(`${API_URL}/admin/resend-email`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    
    if (response.ok) {
      return await response.json();
    }
    
    const errData = await response.json().catch(() => ({}));
    
    // Si l'endpoint admin échoue (ex: restriction ou ancienne version), fallback sur le endpoint staff
    if (id) {
      try {
        const staffRes = await fetch(`${API_URL}/staff/resend-badge/${id}`, {
          method: 'POST',
          headers: getHeaders()
        });
        if (staffRes.ok) return await staffRes.json();
      } catch (staffErr) {
        console.warn('Fallback staff resend error:', staffErr);
      }
    }
    
    throw new Error(errData.message || 'Erreur lors du renvoi du badge');
  } catch (err) {
    if (id) {
      try {
        const staffRes = await fetch(`${API_URL}/staff/resend-badge/${id}`, {
          method: 'POST',
          headers: getHeaders()
        });
        if (staffRes.ok) return await staffRes.json();
      } catch (e) {}
    }
    throw err;
  }
};

export const updateSettings = async (data) => {
  const response = await fetch(`${API_URL}/admin/settings`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error('Erreur lors de la mise à jour des paramètres');
  return await response.json();
};

export const getPublicSettings = async () => {
  const response = await fetch(`${API_URL}/settings`);
  if (!response.ok) throw new Error('Erreur lors de la récupération des paramètres');
  return await response.json();
};

export const changePassword = async (oldPassword, newPassword, confirmPassword) => {
  const response = await fetch(`${API_URL}/change-password`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ oldPassword, newPassword, confirmPassword })
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors du changement de mot de passe');
  }
  return await response.json();
};

export const resetPassword = async (userId, role, newPassword) => {
  const response = await fetch(`${API_URL}/admin/reset-password`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ userId, role, newPassword })
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la réinitialisation');
  }
  return await response.json();
};

export const exportCSV = async () => {
  const response = await fetch(`${API_URL}/admin/export`, { headers: getHeaders() });
  if (!response.ok) throw new Error('Erreur lors de l\'export');
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `accreditations_aseguim_2026.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
};

// --- OTP & Self-Update for Participants ---

export const requestOTP = async (email) => {
  const response = await fetch(`${API_URL}/otp/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de l\'envoi du code');
  }
  return await response.json();
};

export const verifyOTP = async (email, code) => {
  const response = await fetch(`${API_URL}/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Code invalide ou expiré');
  }
  return await response.json();
};

export const updateParticipant = async (data, correctionToken) => {
  const response = await fetch(`${API_URL}/register/update`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-correction-token': correctionToken
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la mise à jour');
  }
  return await response.json();
};

export const updateParticipantStatus = async (id, status) => {
  const response = await fetch(`${API_URL}/admin/participants/${id}/status`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({ status })
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la mise à jour du statut');
  }
  return await response.json();
};

export const updateParticipantAdmin = async (id, data) => {
  const response = await fetch(`${API_URL}/admin/participants/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Erreur lors de la mise à jour');
  }
  return await response.json();
};
