import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import logoDretfp from '/src/assets/images/logo.jpeg';
import ModalMotDePasseOublie from '../../components/ModalMotDePasseOublie';

export default function PortailPublic() {
  const navigate = useNavigate();

  const [etudiantConnecte, setEtudiantConnecte] = useState(() => {
    try {
      const saved = localStorage.getItem('dretfp_etudiant');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authTab, setAuthTab] = useState('login');
  const [menuOuvert, setMenuOuvert] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem('dretfp_theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dretfp_theme', theme);
  }, [theme]);


  const [estVraiSmartphone, setEstVraiSmartphone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  });

  const [modeMobile, setModeMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  });

  useEffect(() => {
    const handleResize = () => {
      const mobileDetecte = window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
      setEstVraiSmartphone(mobileDetecte);
      if (mobileDetecte) {
        setModeMobile(true); 
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);



  const [loginIdentifiant, setLoginIdentifiant] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regIm, setRegIm] = useState('');
  const [regNom, setRegNom] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCin, setRegCin] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [verifStatut, setVerifStatut] = useState({
    loading: false,
    verifie: false,
    existe: false,
    estMajeur: false,
    age: 0,
    nomOfficiel: '',
  });

  const [modalResetVisible, setModalResetVisible] = useState(false);


  const [session, setSession] = useState(new Date().getFullYear());
  const [documentsCoches, setDocumentsCoches] = useState(['ATTESTATION']);
  const [etablissementId, setEtablissementId] = useState('');
  const [listeCentres, setListeCentres] = useState([]);
  const [mesDemandes, setMesDemandes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const TYPES_DOCUMENTS_DISPONIBLES = [
    { id: 'ATTESTATION', label: 'Attestation de Réussite', desc: 'Document provisoire officiel attestant l’admission' },
    { id: 'RELEVE DE NOTES', label: 'Relevé de Notes Officiel', desc: 'Détail certifié des notes obtenues par matière' },
    { id: 'DIPLOME', label: 'Diplôme Définitif (CFA / CAP / BEP)', desc: 'Titre original délivré par la DRETFP' },
  ];

  useEffect(() => {
    const chargerEtablissements = async () => {
      try {
        const res = await API.get('/etablissements/liste');
        if (Array.isArray(res.data)) {
          setListeCentres(res.data);
        }
      } catch (err) {
        console.error("⚠️ Erreur chargement établissements :", err);
      }
    };
    chargerEtablissements();
  }, []);

  useEffect(() => {
    const imClean = regIm.trim().toUpperCase();
    if (imClean.length < 12) {
      setVerifStatut({ loading: false, verifie: false, existe: false, estMajeur: false, age: 0, nomOfficiel: '' });
      return;
    }

    const timer = setTimeout(async () => {
      setVerifStatut((prev) => ({ ...prev, loading: true }));
      try {
        const res = await API.get(`/auth/verifier-apprenant/${encodeURIComponent(imClean)}`);
        if (res.data?.existe) {
          setVerifStatut({
            loading: false,
            verifie: true,
            existe: true,
            estMajeur: Boolean(res.data.est_majeur),
            age: res.data.age || 0,
            nomOfficiel: `${res.data.nom_apprenant || ''} ${res.data.prenom_apprenant || ''}`.trim(),
          });
          if (!regNom && res.data.nom_apprenant) {
            setRegNom(res.data.nom_apprenant);
          }
        } else {
          setVerifStatut({ loading: false, verifie: true, existe: false, estMajeur: false, age: 0, nomOfficiel: '' });
        }
      } catch {
        setVerifStatut({ loading: false, verifie: false, existe: false, estMajeur: false, age: 0, nomOfficiel: '' });
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [regIm]);

  const chargerDemandesEtudiant = async (im) => {
    if (!im) return;
    const imPropre = im.trim().toUpperCase();

    try {
      const [resDemandes, resProfil] = await Promise.all([
        API.get('/demandes/liste'),
        API.get(`/auth/verifier-apprenant/${encodeURIComponent(imPropre)}`).catch(() => null),
      ]);

      const trActuels = resProfil?.data?.titres_retires ?? etudiantConnecte?.titres_retires ?? '';
      if (resProfil?.data?.existe && trActuels !== etudiantConnecte?.titres_retires) {
        const majEtudiant = { ...etudiantConnecte, titres_retires: trActuels };
        setEtudiantConnecte(majEtudiant);
        localStorage.setItem('dretfp_etudiant', JSON.stringify(majEtudiant));
      }

      const propres = Array.isArray(resDemandes.data)
        ? resDemandes.data.filter(
            (d) => String(d.im_apprenant || '').trim().toUpperCase() === imPropre
          )
        : [];

      const listeRetires = String(trActuels)
        .toUpperCase()
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const demandesCompletes = [...propres];
      listeRetires.forEach((cleTitre) => {
        const dejaDansListe = demandesCompletes.some((d) =>
          sansAccent(d.type_document).includes(cleTitre)
        );
        if (!dejaDansListe) {
          demandesCompletes.push({
            id_demande: `retire_${cleTitre}`,
            type_document:
              cleTitre === 'RELEVE'
                ? 'RELEVE DE NOTES'
                : cleTitre === 'DIPLOME'
                ? 'DIPLOME'
                : 'ATTESTATION',
            centre_examen: 'DRETFP AMORON’I MANIA',
            date_depot: 'Archivé',
            statut: 'RETIRE',
          });
        }
      });

      setMesDemandes(demandesCompletes);
    } catch (err) {
      console.error("Erreur chargement historique demandes étudiant :", err);
    }
  };


  useEffect(() => {
    if (etudiantConnecte?.im_apprenant) {
      chargerDemandesEtudiant(etudiantConnecte.im_apprenant);
    }
  }, [etudiantConnecte]);

    useEffect(() => {
    setDocumentsCoches((prev) => prev.filter((id) => !estDocumentDejaDemande(id)));
  }, [mesDemandes]);

  const toggleDocumentCoche = (docId) => {
    setDocumentsCoches((prev) =>
      prev.includes(docId) ? prev.filter((item) => item !== docId) : [...prev, docId]
    );
  };

  const toggleToutCocherDocuments = (checked) => {
    if (checked) {
      setDocumentsCoches(documentsDisponiblesACocher.map((d) => d.id));
    } else {
      setDocumentsCoches([]);
    }
  };

  const handleCreerCompteApprenant = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const imPropre = regIm.trim().toUpperCase();
    if (!/^.{3}-\d{4}-.{3}$/.test(imPropre)) {
      setMessage({ type: 'error', text: "❌ Format de matricule invalide. Structure exigée : XXX-0000-XXX." });
      return;
    }

    if (verifStatut.verifie && !verifStatut.existe) {
      setMessage({
        type: 'error',
        text: "❌ Création refusée : Ce numéro matricule n'existe pas dans la base officielle de la DRETFP.",
      });
      return;
    }

    if (verifStatut.estMajeur && !/^\d{12}$/.test(regCin.trim())) {
      setMessage({
        type: 'error',
        text: `⚠️ Vous avez ${verifStatut.age} ans (majeur) : veuillez saisir votre numéro CIN valide à 12 chiffres.`,
      });
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/register-apprenant', {
        im_apprenant: imPropre,
        nom_apprenant: regNom.trim().toUpperCase(),
        email: regEmail.trim().toLowerCase(),
        cin: verifStatut.estMajeur ? regCin.trim() : null,
        password: regPassword,
      });

      setMessage({
        type: 'success',
        text: res.data?.message || "✅ Compte créé avec succès ! Vous pouvez maintenant vous connecter.",
      });
      setLoginIdentifiant(imPropre);
      setRegPassword('');
      setAuthTab('login');
    } catch (err) {
      const detail = err.response?.data?.detail || "❌ Échec de la création du compte.";
      setMessage({ type: 'error', text: detail });

      if (String(detail).toLowerCase().includes('cin')) {
        const matchAge = String(detail).match(/(\d+)\s*ans/);
        setVerifStatut((prev) => ({
          ...prev,
          verifie: true,
          existe: true,
          estMajeur: true,
          age: matchAge ? parseInt(matchAge[1], 10) : 18,
        }));
      }
    } finally {
      setLoading(false);
    }
  };


  const handleConnexionApprenant = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      const res = await API.post('/auth/login-apprenant', {
        identifiant: loginIdentifiant.trim(),
        password: loginPassword,
      });

      if (res.data?.apprenant) {
        localStorage.setItem('dretfp_etudiant', JSON.stringify(res.data.apprenant));
        setEtudiantConnecte(res.data.apprenant);
        setLoginPassword('');
        setMessage({ type: '', text: '' });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.detail || "❌ Identifiant ou mot de passe incorrect.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeconnexionEtudiant = () => {
    localStorage.removeItem('dretfp_etudiant');
    setEtudiantConnecte(null);
    setMesDemandes([]);
    setMenuOuvert(false);
    setMessage({ type: '', text: '' });
  };

  const handleSoumettreFormulaire = async (e) => {
    e.preventDefault();
    if (!etablissementId) {
      setMessage({ type: 'error', text: "⚠️ Veuillez sélectionner votre établissement d'origine." });
      return;
    }
    if (documentsCoches.length === 0) {
      setMessage({ type: 'error', text: "⚠️ Veuillez cocher au moins un document à demander." });
      return;
    }

    const centreObj = listeCentres.find(
      (c) => String(c.id_etablissement ?? c.id ?? c.id_centre) === String(etablissementId)
    );
    const nomCentreTexte = centreObj?.nom_etablissement || centreObj?.nom || 'CENTRE REGIONAL DRETFP';

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await Promise.all(
        documentsCoches.map((docType) =>
          API.post('/demandes/recevoir-enligne', {
            im_apprenant: etudiantConnecte.im_apprenant,
            nom_apprenant: etudiantConnecte.nom_complet,
            session: parseInt(session, 10) || new Date().getFullYear(),
            type_document: String(docType).toUpperCase(),
            centre_examen: nomCentreTexte.trim().toUpperCase(),
          })
        )
      );

      setMessage({
        type: 'success',
        text: `🎉 ${documentsCoches.length} demande(s) enregistrée(s) avec succès ! Vous recevrez un e-mail sur ${etudiantConnecte.email} dès que vos documents seront prêts.`,
      });
      setDocumentsCoches(['ATTESTATION']);
      chargerDemandesEtudiant(etudiantConnecte.im_apprenant);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.detail || "❌ Une ou plusieurs demandes existent déjà ou ont été rejetées.",
      });
    } finally {
      setLoading(false);
    }
  };

  const sansAccent = (txt) =>
    String(txt || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .trim();

  const estDocumentDejaDemande = (docId) => {
    const cible = sansAccent(docId);
    const trEtudiant = String(etudiantConnecte?.titres_retires || '').toUpperCase();
    if (cible.includes('ATTESTATION') && trEtudiant.includes('ATTESTATION')) return true;
    if (cible.includes('RELEVE') && trEtudiant.includes('RELEVE')) return true;
    if (cible.includes('DIPLOME') && trEtudiant.includes('DIPLOME')) return true;

    return (mesDemandes || []).some((dem) => {
      const statutDem = sansAccent(dem.statut);
      if (statutDem.includes('REJET')) return false; 
      const docDem = sansAccent(dem.type_document || dem.document);
      return (
        docDem === cible ||
        (cible.includes('ATTESTATION') && docDem.includes('ATTESTATION')) ||
        (cible.includes('RELEVE') && (docDem.includes('RELEVE') || docDem.includes('NOTE'))) ||
        (cible.includes('DIPLOME') && docDem.includes('DIPLOME'))
      );
    });
  };

  const documentsDisponiblesACocher = TYPES_DOCUMENTS_DISPONIBLES.filter(
    (d) => !estDocumentDejaDemande(d.id)
  );


  return (
    <div 
      style={{
        minHeight: '100vh', 
        backgroundColor: 'var(--bg-app, #f3f6f4)', 
        color: 'var(--text-primary, #1e293b)', 
        fontFamily: "'Inter', 'Segoe UI', sans-serif", 
        paddingBottom: '50px', 
        maxWidth: !estVraiSmartphone && modeMobile ? '420px' : '100%',
        margin: !estVraiSmartphone && modeMobile ? '0 auto' : '0',
        borderLeft: !estVraiSmartphone && modeMobile ? '2px solid var(--border-color, #cbd5e1)' : 'none',
        borderRight: !estVraiSmartphone && modeMobile ? '2px solid var(--border-color, #cbd5e1)' : 'none',
        boxShadow: !estVraiSmartphone && modeMobile ? '0 10px 35px rgba(0, 0, 0, 0.18)' : 'none',
        transition: 'max-width 0.3s ease', 
      }}>
      
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: modeMobile ? '12px 16px' : '14px 32px', backgroundColor: 'var(--bg-header, #ffffff)', borderBottom: '1px solid var(--border-color, #e2e8f0)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={logoDretfp} alt="Logo DRETFP" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #118a62' }} />
          <div>
            <div style={{ fontWeight: '800', fontSize: '1.05rem' }}>DRETFP AMORON’I MANIA</div>
            <div style={{ fontSize: '0.75rem', color: '#118a62', fontWeight: '600' }}>Portail Officiel des Diplômés et Demandes de Titres</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {etudiantConnecte && (
            <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#118a62', backgroundColor: '#e6f6ec', padding: '6px 12px', borderRadius: '20px' }}>
              👤 {etudiantConnecte.im_apprenant}
            </span>
          )}

          <button
            type="button"
            onClick={() => setMenuOuvert(true)}
            title="Ouvrir le menu"
            style={{
              background: 'var(--bg-input, #f8faf9)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '8px',
              padding: '8px 10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              cursor: 'pointer',
            }}
          >
            <span style={{ width: '22px', height: '2.5px', backgroundColor: 'var(--text-primary, #1e293b)', borderRadius: '2px' }} />
            <span style={{ width: '22px', height: '2.5px', backgroundColor: 'var(--text-primary, #1e293b)', borderRadius: '2px' }} />
            <span style={{ width: '22px', height: '2.5px', backgroundColor: 'var(--text-primary, #1e293b)', borderRadius: '2px' }} />
          </button>

          <button
            type="button"
            disabled={estVraiSmartphone}
            onClick={() => {
              if (!estVraiSmartphone) {
                setModeMobile((prev) => !prev);
              }
            }}
            title={
              estVraiSmartphone
                ? "Mode PC désactivé sur smartphone"
                : modeMobile
                ? "Revenir à l'affichage PC"
                : "Basculer en affichage Mobile"
            }
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              border: estVraiSmartphone
                ? '1px solid var(--border-color, #e2e8f0)'
                : modeMobile
                ? '1.5px solid #118a62'
                : '1px solid var(--border-color, #e2e8f0)',
              backgroundColor: estVraiSmartphone
                ? 'var(--bg-input, #f1f5f9)'
                : modeMobile
                ? '#e6f6ec'
                : 'var(--bg-input, #f8faf9)',
              color: estVraiSmartphone ? '#94a3b8' : modeMobile ? '#118a62' : 'var(--text-primary, #1e293b)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.15rem',
              cursor: estVraiSmartphone ? 'not-allowed' : 'pointer',
              opacity: estVraiSmartphone ? 0.45 : 1,
              transition: 'all 0.2s ease',
            }}
          >
            {estVraiSmartphone || modeMobile ? '💻' : '📱'}
          </button>


        </div>
      </nav>

      {menuOuvert && (
        <div
          onClick={() => setMenuOuvert(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(3px)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '310px', maxWidth: '85vw', height: '100%', backgroundColor: 'var(--bg-card, #ffffff)', borderLeft: '1px solid var(--border-color, #e2e8f0)', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '-8px 0 24px rgba(0,0,0,0.18)', textAlign: 'left' }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color, #e2e8f0)', paddingBottom: '14px', marginBottom: '18px' }}>
                <span style={{ fontWeight: '800', fontSize: '1rem', color: '#118a62' }}>Menu Portail DRETFP</span>
                <button
                  type="button"
                  onClick={() => setMenuOuvert(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--text-primary, #1e293b)' }}
                >
                  ✕
                </button>
              </div>

              {etudiantConnecte && (
                <div style={{ backgroundColor: 'var(--bg-input, #f8faf9)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)', marginBottom: '18px', fontSize: '0.82rem' }}>
                  <div style={{ fontWeight: '800', fontSize: '0.9rem' }}>{etudiantConnecte.nom_complet}</div>
                  <div style={{ color: '#118a62', fontWeight: '700', marginTop: '2px' }}>IM : {etudiantConnecte.im_apprenant}</div>
                  <div style={{ color: 'var(--text-secondary, #64748b)', marginTop: '2px' }}>{etudiantConnecte.email}</div>
                  {etudiantConnecte.cin && (
                    <div style={{ color: 'var(--text-secondary, #64748b)', marginTop: '2px' }}>CIN : {etudiantConnecte.cin}</div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ backgroundColor: 'var(--bg-input, #f8faf9)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)', fontSize: '0.8rem', lineHeight: '1.5' }}>
                  <div style={{ fontWeight: '700', color: '#118a62', marginBottom: '4px' }}>ℹ️ Pièces exigées pour le retrait :</div>
                  <div>• Copie CIN (si ≥ 18 ans) ou Acte de naissance</div>
                  <div>• Numéro d'inscription</div>
                  <div>• E-mail de notification de fin d’édition</div>
                </div>

                <button
                  type="button"
                  onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                  style={{ textAlign: 'left', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)', backgroundColor: 'var(--bg-input, #f8faf9)', color: 'var(--text-primary, #1e293b)', fontWeight: '600', cursor: 'pointer', marginTop: '6px' }}
                >
                  {theme === 'light' ? '🌙 Activer le Mode Sombre' : '☀️ Activer le Mode Clair'}
                </button>

              </div>
            </div>

            {etudiantConnecte && (
              <button
                type="button"
                onClick={handleDeconnexionEtudiant}
                style={{ width: '100%', padding: '11px', borderRadius: '8px', border: 'none', backgroundColor: '#dc2626', color: '#ffffff', fontWeight: '700', cursor: 'pointer' }}
              >
                 Se déconnecter
              </button>
            )}
          </div>
        </div>
      )}

      <div style={{ maxWidth: '860px', margin: '36px auto', padding: '0 20px' }}>
        {message.text && (
          <div style={{
            padding: '14px 18px',
            borderRadius: '10px',
            marginBottom: '22px',
            fontWeight: '600',
            fontSize: '0.88rem',
            backgroundColor: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#166534' : '#991b1b',
            border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`,
          }}>
            {message.text}
          </div>
        )}

        {!etudiantConnecte ? (
          <div style={{ maxWidth: '520px', margin: '0 auto', backgroundColor: 'var(--bg-card, #ffffff)', borderRadius: '14px', border: '1px solid var(--border-color, #e2e8f0)', padding: '30px', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)' }}>
            <div style={{ textAlign: 'center', marginBottom: '22px' }}>
              <h2 style={{ margin: '0 0 6px 0', fontSize: '1.35rem', fontWeight: '800', color: '#118a62' }}>
                Espace Personnel du Diplômé
              </h2>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary, #64748b)' }}>
                Créez votre compte officiel (réservé aux candidats enregistrés dans la base DRETFP) pour commander et suivre vos titres.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', backgroundColor: 'var(--bg-input, #f8faf9)', padding: '5px', borderRadius: '10px', marginBottom: '22px' }}>
              <button
                type="button"
                onClick={() => { setAuthTab('login'); setMessage({ type: '', text: '' }); }}
                style={{
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  backgroundColor: authTab === 'login' ? '#118a62' : 'transparent',
                  color: authTab === 'login' ? '#ffffff' : 'var(--text-primary, #1e293b)',
                }}
                            >
                🔐 Se connecter
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setMessage({ type: '', text: '' }); }}
                style={{
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  backgroundColor: authTab === 'register' ? '#118a62' : 'transparent',
                  color: authTab === 'register' ? '#ffffff' : 'var(--text-primary, #1e293b)',
                }}
              >
                📝 Créer un compte
              </button>
            </div>

            {authTab === 'login' ? (
              <form onSubmit={handleConnexionApprenant} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.84rem' }}>
                    Numéro d'inscription ou Adresse E-mail 
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 1CA-0001-DRT ou nom@gmail.com"
                    value={loginIdentifiant}
                    onChange={(e) => setLoginIdentifiant(e.target.value)}
                    style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.84rem' }}>
                    Mot de passe 
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    style={{ width: '100%', padding: '11px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ textAlign: 'right', marginTop: '-8px' }}>
                  <button
                    type="button"
                    onClick={() => setModalResetVisible(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#118a62',
                      fontSize: '0.82rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>


                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: '#118a62', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '12px', fontWeight: '700', fontSize: '0.92rem', cursor: 'pointer' }}
                >
                  {loading ? 'Connexion en cours...' : ' Accéder à mon espace'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCreerCompteApprenant} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.84rem' }}>
                    Numéro d'inscription
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="Ex: 1CA-0001-DRT"
                    value={regIm}
                    onChange={(e) => setRegIm(e.target.value.toUpperCase())}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}
                  />
                  {verifStatut.loading && (
                    <div style={{ fontSize: '0.76rem', color: '#0284c7', marginTop: '4px' }}>
                      ⏳ Vérification dans le registre DRETFP...
                    </div>
                  )}
                  {verifStatut.verifie && !verifStatut.existe && (
                    <div style={{ fontSize: '0.78rem', color: '#dc2626', fontWeight: '700', marginTop: '4px' }}>
                      ❌ Numéro d'inscription introuvable dans la base de données officielle.
                    </div>
                  )}
                  {verifStatut.verifie && verifStatut.existe && (
                    <div style={{ fontSize: '0.78rem', color: '#118a62', fontWeight: '700', marginTop: '4px' }}>
                      ✅ Candidat reconnu : {verifStatut.nomOfficiel} ({verifStatut.age} ans)
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.84rem' }}>
                    Nom de famille 
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: RAKOTO"
                    value={regNom}
                    onChange={(e) => setRegNom(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box', textTransform: 'uppercase' }}
                  />
                </div>

                {verifStatut.estMajeur && (
                  <div style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #118a62', padding: '12px', borderRadius: '8px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '700', fontSize: '0.82rem', color: '#166534' }}>
                      🪪 Numéro CIN (12 chiffres — Obligatoire{verifStatut.age ? ` : ${verifStatut.age} ans` : ''}) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={12}
                      placeholder="Ex: 201011023456"
                      value={regCin}
                      onChange={(e) => setRegCin(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1.5px solid #118a62', boxSizing: 'border-box' }}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.84rem' }}>
                    Adresse E-mail (pour notification de fin de traitement) 
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="votre.email@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.84rem' }}>
                    Choisir un mot de passe 
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 caractères"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || (verifStatut.verifie && !verifStatut.existe)}
                  style={{
                    backgroundColor: verifStatut.verifie && !verifStatut.existe ? '#94a3b8' : '#118a62',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    fontWeight: '700',
                    fontSize: '0.92rem',
                    cursor: verifStatut.verifie && !verifStatut.existe ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? 'Création en cours...' : '✅ Valider et créer mon compte'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ backgroundColor: 'var(--bg-card, #ffffff)', borderRadius: '12px', border: '1px solid var(--border-color, #e2e8f0)', borderLeft: '5px solid #118a62', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#118a62', fontWeight: '700', textTransform: 'uppercase' }}>
                  Candidat Authentifié
                </div>
                <h2 style={{ margin: '4px 0', fontSize: '1.2rem', fontWeight: '800' }}>{etudiantConnecte.nom_complet}</h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary, #64748b)' }}>
                  N° d'inscription : <strong>{etudiantConnecte.im_apprenant}</strong> • Notification : <strong>{etudiantConnecte.email}</strong>
                  {etudiantConnecte.cin && (
                    <>
                      {' '}• CIN : <strong>{etudiantConnecte.cin}</strong>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--bg-card, #ffffff)', borderRadius: '12px', border: '1px solid var(--border-color, #e2e8f0)', padding: '28px' }}>
              <h3 style={{ margin: '0 0 18px 0', fontSize: '1.1rem', fontWeight: '700' }}>
                📄 Sélectionnez les Titres à Demander
              </h3>

              <form onSubmit={handleSoumettreFormulaire} style={{ display: 'grid', gridTemplateColumns: modeMobile ? '1fr' : '1fr 1fr', gap: modeMobile ? '14px' : '18px' }}>
                <div style={{ gridColumn: modeMobile ? 'auto' : '1 / span 2' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.86rem' }}>
                    Établissement d’Origine :
                  </label>
                  <select
                    required
                    value={etablissementId}
                    onChange={(e) => setEtablissementId(e.target.value)}
                    style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: '6px', border: '1px solid var(--border-color, #dadce0)', backgroundColor: 'var(--bg-input, #fff)', color: 'var(--text-primary, #202124)', fontSize: '0.92rem' }}
                  >
                    <option value="">-- Sélectionnez votre centre d’études --</option>
                    {(listeCentres || []).map((c) => (
                      <option key={c.id_etablissement ?? c.id ?? c.id_centre} value={c.id_etablissement ?? c.id ?? c.id_centre}>
                        {c.nom_etablissement || c.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: modeMobile ? 'auto' : '1 / span 2' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.86rem' }}>
                    Session d’Examen :
                  </label>
                  <input
                    type="number"
                    required
                    min="2000"
                    max="2035"
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    style={{ width: '100%', height: '42px', padding: '0 12px', borderRadius: '6px', border: '1px solid var(--border-color, #dadce0)', backgroundColor: 'var(--bg-input, #fff)', color: 'var(--text-primary, #202124)', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ gridColumn: modeMobile ? 'auto' : '1 / span 2' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <label style={{ fontWeight: '700', fontSize: '0.9rem' }}>
                      Types de documents demandés ({documentsCoches.length} sélectionné(s)) :
                    </label>

                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: documentsDisponiblesACocher.length === 0 ? 'not-allowed' : 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        color: documentsDisponiblesACocher.length === 0 ? '#94a3b8' : '#118a62',
                        backgroundColor: documentsDisponiblesACocher.length === 0 ? '#f1f5f9' : '#e6f6ec',
                        padding: '5px 12px',
                        borderRadius: '6px',
                      }}
                    >
                      <input
                        type="checkbox"
                        disabled={documentsDisponiblesACocher.length === 0}
                        checked={
                          documentsDisponiblesACocher.length > 0 &&
                          documentsCoches.length === documentsDisponiblesACocher.length
                        }
                        onChange={(e) => toggleToutCocherDocuments(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: '#118a62', cursor: documentsDisponiblesACocher.length === 0 ? 'not-allowed' : 'pointer' }}
                      />
                      <span>Tout cocher</span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {TYPES_DOCUMENTS_DISPONIBLES.map((doc) => {
                      const dejaDemande = estDocumentDejaDemande(doc.id);
                      const estCoche = !dejaDemande && documentsCoches.includes(doc.id);

                      return (
                        <label
                          key={doc.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            padding: '12px 14px',
                            borderRadius: '8px',
                            border: dejaDemande
                              ? '1px solid #fecaca'
                              : estCoche
                              ? '1.5px solid #118a62'
                              : '1px solid var(--border-color, #dadce0)',
                            backgroundColor: dejaDemande
                              ? 'rgba(254, 226, 226, 0.35)'
                              : estCoche
                              ? 'rgba(17, 138, 98, 0.08)'
                              : 'var(--bg-input, #f8faf9)',
                            cursor: dejaDemande ? 'not-allowed' : 'pointer',
                            opacity: dejaDemande ? 0.85 : 1,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {dejaDemande ? (
                              <span
                                title="Document déjà demandé"
                                style={{
                                  width: '20px',
                                  height: '20px',
                                  borderRadius: '4px',
                                  backgroundColor: '#fee2e2',
                                  border: '1.5px solid #dc2626',
                                  color: '#dc2626',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.8rem',
                                  fontWeight: '900',
                                  flexShrink: 0,
                                }}
                              >
                                ✕
                              </span>
                            ) : (
                              <input
                                type="checkbox"
                                checked={estCoche}
                                onChange={() => toggleDocumentCoche(doc.id)}
                                style={{ width: '18px', height: '18px', accentColor: '#118a62', cursor: 'pointer', flexShrink: 0 }}
                              />
                            )}

                            <div>
                              <div style={{ fontWeight: '700', fontSize: '0.9rem', color: dejaDemande ? '#991b1b' : 'var(--text-primary, #1e293b)' }}>
                                {doc.label}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}>
                                {doc.desc}
                              </div>
                            </div>
                          </div>

                          {dejaDemande && (
                            <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#dc2626', backgroundColor: '#fee2e2', padding: '3px 8px', borderRadius: '6px', flexShrink: 0 }}>
                              Déjà demandé
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>


                <div style={{ gridColumn: modeMobile ? 'auto' : '1 / span 2', marginTop: '12px' }}>
                  <button
                    type="submit"
                    disabled={loading || documentsCoches.length === 0}
                    style={{
                      width: '100%',
                      height: '46px',
                      backgroundColor: documentsCoches.length === 0 ? '#94a3b8' : '#118a62',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '0.95rem',
                      cursor: loading || documentsCoches.length === 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? '⏳ Transmission en cours...' : ` Envoyer ${documentsCoches.length} Demande(s) en Ligne`}
                  </button>
                </div>
              </form>
            </div>

            <div style={{ backgroundColor: 'var(--bg-card, #ffffff)', borderRadius: '12px', border: '1px solid var(--border-color, #e2e8f0)', padding: '26px' }}>
              <h3 style={{ margin: '0 0 14px 0', fontSize: '1.05rem', fontWeight: '700' }}>
                📊 Suivi de mes Demandes ({mesDemandes.length})
              </h3>

              {mesDemandes.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary, #64748b)', margin: 0 }}>
                  Vous n’avez encore déposé aucune demande de titre.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--bg-input, #f8faf9)', textAlign: 'left', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                        <th style={{ padding: '10px' }}>Document</th>
                        <th style={{ padding: '10px' }}>Centre</th>
                        <th style={{ padding: '10px' }}>Date dépôt</th>
                        <th style={{ padding: '10px' }}>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mesDemandes.map((dem, idx) => {
                        const st = String(dem.statut || 'EN_ATTENTE').toUpperCase().trim();
                        const estRetire = st === 'RETIRE' || st === 'RETIRÉ';
                        const estTermine = st === 'TERMINER' || st === 'TERMINÉ' || st === 'OBTENU';

                        return (
                          <tr key={dem.id_demande ?? idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                            <td style={{ padding: '10px', fontWeight: '700' }}>{dem.type_document}</td>
                            <td style={{ padding: '10px' }}>{dem.centre_examen}</td>
                            <td style={{ padding: '10px' }}>{dem.date_depot || 'Récemment'}</td>
                            <td style={{ padding: '10px' }}>
                              <span
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: '12px',
                                  fontSize: '0.76rem',
                                  fontWeight: '700',
                                  backgroundColor: estRetire ? '#dcfce7' : estTermine ? '#d1fae5' : '#fef3c7',
                                  color: estRetire ? '#15803d' : estTermine ? '#047857' : '#92400e',
                                }}
                              >
                                {estRetire
                                  ? '🤝 Retiré'
                                  : estTermine
                                  ? '✅ Terminé (Prêt pour retrait)'
                                  : `⏳ ${st.replace('_', ' ')}`}
                              </span>

                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ModalMotDePasseOublie
        visible={modalResetVisible}
        onClose={() => setModalResetVisible(false)}
        typeCompte="apprenant"
        onSucces={(msg) => setMessage({ type: 'success', text: msg })}
      />
   

    </div>
  );
}


