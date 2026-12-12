import React, { useState } from 'react';
import API from '../services/api';

export default function ModalMotDePasseOublie({ visible, onClose, typeCompte, onSucces }) {
  const [etape, setEtape] = useState(1); 
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [nouveauPassword, setNouveauPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState('');

  if (!visible) return null;

  const handleEnvoyerCode = async (e) => {
    e.preventDefault();
    setErreur('');
    setLoading(true);
    try {
      await API.post('/auth/demander-code-reset', {
        email: email.trim(),
        type_compte: typeCompte,
      });
      setEtape(2);
    } catch (err) {
      setErreur(err.response?.data?.detail || "❌ Impossible d'envoyer le code.");
    } finally {
      setLoading(false);
    }
  };

  const handleValiderNouveauMdp = async (e) => {
    e.preventDefault();
    setErreur('');
    setLoading(true);
    try {
      const res = await API.post('/auth/confirmer-reset-password', {
        email: email.trim(),
        type_compte: typeCompte,
        code: code.trim(),
        nouveau_password: nouveauPassword,
      });
      setEtape(1);
      setCode('');
      setNouveauPassword('');
      onSucces?.(res.data?.message || "✅ Mot de passe réinitialisé !");
      onClose();
    } catch (err) {
      setErreur(err.response?.data?.detail || "❌ Code invalide ou expiré.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-card, #ffffff)',
          color: 'var(--text-primary, #1e293b)',
          borderRadius: '14px',
          padding: '28px',
          width: '90%',
          maxWidth: '420px',
          border: '1px solid var(--border-color, #e2e8f0)',
          boxShadow: '0 20px 35px rgba(0,0,0,0.25)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#118a62' }}>
            🔑 Mot de passe oublié
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
        </div>

        {erreur && (
          <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '10px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: '600', marginBottom: '14px' }}>
            {erreur}
          </div>
        )}

        {etape === 1 ? (
          <form onSubmit={handleEnvoyerCode} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary, #64748b)' }}>
              Saisissez l’adresse e-mail associée à votre compte pour recevoir un code de vérification à 6 chiffres.
            </p>
            <input
              type="email"
              required
              placeholder="votre.email@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)' }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: '#118a62', color: '#fff', border: 'none', borderRadius: '8px', padding: '11px', fontWeight: '700', cursor: 'pointer' }}
            >
              {loading ? 'Envoi en cours...' : '📩 Recevoir le code par e-mail'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleValiderNouveauMdp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#118a62', fontWeight: '600' }}>
              ✅ Code envoyé à {email}. Vérifiez votre boîte de réception.
            </p>
            <input
              type="text"
              required
              maxLength={6}
              placeholder="Code à 6 chiffres (ex: 482910)"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', letterSpacing: '3px', fontWeight: '700', textAlign: 'center' }}
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Nouveau mot de passe (min. 6 caractères)"
              value={nouveauPassword}
              onChange={(e) => setNouveauPassword(e.target.value)}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)' }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: '#118a62', color: '#fff', border: 'none', borderRadius: '8px', padding: '11px', fontWeight: '700', cursor: 'pointer' }}
            >
              {loading ? 'Validation...' : '✅ Enregistrer le nouveau mot de passe'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
