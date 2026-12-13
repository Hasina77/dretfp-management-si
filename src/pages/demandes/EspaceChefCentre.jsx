import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import * as XLSX from 'xlsx';
import logoDretfp from '/src/assets/images/logo.jpeg';

const EspaceChefCentre = () => {
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [modeSaisie, setModeSaisie] = useState(''); 
  const [listeApprenants, setListeApprenants] = useState([]);
  const [loading, setLoading] = useState(false);

  
  const [theme, setTheme] = useState(() => localStorage.getItem('dretfp_theme') || 'light');

  const [listeEtablissements, setListeEtablissements] = useState([]);
  const [listeSecteurs, setListeSecteurs] = useState([]);
  const [listeFilieres, setListeFilieres] = useState([]);
  const [listeMetiers, setListeMetiers] = useState([]);
  const [listeExamens, setListeExamens] = useState([]);

  const [listeMatieres, setListeMatieres] = useState([]);
  const [notesSaisies, setNotesSaisies] = useState({});

  const idEtablissementChef = localStorage.getItem('centre_affectation');
  const userRole = localStorage.getItem('user_role');
  const token = localStorage.getItem('dretfp_token');

  const [fichierDocument, setFichierDocument] = useState(null);
  const [envoiDocLoading, setEnvoiDocLoading] = useState(false);
  const [mesDocumentsEnvoyes, setMesDocumentsEnvoyes] = useState([]);

  const idEtabConnecte = localStorage.getItem('centre_affectation') || localStorage.getItem('id_etablissement') || '';
  const usernameChefConnecte = localStorage.getItem('user_username') || localStorage.getItem('username') || 'chef_centre';

  const [nouveauCandidat, setNouveauCandidat] = useState({
    im_apprenant: '',
    nom_apprenant: '',
    prenom_apprenant: '',
    date_naiss: '2004-01-01',
    lieu_naiss: '',
    examen_id: '',
    secteur_id: '',
    filiere_id: '',
    metier_id: '',
    session: new Date().getFullYear(),
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dretfp_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const chargerMesDocuments = async () => {
    if (!idEtabConnecte) return;
    try {
      const res = await API.get(`/chefs-centre/documents/${idEtabConnecte}`);
      setMesDocumentsEnvoyes(res.data || []);
    } catch (err) {
      console.error("Erreur chargement de mes documents :", err);
    }
  };

  useEffect(() => {
    chargerMesDocuments();
  }, [idEtabConnecte]);

  useEffect(() => {
    if (!token) {
      alert("🔒 Accès refusé : Veuillez vous connecter pour accéder à l'espace Chef de Centre.");
      navigate('/login');
      return;
    }
    if (userRole !== 'AGENT_CENTRE' && userRole !== 'ADMIN_DRETFP') {
      alert("⚠️ Droits insuffisants : Cet espace est strictement réservé aux Chefs de Centre officiels.");
      navigate('/login');
      return;
    }
    setIsAuthorized(true);
  }, [token, userRole, navigate]);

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

  const chargerNomenclatures = async () => {
      const extraireListe = (res) => {
        if (Array.isArray(res?.data)) return res.data;
        if (Array.isArray(res?.data?.items)) return res.data.items;
        if (Array.isArray(res?.data?.data)) return res.data.data;
        return [];
      };

  const resMatieres = await API.get('/matieres/liste');
   setListeMatieres(resMatieres.data || []);

  const fetchSecurise = async (urls) => {
    for (const url of urls) {
      try {
        const res = await API.get(url);
        const liste = extraireListe(res);
        if (liste.length > 0) return liste;
      } catch (e) {
      }
    }
    return [];
  };

  try {
    const [etabs, secteurs, filieres, metiers, examens, matieres] = await Promise.all([
      fetchSecurise(['/etablissements/liste', '/etablissements']),
      fetchSecurise(['/secteurs/liste', '/secteurs']),
      fetchSecurise(['/filieres/liste', '/filieres']),
      fetchSecurise(['/metiers/liste', '/metiers']),
      fetchSecurise(['/examens/liste', '/examens']),
      fetchSecurise(['/examens/matieres', '/matieres/liste', '/matieres']),
    ]);

    setListeEtablissements(etabs);
    setListeSecteurs(secteurs);
    setListeFilieres(filieres);
    setListeMetiers(metiers);
    setListeExamens(examens);
    setListeMatieres(matieres);
  } catch (err) {
    console.error("❌ Erreur lors du chargement des nomenclatures :", err);
  }
};


  useEffect(() => {
    if (isAuthorized) {
      chargerNomenclatures();
    }
  }, [isAuthorized]);

  const examenSelectionneObj = listeExamens.find(
    (ex) => String(ex.id_examen ?? ex.id) === String(nouveauCandidat.examen_id)
  );

  const matieresCompatibles = nouveauCandidat.examen_id
    ? listeMatieres.filter(
        (m) =>
          String(m.examen_id ?? m.id_examen) === String(nouveauCandidat.examen_id) ||
          (examenSelectionneObj &&
            String(m.nom_exam || m.examen || '').toLowerCase() ===
              String(examenSelectionneObj.nom_exam || examenSelectionneObj.nom_examen || '').toLowerCase())
      )
    : [];

  const infosCandidatCompletes =
    nouveauCandidat.im_apprenant.trim() !== '' &&
    nouveauCandidat.nom_apprenant.trim() !== '' &&
    nouveauCandidat.prenom_apprenant.trim() !== '' &&
    nouveauCandidat.examen_id !== '';

  const calculerMoyenneEtMention = () => {
    const valeurs = Object.values(notesSaisies)
      .map((v) => parseFloat(v))
      .filter((n) => !isNaN(n));
    if (valeurs.length === 0) return { moyenne: 0, mention: 'EN ATTENTE' };
    const moy = Number((valeurs.reduce((a, b) => a + b, 0) / valeurs.length).toFixed(2));
    let mention = 'AJOURNÉ';
    if (moy >= 16) mention = 'TRÈS BIEN';
    else if (moy >= 14) mention = 'BIEN';
    else if (moy >= 12) mention = 'ASSEZ BIEN';
    else if (moy >= 10) mention = 'PASSABLE';
    return { moyenne: moy, mention };
  };

  const etabActuel = listeEtablissements.find(
    (e) => Number(e.id_etablissement ?? e.id ?? e.id_centre) === Number(idEtabConnecte)
  );
  const nomCentreAffiche =
    etabActuel?.nom_etablissement || etabActuel?.nom || `Centre N° ${idEtabConnecte || 'Régional'}`;

  const handleTelechargerModeleExcel = () => {
    const modeleLignes = [
      {
        'Matricule (IM)': '1CA-0001-DRT',
        'Nom': 'RAKOTO',
        'Prénoms': 'Jean Pierre',
        'Date de Naissance': '15/05/2004',
        'Lieu de Naissance': 'Ambositra',
        'Examen': listeExamens[0]?.nom_exam || listeExamens[0]?.nom_examen || 'CAP',
        'Secteur': listeSecteurs[0]?.nom_secteur || 'BTP',
        'Filière': listeFilieres[0]?.nom_filiere || 'Génie Civil',
        'Métier': listeMetiers[0]?.nom_metier || 'Maçonnerie',
        'Session': new Date().getFullYear(),
      },
    ];
    const ws = XLSX.utils.json_to_sheet(modeleLignes);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Candidats_Session');
    XLSX.writeFile(wb, `Modele_Candidats_${nomCentreAffiche.replace(/\s+/g, '_')}.xlsx`);
  };

  const handleAjouterCandidatListe = (e) => {
    e.preventDefault();
    const imPropre = nouveauCandidat.im_apprenant.trim().toUpperCase();
    const patternMatricule = /^.{3}-\d{4}-.{3}$/;

    if (!patternMatricule.test(imPropre)) {
      alert("❌ Format de matricule invalide. Structure exigée : XXX-0000-XXX (Ex : 1CA-0001-DRT).");
      return;
    }

    if (listeApprenants.some((a) => a.im_apprenant === imPropre)) {
      alert(`⚠️ Le matricule ${imPropre} est déjà présent dans votre liste en attente d'envoi.`);
      return;
    }

    const sectObj = listeSecteurs.find((s) => String(s.id_secteur ?? s.id) === String(nouveauCandidat.secteur_id));
    const filObj = listeFilieres.find((f) => String(f.id_filiere ?? f.id) === String(nouveauCandidat.filiere_id));
    const metObj = listeMetiers.find((m) => String(m.id_metier ?? m.id) === String(nouveauCandidat.metier_id));
    const { moyenne, mention } = calculerMoyenneEtMention();

    const candidatPret = {
      im_apprenant: imPropre,
      nom_apprenant: nouveauCandidat.nom_apprenant.trim().toUpperCase(),
      prenom_apprenant: nouveauCandidat.prenom_apprenant.trim(),
      date_naiss: nouveauCandidat.date_naiss || '2004-01-01',
      lieu_naiss: nouveauCandidat.lieu_naiss.trim().toUpperCase() || 'AMBOSITRA',
      examen_nom: examenSelectionneObj?.nom_exam || examenSelectionneObj?.nom_examen || 'CAP',
      secteur_nom: sectObj?.nom_secteur || sectObj?.nom || 'Général',
      filiere_nom: filObj?.nom_filiere || filObj?.nom || 'Générale',
      metier_nom: metObj?.nom_metier || metObj?.nom || 'Général',
      session: parseInt(nouveauCandidat.session, 10) || new Date().getFullYear(),
      notes: { ...notesSaisies },
      moyenne,
      mention,
    };

    setListeApprenants((prev) => [...prev, candidatPret]);
    setNotesSaisies({});
    setNouveauCandidat((prev) => ({
      ...prev,
      im_apprenant: '',
      nom_apprenant: '',
      prenom_apprenant: '',
      lieu_naiss: '',
    }));
  };

  const handleSupprimerCandidatListe = (im) => {
    setListeApprenants((prev) => prev.filter((c) => c.im_apprenant !== im));
  };

    const handleTransmettreADistance = async () => {
    if (listeApprenants.length === 0) return;
    setLoading(true);
    try {
      const res = await API.post('/chefs-centre/transmettre-dossiers-saisie', {
        id_etablissement: parseInt(idEtabConnecte, 10) || 1,
        chef_username: usernameChefConnecte,
        candidats: listeApprenants,
      });
      alert(res.data?.message || "✅ Dossiers Liste Apprenants et Notes envoyés à l'Administration !");
      setListeApprenants([]);
      setNotesSaisies({});
      chargerMesDocuments();
    } catch (err) {
      alert(err.response?.data?.detail || "❌ Échec de la génération et transmission des dossiers.");
    } finally {
      setLoading(false);
    }
  };


  const handleEnvoyerDocumentOfficiel = async (e) => {
    e.preventDefault();
    if (!fichierDocument) {
      alert("⚠️ Veuillez sélectionner un fichier (Excel, Word ou PDF) avant d'envoyer.");
      return;
    }

    const idEtabNum = parseInt(idEtabConnecte, 10);
    if (isNaN(idEtabNum) || idEtabNum <= 0) {
      alert("❌ Identifiant d'établissement introuvable ou invalide. Veuillez vous déconnecter et vous reconnecter.");
      return;
    }

    setEnvoiDocLoading(true);
    const formData = new FormData();
    formData.append('id_etablissement', idEtabNum.toString());
    formData.append('chef_username', usernameChefConnecte || 'chef_centre');
    formData.append('fichier', fichierDocument);

    try {
      await API.post('/chefs-centre/envoyer-document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert(`✅ Le document "${fichierDocument.name}" a été transmis avec succès à la DRETFP !`);
      setFichierDocument(null);
      e.target.reset();
      chargerMesDocuments();
    } catch (err) {
      const detailErreur = err.response?.data?.detail;
      let messageAffiche = "❌ Échec de l'envoi du document.";
      if (typeof detailErreur === 'string') {
        messageAffiche = detailErreur;
      } else if (Array.isArray(detailErreur)) {
        messageAffiche = detailErreur.map((d) => `${d.loc?.join('.')} : ${d.msg}`).join('\n');
      }
      alert(messageAffiche);
    } finally {
      setEnvoiDocLoading(false);
    }
  };

    const handleDeconnexionChef = async () => {
    const confirme = window.confirmModal
      ? await window.confirmModal("Voulez-vous vraiment vous déconnecter du portail Chef de Centre ?")
      : window.confirm("Voulez-vous vraiment vous déconnecter du portail Chef de Centre ?");
    if (!confirme) return;

    const usernameActuel =
      localStorage.getItem('user_username') ||
      localStorage.getItem('username') ||
      localStorage.getItem('user_email') ||
      '';
    const idEtabActuel =
      localStorage.getItem('centre_affectation') ||
      localStorage.getItem('id_etablissement') ||
      '';

    try {
      await API.post('/chefs-centre/deconnexion', {
        username: usernameActuel,
        id_etablissement: idEtabActuel ? Number(idEtabActuel) : null,
      });
    } catch (err) {
      console.error("Erreur lors de la notification de déconnexion :", err);
    } finally {
      localStorage.clear();
      window.location.href = '/chef.html';
    }
  };

  if (!isAuthorized) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: 'var(--bg-app, #f3f6f4)',
          color: 'var(--text-primary, #1e293b)',
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
        }}
      >
        <h3>🔒 Vérification des privilèges de sécurité en cours...</h3>
      </div>
    );
  }

  const filieresFiltrees = nouveauCandidat.secteur_id
    ? listeFilieres.filter(
        (f) => Number(f.secteur_id ?? f.id_secteur) === Number(nouveauCandidat.secteur_id)
      )
    : listeFilieres;

  const metiersFiltres = nouveauCandidat.filiere_id
    ? listeMetiers.filter(
        (m) => Number(m.filiere_id ?? m.id_filiere) === Number(nouveauCandidat.filiere_id)
      )
    : listeMetiers;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app, #f3f6f4)',
        color: 'var(--text-primary, #1e293b)',
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        paddingBottom: '40px',
        maxWidth: !estVraiSmartphone && modeMobile ? '420px' : '100%',
        margin: !estVraiSmartphone && modeMobile ? '0 auto' : '0',
        borderLeft: !estVraiSmartphone && modeMobile ? '2px solid var(--border-color, #cbd5e1)' : 'none',
        borderRight: !estVraiSmartphone && modeMobile ? '2px solid var(--border-color, #cbd5e1)' : 'none',
        boxShadow: !estVraiSmartphone && modeMobile ? '0 10px 35px rgba(0, 0, 0, 0.18)' : 'none',
        transition: 'max-width 0.3s ease',
      }}
    >
      <header
        style={{
          backgroundColor: 'var(--bg-header, #ffffff)',
          borderBottom: '1px solid var(--border-color, #e2e8f0)',
          padding: '14px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img
            src={logoDretfp}
            alt="Logo DRETFP"
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid #118a62',
            }}
          />
          <div>
            <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-primary, #1e293b)' }}>
              Espace Chef de Centre — DRETFP Amoron’i Mania
            </div>
            <div style={{ fontSize: '0.8rem', color: '#118a62', fontWeight: '600' }}>
              🏫 Établissement : {nomCentreAffiche} • Agent : {usernameChefConnecte}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair'}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1px solid var(--border-color, #e2e8f0)',
              backgroundColor: 'var(--bg-input, #f8faf9)',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          <button
            type="button"
            onClick={handleDeconnexionChef}
            style={{
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '0.84rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            🚪 Déconnexion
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
      </header>

      <main style={{ maxWidth: '1040px', margin: '28px auto', padding: '0 20px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
            marginBottom: '26px',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--bg-card, #ffffff)',
              padding: '18px',
              borderRadius: '10px',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderTop: '3px solid #118a62',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: '600', color: 'var(--text-secondary, #64748b)' }}>
              Centre d’Examen Connecté
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', marginTop: '6px' }}>{nomCentreAffiche}</div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--bg-card, #ffffff)',
              padding: '18px',
              borderRadius: '10px',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderTop: '3px solid #0284c7',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: '600', color: 'var(--text-secondary, #64748b)' }}>
              Documents Officiels Transmis
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', marginTop: '6px' }}>
              {mesDocumentsEnvoyes.length} fichier(s)
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--bg-card, #ffffff)',
              padding: '18px',
              borderRadius: '10px',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderTop: '3px solid #d97706',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: '600', color: 'var(--text-secondary, #64748b)' }}>
              Candidats en File d’Attente
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', marginTop: '6px' }}>
              {listeApprenants.length} candidat(s)
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
            marginBottom: '26px',
          }}
        >
          <button
            type="button"
            onClick={() => setModeSaisie('excel')}
            style={{
              padding: '20px',
              backgroundColor: modeSaisie === 'excel' ? '#118a62' : 'var(--bg-card, #ffffff)',
              color: modeSaisie === 'excel' ? '#ffffff' : 'var(--text-primary, #1e293b)',
              border: '2px solid #118a62',
              borderRadius: '10px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ fontSize: '1.35rem', marginBottom: '6px' }}>📤</div>
            <div style={{ fontWeight: '800', fontSize: '1rem' }}>Transmission de Fichier Officiel</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85, marginTop: '4px' }}>
              Envoyer un classeur Excel des candidats, un Procès-Verbal ou un rapport PDF/Word à la DRETFP.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setModeSaisie('manuel')}
            style={{
              padding: '20px',
              backgroundColor: modeSaisie === 'manuel' ? '#0284c7' : 'var(--bg-card, #ffffff)',
              color: modeSaisie === 'manuel' ? '#ffffff' : 'var(--text-primary, #1e293b)',
              border: '2px solid #0284c7',
              borderRadius: '10px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ fontSize: '1.35rem', marginBottom: '6px' }}>✍️</div>
            <div style={{ fontWeight: '800', fontSize: '1rem' }}>Saisie Directe des Candidats</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85, marginTop: '4px' }}>
              Enregistrer et vérifier individuellement des candidats en ligne avant de les transmettre au bureau central.
            </div>
          </button>
        </div>

        {(modeSaisie === 'excel' || modeSaisie === '') && (
          <div
            style={{
              backgroundColor: 'var(--bg-card, #ffffff)',
              borderRadius: '10px',
              border: '1px solid var(--border-color, #e2e8f0)',
              padding: '24px',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                borderBottom: '1px solid var(--border-color, #e2e8f0)',
                paddingBottom: '14px',
                marginBottom: '18px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700' }}>
                  📤 Transmettre un Document Officiel à la DRETFP
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: 'var(--text-secondary, #64748b)' }}>
                  Formats acceptés : <strong>Excel</strong> (.xlsx, .xls), <strong>Word</strong> (.doc, .docx) et{' '}
                  <strong>PDF</strong> (.pdf)
                </p>
              </div>

              <button
                type="button"
                onClick={handleTelechargerModeleExcel}
                style={{
                  backgroundColor: '#e6f6ec',
                  color: '#117a53',
                  border: '1px solid #a7f3d0',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                📥 Télécharger le modèle Excel (.xlsx)
              </button>
            </div>

            <form onSubmit={handleEnvoyerDocumentOfficiel} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  border: '2px dashed #118a62',
                  borderRadius: '10px',
                  padding: '24px',
                  textAlign: 'center',
                  backgroundColor: 'var(--bg-input, #f8faf9)',
                }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📄📊📕</div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '600', marginBottom: '8px' }}>
                  Sélectionnez le fichier de votre centre d’examen :
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls,.doc,.docx,.pdf"
                  onChange={(e) => setFichierDocument(e.target.files ? e.target.files[0] : null)}
                  style={{ fontSize: '0.85rem', maxWidth: '100%' }}
                />
                {fichierDocument && (
                  <div style={{ marginTop: '12px', fontSize: '0.84rem', color: '#118a62', fontWeight: '700' }}>
                    📎 Prêt pour envoi : {fichierDocument.name} ({(fichierDocument.size / 1024).toFixed(1)} Ko)
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={envoiDocLoading || !fichierDocument}
                style={{
                  backgroundColor: !fichierDocument || envoiDocLoading ? '#94a3b8' : '#118a62',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '13px',
                  fontWeight: '700',
                  fontSize: '0.92rem',
                  cursor: !fichierDocument || envoiDocLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {envoiDocLoading
                  ? ' Transmission sécurisée en cours...'
                  : ' Envoyer le document à la DRETFP Amoron’i Mania'}
              </button>
            </form>
          </div>
        )}

        {modeSaisie === 'manuel' && (
          <div
            style={{
              backgroundColor: 'var(--bg-card, #ffffff)',
              borderRadius: '10px',
              border: '1px solid var(--border-color, #e2e8f0)',
              padding: '24px',
              marginBottom: '24px',
            }}
          >
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', fontWeight: '700' }}>
              ✍️ Saisie Individuelle d’un Candidat ({nomCentreAffiche})
            </h3>

            <form
              onSubmit={handleAjouterCandidatListe}
              style={{
                display: 'grid',
                gridTemplateColumns: modeMobile ? '1fr' : 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: modeMobile ? '12px' : '16px',
              }}
            >
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>N°d'inscription</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 1CA-0001-P25"
                  value={nouveauCandidat.im_apprenant}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, im_apprenant: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Nom </label>
                <input
                  type="text"
                  required
                  placeholder="NOM DE FAMILLE"
                  value={nouveauCandidat.nom_apprenant}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, nom_apprenant: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Prénoms </label>
                <input
                  type="text"
                  required
                  placeholder="Prénoms"
                  value={nouveauCandidat.prenom_apprenant}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, prenom_apprenant: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Date de naissance </label>
                <input
                  type="date"
                  required
                  value={nouveauCandidat.date_naiss}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, date_naiss: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Lieu de naissance </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Ambositra"
                  value={nouveauCandidat.lieu_naiss}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, lieu_naiss: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Examen </label>
                <select
                  required
                  value={nouveauCandidat.examen_id}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, examen_id: e.target.value })}
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                >
                  <option value="">-- Choisir l’examen --</option>
                  {listeExamens.map((ex) => (
                    <option key={ex.id_examen ?? ex.id} value={ex.id_examen ?? ex.id}>
                      {ex.nom_exam || ex.nom_examen || ex.libelle_examen}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Secteur </label>
                <select
                  required
                  value={nouveauCandidat.secteur_id}
                  onChange={(e) =>
                    setNouveauCandidat({ ...nouveauCandidat, secteur_id: e.target.value, filiere_id: '', metier_id: '' })
                  }
                  style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', marginTop: '4px' }}
                >
                  <option value="">-- Choisir le secteur --</option>
                  {listeSecteurs.map((s) => (
                    <option key={s.id_secteur ?? s.id} value={s.id_secteur ?? s.id}>
                      {s.nom_secteur || s.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Filière </label>
                <select
                  required
                  value={nouveauCandidat.filiere_id}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, filiere_id: e.target.value, metier_id: '' })}
                  style={{
                    width: '100%',
                    padding: '9px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)',
                    marginTop: '4px',
                  }}
                >
                  <option value="">-- Choisir la filière --</option>
                  {filieresFiltrees.map((f) => (
                    <option key={f.id_filiere ?? f.id} value={f.id_filiere ?? f.id}>
                      {f.nom_filiere || f.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Métier </label>
                <select
                  required
                  value={nouveauCandidat.metier_id}
                  onChange={(e) => setNouveauCandidat({ ...nouveauCandidat, metier_id: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)',
                    marginTop: '4px',
                  }}
                >
                  <option value="">-- Choisir le métier --</option>
                  {metiersFiltres.map((m) => (
                    <option key={m.id_metier ?? m.id} value={m.id_metier ?? m.id}>
                      {m.nom_metier || m.nom}
                    </option>
                  ))}
                </select>
              </div>



              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  {infosCandidatCompletes && (
                    <div style={{ gridColumn: '1 / -1', backgroundColor: 'var(--bg-input, #f8faf9)', border: '1.5px solid #118a62', borderRadius: '8px', padding: '16px', marginTop: '6px' }}>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#118a62', marginBottom: '12px' }}>
                        📝 Saisie des Notes — Examen : {examenSelectionneObj?.nom_exam || examenSelectionneObj?.nom_examen}
                      </div>

                      {matieresCompatibles.length === 0 ? (
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary, #64748b)', margin: 0 }}>
                          Aucune matière enregistrée en base pour cet examen.
                        </p>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                          {matieresCompatibles.map((mat) => {
                            const nomMat = mat.nom_matiere || mat.libelle_matiere || mat.nom;
                            return (
                              <div key={mat.id_matiere ?? mat.id ?? nomMat}>
                                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '4px' }}>
                                  {nomMat} (/20) *
                                </label>
                                <input
                                  type="number"
                                  step="0.25"
                                  min="0"
                                  max="20"
                                  required
                                  placeholder="0.00"
                                  value={notesSaisies[nomMat] ?? ''}
                                  onChange={(e) => setNotesSaisies({ ...notesSaisies, [nomMat]: e.target.value })}
                                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 22px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  ➕ Ajouter à la liste d’envoi
                </button>
              </div>
            </form>

            {listeApprenants.length > 0 && (
              <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color, #e2e8f0)', paddingTop: '18px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>
                    📋 Liste prête à transmettre ({listeApprenants.length} candidat(s))
                  </h4>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleTransmettreADistance}
                    style={{
                      backgroundColor: '#118a62',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 20px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    {loading ? '⏳ Envoi en cours...' : ` Transmettre les ${listeApprenants.length} candidat(s) à la DRETFP`}
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table" style={{ width: '100%', fontSize: '0.84rem' }}>
                    <thead>
                      <tr>
                        <th>N° d'inscription</th>
                        <th>Nom et Prénoms</th>
                        <th>Naissance</th>
                        <th style={{ textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {listeApprenants.map((c) => (
                        <tr key={c.im_apprenant}>
                          <td>
                            <strong>{c.im_apprenant}</strong>
                          </td>
                          <td>
                            {c.nom_apprenant} {c.prenom_apprenant}
                          </td>
                          <td>
                            {c.date_naiss} à {c.lieu_naiss}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => handleSupprimerCandidatListe(c.im_apprenant)}
                              title="Retirer de la liste"
                              style={{
                                backgroundColor: '#fee2e2',
                                color: '#dc2626',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '5px 10px',
                                fontWeight: '700',
                                cursor: 'pointer',
                              }}
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        <div
          style={{
            backgroundColor: 'var(--bg-card, #ffffff)',
            borderRadius: '10px',
            border: '1px solid var(--border-color, #e2e8f0)',
            padding: '24px',
          }}
        >
          <h4 style={{ margin: '0 0 14px 0', fontSize: '0.98rem', fontWeight: '700' }}>
            🗂️ Historique des documents transmis par {nomCentreAffiche} ({mesDocumentsEnvoyes.length})
          </h4>

          {mesDocumentsEnvoyes.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary, #64748b)', margin: 0 }}>
              Aucun document transmis pour le moment.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {mesDocumentsEnvoyes.map((doc) => (
                <div
                  key={doc.id_document}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    backgroundColor: 'var(--bg-input, #f8faf9)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    <span
                      style={{
                        backgroundColor: '#e0f2fe',
                        color: '#0369a1',
                        padding: '3px 8px',
                        borderRadius: '5px',
                        fontWeight: '700',
                        fontSize: '0.75rem',
                      }}
                    >
                      {doc.type_fichier}
                    </span>
                    <span style={{ fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {doc.nom_fichier}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#118a62', fontWeight: '700', flexShrink: 0, marginLeft: '12px' }}>
                    ✅ Reçu le {new Date(doc.date_envoi).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default EspaceChefCentre;

