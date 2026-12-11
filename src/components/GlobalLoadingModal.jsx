import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import API from '../services/api';

export default function GlobalLoadingModal() {
  const [requetesActives, setRequetesActives] = useState(0);
  const [lotEnCours, setLotEnCours] = useState(false); 
  const [messageChargement, setMessageChargement] = useState({
    titre: 'Actualisation en cours...',
    sousTitre: 'Veuillez patienter pendant la mise à jour des données.',
  });

  const [alerteModal, setAlerteModal] = useState({
    visible: false,
    texte: '',
    type: 'success',
  });

  const [questionModal, setQuestionModal] = useState({
    visible: false,
    texte: '',
    estSuppression: false,
  });
  const resolveConfirmRef = useRef(null);

  useEffect(() => {
    window.demarrerLot = (titre = 'Traitement groupé en cours...', sousTitre = 'Mise à jour simultanée des éléments sélectionnés.') => {
      setMessageChargement({ titre, sousTitre });
      setLotEnCours(true);
    };
    window.terminerLot = () => {
      setLotEnCours(false);
    };

    const originalAlert = window.alert;
    window.alert = (msg) => {
      const texteStr = String(msg || '');
      const texteMin = texteStr.toLowerCase();

      const estSuccesExplicite =
        texteStr.includes('✅') ||
        texteMin.includes('succès') ||
        texteMin.includes('réussie') ||
        texteMin.includes('validée');

      const estErreur =
        !estSuccesExplicite &&
        (texteMin.includes('erreur') ||
          texteMin.includes('impossible') ||
          texteMin.includes('échec') ||
          texteMin.includes('rejet') ||
          texteStr.includes('❌') ||
          texteStr.includes('⚠️') ||
          texteStr.includes('🚨'));

      const textePropre = texteStr.replace(/^[\s\uFE0F\u20E3✅❌⚠️ℹ️🚨📊🗑️]+/u, '');

      setAlerteModal({
        visible: true,
        texte: textePropre,
        type: estErreur ? 'error' : 'success',
      });
    };

    window.confirmModal = (msg) => {
      const texteStr = String(msg || '');
      const estSuppression =
        texteStr.toLowerCase().includes('supprimer') ||
        texteStr.toLowerCase().includes('définitivement') ||
        texteStr.toLowerCase().includes('rejeter') ||
        texteStr.includes('🗑️');

      const textePropre = texteStr.replace(/^[\s\uFE0F\u20E3🗑️❓⚠️ℹ️]+/u, '');

      setQuestionModal({
        visible: true,
        texte: textePropre,
        estSuppression,
      });

      return new Promise((resolve) => {
        resolveConfirmRef.current = resolve;
      });
    };

    const estRequeteSuivie = (config) => {
      if (!config) return false;
      const methode = config.method?.toUpperCase() || '';
      const url = (config.url || '').toLowerCase();
      if (url.includes('/historique/ajouter')) return false;
      return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(methode) || Boolean(config.showLoader);
    };

    const onRequest = (config) => {
      if (!estRequeteSuivie(config)) return config;

      const methode = config.method?.toUpperCase() || '';
      const url = (config.url || '').toLowerCase();

      if (config.loaderTitle) {
        setMessageChargement({
          titre: config.loaderTitle,
          sousTitre: config.loaderSubtitle || 'Veuillez patienter un instant...',
        });
      } else if (methode === 'DELETE' || url.includes('supprimer') || url.includes('delete') || url.includes('vider')) {
        setMessageChargement({
          titre: 'Suppression en cours...',
          sousTitre: 'Effacement des enregistrements sélectionnés dans la base.',
        });
      } else if (url.includes('import')) {
        setMessageChargement({
          titre: 'Importation en cours...',
          sousTitre: 'Analyse, vérification et enregistrement des données dans MySQL.',
        });
      } else if (url.includes('export')) {
        setMessageChargement({
          titre: 'Exportation en cours...',
          sousTitre: 'Préparation et téléchargement du fichier.',
        });
      } else if (url.includes('pdf') || url.includes('generer')) {
        setMessageChargement({
          titre: 'Génération du PDF en cours...',
          sousTitre: 'Édition officielle du document au format A4.',
        });
      } else if (url.includes('valider') || url.includes('terminer') || url.includes('statut')) {
        setMessageChargement({
          titre: 'Validation en cours...',
          sousTitre: 'Mise à jour du statut officiel du dossier.',
        });
      } else if (url.includes('demande')) {
        setMessageChargement({
          titre: 'Demande en cours...',
          sousTitre: 'Transmission et enregistrement de la demande.',
        });
      } else if (methode === 'PUT' || methode === 'PATCH' || url.includes('modifier') || url.includes('update')) {
        setMessageChargement({
          titre: 'Modification en cours...',
          sousTitre: 'Enregistrement des modifications dans la base de données.',
        });
      } else if (methode === 'POST') {
        setMessageChargement({
          titre: 'Connexion en cours...',
          sousTitre: 'Création et sauvegarde du nouvel enregistrement.',
        });
      }

      setRequetesActives((prev) => prev + 1);
      return config;
    };

    const onResponse = (response) => {
      if (estRequeteSuivie(response.config)) {
        setRequetesActives((prev) => Math.max(0, prev - 1));
      }
      return response;
    };

    const onError = (error) => {
      if (estRequeteSuivie(error.config)) {
        setRequetesActives((prev) => Math.max(0, prev - 1));
      }
      return Promise.reject(error);
    };


    const reqAx = axios.interceptors.request.use(onRequest, onError);
    const resAx = axios.interceptors.response.use(onResponse, onError);
    const reqApi = API.interceptors.request.use(onRequest, onError);
    const resApi = API.interceptors.response.use(onResponse, onError);

    return () => {
      window.alert = originalAlert;
      delete window.confirmModal;
      delete window.demarrerLot;
      delete window.terminerLot;
      axios.interceptors.request.eject(reqAx);
      axios.interceptors.response.eject(resAx);
      API.interceptors.request.eject(reqApi);
      API.interceptors.response.eject(resApi);
    };
  }, []);

  useEffect(() => {
    if (alerteModal.visible && alerteModal.type === 'success') {
      const timer = setTimeout(() => {
        setAlerteModal((prev) => ({ ...prev, visible: false }));
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [alerteModal.visible, alerteModal.type]);

  const handleReponseConfirmation = (choix) => {
    setQuestionModal((prev) => ({ ...prev, visible: false }));
    if (resolveConfirmRef.current) {
      resolveConfirmRef.current(choix);
      resolveConfirmRef.current = null;
    }
  };

  const chargementActif = lotEnCours || requetesActives > 0;
  const estVisible = questionModal.visible || chargementActif || alerteModal.visible;
  if (!estVisible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        fontFamily: "'Inter', 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '30px 36px',
          boxShadow: '0 20px 35px -5px rgba(15, 23, 42, 0.22), 0 8px 15px -6px rgba(15, 23, 42, 0.12)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: '430px',
          width: '90%',
        }}
      >
        {questionModal.visible ? (
          <>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                backgroundColor: questionModal.estSuppression ? '#fee2e2' : '#e0f2fe',
                color: questionModal.estSuppression ? '#dc2626' : '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                marginBottom: '16px',
              }}
            >
              {questionModal.estSuppression ? '🗑️' : '?'}
            </div>

            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.12rem', fontWeight: '700', color: '#0f172a' }}>
              {questionModal.estSuppression ? 'Confirmation de suppression' : 'Confirmation requise'}
            </h3>

            <p style={{ margin: '0 0 24px 0', fontSize: '0.88rem', color: '#475569', lineHeight: '1.5' }}>
              {questionModal.texte}
            </p>

            <div style={{ display: 'flex', gap: '12px', width: '100%', justifyContent: 'center' }}>
              <button
                onClick={() => handleReponseConfirmation(false)}
                style={{
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '10px 22px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  flex: 1,
                }}
              >
                Annuler
              </button>
              <button
                onClick={() => handleReponseConfirmation(true)}
                style={{
                  backgroundColor: questionModal.estSuppression ? '#dc2626' : '#0284c7',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 22px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  flex: 1,
                }}
              >
                Confirmer
              </button>
            </div>
          </>
        ) : chargementActif ? (
          <>
            <div className="dretfp-spinner" style={{ marginBottom: '20px' }} />
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>
              {messageChargement.titre}
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
              {messageChargement.sousTitre}
            </p>
          </>
        ) : (
          <>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: alerteModal.type === 'error' ? '#fee2e2' : '#dcfce7',
                color: alerteModal.type === 'error' ? '#dc2626' : '#16a34a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.75rem',
                fontWeight: 'bold',
                marginBottom: '16px',
              }}
            >
              {alerteModal.type === 'error' ? '✕' : '✓'}
            </div>

            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>
              {alerteModal.type === 'error' ? 'Opération interrompue' : 'Opération réussie'}
            </h3>

            <p style={{ margin: '0 0 20px 0', fontSize: '0.88rem', color: '#475569', lineHeight: '1.45' }}>
              {alerteModal.texte}
            </p>

            <button
              onClick={() => setAlerteModal((prev) => ({ ...prev, visible: false }))}
              style={{
                backgroundColor: alerteModal.type === 'error' ? '#dc2626' : '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '9px 28px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              OK
            </button>
          </>
        )}
      </div>
    </div>
  );
}

