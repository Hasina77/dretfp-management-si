import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoDretfp from '/src/assets/images/logo.jpeg';
import Sidebar from '/src/components/Sidebar';
import * as XLSX from 'xlsx';
import API from '../../services/api'; 
import './DashboardAdmin.css';
import PortailPublic from './PortailPublic';

import { 
  LuUserPlus,
  LuHistory     
} from 'react-icons/lu';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement } from 'chart.js';
import { Pie, Doughnut, Line } from 'react-chartjs-2';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  PieChart, Cell, LineChart, CartesianGrid, LabelList 
} from 'recharts';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

const DashboardAdmin = () => {


  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedApprenant, setSelectedApprenant] = useState(null);
  const [modalMode, setModalMode] = useState('');

  const [activeMenu, setActiveMenu] = useState(() => {
    return sessionStorage.getItem('admin_active_tab') || 'dashboard';
    });

    useEffect(() => {
      sessionStorage.setItem('admin_active_tab', activeMenu);
    }, [activeMenu]);


  const [openStatutApprenantId, setOpenStatutApprenantId] = useState(null);

  const [secteurEtabsCoches, setSecteurEtabsCoches] = useState([]);

  const [listeEtablissements, setListeEtablissements] = useState([]);
  const [listeSecteurs, setListeSecteurs] = useState([]);
  const [listeFilieres, setListeFilieres] = useState([]);
  const [listeMetiers, setListeMetiers] = useState([]);

  const [apprenants, setApprenants] = useState([]);
  const [searchApprenant, setSearchApprenant] = useState('');
  const [selEtablissementId, setSelEtablissementId] = useState('Tous');
  const [selSecteurId, setSelSecteurId] = useState('Tous');
  const [selFiliereId, setSelFiliereId] = useState('Tous');
  const [selMetierId, setSelMetierId] = useState('Tous');

  const [listeExamens, setListeExamens] = useState([]);
  const [searchExamen, setSearchExamen] = useState('');
  const [showExamenModal, setShowExamenModal] = useState(false);
  const [examenModalMode, setExamenModalMode] = useState('ajouter');
  const [selectedExamen, setSelectedExamen] = useState(null);
  const [openExamenMenuId, setOpenExamenMenuId] = useState(null);

  const [modalRemiseDemande, setModalRemiseDemande] = useState(null); 


  const [selectedDemande, setSelectedDemande] = useState(null);
  const [showTraiteModal, setShowTraiteModal] = useState(false);

  const [showEnLigneModal, setShowEnLigneModal] = useState(false);
  const [demandesCochees, setDemandesCochees] = useState([]);
  const [apprenantsCoches, setApprenantsCoches] = useState([]);
  const [demandesTraitementCochees, setDemandesTraitementCochees] = useState([]);
  const [diplomesCoches, setDiplomesCoches] = useState([]);
  const [demandesListeCochees, setDemandesListeCochees] = useState([]);
  const [demandesEnLigneCochees, setDemandesEnLigneCochees] = useState([]);

  const [showDetailsEvolution, setShowDetailsEvolution] = useState(false);

  const [selectedAutreCentreId, setSelectedAutreCentreId] = useState('');

  const [openCardMenuId, setOpenCardMenuId] = useState(null); 
  const [selectedChefView, setSelectedChefView] = useState(null);
  const [chefEditForm, setChefEditForm] = useState({ nom: '', prenom: '', email: '', telephone: '', username: '', statut: 'ACTIF' });


  const [preselectedEtabId, setPreselectedEtabId] = useState('');
  const [showAddChefModal, setShowAddChefModal] = useState(false);
  const [chefsCentre, setChefsCentre] = useState([]);
  const [openChefMenuId, setOpenChefMenuId] = useState(null);
  const [selectedChefEtabId, setSelectedChefEtabId] = useState(null);
  const [subApprenantsCoches, setSubApprenantsCoches] = useState([]);
  const [notifChefsCount, setNotifChefsCount] = useState(0);
  const verifierNotificationsChefs = async () => {
    try {
      const response = await API.get('/documents/notifications-attente');
      setNotifChefsCount(response.data.notifications_count);
    } catch (err) {
      console.error("⚠️ Impossible de charger les notifications de fiches candidats :", err);
    }
  };

    useEffect(() => {
    const adapterSidebarEcran = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    };
    adapterSidebarEcran();
    window.addEventListener('resize', adapterSidebarEcran);
    return () => window.removeEventListener('resize', adapterSidebarEcran);
  }, []);


  useEffect(() => {
    verifierNotificationsChefs(); 
    
    const intervalle = setInterval(() => {
      verifierNotificationsChefs();
    }, 30000); 

    return () => clearInterval(intervalle); 
  }, []);

  useEffect(() => {
    const intervalleSynchro = setInterval(() => {
      if (document.visibilityState === 'visible' && typeof chargerDemandes === 'function') {
        chargerDemandes();
      }
    }, 4000); 

    return () => clearInterval(intervalleSynchro);
  }, []);

  const [theme, setTheme] = useState(() => localStorage.getItem('dretfp_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dretfp_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const [idsDocsChefsVus, setIdsDocsChefsVus] = useState(() => {
    try {
      const saved = localStorage.getItem('dretfp_docs_chefs_vus');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [tousDocsChefsIds, setTousDocsChefsIds] = useState([]);


  const [modalTousDocsVisible, setModalTousDocsVisible] = useState(false);
  const [tousDocsArchives, setTousDocsArchives] = useState([]);
  const [loadingDocsArchives, setLoadingDocsArchives] = useState(false);

  const [filtreDocEtab, setFiltreDocEtab] = useState('Tous');
  const [filtreDocSession, setFiltreDocSession] = useState('Tous');
  const [filtreDocType, setFiltreDocType] = useState('Tous');

  const ouvrirArchiveTousDocuments = async () => {
    setActiveMenu('tous_les_documents');
    setLoadingDocsArchives(true);
    try {
      const res = await API.get('/chefs-centre/tous-documents-archives');
      setTousDocsArchives(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.warn("Repli sur /documents/notifications-attente :", err);
      try {
        const resSecours = await API.get('/documents/notifications-attente');
        const brut = Array.isArray(resSecours.data)
          ? resSecours.data
          : (resSecours.data?.documents || resSecours.data?.items || []);

        const formates = brut.map((d, idx) => {
          const nomF = String(d.nom_fichier || '');
          const up = nomF.toUpperCase();
          const etabObj = (listeEtablissements || []).find(
            (e) => Number(e.id_etablissement ?? e.id) === Number(d.id_etablissement)
          );
          const matchAn = nomF.match(/(20\d{2})/);

          return {
            id_document: d.id_document ?? idx,
            id_etablissement: d.id_etablissement,
            nom_etablissement: d.nom_etablissement || etabObj?.nom_etablissement || `Centre N° ${d.id_etablissement}`,
            chef_username: d.chef_username || 'Chef archivé',
            nom_fichier: nomF,
            categorie: up.includes('NOTE')
              ? 'Fiche de Notes'
              : (up.includes('APPRENANT') || up.includes('LISTE') ? 'Liste des Apprenants' : `Fichier (${d.type_fichier || 'DOC'})`),
            session: matchAn ? matchAn[1] : String(new Date().getFullYear()),
            chemin_stockage: d.chemin_stockage,
            date_envoi: String(d.date_envoi || '').slice(0, 16),
          };
        });
        setTousDocsArchives(formates);
      } catch (err2) {
        console.error("Erreur chargement archives :", err2);
        setTousDocsArchives([]);
      }
    } finally {
      setLoadingDocsArchives(false);
    }
  };


  const handleSupprimerDocumentArchive = async (doc) => {
    const idDoc = doc.id_document ?? doc.id;
    if (!idDoc) return;

    const confirme = typeof window.confirmModal === 'function'
      ? await window.confirmModal(`🗑️ Voulez-vous vraiment supprimer définitivement le fichier "${doc.nom_fichier}" ?`)
      : window.confirm(`Voulez-vous vraiment supprimer définitivement le fichier "${doc.nom_fichier}" ?`);

    if (!confirme) return;

    try {
      await API.delete(`/chefs-centre/supprimer-document/${idDoc}`);
      setTousDocsArchives((prev) => prev.filter((item) => (item.id_document ?? item.id) !== idDoc));
    } catch (err) {
      console.error("Erreur suppression document archive :", err);
      alert(err.response?.data?.detail || "❌ Impossible de supprimer ce document.");
    }
  };

  const handleTelechargerDocumentDirect = async (doc) => {
    const idDoc = doc?.id_document ?? doc?.id;
    if (!idDoc) {
      alert("⚠️ Identifiant du document introuvable.");
      return;
    }

    try {
      const response = await API.get(`/chefs-centre/telecharger-document/${idDoc}`, {
        responseType: 'blob',
      });

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', doc.nom_fichier || 'document_centre');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Erreur téléchargement direct :", err);
      if (err.response?.data instanceof Blob) {
        try {
          const texteErr = await err.response.data.text();
          const jsonErr = JSON.parse(texteErr);
          alert(`❌ ${jsonErr.detail || "Fichier introuvable sur le serveur."}`);
          return;
        } catch {}
      }
      alert("❌ Impossible de télécharger ce fichier sur votre PC.");
    }
  };




  
  const [totalDocsChefsActuel, setTotalDocsChefsActuel] = useState(0);
  const [dernierTotalDocsVus, setDernierTotalDocsVus] = useState(() => {
    const saved = localStorage.getItem('dretfp_dernier_total_docs_chefs');
    return saved ? parseInt(saved, 10) : 0;
  });

  useEffect(() => {
    const verifierNouveauxDossiersChefs = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await API.get('/documents/notifications-attente');
        const data = res?.data;
        if (!data) return;

        let totalEnBase = 0;
        if (Array.isArray(data)) {
          totalEnBase = data.length;
        } else if (Array.isArray(data.documents)) {
          totalEnBase = data.documents.length;
        } else if (Array.isArray(data.items)) {
          totalEnBase = data.items.length;
        } else if (typeof data.count === 'number') {
          totalEnBase = data.count;
        } else if (typeof data.total === 'number') {
          totalEnBase = data.total;
        } else if (typeof data.nb_documents === 'number') {
          totalEnBase = data.nb_documents;
        }

        setTotalDocsChefsActuel(totalEnBase);
        const nouveaux = Math.max(0, totalEnBase - dernierTotalDocsVus);
        setNotifChefsCount(nouveaux);
      } catch {
      }
    };

    verifierNouveauxDossiersChefs();
    const timerChefs = setInterval(verifierNouveauxDossiersChefs, 4000);
    return () => clearInterval(timerChefs);
  }, [dernierTotalDocsVus]);



  const verifierApprenantsAvecMention = () => {
    const sansMention = (apprenantsCoches || []).filter((item) => {
      const candidat = typeof item === 'object'
        ? item
        : (apprenants || []).find((a) => (a.id_apprenant ?? a.id) === item);
      return !candidat || !candidat.mention || String(candidat.mention).trim() === '';
    });

    if (sansMention.length > 0) {
      alert("⚠️ Action bloquée : Certains apprenants cochés ont encore leur Mention vide. Veuillez d'abord importer leurs notes.");
      return false;
    }
    return true;
  };

  const [dossiersSessionsOuverts, setDossiersSessionsOuverts] = useState({});

  const toggleDossierSession = (cleSession) => {
    setDossiersSessionsOuverts((prev) => ({
      ...prev,
      [cleSession]: !prev[cleSession]
    }));
  };
  const handleSupprimerNotesSession = async (e, nomExamen, nomSession, listeCandidatsSession) => {
    e.stopPropagation(); 

    const idsCandidats = listeCandidatsSession
      .map((app) => Number(app.id_apprenant ?? app.id))
      .filter(Boolean);

    if (idsCandidats.length === 0) return;

    if (!window.confirm(`⚠️ Voulez-vous vraiment supprimer toutes les notes de l'examen "${nomExamen}" — Session "${nomSession}" (${idsCandidats.length} candidat(s)) ?\n\nLa mention de ces apprenants redeviendra vide.`)) {
      return;
    }

    try {
      await API.post('/apprenants/notes/supprimer-session', {
        ids_apprenants: idsCandidats
      });

      if (selectedApprenantNote) {
        const idActuel = Number(selectedApprenantNote.id_apprenant ?? selectedApprenantNote.id);
        if (idsCandidats.includes(idActuel)) {
          setSelectedApprenantNote(null);
        }
      }

      await chargerIdsApprenantsAvecNotes();
      if (typeof chargerApprenants === 'function') await chargerApprenants();
    } catch (err) {
      console.error("Erreur suppression session :", err);
      alert(err.response?.data?.detail || "❌ Impossible de supprimer les notes de cette session.");
    }
  };


  const [docsConsultesParEtab, setDocsConsultesParEtab] = useState(() => {
    const saved = localStorage.getItem('dretfp_docs_consultes');
    return saved ? JSON.parse(saved) : {};
  });

  const marquerDocumentsCommeLus = (chef) => {
    const idEtab = (chef.id_etablissement ?? chef.etablissement_id)?.toString();
    const totalDocs = chef.nb_documents_envoyes ?? chef.nb_apprenants_envoyes ?? 0;
    if (!idEtab) return;

    setDocsConsultesParEtab((prev) => {
      const misAJour = { ...prev, [idEtab]: totalDocs };
      localStorage.setItem('dretfp_docs_consultes', JSON.stringify(misAJour));
      return misAJour;
    });
  };

  const [docsTelecharges, setDocsTelecharges] = useState(() => {
    const saved = localStorage.getItem('dretfp_docs_telecharges');
    return saved ? JSON.parse(saved) : {};
  });

  const marquerDocTelecharge = (idDoc) => {
    if (!idDoc) return;
    setDocsTelecharges((prev) => {
      const misAJour = { ...prev, [idDoc.toString()]: true };
      localStorage.setItem('dretfp_docs_telecharges', JSON.stringify(misAJour));
      return misAJour;
    });
  };


  const [editingMatiereId, setEditingMatiereId] = useState(null);

  const handleSaveMatiere = async (e) => {
    e.preventDefault();
    if (!selectedExamMatieres || !nouvelleMatiere.nom_matiere.trim()) return;
    const idExam = selectedExamMatieres.id_examen ?? selectedExamMatieres.id;

    try {
      if (editingMatiereId !== null && editingMatiereId !== undefined) {
        const res = await API.put(`/examens/matieres/${editingMatiereId}`, {
          nom_matiere: nouvelleMatiere.nom_matiere.trim(),
          coefficient: Number(nouvelleMatiere.coefficient),
          type_epreuve: nouvelleMatiere.type_epreuve
        });
        setListeMatieresExam((prev) =>
          prev.map((m) => ((m.id_matiere ?? m.id) === editingMatiereId ? res.data : m))
        );
        setEditingMatiereId(null);
      } else {
        const res = await API.post('/examens/matieres/ajouter', {
          id_examen: Number(idExam),
          nom_matiere: nouvelleMatiere.nom_matiere.trim(),
          coefficient: Number(nouvelleMatiere.coefficient),
          type_epreuve: nouvelleMatiere.type_epreuve
        });
        setListeMatieresExam((prev) => [...prev, res.data]);
      }
      setNouvelleMatiere({ nom_matiere: '', coefficient: 1, type_epreuve: 'Écrite' });
    } catch (err) {
      console.error("Erreur sauvegarde matière :", err);
      alert("❌ Erreur lors de la mise à jour de la matière.");
    }
  };

  const [examenImportNotesId, setExamenImportNotesId] = useState('');
  const [fichierExcelNotes, setFichierExcelNotes] = useState(null);
  const [importNotesLoading, setImportNotesLoading] = useState(false);

  const [searchNoteApprenant, setSearchNoteApprenant] = useState('');
  const [selectedApprenantNote, setSelectedApprenantNote] = useState(null);
  const [bilanNoteActuel, setBilanNoteActuel] = useState(null);
  const [loadingReleve, setLoadingReleve] = useState(false);

  const consulterReleveApprenant = async (apprenant) => {
    const idApp = apprenant.id_apprenant ?? apprenant.id;
    setSelectedApprenantNote(apprenant);
    setLoadingReleve(true);
    try {
      const res = await API.get(`/apprenants/${idApp}/releve-notes`);
      setBilanNoteActuel(res.data);
    } catch (err) {
      console.error("Erreur chargement relevé :", err);
      setBilanNoteActuel(null);
    } finally {
      setLoadingReleve(false);
    }
  };

  const [dossiersExamensOuverts, setDossiersExamensOuverts] = useState({});

  const toggleDossierExamen = (nomExamen) => {
    setDossiersExamensOuverts((prev) => ({
      ...prev,
      [nomExamen]: !prev[nomExamen]
    }));
  };


  const handleImporterNotesExcel = async (e) => {
    e.preventDefault();
    if (!examenImportNotesId) {
      alert("⚠️ Veuillez sélectionner l'examen concerné (ex: CFA, CAP, BEP).");
      return;
    }
    if (!fichierExcelNotes) {
      alert("⚠️ Veuillez choisir un fichier Excel (.xlsx).");
      return;
    }

    setImportNotesLoading(true);
    const formData = new FormData();
    formData.append('id_examen', examenImportNotesId);
    formData.append('fichier', fichierExcelNotes);

    try {
      const res = await API.post('/apprenants/importer-notes-excel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      let msg = `✅ Importation terminée !\n• ${res.data.nb_importes} candidat(s) mis à jour avec calcul automatique de la moyenne.`;
      if (res.data.nb_ignores > 0) {
        msg += `\n\n⚠️ ${res.data.nb_ignores} ligne(s) ignorée(s) (IM, Nom, Prénom ou Examen non reconnu) :\n` + res.data.details_ignores.slice(0, 5).join('\n');
      }

      alert(msg);

      await chargerIdsApprenantsAvecNotes();
      setFichierExcelNotes(null);
      e.target.reset();

      if (typeof chargerApprenants === 'function') chargerApprenants();
      if (selectedApprenantNote) consulterReleveApprenant(selectedApprenantNote);
    } catch (err) {
      alert(err.response?.data?.detail || "❌ Erreur lors de l'importation du fichier Excel.");
    } finally {
      setImportNotesLoading(false);
    }
  };

  const [idsApprenantsAvecNotes, setIdsApprenantsAvecNotes] = useState([]);

  const chargerIdsApprenantsAvecNotes = async () => {
    try {
      const res = await API.get('/apprenants/avec-notes/ids');
      setIdsApprenantsAvecNotes(res.data || []);
    } catch (err) {
      console.error("Erreur chargement IDs avec notes :", err);
    }
  };

  useEffect(() => {
    if (activeMenu === 'notes_apprenants') {
      chargerIdsApprenantsAvecNotes();
    }
  }, [activeMenu]);

const [searchReleveTexte, setSearchReleveTexte] = useState(''); 
const [filterReleveExamen, setFilterReleveExamen] = useState(''); 
const [filterReleveStatut, setFilterReleveStatut] = useState('');


const [relevesCochesIds, setRelevesCochesIds] = useState([]); 

const telechargerRelevePDF = async (idApprenant, matricule = 'candidat', idDemande = null) => {
  if (!idApprenant) {
    alert("⚠️ Identifiant de l'apprenant introuvable dans le registre.");
    return;
  }

  try {
    const response = await API.get(`/apprenants/${idApprenant}/releve-notes/pdf`, {
      responseType: 'blob'
    });

    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', `Releve_Notes_${matricule}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);

    if (typeof marquerRelevesCommeEdites === 'function') {
      marquerRelevesCommeEdites([idApprenant]);
    }
    setRelevesCochesIds((prev) => (prev || []).filter((id) => Number(id) !== Number(idApprenant)));

    if (idDemande) {
      await API.put(`/demandes/changer-statut-diplome/${idDemande}?statut_cible=TERMINER`);
      if (typeof chargerDemandes === 'function') await chargerDemandes();
      if (typeof chargerListeDemandes === 'function') await chargerListeDemandes();
    }
  } catch (err) {
    console.error("Erreur génération PDF relevé :", err);
    if (err.response?.data instanceof Blob) {
      try {
        const texteErreur = await err.response.data.text();
        const jsonErreur = JSON.parse(texteErreur);
        alert(jsonErreur.detail || "❌ Impossible de générer le PDF du relevé de notes.");
        return;
      } catch {}
    }
    alert(err.response?.data?.detail || "❌ Impossible de générer le PDF du relevé de notes.");
  }
};


const telechargerRelevesNotesGroupesPDF = async () => {
  if (relevesCochesIds.length === 0) return;

  const sourceDemandes = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
  const listeApp = typeof apprenants !== 'undefined' ? apprenants : [];

  const idsNonEdites = relevesCochesIds.filter((idAppCoche) => {
    const appObj = listeApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idAppCoche));
    const matApp = String(appObj?.im || appObj?.im_apprenant || appObj?.matricule || '').trim().toUpperCase();

    const demTrouvee = sourceDemandes.find((d) => {
      const doc = String(d.type_document || d.document || '').toUpperCase();
      const matDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
      return (doc.includes('RELEVE') || doc.includes('NOTE')) && (Number(d.id_apprenant) === Number(idAppCoche) || (matApp && matDem === matApp));
    });

    const st = String(demTrouvee?.statut || '').toUpperCase().trim();
    return st !== 'TERMINER' && st !== 'TERMINÉ';
  });

  if (idsNonEdites.length === 0) {
    alert("⚠️ Tous les relevés de notes cochés ont déjà été édités.");
    return;
  }

  window.demarrerLot?.(
    "Génération des PDF en cours...",
    `Édition groupée de ${idsNonEdites.length} relevé(s) de notes officiel(s)...`
  );

  try {
    const response = await API.post(
      '/apprenants/releves-notes/pdf-groupe',
      { ids_apprenants: idsNonEdites },
      { responseType: 'blob' }
    );

    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', `Releves_Notes_Groupes_${idsNonEdites.length}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);

    const promessesStatuts = idsNonEdites
      .map((idAppCoche) => {
        const appObj = listeApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idAppCoche));
        const matApp = String(appObj?.im || appObj?.im_apprenant || appObj?.matricule || '').trim().toUpperCase();

        const demTrouvee = sourceDemandes.find((d) => {
          const doc = String(d.type_document || d.document || '').toUpperCase();
          const matDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
          return (doc.includes('RELEVE') || doc.includes('NOTE')) && (Number(d.id_apprenant) === Number(idAppCoche) || (matApp && matDem === matApp));
        });

        const idDem = demTrouvee?.id_demande ?? demTrouvee?.id;
        return idDem ? API.put(`/demandes/changer-statut-diplome/${idDem}?statut_cible=TERMINER`) : null;
      })
      .filter(Boolean);

    await Promise.all(promessesStatuts);

    if (typeof marquerRelevesCommeEdites === 'function') {
      marquerRelevesCommeEdites(idsNonEdites);
    }
    setRelevesCochesIds([]);

    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerListeDemandes === 'function') await chargerListeDemandes();
    alert(`✅ ${idsNonEdites.length} relevé(s) de notes PDF généré(s) et validé(s) avec succès !`);
  } catch (err) {
    alert(err.response?.data?.detail || "❌ Erreur lors de la génération groupée des relevés PDF.");
  } finally {
    window.terminerLot?.();
  }
};


const handleSupprimerTraitementReleve = async (demande, idApprenant) => {
  const idDemande = demande?.id_demande ?? demande?.id;
  if (!idDemande) return;

  const st = String(demande.statut || '').toUpperCase().trim();
  if (st !== 'RETIRE' && st !== 'RETIRÉ') {
    alert("⚠️ Action impossible : Ce relevé ne peut être retiré de la liste qu'après avoir été retiré par le candidat (statut Retiré).");
    return;
  }

  if (!(await window.confirmModal("Archiver ce relevé déjà retiré par le candidat ?"))) return;

  try {
    await API.put(`/demandes/changer-statut-diplome/${idDemande}?statut_cible=OBTENU`);
    if (idApprenant) {
      setRelevesCochesIds((prev) => prev.filter((id) => Number(id) !== Number(idApprenant)));
    }
    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerListeDemandes === 'function') await chargerListeDemandes();
  } catch (err) {
    console.error("Erreur archivage traitement relevé :", err);
    alert(err.response?.data?.detail || "❌ Impossible d'archiver cette ligne.");
  }
};

const handleSupprimerTraitementsRelevesGroupes = async () => {
  if (relevesCochesIds.length === 0) return;
  if (!window.confirm(`⚠️ Retirer les ${relevesCochesIds.length} relevé(s) sélectionné(s) de la liste de traitement ?`)) {
    return;
  }

  const sourceDemandes = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
  const listeApp = typeof apprenants !== 'undefined' ? apprenants : [];
  let nbTraites = 0;

  for (const idAppCoche of relevesCochesIds) {
    const appObj = listeApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idAppCoche));
    const matApp = String(appObj?.im || appObj?.im_apprenant || appObj?.matricule || '').trim().toUpperCase();

    const demTrouvee = sourceDemandes.find((d) => {
      const doc = String(d.type_document || d.document || '').toUpperCase();
      const matDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
      const st = String(d.statut || '').toUpperCase();
      return (doc.includes('RELEVE') || doc.includes('NOTE'))
        && !['EN_ATTENTE', 'EN ATTENTE', 'OBTENU'].includes(st)
        && (Number(d.id_apprenant) === Number(idAppCoche) || (matApp && matDem === matApp));
    });

    const idDem = demTrouvee?.id_demande ?? demTrouvee?.id;
    if (idDem) {
      const estTermine = ['TERMINER', 'TERMINÉ'].includes(String(demTrouvee.statut || '').toUpperCase());
      const nouveauStatut = estTermine ? 'OBTENU' : 'EN_ATTENTE';
      try {
        await API.put(`/demandes/changer-statut-diplome/${idDem}?statut_cible=${nouveauStatut}`);
        nbTraites++;
      } catch (err) {
        console.error(`Échec retrait demande ${idDem} :`, err);
      }
    }
  }

  setRelevesCochesIds([]);
  if (typeof chargerDemandes === 'function') await chargerDemandes();
  if (typeof chargerListeDemandes === 'function') await chargerListeDemandes();
  alert(`✅ ${nbTraites} ligne(s) retirée(s) de la liste de traitement.`);
};


const [attestationsCochesIds, setAttestationsCochesIds] = useState([]);
const [searchAttestationTexte, setSearchAttestationTexte] = useState('');
const [filterAttestationExamen, setFilterAttestationExamen] = useState('');
const [filterAttestationStatut, setFilterAttestationStatut] = useState('');

const telechargerAttestationPDF = async (idApprenant, matricule = 'candidat', idDemande = null) => {
  if (!idApprenant) {
    alert("⚠️ Identifiant de l'apprenant introuvable dans le registre.");
    return;
  }
  try {
    const response = await API.get(`/apprenants/${idApprenant}/attestation/pdf`, { responseType: 'blob' });
    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', `Attestation_${matricule}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);

    if (idDemande) {
      await API.put(`/demandes/changer-statut-diplome/${idDemande}?statut_cible=TERMINER`);
      if (typeof chargerDemandes === 'function') await chargerDemandes();
    }
  } catch (err) {
    alert(err.response?.data?.detail || "❌ Erreur lors de la génération de l'attestation PDF.");
  }
};

const telechargerAttestationsGroupesPDF = async () => {
  if (attestationsCochesIds.length === 0) return;

  const sourceDemandes = demandes || [];
  const listeApp = apprenants || [];

  const idsNonEdites = attestationsCochesIds.filter((idAppCoche) => {
    const appObj = listeApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idAppCoche));
    const matApp = String(appObj?.im || appObj?.im_apprenant || appObj?.matricule || '').trim().toUpperCase();
    const demTrouvee = sourceDemandes.find((d) => {
      const doc = String(d.type_document || d.document || '').toUpperCase();
      const matDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
      return doc.includes('ATTESTATION') && (Number(d.id_apprenant) === Number(idAppCoche) || (matApp && matDem === matApp));
    });
    const st = String(demTrouvee?.statut || '').toUpperCase().trim();
    return st !== 'TERMINER' && st !== 'TERMINÉ';
  });

  if (idsNonEdites.length === 0) {
    alert("⚠️ Toutes les attestations cochées ont déjà été éditées.");
    return;
  }

  window.demarrerLot?.(
    "Génération des PDF en cours...",
    `Édition groupée de ${idsNonEdites.length} attestation(s) officielle(s)...`
  );

  try {
    const response = await API.post(
      '/apprenants/attestations/pdf-groupe',
      { ids_apprenants: idsNonEdites },
      { responseType: 'blob' }
    );

    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', `Attestations_Groupees_${idsNonEdites.length}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);

    const promessesStatuts = idsNonEdites
      .map((idAppCoche) => {
        const appObj = listeApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idAppCoche));
        const matApp = String(appObj?.im || appObj?.im_apprenant || appObj?.matricule || '').trim().toUpperCase();
        const demTrouvee = sourceDemandes.find((d) => {
          const doc = String(d.type_document || d.document || '').toUpperCase();
          const matDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
          return doc.includes('ATTESTATION') && (Number(d.id_apprenant) === Number(idAppCoche) || (matApp && matDem === matApp));
        });
        const idDem = demTrouvee?.id_demande ?? demTrouvee?.id;
        return idDem ? API.put(`/demandes/changer-statut-diplome/${idDem}?statut_cible=TERMINER`) : null;
      })
      .filter(Boolean);

    await Promise.all(promessesStatuts);

    setAttestationsCochesIds([]);
    if (typeof chargerDemandes === 'function') await chargerDemandes();
    alert(`✅ ${idsNonEdites.length} attestation(s) PDF générée(s) et validée(s) avec succès !`);
  } catch (err) {
    alert(err.response?.data?.detail || "❌ Erreur lors de la génération groupée des attestations PDF.");
  } finally {
    window.terminerLot?.();
  }
};


const handleSupprimerTraitementAttestation = async (demande, idApprenant) => {
  const idDemande = demande?.id_demande ?? demande?.id;
  if (!idDemande) return;

  const st = String(demande.statut || '').toUpperCase().trim();
  if (st !== 'RETIRE' && st !== 'RETIRÉ') {
    alert("⚠️ Action impossible : Ce document ne peut être retiré de la liste qu'après avoir été retiré par le candidat (statut Retiré).");
    return;
  }

  if (!(await window.confirmModal("Archiver cette attestation déjà retirée par le candidat ?"))) return;

  try {
    await API.put(`/demandes/changer-statut-diplome/${idDemande}?statut_cible=OBTENU`);
    if (idApprenant) setAttestationsCochesIds((prev) => prev.filter((id) => Number(id) !== Number(idApprenant)));
    if (typeof chargerDemandes === 'function') await chargerDemandes();
  } catch (err) {
    alert("❌ Impossible d'archiver cette ligne.");
  }
};

const handleSupprimerTraitementsAttestationsGroupes = async () => {
  if (attestationsCochesIds.length === 0) return;
  if (!(await window.confirmModal(`⚠️ Retirer les ${attestationsCochesIds.length} attestation(s) sélectionnée(s) de la liste de traitement ?`))) return;

  const sourceDemandes = demandes || [];
  const listeApp = apprenants || [];
  for (const idAppCoche of attestationsCochesIds) {
    const appObj = listeApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idAppCoche));
    const matApp = String(appObj?.im || appObj?.im_apprenant || appObj?.matricule || '').trim().toUpperCase();
    const demTrouvee = sourceDemandes.find((d) => {
      const doc = String(d.type_document || d.document || '').toUpperCase();
      const matDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
      const st = String(d.statut || '').toUpperCase();
      return doc.includes('ATTESTATION') && !['EN_ATTENTE', 'EN ATTENTE', 'OBTENU'].includes(st) && (Number(d.id_apprenant) === Number(idAppCoche) || (matApp && matDem === matApp));
    });
    const idDem = demTrouvee?.id_demande ?? demTrouvee?.id;
    if (idDem) {
      const estTermine = ['TERMINER', 'TERMINÉ'].includes(String(demTrouvee.statut || '').toUpperCase());
      await API.put(`/demandes/changer-statut-diplome/${idDem}?statut_cible=${estTermine ? 'OBTENU' : 'EN_ATTENTE'}`);
    }
  }
  setAttestationsCochesIds([]);
  if (typeof chargerDemandes === 'function') await chargerDemandes();
};



const [relevesDejaEditesIds, setRelevesDejaEditesIds] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('dretfp_releves_edites') || '[]');
  } catch {
    return [];
  }
});

const marquerRelevesCommeEdites = (idsArray) => {
  setRelevesDejaEditesIds((prev) => {
    const fusion = Array.from(new Set([...prev, ...idsArray.map(Number)]));
    localStorage.setItem('dretfp_releves_edites', JSON.stringify(fusion));
    return fusion;
  });
};


  const [selectedExamMatieres, setSelectedExamMatieres] = useState(null); 
  const [listeMatieresExam, setListeMatieresExam] = useState([]);
  const [nouvelleMatiere, setNouvelleMatiere] = useState({ nom_matiere: '', coefficient: 1, type_epreuve: 'Écrite' });

  const ouvrirListeMatieres = async (examenObj) => {
    const idExam = examenObj.id_examen ?? examenObj.id;
    setSelectedExamMatieres(examenObj);
    try {
      const res = await API.get(`/examens/${idExam}/matieres`);
      setListeMatieresExam(res.data || []);
    } catch (err) {
      console.error("Erreur chargement matières :", err);
      setListeMatieresExam([]);
    }
  };

  const handleAjouterMatiere = async (e) => {
    e.preventDefault();
    if (!selectedExamMatieres || !nouvelleMatiere.nom_matiere.trim()) return;
    const idExam = selectedExamMatieres.id_examen ?? selectedExamMatieres.id;

    try {
      const res = await API.post('/examens/matieres/ajouter', {
        id_examen: Number(idExam),
        nom_matiere: nouvelleMatiere.nom_matiere,
        coefficient: Number(nouvelleMatiere.coefficient),
        type_epreuve: nouvelleMatiere.type_epreuve
      });
      setListeMatieresExam((prev) => [...prev, res.data]);
      setNouvelleMatiere({ nom_matiere: '', coefficient: 1, type_epreuve: 'Écrite' });
    } catch (err) {
      alert("❌ Erreur lors de l'ajout de la matière.");
    }
  };

  const handleSupprimerMatiere = async (idMatiere) => {
    if (!window.confirm("Supprimer cette matière ?")) return;
    try {
      await API.delete(`/examens/matieres/${idMatiere}`);
      setListeMatieresExam((prev) => prev.filter((m) => m.id_matiere !== idMatiere));
    } catch (err) {
      alert("❌ Erreur lors de la suppression.");
    }
  };



  const [listeExamensDashboard, setListeExamensDashboard] = useState([]);

    useEffect(() => {
      const chargerExamensPourStats = async () => {
        try {
          const res = await API.get('/examens/liste');
          setListeExamensDashboard(res.data || []);
        } catch (err) {
          console.error("Erreur chargement examens dashboard :", err);
        }
      };
      chargerExamensPourStats();
    }, []);

  const [statsChampProData, setStatsChampProData] = useState({
      secteurs: 0,
      filieres: 0,
      metiers: 0
    });

    useEffect(() => {
    const chargerChampProStats = async () => {
      try {
        const extraireListe = (res) => {
          if (!res || !res.data) return [];
          if (Array.isArray(res.data)) return res.data;
          if (Array.isArray(res.data.items)) return res.data.items;
          if (Array.isArray(res.data.data)) return res.data.data;
          return [];
        };

        const [resSec, resFil, resMet] = await Promise.all([
          API.get('/secteurs').catch(() => API.get('/secteurs/liste')).catch(() => ({ data: [] })),
          API.get('/filieres').catch(() => API.get('/filieres/liste')).catch(() => ({ data: [] })),
          API.get('/metiers').catch(() => API.get('/metiers/liste')).catch(() => ({ data: [] }))
        ]);

        setStatsChampProData({
          secteurs: extraireListe(resSec).length,
          filieres: extraireListe(resFil).length,
          metiers: extraireListe(resMet).length
        });
      } catch (err) {
        console.error("Erreur chargement stats Champ Pro :", err);
      }
    };

    chargerChampProStats();
  }, []);
    

    const [nbChefsDashboard, setNbChefsDashboard] = useState(0);

    useEffect(() => {
      const chargerNombreChefs = async () => {
        try {
          const res = await API.get('/chefs-centre').catch(() => API.get('/chefs-centre/liste'));
          
          if (Array.isArray(res.data)) {
            setNbChefsDashboard(res.data.length);
          } else if (res.data && Array.isArray(res.data.items)) {
            setNbChefsDashboard(res.data.items.length);
          }
        } catch (err) {
          console.error("Erreur chargement compteur chefs :", err);
        }
      };

      chargerNombreChefs();
    }, []);


  const [openDemandeMenuId, setOpenDemandeMenuId] = useState(null);
  const [openTraitementMenuId, setOpenTraitementMenuId] = useState(null);

  
  const [search, setSearch] = useState('');
  const [filterAnnee, setFilterAnnee] = useState('Tous');
  const [filterFiliere, setFilterFiliere] = useState('Tous');
  const [filterCentre, setFilterCentre] = useState('Tous');
  const [filterType, setFilterType] = useState('Tous');
  const [filterStatus, setFilterStatus] = useState('Tous');

  const [notifCount, setNotifCount] = useState(0);

  
  const [apprenantsRégion, setApprenantsRégion] = useState([]);

  const [modalEtabId, setModalEtabId] = useState('');
  const [modalSecteurId, setModalSecteurId] = useState('');
  const [modalFiliereId, setModalFiliereId] = useState('');
  const [modalMetierId, setModalMetierId] = useState('');


   
  const [demandes, setDemandes] = useState([]);
  const [searchNomIm, setSearchNomIm] = useState('');
  const [filterDoc, setFilterDoc] = useState('Tous');
  const [filterStatutDemande, setFilterStatutDemande] = useState('Tous');

  
  const [searchSecteur, setSearchSecteur] = useState('');
  const [openSecteurMenuId, setOpenSecteurMenuId] = useState(null);
  const [showSecteurModal, setShowSecteurModal] = useState(false);
  const [secteurModalMode, setSecteurModalMode] = useState(''); 
  const [selectedSecteur, setSelectedSecteur] = useState(null);
    
  const secteursVisualises = (listeSecteurs || []).filter(sec => {
    if (!sec) return false;
    
    const codeSecteur = `SEC-${sec.id_secteur || sec.id || ''}`.toLowerCase();
    const nomSecteur = (sec.nom_secteur || '').toLowerCase();
    
    const nomEtab = (listeEtablissements.find(e => (e.id_etablissement || e.id) === sec.etablissement_id)?.nom_etablissement || '').toLowerCase();
    
    const saisie = searchSecteur.toLowerCase();
    
    return codeSecteur.includes(saisie) || nomSecteur.includes(saisie) || nomEtab.includes(saisie);
  });

  const [searchFiliere, setSearchFiliere] = useState('');
  const [openFiliereMenuId, setOpenFiliereMenuId] = useState(null);
  const [showFiliereModal, setShowFiliereModal] = useState(false);
  const [filiereModalMode, setFiliereModalMode] = useState(''); 
  const [selectedFiliere, setSelectedFiliere] = useState(null);

  const [searchMetier, setSearchMetier] = useState('');
  const [openMetierMenuId, setOpenMetierMenuId] = useState(null);
  const [showMetierModal, setShowMetierModal] = useState(false);
  const [metierModalMode, setMetierModalMode] = useState('');
  const [selectedMetier, setSelectedMetier] = useState(null);

  const [nouvelApprenantExamen, setNouvelApprenantExamen] = useState('');
  const [nouvelApprenantSecteur, setNouvelApprenantSecteur] = useState('');
  const [nouvelApprenantFiliere, setNouvelApprenantFiliere] = useState('');
  const [nouvelApprenantMetier, setNouvelApprenantMetier] = useState('');

  const [searchTraitement, setSearchTraitement] = useState('');
  const [sessionTraitement, setSessionTraitement] = useState('Tous');
  const [filterDocTraitement, setFilterDocTraitement] = useState('Tous');
  const [filterCentreTraitement, setFilterCentreTraitement] = useState('Tous');
  const [filterStatutTraitement, setFilterStatutTraitement] = useState('Tous');


  const [documentsChef, setDocumentsChef] = useState([]);
  const [loadingDocsChef, setLoadingDocsChef] = useState(false);

  const chargerDocumentsDuChef = async (idEtab) => {
    if (!idEtab) return;
    setLoadingDocsChef(true);
    try {
      const res = await API.get(`/documents/${idEtab}`);
      setDocumentsChef(res.data || []);
    } catch (err) {
      console.error("Erreur chargement documents :", err);
      setDocumentsChef([]);
    } finally {
      setLoadingDocsChef(false);
    }
  };

  useEffect(() => {
  if (selectedChefView && selectedChefView.tab === 'documents') {
    const idEtab = selectedChefView.chef.id_etablissement ?? selectedChefView.chef.etablissement_id;
    if (idEtab) {
      chargerDocumentsDuChef(idEtab);
    }
  }
}, [selectedChefView]);

 
const [parametresSysteme, setParametresSysteme] = useState(() => {
  const saved = localStorage.getItem('dretfp_parametres_systeme');
  return saved ? JSON.parse(saved) : {
    nomDirection: "DRETFP AMORON'I MANIA",
    adresseBureau: "Ambositra 306, Région Amoron'i Mania",
    nomSignataire: "Le Directeur Régional",
    sessionActive: "2026",
    portailDemandesOuvert: true,
    saisieTerrainOuverte: true,
    moyenneAdmission: 10,
    seuilAssezBien: 12,
    seuilBien: 14,
    seuilTresBien: 16,
    retentionHistoriqueJours: 90,
    cleSecreteDirection: "DRETFP_AMORONIMANIA_2026",
    emailNotification: "dretfp.amoronimania@gmail.com",
    modeleMessageWhatsApp: "Bonjour {NOM}, votre {TITRE} est signé(e) et prêt(e) au retrait à la DRETFP Ambositra."
  };
});

const [showSecretKey, setShowSecretKey] = useState(false);
const [pwdForm, setPwdForm] = useState({
  email: localStorage.getItem('user_email') || '',
  ancienPassword: '',
  nouveauPassword: '',
  confirmerPassword: ''
});
const [pwdLoading, setPwdLoading] = useState(false);

const handleUpdateAdminPassword = async () => {
  if (!pwdForm.email || !pwdForm.ancienPassword || !pwdForm.nouveauPassword) {
    alert("⚠️ Veuillez remplir tous les champs du mot de passe.");
    return;
  }
  if (pwdForm.nouveauPassword !== pwdForm.confirmerPassword) {
    alert("❌ La confirmation du nouveau mot de passe ne correspond pas.");
    return;
  }

  setPwdLoading(true);
  try {
    await API.put('/auth/change-admin-password', {
      email: pwdForm.email,
      ancien_password: pwdForm.ancienPassword,
      nouveau_password: pwdForm.nouveauPassword
    });
    alert("✅ Votre mot de passe administrateur a été modifié avec succès !");
    setPwdForm({ ...pwdForm, ancienPassword: '', nouveauPassword: '', confirmerPassword: '' });
  } catch (err) {
    alert(err.response?.data?.detail || "❌ Erreur lors de la modification du mot de passe.");
  } finally {
    setPwdLoading(false);
  }
};


const handleSaveParametres = (e) => {
  e.preventDefault();
  localStorage.setItem('dretfp_parametres_systeme', JSON.stringify(parametresSysteme));
  alert("✅ Paramètres généraux de la DRETFP enregistrés avec succès !");
};


  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('dretfp_token');
    const role = localStorage.getItem('user_role');

    if (!token || role !== 'ADMIN_DRETFP') {
      alert("🔒 Accès interdit : Session expirée ou privilèges insuffisants.");
      localStorage.clear();
      navigate('/login', { replace: true });
      return;
    }

    setIsAuthorized(true);
  }, [navigate]);

 
  const chargerChefsCentre = async () => {
    try {
      const response = await API.get('/chefs-centre/liste');
      setChefsCentre(response.data);
    } catch (err) {
      console.error("❌ Impossible de récupérer la liste des chefs de centre depuis MySQL :", err);
    }
  };

  useEffect(() => {
    if (['liste_apprenants', 'liste_secteurs', 'liste_filieres', 'liste_metiers'].includes(activeMenu)) {
      chargerApprenants();
      if (typeof chargerNomenclaturesBdd === 'function') {
        chargerNomenclaturesBdd();
      }
    }
    if (activeMenu === 'resultat_etablissement') {
      chargerChefsCentre();
    }
  }, [activeMenu]);

  const [listeHistorique, setListeHistorique] = useState([]);

  const chargerHistorique = async () => {
  try {
    const jours = parametresSysteme.retentionHistoriqueJours || 90;
    const res = await API.get(`/historique/liste?jours=${jours}`);
    setListeHistorique(res.data || []);
  } catch (err) {
    console.error("Erreur chargement historique :", err);
  }
};


    useEffect(() => {
      if (activeMenu === 'historique') {
        chargerHistorique();
      }
    }, [activeMenu]);

    const [selectedHistoriqueIds, setSelectedHistoriqueIds] = useState([]);

    const handleToggleSelectHistorique = (id) => {
      setSelectedHistoriqueIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    };

    const handleSelectAllHistorique = (e) => {
      if (e.target.checked) {
        setSelectedHistoriqueIds(listeHistorique.map((item) => item.id_historique));
      } else {
        setSelectedHistoriqueIds([]);
      }
    };

    const handleSupprimerHistoriqueSelection = async () => {
      if (selectedHistoriqueIds.length === 0) return;

      if (!(await window.confirmModal(`🗑️ Voulez-vous supprimer définitivement ces ${selectedHistoriqueIds.length} événement(s) de l'historique ?`))) {
        return;
      }

      try {
        await API.post('/historique/supprimer-selection', {
          ids: selectedHistoriqueIds
        });
        setSelectedHistoriqueIds([]);
        chargerHistorique();
        alert("✅ Événements sélectionnés supprimés avec succès.");
      } catch (err) {
        console.error("Erreur lors de la suppression :", err);
        alert("❌ Impossible de supprimer la sélection.");
      }
    };
   


   const chargerNomenclaturesBdd = async () => {
    try {
      const [resEtab, resSec, resFil, resMet] = await Promise.all([
        API.get('/etablissements/liste'),
        API.get('/secteurs/liste'),
        API.get('/filieres/liste'),
        API.get('/metiers/liste')
      ]);
      
      setListeEtablissements(resEtab.data);
      setListeSecteurs(resSec.data);
      setListeFilieres(resFil.data);
      setListeMetiers(resMet.data);
    } catch (err) {
      console.error("Erreur lors du chargement des tables relationnelles indépendantes");
    }
  };

  useEffect(() => {
    chargerNomenclaturesBdd();
  }, []);
  const etablissementsOptions = listeEtablissements.filter(e => 
    [...new Set((apprenants || []).map(a => a.etablissement_id))].includes(e.id_etablissement || e.id)
  );

  const secteursOptions = listeSecteurs.filter(s => 
    [...new Set(
      (apprenants || [])
        .filter(a => selEtablissementId === 'Tous' || a.etablissement_id?.toString() === selEtablissementId.toString()) 
        .map(a => a.secteur_id)
    )].includes(s.id_secteur || s.id)
  );

  const filieresOptions = listeFilieres.filter(f => 
    [...new Set(
      (apprenants || [])
        .filter(a => selEtablissementId === 'Tous' || a.etablissement_id?.toString() === selEtablissementId.toString()) 
        .filter(a => selSecteurId === 'Tous' || a.secteur_id?.toString() === selSecteurId.toString())
        .map(a => a.filiere_id)
    )].includes(f.id_filiere || f.id)
  );

  const metiersOptions = listeMetiers.filter(m => 
    [...new Set(
      (apprenants || [])
        .filter(a => selEtablissementId === 'Tous' || a.etablissement_id?.toString() === selEtablissementId.toString()) 
        .filter(a => selSecteurId === 'Tous' || a.secteur_id?.toString() === selSecteurId.toString())
        .filter(a => selFiliereId === 'Tous' || a.filiere_id?.toString() === selFiliereId.toString())
        .map(a => a.metier_id)
    )].includes(m.id_metier || m.id)
  );

  
  
  useEffect(() => {
    chargerApprenants();
  }, [search, filterAnnee, filterFiliere, filterCentre]);

  const sauvegarderModification = async (id, donneesModifiees) => {
    try {
      await API.put(`/apprenants/modifier/${id}`, donneesModifiees);
      alert("Données mises à jour avec succès dans la base centrale DRETFP !");
      chargerApprenants();
    } catch (err) {
      alert("Erreur lors de la modification en BDD.");
    }
  };


  useEffect(() => {
  if (activeMenu === 'resultat_etablissement' && typeof chargerChefsCentre === 'function') {
    const intervalle = setInterval(() => {
      chargerChefsCentre();
    }, 5000); 
    return () => clearInterval(intervalle);
  }
}, [activeMenu]);


  const supprimerApprenant = async (id) => {
    const candidatCible = (apprenants || apprenantsRégion || []).find(
    (a) => Number(a.id_apprenant ?? a.id) === Number(id)
  );

  if (!peutSupprimerApprenant(candidatCible)) {
    alert("⛔ Suppression impossible : Cet apprenant ne peut être supprimé que lorsque ses 3 demandes (Attestation, Relevé de notes et Diplôme) sont toutes 'Terminé'.");
    return;
  }

  if (await window.confirmModal("⚠️ Confirmez-vous la radiation définitive de cet apprenant du registre ?")) {
    try {
      await API.delete(`/apprenants/supprimer/${id}`);
      
      setApprenantsRégion(apprenantsRégion.filter(item => item.id_apprenant !== id));
      if (typeof chargerApprenants === 'function') await chargerApprenants();
      if (typeof chargerIdsApprenantsAvecNotes === 'function') await chargerIdsApprenantsAvecNotes();

      if (selectedApprenantNote) {
        const idSelectionne = Number(selectedApprenantNote.id_apprenant ?? selectedApprenantNote.id);
        if (idSelectionne === Number(id)) {
          setSelectedApprenantNote(null);
        }
      }

      alert("🗑️ Apprenant et ses notes associées supprimés avec succès de la base de données centrale.");
    } catch (err) {
      console.warn("FastAPI non connecté. Exécution de la suppression en mode local simulé.");
      
      setApprenantsRégion(apprenantsRégion.filter(item => item.id_apprenant !== id));
      if (selectedApprenantNote) {
        const idSelectionne = Number(selectedApprenantNote.id_apprenant ?? selectedApprenantNote.id);
        if (idSelectionne === Number(id)) {
          setSelectedApprenantNote(null);
        }
      }

      alert("📥 Mode démo : L'apprenant a été retiré localement de l'interface.");
    }
  }
};

const peutSupprimerApprenant = (apprenantObj) => {
  if (!apprenantObj) return false;
  const imCandidat = String(
    apprenantObj.im_apprenant || apprenantObj.im || apprenantObj.matricule || ''
  ).trim().toUpperCase();

  const sourceDemandes = typeof demandes !== 'undefined' ? demandes : [];
  const demandesCandidat = sourceDemandes.filter(
    (d) => String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase() === imCandidat
  );

  const statutsTermines = ['TERMINER', 'TERMINÉ', 'OBTENU'];
  const checkTitre = (motsCles) =>
    demandesCandidat.some((d) => {
      const doc = String(d.type_document || d.document || '').toUpperCase();
      const st = String(d.statut || '').toUpperCase();
      return motsCles.some((m) => doc.includes(m)) && statutsTermines.includes(st);
    });

  return (
    checkTitre(['ATTESTATION']) &&
    checkTitre(['RELEVE', 'NOTE']) &&
    checkTitre(['DIPLOME'])
  );
};



  useEffect(() => {
    if (typeof chargerExamens === 'function') {
      chargerExamens(); 
    }
  }, []); 

  const exporterVersExcel = () => {
    if (!apprenantsFiltres || apprenantsFiltres.length === 0) {
      alert("⚠️ Aucun apprenant à exporter pour les critères sélectionnés.");
      return;
    }

    for (const item of apprenantsFiltres) {
      const matriculeAVerifier = String(item.im_apprenant || "").trim().toUpperCase();
      
      let elementValide = true;
      if (matriculeAVerifier.length !== 12) {
        elementValide = false;
      } else if (matriculeAVerifier.charAt(3) !== '-' || matriculeAVerifier.charAt(8) !== '-') {
        elementValide = false;
      } else {
        const milieu = matriculeAVerifier.substring(4, 8);
        if (isNaN(milieu) || milieu.includes(' ')) {
          elementValide = false;
        }
      }

      if (!elementValide) {
        alert(`🚨 EXPORTATION BLOQUÉE (MATRICULE INCORRECT) :\n\nL'apprenant "${item.nom_apprenant} ${item.prenom_apprenant || ''}" possède un numéro matricule non conforme en base de données : "${matriculeAVerifier || 'VIDE'}".\n\nStructure exigée : XXX-0000-XXX (Les 4 caractères du centre doivent être STRICTEMENT des CHIFFRES).\n\nVeuillez corriger ou mettre à jour la fiche de cet élève avant de pouvoir exporter le registre.`);
        return;
      }
    }

    const donneesExcel = apprenantsFiltres.map((item, index) => {
      const nomEtab = (listeEtablissements || []).find(e => 
        (e.id_etablissement ?? e.id ?? e.id_centre)?.toString() === item.etablissement_id?.toString()
      )?.nom_etablissement || `Établissement N°${item.etablissement_id}`;

      const nomSec = (listeSecteurs || []).find(s => 
        (s.id_secteur ?? s.id)?.toString() === item.secteur_id?.toString()
      )?.nom_secteur || `Secteur N°${item.secteur_id}`;

      const nomFil = (listeFilieres || []).find(f => 
        (f.id_filiere ?? f.id)?.toString() === item.filiere_id?.toString()
      )?.nom_filiere || `Filière N°${item.filiere_id}`;

      const nomMet = (listeMetiers || []).find(m => 
        (m.id_metier ?? m.id)?.toString() === item.metier_id?.toString()
      )?.nom_metier || `Métier N°${item.metier_id}`;

      let datePropre = item.date_naiss;
      if (datePropre && !datePropre.includes('/')) {
        const testDate = new Date(datePropre);
        if (!isNaN(testDate.getTime())) {
          datePropre = testDate.toLocaleDateString('fr-FR');
        }
      }

      
      return {
        'N° d inscription': String(item.im_apprenant).trim().toUpperCase(),
        'Nom': String(item.nom_apprenant || "").toUpperCase().trim(),
        'Prénoms': String(item.prenom_apprenant || "").trim(),
        'Date de Naissance': datePropre,
        'Lieu de Naissance': String(item.lieu_naiss || "").toUpperCase().trim(),
        'Examen': String(item.examen_id || "").toUpperCase().trim(),
        'Session': item.session || 2026,
        'Mention': item.mention || "Passable",
        'Établissement': nomEtab, 
        'Secteur': nomSec,        
        'Filière': nomFil,         
        'Métier': nomMet
      };
    });

    const feuille = XLSX.utils.json_to_sheet(donneesExcel);
    const classeur = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(classeur, feuille, "Registre Apprenants");
    
    const anneeFichier = filterAnnee || 2026;
    XLSX.writeFile(classeur, `Registre_Apprenants_DRETFP_${anneeFichier}.xlsx`);
  };

  
  const importerDepuisExcel = (e) => {
    const file = e.target.files[0];  
    if (!file) return;

    const formaterDateExcel = (valeurBrute) => {
      if (!valeurBrute) return '2000-01-01';

      if (valeurBrute instanceof Date && !isNaN(valeurBrute)) {
        const annee = valeurBrute.getFullYear();
        const mois = String(valeurBrute.getMonth() + 1).padStart(2, '0');
        const jour = String(valeurBrute.getDate()).padStart(2, '0');
        return `${annee}-${mois}-${jour}`;
      }

      const num = Number(valeurBrute);
      if (!isNaN(num) && num > 1000 && num < 100000) {
        const dateReelle = new Date(Math.round((num - 25569) * 86400 * 1000));
        const annee = dateReelle.getUTCFullYear();
        const mois = String(dateReelle.getUTCMonth() + 1).padStart(2, '0');
        const jour = String(dateReelle.getUTCDate()).padStart(2, '0');
        return `${annee}-${mois}-${jour}`;
      }

      const str = String(valeurBrute).trim().split(' ')[0];
      if (str.includes('/')) {
        const [j, m, a] = str.split('/');
        if (a && m && j) return `${a.padStart(4, '20')}-${m.padStart(2, '0')}-${j.padStart(2, '0')}`;
      }
      return str || '2000-01-01';
    };

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const nombreFeuille = workbook.SheetNames[0]; 
        const feuille = workbook.Sheets[nombreFeuille];
        
        const listeImportee = XLSX.utils.sheet_to_json(feuille);
        
        if (listeImportee.length === 0) {
          alert("⚠️ Le fichier Excel sélectionné ne contient aucune ligne valide !");
          return;
        }

        for (let i = 0; i < listeImportee.length; i++) {
          const row = listeImportee[i];
          const matriculeBrut = String(row['Matricule (IM)'] || row['im_apprenant'] || row['Matricule'] || row['IM'] || "").trim().toUpperCase();
          
          let ligneValide = true;
          if (matriculeBrut.length !== 12) {
            ligneValide = false;
          } else if (matriculeBrut.charAt(3) !== '-' || matriculeBrut.charAt(8) !== '-') {
            ligneValide = false;
          } else {
            const milieu = matriculeBrut.substring(4, 8);
            if (isNaN(milieu) || milieu.includes(' ')) {
              ligneValide = false;
            }
          }

          if (!ligneValide) {
            alert(`🚨 REJET STRICT DE L'IMPORTATION EXCEL :\n\nÀ la ligne numéro ${i + 2} du fichier, le numéro matricule "${matriculeBrut || 'VIDE'}" n'est pas conforme.\n\nStructure obligatoire exigée : XXX-0000-XXX (Ex: 1HG-0001-DRT).`);
            e.target.value = "";
            return;
          }
        }

        const normaliserTexte = (txt) =>
          String(txt || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\./g, '')
            .trim()
            .toUpperCase();

        const apprenantsFormates = listeImportee.map((row) => {
          const imLigne = String(row['Matricule (IM)'] || row['im_apprenant'] || row['Matricule'] || row['IM'] || "").trim().toUpperCase();
          const etabTexte = String(row['Établissement'] || row['Etablissement'] || row['Centre'] || row['etablissement_id'] || "").trim().toLowerCase();
          const secteurTexte = String(row['Secteur'] || row['secteur_id'] || "").trim().toLowerCase();
          const filiereTexte = String(row['Filière'] || row['Filiere'] || row['filiere_id'] || "").trim().toLowerCase();
          const metierTexte = String(row['Métier'] || row['Metier'] || row['Spécialité'] || row['metier_id'] || "").trim().toLowerCase();
          
          const cleExamen = Object.keys(row).find((k) => {
            const cleNettoyee = normaliserTexte(k);
            return cleNettoyee.includes('EXAM') || cleNettoyee.includes('DIPL');
          });
          let nomExamenExcelBrut = cleExamen ? String(row[cleExamen] ?? '').trim() : '';

          if (!nomExamenExcelBrut) {
            if (imLigne.startsWith('1CA')) nomExamenExcelBrut = 'CAP';
            else if (imLigne.startsWith('1BE')) nomExamenExcelBrut = 'BEP';
            else if (imLigne.startsWith('1CF')) nomExamenExcelBrut = 'CFA';
          }

          const nomExamenNorm = normaliserTexte(nomExamenExcelBrut);

          const etabTrouve = (listeEtablissements || []).find(e => 
            String(e.nom_etablissement || e.nom || "").trim().toLowerCase() === etabTexte
          );
          const secteurTrouve = (listeSecteurs || []).find(s => 
            String(s.nom_secteur || s.nom || "").trim().toLowerCase() === secteurTexte
          );
          const filiereTrouve = (listeFilieres || []).find(f => 
            String(f.nom_filiere || f.nom || "").trim().toLowerCase() === filiereTexte
          );
          const metierTrouve = (listeMetiers || []).find(m => 
            String(m.nom_metier || m.nom || "").trim().toLowerCase() === metierTexte
          );

          const examenTrouve = nomExamenNorm
            ? (listeExamens || []).find((ex) => {
                const idBase = normaliserTexte(ex.id_examen ?? ex.id);
                const codeBase = normaliserTexte(ex.code_examen ?? ex.code_exam ?? ex.code);
                const nomBase = normaliserTexte(ex.nom_exam ?? ex.nom_examen ?? ex.libelle_examen);

                return (
                  (idBase !== '' && idBase === nomExamenNorm) ||
                  (codeBase !== '' && (codeBase === nomExamenNorm || nomExamenNorm.includes(codeBase) || codeBase.includes(nomExamenNorm))) ||
                  (nomBase !== '' && (nomBase === nomExamenNorm || nomBase.includes(nomExamenNorm) || nomExamenNorm.includes(nomBase)))
                );
              })
            : null;

          const finalEtabId = etabTrouve ? (etabTrouve.id_etablissement ?? etabTrouve.id ?? etabTrouve.id_centre) : 1;
          const finalSecteurId = secteurTrouve ? (secteurTrouve.id_secteur ?? secteurTrouve.id) : 1;
          const finalFiliereId = filiereTrouve ? (filiereTrouve.id_filiere ?? filiereTrouve.id) : 1;
          const finalMetierId = metierTrouve ? (metierTrouve.id_metier ?? metierTrouve.id) : 1;

          const examenFinalAEnvoyer = examenTrouve
            ? String(examenTrouve.id_examen ?? examenTrouve.id)
            : (nomExamenExcelBrut || "1");

          const dateBruteExcel = row['Date de Naissance'] ?? row['Date de naissance'] ?? row['date_naiss'] ?? row['Date Naissance'];

          return {
            im_apprenant: imLigne,
            nom_apprenant: String(row['Nom'] || row['nom_apprenant'] || 'INCONNU').toUpperCase().trim(),
            prenom_apprenant: String(row['Prénoms'] || row['Prenoms'] || row['prenom_apprenant'] || "").trim(),
            date_naiss: formaterDateExcel(dateBruteExcel),
            lieu_naiss: String(row['Lieu de Naissance'] || row['Lieu de naissance'] || row['lieu_naiss'] || 'INCONNU').toUpperCase().trim(),
            
            examen_id: examenFinalAEnvoyer,
            
            etablissement_id: parseInt(finalEtabId, 10) || 1,
            secteur_id: parseInt(finalSecteurId, 10) || 1,
            filiere_id: parseInt(finalFiliereId, 10) || 1,
            metier_id: parseInt(finalMetierId, 10) || 1,
            
            session: parseInt(row['Session'] || row['session'], 10) || 2026,
            mention: String(row['Mention'] || row['mention'] || '').trim(),
            progression: String(row['Statut Parcours'] || row['Statut Demande'] || row['progression'] || 'AUCUNE_DEMANDE').trim()
          };
        });

        console.log("📦 [DONNÉES ENVOYÉES À FASTAPI] :", { apprenants: apprenantsFormates });

        try {
          await API.post('http://localhost:8000/api/apprenants/import-bulk', { apprenants: apprenantsFormates });
          
          alert(`✅ Importation en masse réussie ! ${apprenantsFormates.length} apprenants ont été synchronisés et enregistrés avec succès dans MySQL.`);
          
          if (typeof chargerApprenants === 'function') {
            await chargerApprenants();
          }
        } catch (apiErr) {
          console.error("❌ Détails de l'erreur réseau :", apiErr);
          if (apiErr.response && apiErr.response.data && apiErr.response.data.detail) {
            alert(`⚠️ Rejet FastAPI (422) :\n\n${JSON.stringify(apiErr.response.data.detail)}`);
          } else {
            alert("⚠️ Échec d'enregistrement de masse : Le serveur FastAPI local sur le port 8000 ne répond pas.");
          }
        }
      } catch (parseErr) {
        console.error(parseErr);
        alert("⚠️ Le format ou l'arborescence du fichier Excel n'est pas lisible.");
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };





  const chargerApprenants = async () => {
    try {
      const response = await API.get('/apprenants/liste'); 
      setApprenants(response.data); 
    } catch (err) {
      console.error("Erreur lors de la récupération des apprenants");
    }
  };

  useEffect(() => {
    if (['liste_apprenants', 'liste_secteurs', 'liste_filieres', 'liste_metiers'].includes(activeMenu)) {
      chargerApprenants();
     if (typeof chargerNomenclaturesBdd === 'function') {
        chargerNomenclaturesBdd();
      }
    }
  }, [activeMenu]);


  const apprenantsFiltres = (typeof apprenants !== 'undefined' ? apprenants : (typeof apprenantsRégion !== 'undefined' ? apprenantsRégion : [])).filter(item => {
    if (!item) return false;

    const rechercheNettoyee = String(typeof searchApprenant !== 'undefined' ? searchApprenant : '').toLowerCase().trim();

    const nom = String(item.nom_apprenant || item.nom || '').trim().toLowerCase();
    const prenom = String(item.prenom_apprenant || item.prenom || '').trim().toLowerCase();
    const nomComplet = `${nom} ${prenom}`.trim();
    const prenomNom = `${prenom} ${nom}`.trim();
    const imCandidat = String(item.im_apprenant || item.im || item.matricule || '').trim().toLowerCase();

    const matchSearch = !rechercheNettoyee || 
      nomComplet.includes(rechercheNettoyee) || 
      prenomNom.includes(rechercheNettoyee) || 
      imCandidat.includes(rechercheNettoyee);

    let anneeFiltreVal = "Tous";
    if (typeof filterAnnee !== 'undefined') anneeFiltreVal = filterAnnee.toString();
    const matchAnnee = anneeFiltreVal === 'Tous' || (item.session || "").toString() === anneeFiltreVal;

    let etabFiltreVal = "Tous";
    if (typeof selEtablissementId !== 'undefined') etabFiltreVal = selEtablissementId.toString();
    else if (typeof filterCentre !== 'undefined') etabFiltreVal = filterCentre.toString();
    const matchCentre = etabFiltreVal === 'Tous' || (item.etablissement_id || "").toString() === etabFiltreVal;

    let secteurFiltreVal = "Tous";
    if (typeof selSecteurId !== 'undefined') secteurFiltreVal = selSecteurId.toString();
    const matchSecteur = secteurFiltreVal === 'Tous' || (item.secteur_id || "").toString() === secteurFiltreVal;

    let filiereFiltreVal = "Tous";
    if (typeof selFiliereId !== 'undefined') filiereFiltreVal = selFiliereId.toString();
    else if (typeof filterFiliere !== 'undefined') filiereFiltreVal = filterFiliere.toString();
    const matchFiliere = filiereFiltreVal === 'Tous' || (item.filiere_id || "").toString() === filiereFiltreVal;

    let metierFiltreVal = "Tous";
    if (typeof selMetierId !== 'undefined') metierFiltreVal = selMetierId.toString();
    const matchMetier = metierFiltreVal === 'Tous' || (item.metier_id || "").toString() === metierFiltreVal;

    return matchSearch && matchAnnee && matchCentre && matchSecteur && matchFiliere && matchMetier;
  });

  const catalogueGlobalDemandes = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
  
  const diplomesTraitesFiltres = catalogueGlobalDemandes.filter(d => {
    const docUpper = (d.type_document || "").toUpperCase();
    const estUnDiplome = docUpper.includes('DIPLOME') || docUpper.includes('DIPLÔME');
    
    const statutDmd = (d.statut || "").toUpperCase().trim();
    const estValide = ['EN_TRAITEMENT', 'EN_COURS', 'OBTENU', 'TERMINER', 'TERMINÉ', 'RETIRE', 'RETIRÉ'].includes(statutDmd);
    if (!estUnDiplome || !estValide) return false;

    const texteRecherche = searchTraitement.toLowerCase().trim();
    const matchTexte = !texteRecherche || 
      (d.nom_complet || "").toLowerCase().includes(texteRecherche) ||
      (d.im_apprenant || "").toString().toLowerCase().includes(texteRecherche);

    const matchSession = sessionTraitement === 'Tous' || 
      (d.session || "").toString() === sessionTraitement.toString();

    const centreDmd = (d.centre_examen || "LTP AMBOSITRA").toUpperCase();
    const matchCentre = filterCentreTraitement === 'Tous' || centreDmd === filterCentreTraitement.toUpperCase();

    const matchStatut = filterStatutTraitement === 'Tous'
      || (filterStatutTraitement === 'TERMINER' && ['TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE', 'RETIRÉ'].includes(statutDmd))
      || (filterStatutTraitement === 'EN_COURS' && ['EN_COURS', 'EN_TRAITEMENT'].includes(statutDmd));

    return matchTexte && matchSession && matchCentre && matchStatut;
  });



  
 

  const demandesFiltrees = (demandes || []).filter(item => {
    if (!item) return false;

    const statutItem = (item.statut || "EN_ATTENTE").toString().toUpperCase();
    const estPrisEnCharge = ['RECU', 'EN_TRAITEMENT', 'EN_COURS', 'TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE'].includes(statutItem);
    if (!estPrisEnCharge) return false;

    const nomAchercher = (item.nom_complet || item.nom || "").toString().toLowerCase();
    const imAchercher = (item.im_apprenant || item.matricule || "").toString().toLowerCase();
    const saisie = (searchNomIm || "").toLowerCase().trim();
    const matchSearch = nomAchercher.includes(saisie) || imAchercher.includes(saisie);

    const docItem = (item.type_document || item.type || "")
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .trim();
    const filtreDocNorm = (filterDoc || "")
      .toString()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .trim();

    const matchDoc =
      filterDoc === 'Tous' ||
      docItem === filtreDocNorm ||
      docItem.includes(filtreDocNorm) ||
      (filtreDocNorm === 'RELEVE' && (docItem.includes('RELEVE') || docItem.includes('NOTE')));

    const centreItem = (item.centre_examen || item.centre || "").toString().toLowerCase();
    const matchCentre = filterCentre === 'Tous' || centreItem === filterCentre.toLowerCase();

    const matchStatut = filterStatutDemande === 'Tous' || statutItem === filterStatutDemande.toUpperCase();

    return matchSearch && matchDoc && matchCentre && matchStatut;
  });


  const apprenantsVisualises = (apprenants || []).filter(app => {
    if (!app) return false;

    const nom = String(app.nom_apprenant || app.nom || '').trim().toLowerCase();
    const prenom = String(app.prenom_apprenant || app.prenom || '').trim().toLowerCase();
    const nomComplet = `${nom} ${prenom}`.trim();
    const prenomNom = `${prenom} ${nom}`.trim();
    
    const imApprenant = String(
      app.im_apprenant || app.im || app.matricule || app.numero_inscription || ''
    ).trim().toLowerCase();

    const saisie = (searchApprenant || '').trim().toLowerCase();
    
    const matchSearch = !saisie 
      || nomComplet.includes(saisie) 
      || prenomNom.includes(saisie) 
      || imApprenant.includes(saisie);

    const matchEtab = selEtablissementId === 'Tous' || (app.etablissement_id || app.centre) === selEtablissementId;
    const matchSecteur = selSecteurId === 'Tous' || app.secteur === selSecteurId;
    const matchFiliere = selFiliereId === 'Tous' || app.filiere === selFiliereId;
    const matchMetier = selMetierId === 'Tous' || (app.metier || app.specialite) === selMetierId;

    return matchSearch && matchEtab && matchSecteur && matchFiliere && matchMetier;
  });



  const [documentSelectionne, setDocumentSelectionne] = useState('ATTESTATION'); 

  const transfererVersDemandes = async (apprenant, typeDoc, isGroup = false) => {
    if (!apprenant) return;

    const demandeExisteDeja = (demandes || []).some((demande) => {
      const demMatricule = (demande.im_apprenant || demande.matricule || "").toString().trim().toLowerCase();
      const appMatricule = (apprenant.im_apprenant || "").toString().trim().toLowerCase();
      const demType = (demande.type_document || demande.type || "").toString().trim().toLowerCase();
      const appType = (typeDoc || "").toString().trim().toLowerCase();
      
      return demMatricule === appMatricule && demType === appType;
    });

    if (demandeExisteDeja) {
      alert(`⚠️ Action Interdite : Cet apprenant a déjà une demande de ${typeDoc.toLowerCase()} enregistrée !`);
      return;
    }

    const etabTrouve = (listeEtablissements || []).find(e => 
      (e.id_etablissement ?? e.id ?? e.id_centre)?.toString() === apprenant.etablissement_id?.toString()
    );
    const nomCentreExamen = etabTrouve ? (etabTrouve.nom_etablissement || etabTrouve.nom) : "Centre non spécifié";
    const prenomPart = apprenant.prenom_apprenant ? ` ${apprenant.prenom_apprenant}` : "";
    const nomCompletCalcule = `${apprenant.nom_apprenant}${prenomPart}`.trim().toUpperCase();

    const payload = {
      im_apprenant: String(apprenant.im_apprenant).trim(),
      nom_complet: nomCompletCalcule,
      type_document: String(typeDoc).trim().toUpperCase(), 
      centre_examen: String(nomCentreExamen).trim()
    };

    try {
      const response = await API.post('http://localhost:8000/api/demandes/creer', payload, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.data && response.data.data) {
        setDemandes(prevDemandes => [response.data.data, ...prevDemandes]);
      } else {
        const nouvelleDemandeSecours = {
          id_demande: Date.now(),
          im_apprenant: payload.im_apprenant,
          nom_complet: payload.nom_complet,
          type_document: payload.type_document, 
          centre_examen: payload.centre_examen,
          date_depot: new Date().toLocaleDateString('fr-FR'),
          statut: 'EN_COURS'
        };
        setDemandes(prevDemandes => [nouvelleDemandeSecours, ...prevDemandes]);
      }

      setNotifCount(prev => prev + 1);
      alert(`✅ Succès : La demande de ${typeDoc.toLowerCase()} pour ${payload.nom_complet} a été enregistrée avec succès dans la base MySQL !`);
      
      if (typeof chargerApprenants === 'function') await chargerApprenants();
      if (typeof chargerDemandes === 'function') await chargerDemandes();
      if (!isGroup) {
        alert(`✅ Succès : La demande de ${typeDoc.toLowerCase()} pour ${payload.nom_complet} a été enregistrée avec succès dans la base MySQL !`);
      } else {
        console.log(`✅ Synchronisation MySQL réussie pour : ${payload.nom_complet}`);
      }

    } catch (err) {
      console.error(err);
      
      if (err.response && err.response.status === 422) {
        const detailsErreur = err.response.data?.detail;
        if (Array.isArray(detailsErreur)) {
          const messageFormate = detailsErreur.map(e => `Champ '${e.loc[e.loc.length - 1]}' : ${e.msg}`).join('\n');
          alert(`⚠️ Erreur de validation serveur (422) :\n${messageFormate}`);
        } else {
          alert("⚠️ Données rejetées par le serveur. Vérifiez le format de vos structures.");
        }
      } else {
        alert(err.response?.data?.detail || "⚠️ Erreur de transmission réseau au serveur central.");
      }
    }
  };


  const [showAddEtablissement, setShowAddEtablissement] = useState(false);
  const [openEtabMenuId, setOpenEtabMenuId] = useState(null); 
  const [codeCentre, setCodeCentre] = useState('');
  const [nomEtab, setNomEtab] = useState('');
  const [district, setDistrict] = useState('');
  const [contactEtab, setContactEtab] = useState('');
  const [emailEtab, setEmailEtab] = useState('');

  const [etablissements, setEtablissements] = useState([]);
  const chargerEtablissements = async () => {
    try {
      const response = await API.get('/etablissements/liste');
      setEtablissements(response.data); 
    } catch (err) {
      console.error("Erreur lors de la récupération des établissements depuis FastAPI");
    }
  };
  const [selectedEtablissement, setSelectedEtablissement] = useState(null);
  const [showEditEtablissement, setShowEditEtablissement] = useState(false);

  useEffect(() => {
    if (activeMenu === 'liste_etablissements') {
      chargerEtablissements();
    }
    if (activeMenu === 'liste_demandes') {
      chargerDemandes(); 
    }
  }, [activeMenu]);


  const handleCreerDemandeTitre = async (apprenant, typeDoc) => {
    try {
      await API.post('/demandes/creer', {
        im_apprenant: apprenant.im_apprenant,
        nom_complet: `${apprenant.nom_apprenant} ${apprenant.prenom_apprenant}`,
        type_document: typeDoc, 
        centre_examen: apprenant.etablissement_id || "Centre Non Spécifié"
      });

      alert(`📄 La demande de ${typeDoc} pour ${apprenant.nom_apprenant} a été transmise avec succès au registre des demandes !`);
      
      if (activeMenu === 'liste_demandes') {
        await chargerDemandes();
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "⚠️ Erreur lors du transfert des renseignements au serveur central.");
    }
  };

   const handleEnvoyerAuTraitement = async () => {
    if (!demandesListeCochees || demandesListeCochees.length === 0) {
      alert("⚠️ Veuillez cocher au moins une demande dans la Liste des Demandes avant de l'envoyer en traitement.");
      return;
    }

    if (!(await window.confirmModal(`📤 Voulez-vous envoyer en traitement les ${demandesListeCochees.length} demande(s) sélectionnée(s) ?`))) {
      return;
    }

    let succesCount = 0;
    for (const idLigne of demandesListeCochees) {
      try {
        await API.put(`/demandes/changer-statut-diplome/${idLigne}?statut_cible=EN_COURS`);
        succesCount++;
      } catch (err) {
        console.error(`❌ Échec de transfert pour la demande ID ${idLigne} :`, err);
      }
    }

    alert(`✅ ${succesCount} demande(s) envoyée(s) avec succès vers la Liste de Traitement.`);

    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerApprenants === 'function') await chargerApprenants();
    setDemandesListeCochees([]);
  };





  const handleSignerDocumentDefinitif = async (idDemande) => {
    if (await window.confirmModal("✒️ Confirmez-vous l'apposition de la signature officielle sur ce titre ?")) {
      try {
        await API.put(`/demandes/finaliser-signature/${idDemande}`);
        alert("✅ Le document a été signé avec succès et archivé comme validé !");
        await chargerDemandes(); 
      } catch (err) {
        alert("Erreur lors de la signature finale sur le serveur.");
      }
    }
  };


    const handleEnregistrerEtablissement = async (e) => {
      e.preventDefault();

    const resteNumero = contactEtab.replace(/\s+/g, '');

    const regex9Chiffres = /^\d{9}$/;

    if (!regex9Chiffres.test(resteNumero)) {
      alert("⚠️ Ce numéro n'existe pas à Madagascar. Vous devez saisir exactement 9 chiffres après le +261 (Ex: 345214587).");
      return; 
    }

    const contactComplet = `+261 ${resteNumero.substring(0,2)} ${resteNumero.substring(2,5)} ${resteNumero.substring(5,7)} ${resteNumero.substring(7,9)}`;

    try {
      await API.post('/etablissements/creer', {
        code_centre: codeCentre,
        nom_etablissement: nomEtab,
        localisation_district: district,
        contact: contactComplet, 
        email: emailEtab
      });
      
      alert(`🏢 L'établissement "${nomEtab}" a été inséré dans la base !`);
      await chargerEtablissements();
      setShowAddEtablissement(false);
      setCodeCentre(''); setNomEtab(''); setDistrict(''); setContactEtab(''); setEmailEtab('');
      
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur de transmission au serveur central.");
    }
  };
  const handleModifierEtablissement = async (e) => {
    e.preventDefault();

    const code = document.getElementById('edit-code-centre').value;
    const nom = document.getElementById('edit-nom-etablissement').value;
    const dist = document.getElementById('edit-localisation').value;
    const email = document.getElementById('edit-email').value;
    const resteNum = contactEtab.replace(/\s+/g, '');

    if (!/^\d{9}$/.test(resteNum)) {
      alert("⚠️ Ce numéro n'existe pas à Madagascar. Saisissez strictement 9 chiffres (Ex: 345214587).");
      return;
    }

    const contactComplet = `+261 ${resteNum.substring(0,2)} ${resteNum.substring(2,5)} ${resteNum.substring(5,7)} ${resteNum.substring(7,9)}`;

    try {
      await API.put(`/etablissements/modifier/${selectedEtablissement.id_centre}`, {
        code_centre: code,
        nom_etablissement: nom,
        localisation_district: dist,
        contact: contactComplet,
        email: email
      });

      alert(`✅ L'établissement "${nom}" a été mis à jour avec succès en base de données !`);
      await chargerEtablissements();
      setShowEditEtablissement(false);
      setSelectedEtablissement(null);
      setContactEtab('');
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de la mise à jour sur le serveur central.");
    }
  };
  const [showDetailsEtablissement, setShowDetailsEtablissement] = useState(false);

  const [selectedEtabIds, setSelectedEtabIds] = useState([]);

  
const chargerDemandes = async () => {
    try {
      const response = await API.get('/demandes/liste');
      setDemandes(response.data); 
    } catch (err) {
      console.error("Erreur lors de la récupération des demandes de titres");
    }
  };
 const handleLancerImpression = async (demandeSelectionnee) => {
    if (!demandeSelectionnee) return;

    const idCible = demandeSelectionnee.id_demande ?? demandeSelectionnee.id;

    try {
      await API.put(`/demandes/imprimer/${idCible}`);
      
      window.print();
      
      if (typeof chargerDemandes === 'function') await chargerDemandes();
      if (typeof chargerApprenants === 'function') await chargerApprenants();

    } catch (err) {
      console.error(err);
      alert("⚠️ Erreur lors de la synchronisation de l'impression.");
    }
  };

  const ImprimerEtValiderAttestation = async (demande) => {
    if (!demande) return;

    const idCible = demande.id_demande ?? demande.id;
    const matriculeDemande = demande.im_apprenant;

    const cibleApprenant = (apprenants || []).find(app => 
      String(app.im_apprenant).trim() === String(matriculeDemande).trim()
    );

    if (!cibleApprenant) {
      alert(`⚠️ Erreur : Le matricule "${matriculeDemande}" n'existe pas ou plus dans la liste des apprenants.`);
      return;
    }

    const nomComplet = `${cibleApprenant.nom_apprenant || ""} ${cibleApprenant.prenom_apprenant || ""}`.trim().toUpperCase();
    const matriculeFinal = cibleApprenant.im_apprenant;
    const lieuNaissance = (cibleApprenant.lieu_naiss || "Ambositra").toUpperCase();
    const anneeSession = cibleApprenant.session || 2026;
    const mentionObtenue = String(cibleApprenant.mention || "PASSABLE").toUpperCase();

    let dateNaissancePropre = cibleApprenant.date_naiss || "";
    if (dateNaissancePropre && dateNaissancePropre.includes('-')) {
      const parsedDate = new Date(dateNaissancePropre);
      if (!isNaN(parsedDate.getTime())) {
        dateNaissancePropre = parsedDate.toLocaleDateString('fr-FR');
      }
    }

    
    const nomExamen = String(cibleApprenant.examen_id || "B.E.P").toUpperCase();

    const etabTrouve = (listeEtablissements || []).find(e => 
      (e.id_etablissement ?? e.id ?? e.id_centre)?.toString() === cibleApprenant.etablissement_id?.toString()
    );
    const nomEtablissement = etabTrouve ? (etabTrouve.nom_etablissement || etabTrouve.nom) : "CENTRE TECHNIQUE REGIONAL";

    const secTrouve = (listeSecteurs || []).find(s => 
      (s.id_secteur ?? s.id)?.toString() === cibleApprenant.secteur_id?.toString()
    );
    const nomSecteur = secTrouve ? secTrouve.nom_secteur : "INDUSTRIEL";

    const filTrouve = (listeFilieres || []).find(f => 
      (f.id_filiere ?? f.id)?.toString() === cibleApprenant.filiere_id?.toString()
    );
    const nomFiliere = filTrouve ? filTrouve.nom_filiere : "GÉNIE CIVIL";

    const metTrouve = (listeMetiers || []).find(m => 
      (m.id_metier ?? m.id)?.toString() === cibleApprenant.metier_id?.toString()
    );
    const nomMetier = metTrouve ? metTrouve.nom_metier : "BÂTIMENT ET TRAVAUX PUBLICS";

    const dateEdition = new Date().toLocaleDateString('fr-FR');

    try {
      const printContainer = document.createElement('div');
      printContainer.id = 'official-attestation-print-zone';
      printContainer.innerHTML = `
        <div class="attestation-document-box">
          <div class="rep-header">
            <strong>REPOBLIKAN'I MADAGASIKARA</strong><br/>
            <span class="motto">Fitiavana – Tanindrazana – Fandrosoana</span><br/>
            <span>*********</span>
          </div>
          
          <div class="ministry-header">
            MINISTERE DE L'ENSEIGNEMENT TECHNIQUE<br/>ET DE LA FORMATION PROFESSIONNELLE<br/>
            <span>*********</span><br/>
            SECRETARIAT GENERAL<br/>
            <span>*********</span><br/>
            DIRECTION REGIONALE DE L'ENSEIGNEMENT TECHNIQUE ET DE LA FORMATION PROFESSIONNELLE<br/>AMORON'I MANIA<br/>
            <span>*********</span>
          </div>

          <div class="doc-number">N° D'INSCRIPTION : <strong>${matriculeFinal}</strong></div>
          
          <div class="doc-title">ATTESTATION DE REUSSITE</div>

          <div class="doc-body">
            <p class="intro-text">LE DIRECTEUR REGIONAL DE L'ENSEIGNEMENT TECHNIQUE ET DE LA FORMATION PROFESSIONNELLE, atteste que :</p>
            
            <div class="info-bloc">
              <div class="info-line"><span class="info-label">Nom :</span><span class="info-value">${nomComplet}</span></div>
              <div class="info-line"><span class="info-label">Né(e) le :</span><span class="info-value">${dateNaissancePropre} à ${lieuNaissance}</span></div>
              <div class="info-line"><span class="info-label">A subi avec succès l'Examen du :</span><span class="info-value">${nomExamen}</span></div>
              <div class="info-line"><span class="info-label">Centre :</span><span class="info-value">${nomEtablissement}</span></div>
              <div class="info-line"><span class="info-label">Secteur :</span><span class="info-value">${nomSecteur}</span></div>
              <div class="info-line"><span class="info-label">Filière/Métier :</span><span class="info-value">${nomFiliere} / ${nomMetier}</span></div>
              <div class="info-line"><span class="info-label">Session du :</span><span class="info-value">${anneeSession}</span></div>
              <div class="info-line"><span class="info-label">Mention :</span><span class="info-value">${mentionObtenue}</span></div>
            </div>
          </div>

          <div class="footer-container">
            <div class="warning-box">
              <strong style="display:block; text-align:center; text-decoration:underline; margin-bottom:4px;">AVIS IMPORTANT</strong>
              Il ne peut être délivré qu'une seule attestation de réussite.<br/>
              L'intéressé(e) doit en faire autant de copies qui lui sont<br/>
              nécessaires et les certifier conformes à l'original.
            </div>
            
            <div class="signature-box">
              Fait à Ambositra, le ${dateEdition}<br/>
              <div class="signature-title">
                P. LE DIRECTEUR REGIONAL DE L'ENSEIGNEMENT TECHNIQUE ET DE LA<br/>FORMATION PROFESSIONNELLE
              </div>
              <span class="delegate">Par délégation</span>
            </div>
          </div>
        </div>
      `;


      document.body.appendChild(printContainer);
      window.print();
      document.body.removeChild(printContainer);

      await API.put(`/demandes/imprimer/${idCible}`);
      
      setDemandes(prevDemandes => 
        prevDemandes.map(d => {
          const currentId = d.id_demande ?? d.id;
          if (currentId === idCible) {
            return { ...d, statut: "TERMINER" }; 
          }
          return d;
        })
      );

      if (typeof chargerDemandes === 'function') await chargerDemandes();
      if (typeof chargerApprenants === 'function') await chargerApprenants();
      
      alert(`🎉 Attestation générée avec succès pour ${nomComplet} !`);
      
    } catch (err) {
      console.error(err);
      alert("⚠️ Erreur réseau lors de la mise à jour du statut d'impression.");
    }
  };

  const handleImpressionEnMasseAttestations = async () => {
    if (!demandesTraitementCochees || demandesTraitementCochees.length === 0) return;

    if (!(await window.confirmModal(`🖨️ Voulez-vous lancer l'impression en chaîne pour les ${demandesTraitementCochees.length} attestation(s) sélectionnée(s) ?`))) {
      return;
    }

    const ancienTitreOnglet = document.title;
    
    let compteurDecroissant = demandesTraitementCochees.length;

    for (const idLigne of demandesTraitementCochees) {
      const demande = (demandes || []).find(d => (d.id_demande ?? d.id) === idLigne);
      if (!demande) continue;

      const cibleApprenant = (apprenants || []).find(app => 
        String(app.im_apprenant).trim() === String(demande.im_apprenant).trim()
      );

      const nomComplet = cibleApprenant 
        ? `${cibleApprenant.nom_apprenant || ""} ${cibleApprenant.prenom_apprenant || ""}`.trim().toUpperCase()
        : (demande.nom_complet || "Candidat").toUpperCase();

      const matriculeFinal = demande.im_apprenant;
      const lieuNaissance = (cibleApprenant?.lieu_naiss || "AMBOSITRA").toUpperCase();
      const dateNaissancePropre = cibleApprenant?.date_naiss || "23 Mai 2002";
      const nomExamen = String(cibleApprenant?.examen_id || "B.E.P").toUpperCase();
      const anneeSession = cibleApprenant?.session || demande.session || 2021;
      const mentionObtenue = String(cibleApprenant?.mention || "PASSABLE").toUpperCase();

      const etabTrouve = (listeEtablissements || []).find(e => (e.id_etablissement ?? e.id ?? e.id_centre)?.toString() === cibleApprenant?.etablissement_id?.toString());
      const nomEtablissement = etabTrouve ? (etabTrouve.nom_etablissement || etabTrouve.nom) : "CENTRE TECHNIQUE CENTRAL";
      const nomSecteur = (listeSecteurs || []).find(s => (s.id_secteur ?? s.id)?.toString() === cibleApprenant?.secteur_id?.toString())?.nom_secteur || "GENIE CIVIL";
      const nomFiliere = (listeFilieres || []).find(f => (f.id_filiere ?? f.id)?.toString() === cibleApprenant?.filiere_id?.toString())?.nom_filiere || "BATIMENT ET TRAVAUX PUBLICS";
      const nomMetier = (listeMetiers || []).find(m => (m.id_metier ?? m.id)?.toString() === cibleApprenant?.metier_id?.toString())?.nom_metier || "CHEF D'EQUIPE DE CHANTIER";

      const prefixeNombre = compteurDecroissant < 10 ? `0${compteurDecroissant}` : compteurDecroissant;
      document.title = `Attestation_${prefixeNombre}_${nomComplet.replace(/ /g, "_")}`;

      const printContainer = document.createElement('div');
      printContainer.id = 'official-attestation-print-zone';
      printContainer.innerHTML = `
        <div class="attestation-document-box">
          <div class="rep-header">
            <strong>REPOBLIKAN'I MADAGASIKARA</strong><br/>
            <span class="motto">Fitiavana – Tanindrazana – Fandrosoana</span><br/>
            <span>*********</span>
          </div>
          <div class="ministry-header">
            MINISTERE DE L'ENSEIGNEMENT TECHNIQUE ET DE LA FORMATION PROFESSIONNELLE<br/>*********<br/>
            SECRETARIAT GENERAL<br/>*********<br/>
            DIRECTION REGIONALE DE L'ENSEIGNEMENT TECHNIQUE ET DE LA FORMATION PROFESSIONNELLE AMORON'I MANIA<br/>*********
          </div>
          <div class="doc-number">N° D'INSCRIPTION : ${matriculeFinal}</div>
          <div class="doc-title">ATTESTATION DE REUSSITE</div>
          <div class="doc-body">
            <p class="intro-text">LE DIRECTEUR REGIONAL DE L'ENSEIGNEMENT TECHNIQUE ET DE LA FORMATION PROFESSIONNELLE, atteste que :</p>
            <div class="info-bloc">
              <div class="info-line"><span class="info-label">Mr / Mlle :</span><span class="info-value">${nomComplet}</span></div>
              <div class="info-line"><span class="info-label">Né(e) le :</span><span class="info-value">${dateNaissancePropre} à ${lieuNaissance}</span></div>
              <div class="info-line"><span class="info-label">A subi avec succès l'Examen du :</span><span class="info-value">${nomExamen}</span></div>
              <div class="info-line"><span class="info-label">Centre :</span><span class="info-value">${nomEtablissement}</span></div>
              <div class="info-line"><span class="info-label">Secteur :</span><span class="info-value">${nomSecteur}</span></div>
              <div class="info-line"><span class="info-label">Filière/Métier :</span><span class="info-value">${nomFiliere} / ${nomMetier}</span></div>
              <div class="info-line"><span class="info-label">Session du :</span><span class="info-value">${anneeSession}</span></div>
              <div class="info-line"><span class="info-label">Mention :</span><span class="info-value">${mentionObtenue}</span></div>
            </div>
          </div>
          <div class="footer-container">
            <div class="warning-box">
              <strong>AVIS IMPORTANT</strong><br/>Il ne peut être délivré qu'une seule attestation.
            </div>
            <div class="signature-box">
              Fait à Ambositra, le ${new Date().toLocaleDateString('fr-FR')}<br/>
              <div class="signature-title">P. LE DIRECTEUR REGIONAL DE L'ENSEIGNEMENT TECHNIQUE...</div>
              <span class="delegate">Par délégation</span>
            </div>
          </div>
        </div>
      `;

      try {
        document.body.appendChild(printContainer);
        window.print(); 
        document.body.removeChild(printContainer);

        const idCible = demande.id_demande ?? demande.id;
        await API.put(`/demandes/imprimer/${idCible}`);
        
        compteurDecroissant--; 
      } catch (sqlErr) {
        console.error("Erreur d'écriture de l'impression :", sqlErr);
      }
    }

    document.title = ancienTitreOnglet;

    alert("🎉 Chaîne d'impression achevée ! Les statuts cochés ont tous été synchronisés sur MySQL.");
    
    if (typeof chargerDemandes === 'function') await chargerDemandes();
    setDemandesTraitementCochees([]); 
  };


    
 const handleEnregistrerSecteur = async (e) => {
    if (e) e.preventDefault();
    
    const inputNom = document.getElementById('sec_nom')?.value?.trim() || '';
    const inputDesc = document.getElementById('sec_desc')?.value?.trim() || '';

    if (!inputNom) {
      alert("⚠️ Veuillez renseigner le nom du secteur technologique.");
      return;
    }

    if (secteurEtabsCoches.length === 0) {
      alert("⚠️ Veuillez cocher au moins un établissement d'accueil.");
      return;
    }

    const corpsSecteurJson = {
      nom_secteur: String(inputNom),
      etablissement_id: Number(secteurEtabsCoches[0]), 
      etablissements_ids: secteurEtabsCoches.map(Number),
      description_sec: String(inputDesc)
    };

    try {
      if (secteurModalMode === 'ajouter') {
        const res = await API.post('http://localhost:8000/api/secteurs/creer', corpsSecteurJson);
        alert(res.data?.message || "✅ Nouveau secteur technologique ajouté avec succès !");
      } else if (secteurModalMode === 'modifier') {
        const idSecteurCible = selectedSecteur.id_secteur || selectedSecteur.id;
        const res = await API.put(`http://localhost:8000/api/secteurs/modifier/${idSecteurCible}`, corpsSecteurJson);
        alert(res.data?.message || "✅ Le secteur et ses rattachements ont été modifiés avec succès !");
      }
      
      if (typeof chargerNomenclaturesBdd === 'function') await chargerNomenclaturesBdd();
      
      setShowSecteurModal(false);
      setSelectedSecteur(null);
      setSecteurEtabsCoches([]);
    } catch (err) {
      console.error(err);
      alert("Erreur serveur : " + (err.response?.data?.detail || "Le format de la requête est incorrect."));
    }
  };




  const handleSupprimerSecteur = async (idSecteur) => {
    if (!idSecteur) {
      alert("⚠️ Erreur interne : Impossible de récupérer l'identifiant de ce secteur.");
      return;
    }

    if (await window.confirmModal("⚠️ Voulez-vous vraiment supprimer définitivement ce secteur ? Les filières et métiers associés risquent de se désynchroniser.")) {
      try {
        await API.delete(`http://localhost:8000/api/secteurs/supprimer/${idSecteur}`);
        
        alert("🗑️ Secteur supprimé avec succès de la base!");
        if (typeof chargerNomenclaturesBdd === 'function') {
          await chargerNomenclaturesBdd();
        }
      } catch (err) {
        console.error(err);
        alert("⚠️ Erreur : Impossible de supprimer ce secteur. Vérifie ton terminal FastAPI.");
      }
    }
  };


  const handleEnregistrerFiliere = async (e) => {
    if (e) e.preventDefault();
    
    const nomFiliere = document.getElementById('fil_nom')?.value?.trim();
    const secteurId = document.getElementById('fil_sec_id')?.value;
    const descFiliere = document.getElementById('fil_desc')?.value?.trim();

    if (!nomFiliere || !secteurId || secteurId === "") {
      alert("⚠️ Veuillez renseigner le nom de la filière et son secteur d'attache.");
      return;
    }

    const corpsJson = {
      nom_filiere: nomFiliere,
      secteur_id: parseInt(secteurId, 10),
      description_fil: descFiliere || ""
    };
    try {
      if (filiereModalMode === 'ajouter') {
        await API.post('http://localhost:8000/api/filieres/creer', corpsJson);
        alert("✅ Nouvelle filière technique ajoutée avec succès !");
      } else if (filiereModalMode === 'modifier') {
        const idFilCible = selectedFiliere.id_filiere || selectedFiliere.id;
        await API.put(`http://localhost:8000/api/filieres/modifier/${idFilCible}`, corpsJson);
        alert("✅ La filière a été modifiée avec succès !");
      }

      
      if (typeof chargerNomenclaturesBdd === 'function') await chargerNomenclaturesBdd();
      setShowFiliereModal(false);
      setSelectedFiliere(null);
    } catch (err) {
      alert("⚠️ Échec de la communication réseau avec le serveur FastAPI.");
    }
  };

  const handleSupprimerFiliere = async (idFil) => {
    if (!idFil) {
      alert("⚠️ Erreur interne : Impossible de récupérer l'identifiant de cette filière.");
      return;
    }

    if (await window.confirmModal("⚠️ Voulez-vous vraiment supprimer définitivement cette filière technique ?")) {
      try {
        await API.delete(`http://localhost:8000/api/filieres/supprimer/${idFil}`);
        
        alert("🗑️ Filière supprimée avec succès de la base SQLite !");
        
        if (typeof chargerNomenclaturesBdd === 'function') {
          await chargerNomenclaturesBdd();
        }
      } catch (err) {
        console.error(err);
        alert("⚠️ Erreur : Impossible d'effacer cette filière.");
      }
    }
  };


  const handleEnregistrerMetier = async (e) => {
    if (e) e.preventDefault();
    
    const nomMetier = document.getElementById('met_nom')?.value?.trim();
    const filiereId = document.getElementById('met_fil_id')?.value;
    const descMetier = document.getElementById('met_desc')?.value?.trim();

    if (!nomMetier || !filiereId || filiereId === "") {
      alert("⚠️ Veuillez renseigner le nom du métier et sa filière d'attache.");
      return;
    }

    const corpsJson = {
      nom_metier: nomMetier,
      filiere_id: parseInt(filiereId, 10),
      description_met: descMetier || ""
    };

    try {
      if (metierModalMode === 'ajouter') {
        await API.post('http://localhost:8000/api/metiers/creer', corpsJson);
        alert("✅ Nouveau métier spécifique ajouté avec succès !");
      } else if (metierModalMode === 'modifier') {
        const idMetCible = selectedMetier.id_metier || selectedMetier.id;
        await API.put(`http://localhost:8000/api/metiers/modifier/${idMetCible}`, corpsJson);
        alert("✅ Le métier a été modifié avec succès !");
      }
      
      if (typeof chargerNomenclaturesBdd === 'function') await chargerNomenclaturesBdd();
      setShowMetierModal(false);
      setSelectedMetier(null);
    } catch (err) {
      alert("⚠️ Échec de la communication réseau avec le serveur FastAPI port 8000.");
    }
  };

  const handleSupprimerMetier = async (idMet) => {
    if (await window.confirmModal("⚠️ Supprimer définitivement ce métier du référentiel ?")) {
      try {
        await API.delete(`http://localhost:8000/api/metiers/supprimer/${idMet}`);
        alert("🗑️ Métier supprimé avec succès.");
        if (typeof chargerNomenclaturesBdd === 'function') await chargerNomenclaturesBdd();
      } catch (err) {
        alert("⚠️ Erreur lors de la suppression du métier.");
      }
    }
  };

  
  const secteursModaleFiltrés = (listeSecteurs || []).filter(s => {
    if (!modalEtabId || modalEtabId === '') return false;
    const idSecteurEtab = s.etablissement_id ?? s.centre_id ?? s.id_etablissement;
    
    return idSecteurEtab?.toString() === modalEtabId.toString();
  });


  const filieresModaleFiltrées = (listeFilieres || []).filter(f => {
    if (!modalSecteurId || modalSecteurId === '') return true;
    return f.secteur_id?.toString() === modalSecteurId.toString();
  });

  const metiersModaleFiltrés = (listeMetiers || []).filter(m => {
    if (!modalFiliereId || modalFiliereId === '') return true;
    return m.filiere_id?.toString() === modalFiliereId.toString();
  });

  const handleSupprimerExamen = async (idExam) => {
    if (!idExam) return;
    if (await window.confirmModal("⚠️ Voulez-vous vraiment supprimer définitivement cet examen ?")) {
      try {
        await API.delete(`http://localhost:8000/api/examens/supprimer/${idExam}`);
        alert("🗑️ Examen supprimé avec succès !");
        if (typeof chargerNomenclaturesBdd === 'function') await chargerNomenclaturesBdd();
      } catch (err) {
        alert("⚠️ Erreur lors de la suppression.");
      }
    }
  };
  const chargerExamens = async () => {
    try {
      const response = await API.get('http://localhost:8000/api/examens/liste');
      setListeExamens(response.data || []);
    } catch (err) {
      console.error("⚠️ Impossible de charger le répertoire des examens :", err);
    }
  };
 
  useEffect(() => {
    chargerExamens();
  }, []); 

  useEffect(() => {
    if (activeMenu === 'liste_examens' || activeMenu === 'liste_apprenants') {
      chargerExamens();
    }
  }, [activeMenu]);


 
  const handleActionGroupesDemandes = async (typeDoc) => {
    if (!apprenantsCoches || apprenantsCoches.length === 0) return;

    if (!(await window.confirmModal(`❓ Voulez-vous enregistrer les demandes de ${typeDoc.toLowerCase()} pour les ${apprenantsCoches.length} apprenant(s) sélectionné(s) dans la Liste des Demandes ?`))) {
      return;
    }

    let succesCount = 0;
    let erreursCount = 0;

    for (const idLigne of apprenantsCoches) {
      const candidat = (apprenants || []).find(app => (app.id_apprenant || app.id) === idLigne);
      if (!candidat) continue;

      const prenomPart = candidat.prenom_apprenant ? ` ${candidat.prenom_apprenant}` : "";
      const nomCompletCalcule = `${candidat.nom_apprenant}${prenomPart}`.trim().toUpperCase();

      const etabTrouve = (listeEtablissements || []).find(e => 
        (e.id_etablissement ?? e.id ?? e.id_centre)?.toString() === candidat.etablissement_id?.toString()
      );
      const nomCentreExamen = etabTrouve ? (etabTrouve.nom_etablissement || etabTrouve.nom) : "CENTRE REGIONAL";

      const payload = {
        im_apprenant: String(candidat.im_apprenant).trim(),
        nom_complet: nomCompletCalcule,
        type_document: String(typeDoc).trim().toUpperCase(),
        centre_examen: String(nomCentreExamen).trim(),
        statut: "RECU"
      };

      try {
        await API.post('/demandes/creer', payload);
        succesCount++;
      } catch (err) {
        console.error(`❌ Échec pour ${candidat.nom_apprenant} :`, err);
        erreursCount++;
      }
    }

    alert(`Opération achevée :\n✅ ${succesCount} demande(s) de ${typeDoc.toLowerCase()} ajoutée(s) à la Liste des Demandes.\n❌ ${erreursCount} échec(s).`);

    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerApprenants === 'function') await chargerApprenants();
    
    setApprenantsCoches([]); 
    setNotifCount(prev => prev + succesCount); 
  };




  const handleSuppressionGroupesApprenants = async () => {
  if (apprenantsCoches.length === 0) return;

  const catalogueApp = apprenants || apprenantsRégion || [];
  const nonEligibles = apprenantsCoches.filter((idLigne) => {
    const candidat = catalogueApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idLigne));
    return !peutSupprimerApprenant(candidat);
  });

  if (nonEligibles.length > 0) {
    alert(`⛔ Suppression groupée bloquée : ${nonEligibles.length} apprenant(s) sélectionné(s) n'ont pas encore leurs 3 demandes (Attestation, Relevé de notes, Diplôme) au statut 'Terminé'.`);
    return;
  }

  if (!(await window.confirmModal(`🚨 ATTENTION CRITIQUE :\nÊtes-vous absolument sûr de vouloir supprimer DÉFINITIVEMENT les ${apprenantsCoches.length} apprenants sélectionnés de la base de données ? Cette action est irréversible.`))) {
    return;
  }

  let supprCount = 0;
  const idsSupprimes = [];

  for (const idLigne of apprenantsCoches) {
    try {
      await API.delete(`/apprenants/supprimer/${idLigne}`);
      supprCount++;
      idsSupprimes.push(Number(idLigne));
    } catch (err) {
      console.error(`Erreur de suppression de la ligne ${idLigne} :`, err);
    }
  }

  setApprenantsRégion((prev) => (prev || []).filter((item) => !idsSupprimes.includes(Number(item.id_apprenant ?? item.id))));

  if (selectedApprenantNote) {
    const idSelectionne = Number(selectedApprenantNote.id_apprenant ?? selectedApprenantNote.id);
    if (idsSupprimes.includes(idSelectionne)) {
      setSelectedApprenantNote(null);
    }
  }

  alert(`🗑️ Succès : ${supprCount} fiche(s) apprenant(s) et leurs notes associées effacée(s) du registre MySQL.`);

  if (typeof chargerApprenants === 'function') await chargerApprenants();
  if (typeof chargerIdsApprenantsAvecNotes === 'function') await chargerIdsApprenantsAvecNotes();
  setApprenantsCoches([]);
};


  useEffect(() => {
    if (typeof chargerDemandes === 'function') {
      chargerDemandes();
      console.log("📡 Registre central des demandes MySQL synchronisé dès le démarrage.");
    }
    
    if (typeof chargerApprenants === 'function') chargerApprenants();
    if (typeof chargerEtablissements === 'function') chargerEtablissements();
  }, []); 


  const [editingChefFields, setEditingChefFields] = useState({
    nom: false,
    prenom: false,
    email: false,
    telephone: false
  });

  const ouvrirInterfaceChef = (chef, tab) => {
    setOpenCardMenuId(null);
    setEditingChefFields({ nom: false, prenom: false, email: false, telephone: false });

    setChefEditForm({
      nom: chef.nom_chefcentre || chef.nom || '',
      prenom: chef.prenom_chefcentre || chef.prenom || '',
      email: chef.mail_chefcentre || chef.email || '',
      telephone: chef.tel_chefcentre || chef.telephone || '',
      username: chef.username || '',
      statut: chef.statut || 'ACTIF'
    });

    if (tab === 'documents') {
    marquerDocumentsCommeLus(chef);
    chargerDocumentsDuChef(chef.id_etablissement);
    }

    setSelectedChefView({ chef, tab });
  };

  const handleUpdateChefDetails = async (e) => {
  e.preventDefault();
  if (!selectedChefView?.chef) return;
  
  const idChef = selectedChefView.chef.id_chefcentre ?? selectedChefView.chef.id;

  try {
    await API.put(`/chefs-centre/${idChef}`, {
      nom_chefcentre: chefEditForm.nom,
      prenom_chefcentre: chefEditForm.prenom,
      mail_chefcentre: chefEditForm.email,
      tel_chefcentre: chefEditForm.telephone,
      username: chefEditForm.username
    });

    alert(`✅ Informations de ${chefEditForm.nom} ${chefEditForm.prenom} enregistrées dans MySQL !`);
    
    setSelectedChefView((prev) => ({
      ...prev,
      chef: {
        ...prev.chef,
        nom_chefcentre: chefEditForm.nom,
        prenom_chefcentre: chefEditForm.prenom,
        mail_chefcentre: chefEditForm.email,
        tel_chefcentre: chefEditForm.telephone,
        username: chefEditForm.username
      }
    }));
    setEditingChefFields({ nom: false, prenom: false, email: false, telephone: false });
    
    if (typeof chargerChefsCentre === 'function') chargerChefsCentre();
  } catch (err) {
    console.error("Erreur mise à jour chef :", err);
    alert("❌ Erreur lors de la sauvegarde dans la base de données.");
  }
};




  const catalogueGlobal = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
  
  const attestationsTraiteesFiltrees = catalogueGlobal.filter(d => {
    const estValide = ['EN_COURS', 'TERMINER'].includes((d.statut || "").toUpperCase());
    if (!estValide) return false;

    const texteRecherche = searchTraitement.toLowerCase().trim();
    const matchTexte = !texteRecherche || 
      (d.nom_complet || "").toLowerCase().includes(texteRecherche) ||
      (d.im_apprenant || "").toString().toLowerCase().includes(texteRecherche);

    const matchSession = sessionTraitement === 'Tous' || 
      (d.session || "").toString() === sessionTraitement.toString();

    const typeDocDmd = (d.type_document || "").toUpperCase();
    const matchDoc = filterDocTraitement === 'Tous' || typeDocDmd === filterDocTraitement.toUpperCase();

    const centreDmd = (d.centre_examen || "CENTRE REGIONAL").toUpperCase();
    const matchCentre = filterCentreTraitement === 'Tous' || centreDmd === filterCentreTraitement.toUpperCase();

    const statutDmd = (d.statut || "EN_COURS").toUpperCase();
    const matchStatut = filterStatutTraitement === 'Tous' || statutDmd === filterStatutTraitement.toUpperCase();

    return matchTexte && matchSession && matchDoc && matchCentre && matchStatut;
  });

  const handleSignatureEnMasseDiplomes = async () => {
    if (!diplomesCoches || diplomesCoches.length === 0) return;

    if (!(await window.confirmModal(`❓ Voulez-vous valider et homologuer automatiquement les ${diplomesCoches.length} diplôme(s) sélectionné(s) ?`))) {
      return;
    }

    let succesCount = 0;

    for (const idLigne of diplomesCoches) {
      const catalogue = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
      const demande = catalogue.find(d => (d.id_demande ?? d.id) === idLigne);
      if (!demande) continue;

      try {
        const idCible = demande.id_demande ?? demande.id;
        await API.put(`/demandes/imprimer/${idCible}`);
        succesCount++;
      } catch (err) {
        console.error(`❌ Échec d'homologation pour l'ID ${idLigne} :`, err);
      }
    }

    alert(` Opération terminée :\n✅ ${succesCount} diplôme(s) homologué(s) et signé(s) avec succès dans MySQL !`);

    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerApprenants === 'function') await chargerApprenants();
    setDiplomesCoches([]); 
  };

  const handleExporterGroupesDiplomesExcel = async () => {
    if (!diplomesCoches || diplomesCoches.length === 0) {
      alert("⚠️ Veuillez cocher au moins un diplôme à exporter.");
      return;
    }

    if (!(await window.confirmModal(`📊 Voulez-vous exporter les ${diplomesCoches.length} diplôme(s) sélectionné(s) en Excel et finaliser leur traitement ?`))) {
      return;
    }

    const catalogue = Array.isArray(catalogueGlobalDemandes) && catalogueGlobalDemandes.length > 0
      ? catalogueGlobalDemandes
      : (Array.isArray(demandes) ? demandes : []);

    const lignesAExporter = [];
    const idsValides = [];

    for (const idLigne of diplomesCoches) {
      const dmd = catalogue.find((d, idx) => String(d.id_demande ?? d.id ?? idx) === String(idLigne));
      if (!dmd) continue;

      idsValides.push(dmd.id_demande ?? dmd.id);

      const cibleApprenant = (apprenants || []).find(
        (app) => String(app.im_apprenant || '').trim().toUpperCase() === String(dmd.im_apprenant || '').trim().toUpperCase()
      );
      const etabTrouve = (listeEtablissements || []).find(
        (e) => String(e.id_etablissement ?? e.id ?? e.id_centre) === String(cibleApprenant?.etablissement_id)
      );
      const nomEtablissement = etabTrouve ? (etabTrouve.nom_etablissement || etabTrouve.nom) : (dmd.centre_examen || "Non spécifié");
      const nomSec = (listeSecteurs || []).find((s) => String(s.id_secteur ?? s.id) === String(cibleApprenant?.secteur_id))?.nom_secteur || "Non spécifié";
      const nomFil = (listeFilieres || []).find((f) => String(f.id_filiere ?? f.id) === String(cibleApprenant?.filiere_id))?.nom_filiere || "Non spécifiée";
      const nomMet = (listeMetiers || []).find((m) => String(m.id_metier ?? m.id) === String(cibleApprenant?.metier_id))?.nom_metier || "Non spécifié";
      const examTrouve = (listeExamens || []).find(
        (ex) => String(ex.id_examen ?? ex.id) === String(cibleApprenant?.examen_id ?? dmd.examen_id)
      );
      const nomExamenExport =
        examTrouve?.nom_exam ||
        examTrouve?.nom_examen ||
        cibleApprenant?.nom_exam ||
        cibleApprenant?.nom_examen ||
        "DIPLÔME";

      lignesAExporter.push({
        "N° d'inscription": dmd.im_apprenant || 'N/A',
        'NOM': cibleApprenant?.nom_apprenant || dmd.nom_complet || 'INCONNU',
        'PRÉNOMS': cibleApprenant?.prenom_apprenant || '',
        'DATE DE NAISSANCE': cibleApprenant?.date_naiss || '',
        'LIEU DE NAISSANCE': (cibleApprenant?.lieu_naiss || '').toUpperCase(),
        'EXAMEN (DIPLÔME)': String(nomExamenExport).toUpperCase(),
        'ÉTABLISSEMENT / CENTRE': nomEtablissement,
        'SECTEUR': nomSec,
        'FILIÈRE': nomFil,
        'MÉTIER': nomMet,
        'SESSION': cibleApprenant?.session || dmd.session || '',
        'MENTION': String(cibleApprenant?.mention || 'Passable').toUpperCase(),
      });
    }

    if (lignesAExporter.length === 0) {
      alert("❌ Aucune donnée correspondante trouvée pour l'exportation. Actualisez la page et réessayez.");
      return;
    }

    try {
      const feuilleTravail = XLSX.utils.json_to_sheet(lignesAExporter);
      const classeur = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(classeur, feuilleTravail, "Registre_Diplomes");
      XLSX.writeFile(classeur, `DRETFP_Export_Diplomes_${new Date().toISOString().slice(0, 10)}.xlsx`);

      let succesCount = 0;
      for (const idCible of idsValides) {
        if (!idCible) continue;
        await API.put(`/demandes/changer-statut-diplome/${idCible}?statut_cible=TERMINER`);
        succesCount++;
      }

      alert(`✅ Fichier Excel téléchargé avec succès !\n🚀 Les ${succesCount} diplôme(s) cochés passent désormais au statut "Terminé".`);
    } catch (err) {
      console.error("❌ Erreur d'exportation Excel :", err);
      alert(`❌ Erreur lors de l'exportation : ${err.message || "Vérifiez la console du navigateur."}`);
    }

    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerApprenants === 'function') await chargerApprenants();
    setDiplomesCoches([]);
  };



  const handleBasculerStatutObtenu = async (demandeSelectionnee) => {
    if (!demandeSelectionnee) return;
    
    const nomCandidat = demandeSelectionnee.nom_complet || "cet apprenant";

    if (!(await window.confirmModal(`🎓 Confirmez-vous que le diplôme officiel de ${nomCandidat} est arrivé à la direction régionale et a été obtenu par l'élève ?`))) {
      return;
    }

    const idCible = demandeSelectionnee.id_demande ?? demandeSelectionnee.id;

    const payloadModif = {
      im_apprenant: String(demandeSelectionnee.im_apprenant).trim(),
      nom_complet: String(demandeSelectionnee.nom_complet).trim().toUpperCase(),
      type_document: String(demandeSelectionnee.type_document || "DIPLOME").trim().toUpperCase(),
      centre_examen: String(demandeSelectionnee.centre_examen || "LTP AMBOSITRA").trim().toUpperCase(),
      statut: "OBTENU" 
    };

    try {
      await API.put(`/demandes/modifier/${idCible}`, payloadModif);

      alert(`🎉 Félicitations ! Le diplôme de ${nomCandidat} est désormais validé comme "Obtenu".`);
      
      if (typeof chargerDemandes === 'function') await chargerDemandes();
    } catch (err) {
      console.error("❌ Erreur lors du passage au statut Obtenu :", err);
      alert("⚠️ Impossible de mettre à jour le statut dans la base MySQL.");
    }
  };
  
  const handleEnvoyerAuTraitementGroupes = async () => {
    if (!demandesListeCochees || demandesListeCochees.length === 0) return;

    if (!(await window.confirmModal(`❓ Voulez-vous envoyer en traitement les ${demandesListeCochees.length} demande(s) sélectionnée(s) d'un seul clic ?`))) {
      return;
    }

    let succesCount = 0;
    const catalogue = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);

    for (const idLigne of demandesListeCochees) {
      const dem = catalogue.find(d => (d.id_demande ?? d.id) === idLigne);
      if (!dem) continue;

      const idCible = dem.id_demande ?? dem.id;
      const typeDoc = String(dem.type_document || 'ATTESTATION').toUpperCase();
      
      const statutCible = 'EN_COURS';

      try {
        await API.put(`/demandes/changer-statut-diplome/${idCible}?statut_cible=${statutCible}`);
        succesCount++;
      } catch (err) {
        console.error(`❌ Échec de transfert pour la demande ID ${idLigne} :`, err);
      }
    }

    alert(` Opération de masse achevée :\n✅ ${succesCount} demande(s) envoyée(s) avec succès dans leurs onglets de traitement respectifs.`);

    if (typeof chargerDemandes === 'function') await chargerDemandes();
    if (typeof chargerApprenants === 'function') await chargerApprenants();
    setDemandesListeCochees([]); 
  };

  
const [statutsEnvoiChefs, setStatutsEnvoiChefs] = useState(() => {
  const saved = localStorage.getItem('dretfp_statuts_envoi_chefs');
  return saved ? JSON.parse(saved) : {};
});

const marquerAccesEnvoye = (chefObj, canal) => {
  const cleChef = (chefObj.id_chefcentre ?? chefObj.id ?? chefObj.username)?.toString();
  if (!cleChef) return;

  setStatutsEnvoiChefs((prev) => {
    const actuel = prev[cleChef] || { email: false, whatsapp: false };
    const misAJour = {
      ...prev,
      [cleChef]: {
        ...actuel,
        [canal]: true,
        date: new Date().toLocaleDateString('fr-FR')
      }
    };
    localStorage.setItem('dretfp_statuts_envoi_chefs', JSON.stringify(misAJour));
    return misAJour;
  });
};


  const handleConfirmerRemiseCandidat = async () => {
    if (!modalRemiseDemande) return;
    const idDem = modalRemiseDemande.id_demande ?? modalRemiseDemande.id;
    try {
      await API.put(`/demandes/changer-statut-diplome/${idDem}?statut_cible=RETIRE`);
      setModalRemiseDemande(null);

      if (typeof chargerDemandes === 'function') await chargerDemandes();
      if (typeof chargerApprenants === 'function') await chargerApprenants();
      if (typeof fetchApprenants === 'function') await fetchApprenants();

      alert("✅ Remise confirmée : le document est marqué comme Retiré (Reçu) sur les deux listes.");
    } catch (err) {
      alert(err.response?.data?.detail || "❌ Erreur lors de la validation du retrait.");
    }
  };


  const handleSupprimerUneDemande = async (demande) => {
    const idDem = demande.id_demande ?? demande.id;
    const st = String(demande.statut || '').toUpperCase().trim();

    if (st !== 'RETIRE' && st !== 'RETIRÉ') {
      alert("⚠️ Suppression impossible : Cette demande ne peut être supprimée qu'après le retrait du document par le candidat (statut Reçu / Retiré).");
      return;
    }

    if (!(await window.confirmModal(`Voulez-vous vraiment supprimer la demande de ${demande.nom_complet || demande.im_apprenant} (${demande.type_document}) ?`))) {
      return;
    }

    try {
      await API.delete(`/demandes/supprimer/${idDem}`);
      if (typeof chargerDemandes === 'function') await chargerDemandes();
      if (typeof chargerApprenants === 'function') await chargerApprenants();
      alert("🗑️ Demande supprimée avec succès.");
    } catch (err) {
      alert(err.response?.data?.detail || "❌ Impossible de supprimer cette demande.");
    }
  };


  const soumettreDemandeEnLigne = async (donneesFormulaire) => {
    const payload = {
      im_apprenant: donneesFormulaire.matricule,
      nom_apprenant: donneesFormulaire.nom,
      prenom_apprenant: donneesFormulaire.prenom || "",
      session: parseInt(donneesFormulaire.anneeSession),
      type_document: donneesFormulaire.typeDoc 
    };

    try {
      const response = await axios.post('http://localhost:8000/api/demandes/recevoir-enligne', payload);
      alert("✅ Votre demande a bien été envoyée à la Direction Régionale. Statut : En attente.");
    } catch (err) {
      alert(`⚠️ Échec de l'envoi : ${err.response?.data?.detail || "Serveur injoignable"}`);
    }
  };

  const handlePrendreEnChargeGroupes = async () => {
    if (!demandesEnLigneCochees || demandesEnLigneCochees.length === 0) return;

    if (!(await window.confirmModal(`📥 Voulez-vous prendre en charge et transférer les ${demandesEnLigneCochees.length} demande(s) sélectionnée(s) ?`))) {
      return;
    }

    let succesCount = 0;
    const catalogue = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);

    for (const idLigne of demandesEnLigneCochees) {
      const dem = catalogue.find(d => (d.id_demande ?? d.id) === idLigne);
      if (!dem) continue;
      const idCible = dem.id_demande ?? dem.id;

      try {
        await API.put(`/demandes/changer-statut-diplome/${idCible}?statut_cible=RECU`);
        succesCount++;
      } catch (err) {
        console.error(`❌ Échec pour l'ID ${idLigne} :`, err);
      }
    }

    alert(`📊 Opération terminée :\n✅ ${succesCount} demande(s) en ligne transférée(s) dans la Liste des Demandes.`);
    if (typeof chargerDemandes === 'function') await chargerDemandes();
    setDemandesEnLigneCochees([]);
  };



  useEffect(() => {
    if (window.location.pathname === '/demande-en-ligne') {
      setActiveMenu('simulateur_etudiant');
    }
  }, []);

   const handleLogoutAdmin = () => {
    if (window.confirmModal("🚪 Voulez-vous fermer votre session d'administration centrale ?")) {
      localStorage.clear();
      sessionStorage.clear();

      window.location.replace('/login');
    }
  };


  if (!isAuthorized) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f6f9', fontFamily: "'Poppins', sans-serif" }}>
        <div style={{ textAlign: 'center', color: '#002f6c' }}>
          <h3>🔒 Authentification de sécurité en cours...</h3>
        </div>
      </div>
    );
  }

  
  










  return (
    <div className="dashboard-container">
        <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} notifCount={notifCount} setNotifCount={setNotifCount} filterType={filterType} setFilterType={setFilterType} demandes={demandes} isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />

      <div className="main-content">
        <div className="header-bar">
          <div className="header-title">
            <h1>Direction Régionale de l'Enseignement Technique et Formation Professionnelle</h1>
           
          </div>

          <div className="header-bar" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
             

              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair'}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  transition: 'all 0.2s ease',
                }}
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>

              <button
                type="button"
                onClick={() => setActiveMenu('parametres')}
                style={{
                  background: activeMenu === 'parametres' ? '#e8f0fe' : '#ffffff',
                  border: activeMenu === 'parametres' ? '1px solid #1ae870' : 'none',
                  borderRadius: '50%',
                  width: '35px',
                  height: '35px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                  transition: 'all 0.2s ease-in-out',
                  color: activeMenu === 'parametres' ? '#1ae870' : '#333333'
                }}
                title="Paramètres généraux du système"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'parametres' ? '#e8f0fe' : '#ffffff';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'parametres' ? '#1ae870' : '#333333';
                }}
              >
                <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
              </button>

              <button 
                type="button"
                onClick={handleLogoutAdmin}
                style={{ 
                  background: '#ffffff', 
                  border: 'none', 
                  borderRadius: '50%', 
                  width: '35px', 
                  height: '35px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  cursor: 'pointer',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                  transition: 'all 0.2s ease-in-out',
                  color: '#333333' 
                }}
                title="Fermer la session administrative"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#c5221f'; 
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = '#333333';
                }}
              >
                <svg viewBox="0 0 24 24" width="20" height="24" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                  <line x1="12" y1="2" x2="12" y2="12"></line>
                </svg>
              </button>

              <div 
                onClick={() => {
                  setActiveMenu('resultat_etablissement');
                  setDernierTotalDocsVus(totalDocsChefsActuel);
                  localStorage.setItem('dretfp_dernier_total_docs_chefs', String(totalDocsChefsActuel));
                  setNotifChefsCount(0);
                }}

                style={{ 
                  position: 'relative', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%', 
                  background: notifChefsCount > 0 ? '#fee2e2' : 'var(--bg-input, #f1f3f4)', 
                  border: notifChefsCount > 0 ? '1px solid #fca5a5' : '1px solid transparent',
                  transition: 'all 0.2s',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.06)'
                }}
                title={notifChefsCount > 0 ? `🔔 ${notifChefsCount} nouveau(x) dossier(s) reçu(s) des Chefs de Centre !` : "Aucune nouvelle notification des centres"}
              >
                <span style={{ fontSize: '1.1rem' }}>🔔</span>
                {notifChefsCount > 0 && (
                  <span 
                    style={{
                      position: 'absolute', 
                      top: '-6px', 
                      right: '-6px',
                      backgroundColor: '#dc2626', 
                      color: '#ffffff',
                      fontSize: '0.72rem', 
                      fontWeight: '800',
                      minWidth: '20px',
                      height: '20px',
                      padding: '0 5px',
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 5px rgba(220, 38, 38, 0.45)',
                    }}
                  >
                    {notifChefsCount}
                  </span>
                )}
              </div>


              {(() => {
                const nbDemandesEnLigneAttente = (demandes || []).filter(
                  (d) => String(d.statut || '').toUpperCase().trim() === 'EN_ATTENTE'
                ).length;

                return (
                  <button 
                    type="button"
                    className="btn-demandes-en-ligne"
                    onClick={() => {
                      setActiveMenu('demandes_en_ligne'); 
                      if (typeof setOpenMenuId === 'function') setOpenMenuId(null);
                    }}
                    style={{ 
                      position: 'relative',
                      backgroundColor: '#1ae870', color: '#ffffff', border: 'none', 
                      borderRadius: '6px', padding: '0 16px', fontWeight: 'bold', 
                      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                      height: '36px', boxShadow: '0 2px 5px rgba(26,115,232,0.2)',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#15b858'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#1ae870'; }}
                  >
                    <span>🌐 Demandes en Ligne</span>

                    {nbDemandesEnLigneAttente > 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '-8px',
                          backgroundColor: '#dc2626',
                          color: '#ffffff',
                          borderRadius: '999px',
                          minWidth: '20px',
                          height: '20px',
                          padding: '0 5px',
                          fontSize: '0.72rem',
                          fontWeight: '800',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 5px rgba(220, 38, 38, 0.45)',
                        }}
                      >
                        {nbDemandesEnLigneAttente}
                      </span>
                    )}
                  </button>
                );
              })()}

            </div>

        </div>

        <div className="content-body">

          
          {activeMenu === 'dashboard' && (() => {
            const safeApprenants = typeof apprenants !== 'undefined' ? apprenants : [];
            const safeDemandes = typeof demandes !== 'undefined' ? demandes : [];
            const safeEtablissements = typeof etablissements !== 'undefined' ? etablissements : [];
            const safeExamens = typeof examens !== 'undefined' ? examens : [];
            const safeSecteurs = typeof secteurs !== 'undefined' ? secteurs : [];
            const safeFilieres = typeof filieres !== 'undefined' ? filieres : [];
            const safeMetiers = typeof metiers !== 'undefined' ? metiers : [];

            const totalApprenants = safeApprenants.length;
            const totalDemandes = safeDemandes.length;
            
            const demandesAttestation = safeDemandes.filter((d) => {
              const type = (d.type_titre || d.type_demande || d.type_document || d.titre || '').toLowerCase();
              return type.includes('attestation');
            }).length;

            const demandesDiplome = safeDemandes.filter((d) => {
              const type = (d.type_titre || d.type_demande || d.type_document || d.titre || '').toLowerCase();
              return type.includes('diplome') || type.includes('diplôme');
            }).length;

            const totalEtablissements = safeEtablissements.length;
            
            const secteursUniquesApp = new Set(safeApprenants.map(a => a.secteur || a.nom_secteur).filter(Boolean)).size;
            const filieresUniquesApp = new Set(safeApprenants.map(a => a.filiere || a.nom_filiere).filter(Boolean)).size;
            const metiersUniquesApp = new Set(safeApprenants.map(a => a.metier || a.nom_metier || a.specialite).filter(Boolean)).size;

            const nbSecteurs = Math.max(safeSecteurs.length, statsChampProData.secteurs, secteursUniquesApp);
            const nbFilieres = Math.max(safeFilieres.length, statsChampProData.filieres, filieresUniquesApp);
            const nbMetiers = Math.max(safeMetiers.length, statsChampProData.metiers, metiersUniquesApp);

            const totalChampPro = nbSecteurs + nbFilieres + nbMetiers;

            const pctSecteurs = totalChampPro > 0 ? Math.round((nbSecteurs / totalChampPro) * 100) : 33;
            const pctFilieres = totalChampPro > 0 ? Math.round((nbFilieres / totalChampPro) * 100) : 33;
            const finFilieres = pctSecteurs + pctFilieres;

            const gradientAnneauChampPro = totalChampPro > 0
              ? `conic-gradient(#3d99a3 0% ${pctSecteurs}%, #354046 ${pctSecteurs}% ${finFilieres}%, #8d999e ${finFilieres}% 100%)`
              : 'conic-gradient(#d1d5db 0% 100%)';


            const statsExamens = (() => {
              const tousLesExamens = (typeof examens !== 'undefined' && examens.length > 0) 
                ? examens 
                : ((typeof listeExamens !== 'undefined' && listeExamens.length > 0) ? listeExamens : listeExamensDashboard);

              const groupes = {};

              safeApprenants.forEach((app) => {
                let nomTrouve = app.nom_examen || app.examen;

                if (!nomTrouve && app.examen_id && tousLesExamens.length > 0) {
                  const examCorrespondant = tousLesExamens.find(
                    (ex) => (ex.id_examen ?? ex.id)?.toString() === app.examen_id?.toString()
                  );
                  if (examCorrespondant) {
                    nomTrouve = examCorrespondant.nom_exam || examCorrespondant.nom_examen;
                  }
                }

                const etiquetteFinale = nomTrouve || (app.examen_id ? `Examen #${app.examen_id}` : 'Non défini');
                groupes[etiquetteFinale] = (groupes[etiquetteFinale] || 0) + 1;
              });

              const resultat = Object.keys(groupes).map((cle) => ({
                label: cle,
                val: groupes[cle]
              }));

              return resultat.length > 0 ? resultat : [{ label: 'Aucun examen', val: 0 }];
            })();

            const maxExam = Math.max(...statsExamens.map((s) => s.val), 1);


            const statsEvolution = (() => {
              const anneesMap = {};

              safeApprenants.forEach((app) => {
                const annee = (app.session_examen || app.annee_session || '2026').toString().trim();
                if (!anneesMap[annee]) {
                  anneesMap[annee] = { annee, total: 0, delivres: 0 };
                }
                anneesMap[annee].total += 1;
                
                const estAdmis = (app.mention && app.mention !== 'Ajourné') || app.progression === 'TERMINER';
                if (estAdmis) {
                  anneesMap[annee].delivres += 1;
                }
              });

              safeDemandes.forEach((dem) => {
                const annee = (dem.session_examen || '2026').toString().trim();
                if (!anneesMap[annee]) {
                  anneesMap[annee] = { annee, total: 0, delivres: 0 };
                }
                anneesMap[annee].total += 1;
                if (dem.statut?.toUpperCase().includes('VALID')) {
                  anneesMap[annee].delivres += 1;
                }
              });

              const listeTriee = Object.values(anneesMap).sort((a, b) => a.annee.localeCompare(b.annee));
              if (listeTriee.length === 0) {
                return [{ annee: '2026', total: 0, delivres: 0, taux: 0 }];
              }

              return listeTriee.map((item) => ({
                ...item,
                taux: item.total > 0 ? Math.round((item.delivres / item.total) * 100) : 0
              }));
            })();

            const pointsEvolutionSVG = statsEvolution.map((item, idx) => {
              const largeurUtile = 310;
              const x = statsEvolution.length === 1 
                ? 200 
                : 50 + (idx * (largeurUtile / (statsEvolution.length - 1)));
              const y = 115 - ((item.taux / 100) * 90); 
              return { ...item, x, y };
            });

            const polylinePoints = pointsEvolutionSVG.map((p) => `${p.x},${p.y}`).join(' ');



            const statsEtab = safeEtablissements.length > 0
              ? safeEtablissements.slice(0, 5).map(et => {
                  const idEt = et.id_centre ?? et.id_etablissement ?? et.id;
                  const count = safeApprenants.filter(a => (a.etablissement_id ?? a.centre_id)?.toString() === idEt?.toString()).length;
                  return { label: et.nom_etablissement || 'Centre', val: count };
                })
              : [{ label: 'LTP Ambositra', val: 42 }, { label: 'CFP Fandriana', val: 28 }, { label: 'LTP Manandriana', val: 19 }];
            const maxEtab = Math.max(...statsEtab.map(s => s.val), 1);


            const repartitionEtablissements = (() => {
              const listeAvecEffectifs = safeEtablissements.map((et) => {
                const idEt = (et.id_centre ?? et.id_etablissement ?? et.id)?.toString();
                const nomEt = (et.nom_etablissement || 'Centre').trim();

                const nbApprenants = safeApprenants.filter((app) => {
                  const appEtId = (app.etablissement_id ?? app.centre_id)?.toString();
                  const appEtNom = (app.etablissement || app.nom_etablissement || '').trim().toLowerCase();
                  return (idEt && appEtId === idEt) || (appEtNom && appEtNom === nomEt.toLowerCase());
                }).length;

                return { id: idEt || nomEt, nom: nomEt, count: nbApprenants };
              });


              const tries = [...listeAvecEffectifs].sort((a, b) => b.count - a.count);

              const centre1 = tries[0] || { id: 'c1', nom: 'Aucun centre', count: 0 };
              const centre2 = tries[1] || null;
              const autresCentres = tries.slice(2); 

              const totalAutres = autresCentres.reduce((acc, c) => acc + c.count, 0);
              const totalGlobal = centre1.count + (centre2 ? centre2.count : 0) + totalAutres;

              const pct1 = totalGlobal > 0 ? Math.round((centre1.count / totalGlobal) * 100) : 34;
              const pct2 = totalGlobal > 0 ? Math.round(((centre2 ? centre2.count : 0) / totalGlobal) * 100) : 33;
              const fin2 = pct1 + pct2;

              const gradientAnneau = totalGlobal > 0
                ? `conic-gradient(#3d99a3 0% ${pct1}%, #354046 ${pct1}% ${fin2}%, #8d999e ${fin2}% 100%)`
                : 'conic-gradient(#d1d5db 0% 100%)';

              const centreSelectActif = autresCentres.find((c) => c.id === selectedAutreCentreId) || autresCentres[0] || null;

              return {
                centre1,
                centre2,
                autresCentres,
                centreSelectActif,
                gradientAnneau,
                totalCentres: tries.length
              };
            })();

              const safeChefsCentre = 
                (typeof chefsCentre !== 'undefined' && Array.isArray(chefsCentre) && chefsCentre.length > 0) ? chefsCentre :
                (typeof listeChefs !== 'undefined' && Array.isArray(listeChefs) && listeChefs.length > 0) ? listeChefs :
                (typeof chefs !== 'undefined' && Array.isArray(chefs) && chefs.length > 0) ? chefs : [];

              const totalChefsCentre = Math.max(
                nbChefsDashboard,
                typeof chefsCentre !== 'undefined' && Array.isArray(chefsCentre) ? chefsCentre.length : 0,
                typeof listeChefs !== 'undefined' && Array.isArray(listeChefs) ? listeChefs.length : 0
              );



            return (
              <div
                style={{
                  padding: '1px',
                  borderRadius: '12px',
                  fontFamily: "'Inter', 'Segoe UI', Roboto, sans-serif",
                  color: '#0f172a',
                  minHeight: '100%',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px',
                    flexWrap: 'wrap',
                    gap: '12px',
                    borderRadius: '10px',
                    padding: '20px',
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid #adacab',
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                      Vue d’ensemble — DRETFP Amoron’i Mania
                    </h2>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                      Suivi en temps réel des examens officiels, des centres et de la délivrance des titres académiques
                    </p>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid #f0eae2',
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      color: '#0f766e',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#10b981',
                        display: 'inline-block',
                      }}
                    />
                    Système actif • Base dretfp_db
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                    gap: '10px',
                    marginBottom: '20px',
                  }}
                >
                  {[
                    { label: 'Apprenants inscrits', val: totalApprenants, accent: '#0284c7', bgIcon: '#c9c5c52c', icon: '🎓' },
                    { label: 'Total des demandes', val: totalDemandes, accent: '#2563eb', bgIcon: '#c9c5c52c', icon: '📂' },
                    { label: 'Traitement Attestation', val: demandesAttestation, accent: '#d97706', bgIcon: '#c9c5c52c', icon: '📄' },
                    { label: 'Traitement Diplôme', val: demandesDiplome, accent: '#7c3aed', bgIcon: '#c9c5c52c', icon: '🏅' },
                    { label: 'Établissements', val: totalEtablissements, accent: '#0d9488', bgIcon: '#c9c5c52c', icon: '🏫' },
                    { label: 'Chefs de Centre', val: totalChefsCentre, accent: '#4f46e5', bgIcon: '#c9c5c52c', icon: '👤' },
                    { label: 'Champs Professionnels', val: totalChampPro, accent: '#059669', bgIcon: '#c9c5c52c', icon: '⚙️' },
                  ].map((kpi, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        borderRadius: '8px',
                        padding: '11px 12px',
                        border: '1px solid #e2e8f0',
                        borderTop: `3px solid ${kpi.accent}`,
                        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minWidth: 0,
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 10px rgba(15, 23, 42, 0.07)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(15, 23, 42, 0.04)';
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                        <span
                          title={kpi.label}
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: '600',
                            color: '#64748b',
                            lineHeight: '1.2',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {kpi.label}
                        </span>
                        <span
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '6px',
                            backgroundColor: kpi.bgIcon,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.72rem',
                            flexShrink: 0,
                          }}
                        >
                          {kpi.icon}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '1.25rem',
                          fontWeight: '800',
                          color: '#0f172a',
                          marginTop: '8px',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {kpi.val}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '16px', marginBottom: '16px' }}>             
                  <div
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '10px',
                      padding: '20px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '700', color: '#1e293b' }}>
                        Candidats par Examen
                      </h4>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: '600',
                          color: '#0284c7',
                          backgroundColor: '#f0f9ff',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        Effectifs
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-around',
                        height: '175px',
                        paddingTop: '24px',
                        borderBottom: '1px solid #e2e8f0',
                        backgroundImage: 'linear-gradient(to top, #f8fafc 1px, transparent 1px)',
                        backgroundSize: '100% 35px',
                      }}
                    >
                      {statsExamens.map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '54px' }}>
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: '700',
                              color: '#0f172a',
                              backgroundColor: '#f1f5f9',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              marginBottom: '6px',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {item.val}
                          </span>
                          <div
                            style={{
                              width: '34px',
                              height: `${Math.max((item.val / (maxExam || 1)) * 115, 8)}px`,
                              background: 'linear-gradient(180deg, #0ea5e9 0%, #0369a1 100%)',
                              borderRadius: '6px 6px 0 0',
                              transition: 'height 0.4s ease',
                            }}
                          />
                          <span
                            title={item.label}
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: '600',
                              color: '#475569',
                              marginTop: '8px',
                              textAlign: 'center',
                              maxWidth: '90px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '10px',
                      padding: '20px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px'}}>
                      <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '700', color: '#1e293b' }}>
                        Répartition par Établissement
                      </h4>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: '600',
                          color: '#0f766e',
                          backgroundColor: '#f0fdfa',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        Centres actifs
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '175px', gap: '16px' }}>
                      <div
                        style={{
                          width: '124px',
                          height: '124px',
                          borderRadius: '50%',
                          flexShrink: 0,
                          background: repartitionEtablissements.gradientAnneau,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.06)',
                          transition: 'background 0.4s ease',
                        }}
                      >
                        <div
                          style={{
                            width: '74px',
                            height: '74px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--bg-card)',
                            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                          }}
                        >
                          
                          <span style={{ fontSize: '0.68rem', fontWeight: '600', color: '#64748b' }}/>
                          <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0f172a', lineHeight: '1.1' }}>
                            {repartitionEtablissements.totalCentres}
                          </span>
                          <span style={{ fontSize: '0.68rem', fontWeight: '600', color: '#64748b' }}>
                            Centre{repartitionEtablissements.totalCentres > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.78rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#0284c7', marginRight: '8px', flexShrink: 0, borderRadius: '3px' }} />
                          <span title={repartitionEtablissements.centre1.nom} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {repartitionEtablissements.centre1.nom} (<strong style={{ color: '#0f172a' }}>{repartitionEtablissements.centre1.count}</strong>)
                          </span>
                        </div>

                        {repartitionEtablissements.centre2 && (
                          <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#1e293b', marginRight: '8px', flexShrink: 0, borderRadius: '3px' }} />
                            <span title={repartitionEtablissements.centre2.nom} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {repartitionEtablissements.centre2.nom} (<strong style={{ color: '#0f172a' }}>{repartitionEtablissements.centre2.count}</strong>)
                            </span>
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#94a3b8', flexShrink: 0, borderRadius: '3px' }} />
                          {repartitionEtablissements.autresCentres.length > 0 ? (
                            <select
                              value={repartitionEtablissements.centreSelectActif?.id || ''}
                              onChange={(e) => setSelectedAutreCentreId(e.target.value)}
                              style={{
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                backgroundColor: '#f8fafc',
                                color: '#1e293b',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                padding: '4px 8px',
                                cursor: 'pointer',
                                width: '100%',
                                outline: 'none',
                              }}
                            >
                              {repartitionEtablissements.autresCentres.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.nom} ({c.count})
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Aucun autre centre</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '10px',
                      padding: '20px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '700', color: '#1e293b' }}>
                        Champ Professionnel
                      </h4>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: '600',
                          color: '#4f46e5',
                          backgroundColor: '#eef2ff',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        Référentiels
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '160px' }}>                     
                      <div style={{ 
                        width: '120px', height: '120px', borderRadius: '50%', 
                        background: gradientAnneauChampPro,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background 0.4s ease'
                      }}>
                        <div style={{ 
                          width: '70px', height: '70px', borderRadius: '50%', 
                          backgroundColor: '#f8f9fa', display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', 
                          fontSize: '0.85rem', color: '#333', textAlign: 'center', lineHeight: '1.1'
                        }}>
                          <span>{totalChampPro}</span>
                          <span style={{ fontSize: '0.68rem', color: '#666', fontWeight: '600' }}>Total</span>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.78rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '10px', height: '10px', backgroundColor: '#0284c7', borderRadius: '3px' }} />
                            Secteurs
                          </span>
                          <strong style={{ color: '#0f172a' }}>{nbSecteurs}</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '10px', height: '10px', backgroundColor: '#1e293b', borderRadius: '3px' }} />
                            Filières 
                          </span>
                          <strong style={{ color: '#0f172a' }}>{nbFilieres}</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '10px', height: '10px', backgroundColor: '#94a3b8', borderRadius: '3px' }} />
                            Métiers
                          </span>
                          <strong style={{ color: '#0f172a' }}>{nbMetiers}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '16px' }}>                  
                  <div
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '10px',
                      padding: '20px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '700', color: '#1e293b' }}>
                          Évolution du Taux de Délivrance (%)
                        </h4>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                          Ratio entre demandes traitées (PDF / Export) et demandes reçues
                        </p>
                      </div>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: '700',
                          color: '#059669',
                          backgroundColor: '#ecfdf5',
                          padding: '4px 10px',
                          borderRadius: '8px',
                        }}
                      >
                        {totalDemandes > 0 ? Math.round(((demandesAttestation + demandesDiplome) / totalDemandes) * 100) : 0}%
                      </span>
                    </div>

                    <div
                      style={{
                        height: '165px',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-around',
                        paddingTop: '20px',
                        borderBottom: '1px solid #e2e8f0',
                        backgroundImage: 'linear-gradient(to top, #f8fafc 1px, transparent 1px)',
                        backgroundSize: '100% 33px',
                      }}
                    >
                      {[
                        { label: 'Attestations', pct: totalDemandes > 0 ? Math.round((demandesAttestation / totalDemandes) * 100) : 0, color: '#0ea5e9' },
                        { label: 'Diplômes', pct: totalDemandes > 0 ? Math.round((demandesDiplome / totalDemandes) * 100) : 0, color: '#6366f1' },
                        { label: 'Global', pct: totalDemandes > 0 ? Math.round(((demandesAttestation + demandesDiplome) / totalDemandes) * 100) : 0, color: '#10b981' },
                      ].map((bar, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '70px' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#0f172a', marginBottom: '6px' }}>
                            {bar.pct}%
                          </span>
                          <div
                            style={{
                              width: '36px',
                              height: `${Math.max((bar.pct / 100) * 110, 8)}px`,
                              backgroundColor: bar.color,
                              borderRadius: '6px 6px 0 0',
                              transition: 'height 0.4s ease',
                            }}
                          />
                          <span style={{ fontSize: '0.74rem', fontWeight: '600', color: '#475569', marginTop: '8px' }}>
                            {bar.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderRadius: '10px',
                      padding: '20px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '700', color: '#1e293b' }}>
                          Résultat par Établissement (Effectifs)
                        </h4>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                          Comparaison des candidats admis par centre d’examen
                        </p>
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: '600',
                          color: '#0284c7',
                          backgroundColor: '#f0f9ff',
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        Admis
                      </span>
                    </div>

                    <div
                      style={{
                        height: '165px',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-around',
                        paddingTop: '20px',
                        borderBottom: '1px solid #e2e8f0',
                        backgroundImage: 'linear-gradient(to top, #f8fafc 1px, transparent 1px)',
                        backgroundSize: '100% 33px',
                      }}
                    >
                      {[
                        { nom: repartitionEtablissements.centre1?.nom || 'Centre 1', val: repartitionEtablissements.centre1?.count || 42 },
                        { nom: repartitionEtablissements.centre2?.nom || 'Centre 2', val: repartitionEtablissements.centre2?.count || 28 },
                        { nom: 'Autres Centres', val: 19 },
                      ].map((etab, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '95px' }}>
                          <span
                            style={{
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              color: '#0f172a',
                              backgroundColor: '#f1f5f9',
                              padding: '2px 7px',
                              borderRadius: '4px',
                              marginBottom: '6px',
                            }}
                          >
                            {etab.val}
                          </span>
                          <div
                            style={{
                              width: '40px',
                              height: `${Math.max((etab.val / 50) * 110, 10)}px`,
                              background: 'linear-gradient(180deg, #14b8a6 0%, #0f766e 100%)',
                              borderRadius: '6px 6px 0 0',
                              transition: 'height 0.4s ease',
                            }}
                          />
                          <span
                            title={etab.nom}
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: '600',
                              color: '#475569',
                              marginTop: '8px',
                              maxWidth: '90px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              textAlign: 'center',
                            }}
                          >
                            {etab.nom}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );


          })()}
  
          {activeMenu === 'liste_apprenants' && (
            <div>
              <div
                style={{
                      borderRadius: '10px',
                      padding: '10px',
                      backgroundColor: 'var(--bg-card)',
                      marginBottom:'20px',
                      border: '1px solid #adacab',
                    }}>
                  <div 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      marginBottom: '1rem', 
                    }}
                    >
                    <div className="section-title" style={{ margin: 0 }}>
                      Registre Régional des Apprenants Inscrits (Données Réelles DRETFP)
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <label className="btn-table-action" style={{ backgroundColor: 'var(--bg-card)', cursor: 'pointer', display: 'inline-block', padding: '0.5rem 1rem', border: '1px solid var(--border-color)', borderRadius: '4px', fontWeight: '600' }}>
                        📥 Importer la liste (Excel)
                        <input type="file" accept=".xlsx, .xls" onChange={importerDepuisExcel} style={{ display: 'none' }} />
                      </label>
                      <button className="btn-action-top" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--primary-color)' }} onClick={exporterVersExcel}>
                        📤 Exporter la liste (Excel)
                      </button>
                    </div>
                  </div>

                  <div className="filter-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '1rem' }}>
                    
                    <div className="filter-bar" style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap', 
                      gap: '10px', 
                      marginBottom: '1rem', 
                      alignItems: 'flex-end' 
                    }}>
                      <input 
                        type="text" 
                        placeholder="🔍 Nom ou N° d'inscription..." 
                        className="search-input"
                        style={{ width: '180px' }}
                        value={searchApprenant}
                        onChange={(e) => setSearchApprenant(e.target.value)}
                      />

                      
                      <select 
                        className="filter-select" 
                        value={selEtablissementId || 'Tous'} 
                        onChange={(e) => setSelEtablissementId(e.target.value)}
                      >
                        <option value="Tous">Établissement: Tous</option>
                        {(listeEtablissements || etablissementsOptions || []).map((e, i) => {
                          const idEtab = e.id_etablissement ?? e.id ?? e.id_centre;
                          const nomEtab = e.nom_etablissement || e.nom || "Inconnu";
                          return <option key={idEtab || i} value={idEtab}>{nomEtab}</option>;
                        })}
                      </select>

                      <select 
                        className="filter-select" 
                        value={selSecteurId || 'Tous'} 
                        onChange={(e) => { 
                          setSelSecteurId(e.target.value); 
                          setSelFiliereId('Tous'); 
                          setSelMetierId('Tous'); 
                        }}
                      >
                        <option value="Tous">Secteur: Tous</option>
                        {(listeSecteurs || secteursOptions || []).map((s, i) => {
                          const idSec = s.id_secteur ?? s.id;
                          const nomSec = s.nom_secteur || s.nom || "Inconnu";
                          return <option key={idSec || i} value={idSec}>{nomSec}</option>;
                        })}
                      </select>

                      <select 
                        className="filter-select" 
                        value={selFiliereId || 'Tous'} 
                        onChange={(e) => { 
                          setSelFiliereId(e.target.value); 
                          setSelMetierId('Tous'); 
                        }}
                      >
                        <option value="Tous">Filière: Toutes</option>
                        {(listeFilieres || filieresOptions || [])
                          .filter(f => selSecteurId === 'Tous' || f.secteur_id?.toString() === selSecteurId?.toString())
                          .map((f, i) => {
                            const idFil = f.id_filiere ?? f.id;
                            const nomFil = f.nom_filiere || f.nom || "Inconnu";
                            return <option key={idFil || i} value={idFil}>{nomFil}</option>;
                          })}
                      </select>

                      <select 
                        className="filter-select" 
                        value={selMetierId || 'Tous'} 
                        onChange={(e) => setSelMetierId(e.target.value)}
                      >
                        <option value="Tous">Métier: Tous</option>
                        {(listeMetiers || metiersOptions || [])
                          .filter(m => selFiliereId === 'Tous' || m.filiere_id?.toString() === selFiliereId?.toString())
                          .map((m, i) => {
                            const idMet = m.id_metier ?? m.id;
                            const nomMet = m.nom_metier || m.nom || "Inconnu";
                            return <option key={idMet || i} value={idMet}>{nomMet}</option>;
                          })}
                      </select>

                      <select 
                        className="filter-select" 
                        value={typeof filterAnnee !== 'undefined' ? filterAnnee : 'Tous'} 
                        onChange={(e) => {
                          if (typeof setFilterAnnee === 'function') setFilterAnnee(e.target.value);
                        }}
                      >
                        <option value="Tous">Session:</option>
                        {[...new Set((apprenants || []).map(app => app.session).filter(Boolean))]
                          .sort((a, b) => b - a) 
                          .map((annee) => (
                            <option key={annee} value={annee}>{annee}</option>
                          ))
                        }
                      </select>


                    
                      <button 
                        type="button"
                        title="Ajouter un nouvel apprenant"
                        onClick={() => {
                          setSelectedApprenant(null); 
                          setModalMode('ajouter');   
                          setModalEtabId('');
                          setModalSecteurId('');
                          setModalFiliereId('');
                          setModalMetierId('');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: '33px',
                          width: '40px',
                          borderRadius: '4px',
                          border: '1px solid #1a73e8',
                          backgroundColor: '#e8f0fe',
                          color: '#1a73e8',
                          cursor: 'pointer',
                          fontSize: '1.3rem',
                          transition: 'all 0.2s ease',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                          padding: 0
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#1a73e8';
                          e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#e8f0fe';
                          e.currentTarget.style.color = '#1a73e8';
                        }}
                      >
                        <LuUserPlus style={{ flexShrink: 0 }} />
                      </button>

                    </div>

                  </div>
              </div>
              <div >
                <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                  {apprenantsCoches.length > 0 && (() => {
                    const verifierDejaDemandePourTous = (motCle) => {
                      return apprenantsCoches.every((item) => {
                        const candidat = typeof item === 'object'
                          ? item
                          : (apprenants || []).find((a) => (a.id_apprenant ?? a.id) === item);
                        if (!candidat) return false;
                        
                        const trApp = String(candidat.titres_retires || '').toUpperCase();
                        if (trApp.includes(motCle)) return true;

                        const imClean = String(candidat.im_apprenant || candidat.im || '').trim().toUpperCase();

                        return (demandes || []).some((d) => {
                          if (String(d.im_apprenant || '').trim().toUpperCase() !== imClean) return false;
                          const docNorm = String(d.type_document || '')
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '')
                            .replace(/_/g, ' ')
                            .toUpperCase();
                          return docNorm.includes(motCle);
                        });
                      });
                    };


                    const attestationDejaFaite = verifierDejaDemandePourTous('ATTESTATION');
                    const releveDejaFait = verifierDejaDemandePourTous('RELEVE');
                    const diplomeDejaFait = verifierDejaDemandePourTous('DIPLOME');

                    return (
                      <div 
                        className="bulk-actions-banner"
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          backgroundColor: '#e8f0fe', border: '1px solid #f0f3f7', borderRadius: '6px',
                          padding: '12px 20px', marginBottom: '15px', animation: 'fadeIn 0.2s ease-in-out'
                        }}
                      >
                        <div style={{ color: '#22b83b', fontWeight: '600', fontSize: '0.95rem' }}>
                          En général : <strong>{apprenantsCoches.length}</strong> apprenant(s) sélectionné(s)
                        </div>
                        
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            type="button"
                            disabled={attestationDejaFaite}
                            title={attestationDejaFaite ? "Attestation déjà demandée pour les candidats sélectionnés" : ""}
                            onClick={() => {
                              if (attestationDejaFaite || !verifierApprenantsAvecMention()) return; 
                              handleActionGroupesDemandes('ATTESTATION');
                            }}
                            style={{
                              backgroundColor: attestationDejaFaite ? '#cbd5e1' : '#90e9c4',
                              color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 14px',
                              fontWeight: 'bold', cursor: attestationDejaFaite ? 'not-allowed' : 'pointer',
                              display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.88rem',
                              opacity: attestationDejaFaite ? 0.65 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!attestationDejaFaite) e.currentTarget.style.backgroundColor = '#5777b8';
                            }}
                            onMouseLeave={(e) => {
                              if (!attestationDejaFaite) e.currentTarget.style.backgroundColor = '#90e9c4';
                            }}
                          >
                            📜 {attestationDejaFaite ? 'Attestation déjà demandée' : 'Demande Attestations'}
                          </button>

                          <button
                            type="button"
                            disabled={releveDejaFait}
                            title={releveDejaFait ? "Relevé de notes déjà demandé pour les candidats sélectionnés" : ""}
                            onClick={() => {
                              if (releveDejaFait) return;
                              const sansNotes = apprenantsCoches.filter((item) => {
                                const candidat = typeof item === 'object'
                                  ? item
                                  : (apprenants || []).find((a) => (a.id_apprenant ?? a.id) === item);
                                return !candidat || !candidat.mention;
                              });

                              if (sansNotes.length > 0) {
                                alert("⚠️ Action bloquée : Certains apprenants cochés n'ont pas encore de notes importées (Mention vide). Importez d'abord leurs notes.");
                                return;
                              }

                              handleActionGroupesDemandes('RELEVE DE NOTES');
                            }}
                            style={{
                              backgroundColor: releveDejaFait ? '#cbd5e1' : '#90e9c4',
                              color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 14px',
                              fontWeight: 'bold', cursor: releveDejaFait ? 'not-allowed' : 'pointer',
                              display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.88rem',
                              opacity: releveDejaFait ? 0.65 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!releveDejaFait) e.currentTarget.style.backgroundColor = '#5777b8';
                            }}
                            onMouseLeave={(e) => {
                              if (!releveDejaFait) e.currentTarget.style.backgroundColor = '#90e9c4';
                            }}
                          >
                            📜 {releveDejaFait ? 'Relevé déjà demandé' : 'Demande Relevé de Notes'}
                          </button>
                          
                          <button
                            type="button"
                            disabled={diplomeDejaFait}
                            title={diplomeDejaFait ? "Diplôme déjà demandé pour les candidats sélectionnés" : ""}
                            onClick={() => {
                              if (diplomeDejaFait || !verifierApprenantsAvecMention()) return; 
                              handleActionGroupesDemandes('DIPLOME');
                            }}
                            style={{
                              backgroundColor: diplomeDejaFait ? '#cbd5e1' : '#90e9c4',
                              color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 14px',
                              fontWeight: 'bold', cursor: diplomeDejaFait ? 'not-allowed' : 'pointer',
                              display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.88rem',
                              opacity: diplomeDejaFait ? 0.65 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!diplomeDejaFait) e.currentTarget.style.backgroundColor = '#5777b8';
                            }}
                            onMouseLeave={(e) => {
                              if (!diplomeDejaFait) e.currentTarget.style.backgroundColor = '#90e9c4';
                            }}
                          >
                            🎓 {diplomeDejaFait ? 'Diplôme déjà demandé' : 'Demande Diplômes'}
                          </button>
      


                        {(() => {
                          const catalogueApp = apprenants || apprenantsRégion || [];
                          const tousEligiblesSuppression = apprenantsCoches.every((idLigne) => {
                            const candidat = catalogueApp.find((a) => Number(a.id_apprenant ?? a.id) === Number(idLigne));
                            return peutSupprimerApprenant(candidat);
                          });

                          return (
                            <button
                              type="button"
                              disabled={!tousEligiblesSuppression}
                              onClick={handleSuppressionGroupesApprenants}
                              title={
                                tousEligiblesSuppression
                                  ? "Supprimer les apprenants sélectionnés"
                                  : "Verrouillé : tous les apprenants cochés doivent avoir leurs 3 demandes au statut 'Terminé'"
                              }
                              style={{
                                backgroundColor: tousEligiblesSuppression ? 'rgb(247, 77, 64)' : '#dadce0',
                                color: tousEligiblesSuppression ? '#ffffff' : '#80868b',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '8px 14px',
                                fontWeight: 'bold',
                                cursor: tousEligiblesSuppression ? 'pointer' : 'not-allowed',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '0.88rem'
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgb(221, 139, 133)'; }}
                              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgb(247, 77, 64)'; }}
                            >
                              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                              </svg>
                            </button>
                          );
                        })()}

                      </div>
                    </div>
                  );
                })()}


                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={(apprenantsFiltres || []).length > 0 && apprenantsCoches.length === (apprenantsFiltres || []).length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                const tousLesIds = apprenantsFiltres.map(app => app.id_apprenant || app.id);
                                setApprenantsCoches(tousLesIds);
                              } else {
                                setApprenantsCoches([]); 
                              }
                            }}
                            style={{ cursor: 'pointer', transform: 'scale(1.2)' }}
                          />
                        </th>
                        <th>N° d'inscription</th>
                        <th>Nom et Prénoms</th>
                        <th>Date et Lieu Naissance</th>
                        <th>Examen et Session</th>
                        <th>Établissement et Secteur</th> 
                        <th>Mention</th>
                        <th>Statut Demande</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(!apprenantsFiltres || apprenantsFiltres.length === 0) ? (
                        <tr>
                          <td colSpan="9" className="no-entries" style={{ padding: '2rem', textAlign: 'center', color: '#5f6368' }}>
                            📭 Aucun apprenant inscrit ne correspond aux critères de recherche sélectionnés.
                          </td>
                        </tr>
                      ) : (
                        apprenantsFiltres.map((item, index) => {
                          
                          const etablissementTrouve = (listeEtablissements || []).find(e => {
                            const idBdd = e.id_etablissement ?? e.id ?? e.id_centre ?? e.centre_id;
                            const idApprenant = item.etablissement_id ?? item.centre_id;
                            return idBdd?.toString() === idApprenant?.toString();
                          });

                          const nomEtab = etablissementTrouve 
                            ? (etablissementTrouve.nom_etablissement || etablissementTrouve.nom || etablissementTrouve.nom_centre || etablissementTrouve.centre) 
                            : `Centre ID: ${item.etablissement_id || "N/A"}`;

                          const nomSec = (listeSecteurs || []).find(s => (s.id_secteur || s.id)?.toString() === item.secteur_id?.toString())?.nom_secteur || `Sec. ID: ${item.secteur_id || "N/A"}`;
                          const nomFil = (listeFilieres || []).find(f => (f.id_filiere || f.id)?.toString() === item.filiere_id?.toString())?.nom_filiere || `Fil. ID: ${item.filiere_id || "N/A"}`;
                          const nomMet = (listeMetiers || []).find(m => (m.id_metier || m.id)?.toString() === item.metier_id?.toString())?.nom_metier || `Mét. ID: ${item.metier_id || "N/A"}`;

                          let dateAffichee = "N/A";
                          if (item.date_naiss) {
                            if (item.date_naiss.includes('/')) {
                              dateAffichee = item.date_naiss;
                            } else {
                              const testDate = new Date(item.date_naiss);
                              dateAffichee = !isNaN(testDate.getTime()) ? testDate.toLocaleDateString('fr-FR') : item.date_naiss;
                            }
                          }

                          const demandeAssociee = (demandes || []).find(d => d.im_apprenant?.toString() === item.im_apprenant?.toString());
                          const statutDemande = (demandeAssociee?.statut || "AUCUNE_DEMANDE").toUpperCase();

                          const idLigneUnique = item.id_apprenant || item.id || index;
                          const isCoche = apprenantsCoches.includes(idLigneUnique);

                          return (
                            <tr key={idLigneUnique}>
                              <td style={{ textAlign: 'center' }}>
                                <input
                                  type="checkbox"
                                  checked={isCoche}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setApprenantsCoches(prev => [...prev, idLigneUnique]);
                                    } else {
                                      setApprenantsCoches(prev => prev.filter(id => id !== idLigneUnique));
                                    }
                                  }}
                                  style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                                />
                              </td>
                              <td style={{ fontSize: '0.68rem', fontWeight: '600' }}><strong>{item.im_apprenant || "N/A"}</strong></td>
                              <td style={{ fontWeight: '500' }}>{item.nom_apprenant} {item.prenom_apprenant || ""}</td>
                              <td>{dateAffichee} à <span style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>{item.lieu_naiss || "Inconnu"}</span></td>
                            
                              <td style={{  fontSize: '0.68rem' , maxWidth: '40px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                                <div style={{ fontWeight: 'bold', color: '#4b4f55' }}>
                                  {(() => {
                                    const nomDirect = item.nom_exam ?? item.nom_examen ?? item.examen ?? item.libelle_examen;
                                    if (nomDirect && isNaN(Number(nomDirect))) {
                                      return nomDirect;
                                    }

                                    const idBrut = (item.examen_id ?? item.id_examen ?? item.examen)?.toString().trim();
                                    const catalogueExamens = typeof listeExamens !== 'undefined' ? listeExamens : (typeof examens !== 'undefined' ? examens : []);

                                    const exTrouve = catalogueExamens.find((ex) => {
                                      const idExamenModele = (ex.id_examen ?? ex.id ?? ex.examen_id ?? ex.id_ex)?.toString().trim();
                                      return idExamenModele === idBrut;
                                    });

                                    if (exTrouve) {
                                      return exTrouve.nom_exam ?? exTrouve.nom_examen ?? exTrouve.nom ?? exTrouve.libelle_examen ?? exTrouve.designation ?? exTrouve.titre ?? `Examen #${idBrut}`;
                                    }

                                    return idBrut ? `Examen #${idBrut}` : 'Non spécifié';
                                  })()}
                                </div>
                                <div style={{ fontSize: '0.68rem', color: '#5f6368' }}>
                                  ({item.session || '2026'})
                                </div>
                              </td>
                              <td>
                                <strong style={{ maxWidth: '50px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.68rem'}}>{nomEtab}</strong>
                                <br/>
                                <small style={{ color: '#5f6368', fontStyle: 'italic', fontSize: '0.68rem' }}>{nomSec}</small>
                              </td>
                              <td>
                                {item.mention ? (
                                  <span style={{ fontSize: '0.68rem',fontWeight: 'bold', color: item.mention === 'AJOURNÉ' ? '#c5221f' : '#002f6c' }}>
                                    {item.mention}
                                  </span>
                                ) : (
                                  <span style={{ color: '#9aa0a6', fontStyle: 'italic' }}>—</span>
                                )}
                              </td>

                              <td style={{ position: 'relative', textAlign: 'center', verticalAlign: 'middle' }}>
                                {(() => {
                                  const idLigne = item.id_apprenant ?? item.id ?? index;
                                  const imCandidat = String(item.im_apprenant || item.im || item.matricule || '').trim().toUpperCase();
                                  const sourceDemandes = typeof demandes !== 'undefined' ? demandes : [];

                                  const demandesCandidat = sourceDemandes.filter(
                                    (d) => String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase() === imCandidat
                                  );

                                  const titresRetiresApp = String(item.titres_retires || '')
                                    .toUpperCase()
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean);

                                  const getInfoStatut = (motsCles) => {
                                    const estDejaRetirePermanent = motsCles.some((mot) =>
                                      titresRetiresApp.some((tr) => tr.includes(mot))
                                    );
                                    if (estDejaRetirePermanent) {
                                      return { label: 'Retiré', bg: '#dcfce7', color: '#15803d', icon: '🤝' };
                                    }

                                    const demTrouvee = demandesCandidat.find((d) => {
                                      const doc = String(d.type_document || d.document || '')
                                        .normalize('NFD')
                                        .replace(/[\u0300-\u036f]/g, '')
                                        .toUpperCase();
                                      return motsCles.some((mot) => doc.includes(mot));
                                    });


                                    if (!demTrouvee) {
                                      return { label: 'Aucune', bg: '#f1f3f4', color: '#5f6368', icon: '✖' };
                                    }

                                    const st = String(demTrouvee.statut || '').toUpperCase().trim();
                                    if (st === 'RETIRE' || st === 'RETIRÉ') {
                                      return { label: 'Retiré', bg: '#dcfce7', color: '#15803d', icon: '🤝' };
                                    }
                                    if (st === 'OBTENU' || st === 'TERMINER' || st === 'TERMINÉ') {
                                      return { label: st === 'OBTENU' ? 'Obtenu' : 'Terminé', bg: '#e6f4ea', color: '#137333', icon: '✅' };
                                    }
                                    if (st === 'EN_COURS' || st === 'EN_TRAITEMENT') {
                                      return { label: 'En cours', bg: '#e8f0fe', color: '#1a73e8', icon: '⏳' };
                                    }
                                    return { label: 'En attente', bg: '#fef7e0', color: '#b06000', icon: '🕒' };
                                  };

                                  const stAttestation = getInfoStatut(['ATTESTATION']);
                                  const stReleve = getInfoStatut(['RELEVE', 'NOTE']);
                                  const stDiplome = getInfoStatut(['DIPLOME']);
                                  const nbDemandesActives = [stAttestation, stReleve, stDiplome].filter((s) => s.label !== 'Aucune').length;
                                  const estDeplie = openStatutApprenantId === idLigne;

                                  return (
                                    <div style={{ display: 'inline-block', position: 'relative' }}>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setOpenStatutApprenantId(estDeplie ? null : idLigne);
                                        }}
                                        title="Cliquez pour voir le détail des 3 demandes"
                                        style={{
                                          backgroundColor: nbDemandesActives > 0 ? '#e8f0fe' : '#f8f9fa',
                                          color: nbDemandesActives > 0 ? '#002f6c' : '#5f6368',
                                          border: nbDemandesActives > 0 ? '1px solid #8ab4f8' : '1px solid #dadce0',
                                          borderRadius: '6px',
                                          padding: '5px 10px',
                                          fontSize: '0.78rem',
                                          fontWeight: '600',
                                          cursor: 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '6px'
                                        }}
                                      >
                                        <span style={{ fontSize: '0.68rem' }}>
                                          {nbDemandesActives > 0 ? `📋 ${nbDemandesActives}/3` : '✖Aucune'}
                                        </span>
                                        <span style={{ fontSize: '0.7rem' }}>{estDeplie ? '▲' : '▼'}</span>
                                      </button>

                                      {estDeplie && (
                                        <div
                                          onClick={(e) => e.stopPropagation()}
                                          style={{
                                            position: 'absolute',
                                            top: '110%',
                                            right: 0,
                                            zIndex: 50,
                                            width: '235px',
                                            backgroundColor: 'var(--bg-card)',
                                            border: '1px solid #dadce0',
                                            borderRadius: '8px',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                            padding: '10px',
                                            textAlign: 'left',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '7px'
                                          }}
                                        >
                                          <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#002f6c', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                                            Suivi des Titres ({imCandidat})
                                          </div>

                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                                            <span>📜 Attestation :</span>
                                            <span style={{ backgroundColor: stAttestation.bg, color: stAttestation.color, padding: '2px 7px', borderRadius: '10px', fontWeight: 'bold', fontSize: '0.72rem' }}>
                                              {stAttestation.icon} {stAttestation.label}
                                            </span>
                                          </div>

                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                                            <span>📜 Relevé notes :</span>
                                            <span style={{ backgroundColor: stReleve.bg, color: stReleve.color, padding: '2px 7px', borderRadius: '10px', fontWeight: 'bold', fontSize: '0.72rem' }}>
                                              {stReleve.icon} {stReleve.label}
                                            </span>
                                          </div>

                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                                            <span>🎓 Diplôme :</span>
                                            <span style={{ backgroundColor: stDiplome.bg, color: stDiplome.color, padding: '2px 7px', borderRadius: '10px', fontWeight: 'bold', fontSize: '0.72rem' }}>
                                              {stDiplome.icon} {stDiplome.label}
                                            </span>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>
                    
                              <td>
                                <div className="dropdown-action-container" style={{ position: 'relative' }}>
                                  <button 
                                    type="button"
                                    className="btn-three-dots"
                                    style={{ cursor: 'pointer', background: 'none', border: 'none', fontSize: '1.2rem', padding: '4px 8px', fontWeight: 'bold' }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenMenuId(openMenuId === idLigneUnique ? null : idLigneUnique);
                                    }}
                                  >
                                    ⋮
                                  </button>

                                  {openMenuId === idLigneUnique && (
                                    <div className={`dropdown-action-menu ${index >= apprenantsFiltres.length - 2 ? 'open-upward' : ''}`} style={{
                                      position: 'absolute', right: '0', top: '25px', backgroundColor: 'var(--bg-card)',
                                      border: '1px solid #dadce0', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                      zIndex: 100, minWidth: '170px', padding: '4px 0'
                                    }}>

                                      <button 
                                        type="button"
                                        className="dropdown-action-item" 
                                        style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', cursor: 'pointer' }}
                                        onClick={(e) => { 
                                          e.stopPropagation();
                                          setSelectedApprenant({ ...item, nomEtabResolu: nomEtab }); 
                                          setModalMode('details'); 
                                          setOpenMenuId(null); 
                                        }}
                                      >
                                        👁️ Détails
                                      </button>

                                      <button 
                                        type="button"
                                        className="dropdown-action-item" 
                                        style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', cursor: 'pointer' }}
                                        onClick={(e) => { 
                                          e.stopPropagation();

                                          const secId = item.secteur_id ?? item.id_secteur ?? '';
                                          const filId = item.filiere_id ?? item.id_filiere ?? '';
                                          const metId = item.metier_id ?? item.id_metier ?? '';

                                          let etabId = item.etablissement_id ?? item.id_etablissement ?? '';
                                          if (!etabId && secId) {
                                            const secObj = (listeSecteurs || []).find((s) => String(s.id_secteur ?? s.id) === String(secId));
                                            etabId = secObj?.etablissement_id ?? secObj?.id_etablissement ?? '';
                                          }

                                          if (!etabId && nomEtab) {
                                            const etabParNom = (listeEtablissements || []).find(
                                              (et) => String(et.nom_etablissement || et.nom || '').trim().toLowerCase() === String(nomEtab).trim().toLowerCase()
                                            );
                                            if (etabParNom) {
                                              etabId = etabParNom.id_etablissement ?? etabParNom.id ?? '';
                                            }
                                          }

                                          const apprenantSelectionne = {
                                            ...item,
                                            etablissement_id: etabId,
                                            nomEtabResolu: nomEtab
                                          };

                                          setSelectedApprenant(apprenantSelectionne); 
                                          setModalMode('modifier'); 
                                          setOpenMenuId(null);

                                          setModalEtabId(etabId ? String(etabId) : '');
                                          setModalSecteurId(secId ? String(secId) : '');
                                          setModalFiliereId(filId ? String(filId) : '');
                                          setModalMetierId(metId ? String(metId) : '');
                                        }}
                                      >
                                        ✏️ Modifier
                                      </button>


                                      {(() => {
                                        const estSupprimable = peutSupprimerApprenant(item);

                                        return (
                                          <button
                                            type="button"
                                            disabled={!estSupprimable}
                                            onClick={() => {
                                              if (!estSupprimable) return;
                                              supprimerApprenant(item.id_apprenant ?? item.id);
                                            }}
                                            title={
                                              estSupprimable
                                                ? "Supprimer définitivement cet apprenant"
                                                : "Verrouillé : les 3 demandes (Attestation, Relevé de notes, Diplôme) doivent être au statut 'Terminé'"
                                            }
                                            style={{
                                              width: '100%',
                                              padding: '8px 12px',
                                              border: 'none',
                                              backgroundColor: 'transparent',
                                              color: estSupprimable ? '#d93025' : '#9aa0a6',
                                              cursor: estSupprimable ? 'pointer' : 'not-allowed',
                                              opacity: estSupprimable ? 1 : 0.65,
                                              textAlign: 'left',
                                              fontSize: '0.84rem',
                                              fontWeight: '600',
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '8px'
                                            }}
                                          >
                                            <span>{estSupprimable ? '🗑️' : '🔒'}</span>
                                            <span>Supprimer</span>
                                          </button>
                                        );
                                      })()}

                                    </div>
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
              </div>
            </div>
          )}  

          {activeMenu === 'notes_apprenants' && (
            <div className="tab-content-fade">
              <div className="dashboard-header-line" 
                style={{ 
                  marginBottom: '18px',
                  borderRadius: '10px',
                  padding: '10px',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid #adacab',
                  }}>
                <div>
                  <h1 className="main-dashboard-title">Notes des Apprenants</h1>
                  <p className="dashboard-subtitle">Importation automatisée des procès-verbaux de notes (Excel)  par candidat.</p>
                </div>
              </div>

              <div
                style={{ 
                    marginBottom: '18px',
                    borderRadius: '10px',
                    padding: '10px',
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid #424241',
                    }}
              >
                <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid #3f7959', borderLeft: '4px solid #137333', padding: '16px 20px', marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 6px 0', color: '#137333', fontSize: '0.95rem' }}>
                    Importer les Notes depuis un Fichier Excel (.xlsx)
                  </h4>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: '#5f6368' }}>
                    Colonnes requises : <strong>Numéro d'inscription</strong> | <strong>Nom</strong> | <strong>Prénoms</strong> | suivi des intitulés exacts des matières de l'examen. Toute ligne absente de la Liste des Apprenants est ignorée.
                  </p>

                  <form onSubmit={handleImporterNotesExcel} style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <select
                      required
                      value={examenImportNotesId}
                      onChange={(e) => setExamenImportNotesId(e.target.value)}
                      style={{ height: '38px', padding: '0 12px', borderRadius: '4px', border: '1px solid #373646', backgroundColor: 'var(--bg-card)', minWidth: '220px' }}
                    >
                      <option value="">-- Choisir l'Examen concerné --</option>
                      {(listeExamens || []).map((ex) => {
                        const idEx = ex.id_examen ?? ex.id;
                        return (
                          <option key={idEx} value={idEx}>
                            {ex.nom_exam || ex.nom_examen}
                          </option>
                        );
                      })}
                    </select>

                    <input
                      type="file"
                      accept=".xlsx,.xls"
                      required
                      onChange={(e) => setFichierExcelNotes(e.target.files ? e.target.files[0] : null)}
                      style={{ fontSize: '0.85rem' }}
                    />

                    <button
                      type="submit"
                      disabled={importNotesLoading}
                      style={{
                        height: '38px',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        border: '1px solid #8f8f8e',
                        borderRadius: '4px',
                        padding: '0 18px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      {importNotesLoading ? '⏳ Importation en cours...' : '📥 Importer les Notes Excel'}
                    </button>
                  </form>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '20px', alignItems: 'start' }}>
                  {(() => {
                    const catalogueExamens = typeof listeExamens !== 'undefined' ? listeExamens : [];

                    const candidatsAvecNotes = (apprenants || []).filter((app) => {
                      const idApp = Number(app.id_apprenant ?? app.id);
                      return idsApprenantsAvecNotes.map(Number).includes(idApp);
                    });

                    const candidatsFiltres = candidatsAvecNotes.filter((a) => {
                      const q = searchNoteApprenant.toLowerCase();
                      const nomA = (a.nom || a.nom_apprenant || '').toLowerCase();
                      const prenomA = (a.prenom || a.prenom_apprenant || '').toLowerCase();
                      const imA = (a.im || a.im_apprenant || a.matricule || '').toLowerCase();
                      return !q || nomA.includes(q) || prenomA.includes(q) || imA.includes(q);
                    });

                    const dossiersGroupes = candidatsFiltres.reduce((acc, app) => {
                      const idExamApp = app.examen_id ?? app.id_examen;
                      const examObj = catalogueExamens.find((ex) => Number(ex.id_examen ?? ex.id) === Number(idExamApp));
                      const nomDossier = String(
                        app.nom_examen || app.nom_exam || app.examen || examObj?.nom_exam || examObj?.nom_examen || 'AUTRES EXAMENS'
                      ).trim().toUpperCase();

                      const nomSession = String(
                        app.session || app.session_examen || app.annee_scolaire || app.annee || 'Session non définie'
                      ).trim();

                      if (!acc[nomDossier]) acc[nomDossier] = {};
                      if (!acc[nomDossier][nomSession]) acc[nomDossier][nomSession] = [];
                      acc[nomDossier][nomSession].push(app);
                      return acc;
                    }, {});

                    const nomsDossiers = Object.keys(dossiersGroupes).sort();

                    return (
                      <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid #3f7959', padding: '16px' }}>
                        <h4 style={{ margin: '0 0 12px 0', color: '#002f6c' }}>
                          Dossiers des Notes par Examen ({nomsDossiers.length})
                        </h4>

                        <input
                          type="text"
                          placeholder="Filtrer par Matricule, Nom ou Prénom..."
                          value={searchNoteApprenant}
                          onChange={(e) => setSearchNoteApprenant(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '4px', border: '1px solid #6e6d6d', marginBottom: '12px', boxSizing: 'border-box', backgroundColor: 'var(--bg-card)', color: '#999494' }}
                        />

                        <div style={{ maxHeight: '480px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {nomsDossiers.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '30px 15px', color: '#999494', fontSize: '0.84rem', fontStyle: 'italic', backgroundColor: 'var(--bg-card)', borderRadius: '6px' }}>
                              📭 Aucun dossier de notes importées disponible.
                            </div>
                          ) : (
                            nomsDossiers.map((nomDossier) => {
                              const sessionsObj = dossiersGroupes[nomDossier];
                              const nomsSessions = Object.keys(sessionsObj).sort().reverse(); 
                              const totalCandidatsExam = nomsSessions.reduce((sum, s) => sum + sessionsObj[s].length, 0);
                              const estExamOuvert = Boolean(searchNoteApprenant.trim()) || Boolean(dossiersExamensOuverts[nomDossier]);

                              return (
                                <div key={nomDossier} style={{ border: '1px solid #6e6d6d', borderRadius: '6px', overflow: 'hidden' }}>
                                
                                  <div
                                    onClick={() => toggleDossierExamen(nomDossier)}
                                    style={{
                                      backgroundColor: estExamOuvert ? 'var(--bg-card)' : 'var(--bg-card)',
                                      padding: '10px 12px',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      fontWeight: 'bold',
                                      color: '#7c8692',
                                      fontSize: '0.9rem'
                                    }}
                                  >
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span>{estExamOuvert ? '📂' : '📁'}</span>
                                      <span>Examen : {nomDossier}</span>
                                    </span>
                                    <span style={{ fontSize: '0.75rem', backgroundColor: '#a3a5a780', color: '#fff', padding: '2px 8px', borderRadius: '10px' }}>
                                      {totalCandidatsExam} candidat(s)
                                    </span>
                                  </div>

                                  {estExamOuvert && (
                                    <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: 'var(--bg-card)' }}>
                                      {nomsSessions.map((nomSession) => {
                                        const cleSession = `${nomDossier}_${nomSession}`;
                                        const listeSession = sessionsObj[nomSession];
                                        const estSessionOuverte = Boolean(searchNoteApprenant.trim()) || Boolean(dossiersSessionsOuverts[cleSession]);

                                        return (
                                          <div key={cleSession} style={{ borderLeft: '2px solid #1a73e8', paddingLeft: '10px', marginLeft: '6px' }}>
                                            <div
                                              onClick={() => toggleDossierSession(cleSession)}
                                              style={{
                                                backgroundColor: estSessionOuverte ? 'var(--bg-card)' : 'var(--bg-card)',
                                                border: '1px solid #d2e3fc',
                                                borderRadius: '5px',
                                                padding: '7px 10px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                fontWeight: '600',
                                                fontSize: '0.83rem',
                                                color: '#185abc'
                                              }}
                                            >
                                              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span>{estSessionOuverte ? '▾' : '▸'}</span>
                                                <span>📅 Session : {nomSession}</span>
                                              </span>

                                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '0.72rem', color: '#1a73e8', fontWeight: 'bold' }}>
                                                  {listeSession.length}
                                                </span>

                                                <button
                                                  type="button"
                                                  onClick={(e) => handleSupprimerNotesSession(e, nomDossier, nomSession, listeSession)}
                                                  title={`Supprimer toutes les notes de la session ${nomSession}`}
                                                  style={{
                                                    backgroundColor: 'transparent',
                                                    border: 'none',
                                                    color: '#d93025',
                                                    cursor: 'pointer',
                                                    padding: '2px 5px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.85rem',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    transition: 'background-color 0.15s'
                                                  }}
                                                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e0a7a2'; }}
                                                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#fce8e6'; }}
                                                >
                                                  🗑️
                                                </button>
                                              </div>
                                            </div>


                                            {estSessionOuverte && (
                                              <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                {listeSession.map((app) => {
                                                  const idApp = app.id_apprenant ?? app.id;
                                                  const estSelectionne = (selectedApprenantNote?.id_apprenant ?? selectedApprenantNote?.id) === idApp;
                                                  const nomAffiche = `${app.nom || app.nom_apprenant || ''} ${app.prenom || app.prenom_apprenant || ''}`.trim();
                                                  const imAffiche = app.im || app.im_apprenant || app.matricule || 'Sans IM';

                                                  return (
                                                    <div
                                                      key={idApp}
                                                      onClick={() => consulterReleveApprenant(app)}
                                                      style={{
                                                        padding: '8px 10px',
                                                        borderRadius: '5px',
                                                        border: estSelectionne ? '1.5px solid #27774f' : '1px solid #e8eaed',
                                                        backgroundColor: estSelectionne ? 'var(--bg-card)' : 'var(--bg-card)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center'
                                                      }}
                                                    >
                                                      <div>
                                                        <div style={{ fontWeight: 'bold', fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                                                          {nomAffiche}
                                                        </div>
                                                        <div style={{ fontSize: '0.74rem', color: '#5f6368' }}>
                                                          <strong>{imAffiche}</strong>
                                                        </div>
                                                      </div>
                                                      <span style={{ fontSize: '0.72rem', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#a3a5a780', color: '#002f6c', border: '1px solid #dadce0' }}>
                                                        {app.mention || 'Consulter'}
                                                      </span>
                                                    </div>
                                                  );
                                                })}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })()}


                  <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid #3f7959', padding: '20px' }}>
                    {!selectedApprenantNote ? (
                      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#5f6368' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📋</div>
                        <h4 style={{ margin: '0 0 6px 0', color: '#202124' }}>Aucun relevé sélectionné</h4>
                        <p style={{ margin: 0, fontSize: '0.85rem' }}>
                          Sélectionnez un candidat à gauche pour consulter ses notes importées par matière, sa moyenne générale et sa mention.
                        </p>
                      </div>
                    ) : loadingReleve ? (
                      <div style={{ textAlign: 'center', padding: '40px', color: '#5f6368' }}>Chargement du relevé de notes...</div>
                    ) : !bilanNoteActuel ? (
                      <div style={{ textAlign: 'center', padding: '30px', color: '#c5221f' }}>❌ Impossible de récupérer les données de ce candidat.</div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e0e0e0', paddingBottom: '14px', marginBottom: '16px' }}>
                          <div>
                            <h3 style={{ margin: 0, color: '#002f6c', fontSize: '1.08rem' }}>
                              {selectedApprenantNote.nom} {selectedApprenantNote.prenom}
                            </h3>
                            <span style={{ fontSize: '0.82rem', color: '#5f6368' }}>
                              Matricule : <strong>{selectedApprenantNote.im || selectedApprenantNote.matricule}</strong> • Examen : <strong>{selectedApprenantNote.nom_examen || selectedApprenantNote.examen}</strong>
                            </span>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: bilanNoteActuel.moyenne_generale >= 10 ? '#137333' : '#c5221f' }}>
                              Moyenne : {bilanNoteActuel.moyenne_generale} / 20
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: 'bold', padding: '2px 10px', borderRadius: '10px', backgroundColor: '#e6f4ea', color: '#137333' }}>
                              Mention : {bilanNoteActuel.mention_calculee}
                            </span>
                          </div>
                        </div>

                        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr>
                              <th>Matière</th>
                              <th style={{ width: '100px', textAlign: 'center' }}>Coeff.</th>
                              <th style={{ width: '120px', textAlign: 'center' }}>Note (/ 20)</th>
                              <th style={{ width: '120px', textAlign: 'center' }}>Points</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(bilanNoteActuel.lignes || []).length === 0 ? (
                              <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#777', fontStyle: 'italic' }}>
                                  Aucune matière configurée pour cet examen.
                                </td>
                              </tr>
                            ) : (
                              bilanNoteActuel.lignes.map((ligne) => (
                                <tr key={ligne.id_matiere}>
                                  <td>
                                    <strong>{ligne.nom_matiere}</strong>
                                    <div style={{ fontSize: '0.74rem', color: '#5f6368' }}>{ligne.type_epreuve}</div>
                                  </td>
                                                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{ligne.coefficient}</td>
                                  <td style={{ textAlign: 'center', fontWeight: 'bold', color: '#1a73e8' }}>
                                    {ligne.note_sur_20.toFixed(2)}
                                  </td>
                                  <td style={{ textAlign: 'center', fontWeight: 'bold', color: '#002f6c' }}>
                                    {ligne.note_ponderee.toFixed(2)}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                          {(bilanNoteActuel.lignes || []).length > 0 && (
                            <tfoot>
                              <tr style={{ backgroundColor: '#f8f9fa', fontWeight: 'bold' }}>
                                <td>TOTAL GÉNÉRAL</td>
                                <td style={{ textAlign: 'center' }}>{bilanNoteActuel.total_coefficients}</td>
                                <td style={{ textAlign: 'center' }}>—</td>
                                <td style={{ textAlign: 'center', color: '#002f6c' }}>{bilanNoteActuel.total_points}</td>
                              </tr>
                            </tfoot>
                          )}
                        </table>
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          )}
        
          {activeMenu === 'liste_demandes' && (
            <div>
                <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                    <div className="section-title">
                      Évaluation en temps réel des demandes entrantes
                    </div> 
                    <div className="filter-bar-row" style={{ 
                        display: 'flex', 
                        gap: '15px', 
                        marginBottom: '1.5rem', 
                        background: 'var(--bg-card)', 
                        padding: '12px', 
                        borderRadius: '6px',
                        border: '1px solid #e0e0e0'
                      }}>
                      <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <input 
                          type="text" 
                          placeholder="Saisir un nom ou n° matricule..." 
                          value={searchNomIm}
                          onChange={(e) => setSearchNomIm(e.target.value)}
                          style={{ background: 'var(--bg-card)', height: '36px', padding: '0 10px', borderRadius: '4px', border: '1px solid #dadce0', fontSize: '0.9rem', color: '#68696b' }}
                        />
                      </div>

                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <select 
                          value={filterDoc} 
                          onChange={(e) => setFilterDoc(e.target.value)}
                          className="filter-select"
                          style={{ height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0', background: 'var(--bg-card)', cursor: 'pointer' }}
                        >
                          <option value="Tous">Document : Tous</option>
                          <option value="ATTESTATION">ATTESTATION</option>
                          <option value="RELEVE">RELEVE DE NOTES</option>
                          <option value="DIPLOME"> DIPLÔME</option>
                          
                        </select>
                      </div>

                      <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <select 
                          value={filterCentre} 
                          onChange={(e) => setFilterCentre(e.target.value)}
                          className="filter-select"
                          style={{ height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0', background: 'var(--bg-card)', cursor: 'pointer' }}
                        >
                          <option value="Tous">Centre : Tous</option>
                          {[...new Set(demandes.map(d => d.centre_examen || d.centre).filter(Boolean))].map((c, i) => (
                            <option key={i} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <select 
                          value={filterStatutDemande} 
                          onChange={(e) => setFilterStatutDemande(e.target.value)}
                          className="filter-select"
                          style={{ height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0', background: 'var(--bg-card)', cursor: 'pointer' }}
                        >
                          <option value="Tous">Statut : Tous</option>
                          <option value="EN_ATTENTE">En attente</option>
                          <option value="EN_COURS">En cours</option>
                          <option value="TERMINER">Terminer</option>
                          <option value="RETIRE">Reçu</option>
                        </select>

                      </div>

                    </div>
                </div>

                <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                  <div className="data-table-container">
                    {(demandesListeCochees || []).length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#e8f0fe', border: '1px solid #1a73e8', padding: '12px 20px', borderRadius: '6px', marginBottom: '15px' }}>
                        <span style={{ color: '#185abc', fontWeight: '600' }}>⚡ En masse : <strong>{demandesListeCochees.length}</strong> demande(s) prête(s) pour traitement</span>
                        <button
                          type="button"
                          onClick={handleEnvoyerAuTraitementGroupes}
                          style={{ backgroundColor: '#1a73e8', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem' }}
                        >
                          Envoyer à la Liste de Traitement
                        </button>
                      </div>
                    )}

                    <table className="data-table">
                      <thead>
                        <tr>
                          <th style={{ width: '40px', textAlign: 'center' }}>
                            {(() => {
                              const statutsVerrouilles = ['EN_COURS', 'TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE'];
                              const selectionnables = (demandesFiltrees || []).filter(
                                (d) => !statutsVerrouilles.includes((d.statut || "").toUpperCase())
                              );
                              const idsSelectionnables = selectionnables.map((d, idx) => d.id_demande || d.id || idx);
                              const toutEstCoche =
                                idsSelectionnables.length > 0 &&
                                idsSelectionnables.every((id) => (demandesListeCochees || []).includes(id));

                              return (
                                <input
                                  type="checkbox"
                                  disabled={idsSelectionnables.length === 0}
                                  checked={toutEstCoche}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setDemandesListeCochees(idsSelectionnables);
                                    } else {
                                      setDemandesListeCochees([]);
                                    }
                                  }}
                                  title="Sélectionner toutes les demandes non encore transférées"
                                  style={{
                                    cursor: idsSelectionnables.length === 0 ? 'not-allowed' : 'pointer',
                                    transform: 'scale(1.1)'
                                  }}
                                />
                              );
                            })()}
                          </th>

                          <th>Numéro d'inscription</th>
                          <th>Nom Complet</th>
                          <th>Document</th>
                          <th>Centre d'Examen</th>
                          <th>Date Dépôt</th>
                          <th>Statut</th>
                          <th style={{ textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {!demandesFiltrees || demandesFiltrees.length === 0 ? (
                          <tr>
                            <td colSpan="8" className="no-entries" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary, #5f6368)' }}>
                              Aucune demande de titre ne correspond aux critères de recherche.
                            </td>
                          </tr>
                        ) : (
                          demandesFiltrees.map((dem, index) => {
                            const matriculeAffiche = dem.im_apprenant || dem.matricule || "N/A";
                            const nomAffiche = dem.nom_complet || dem.nom || "Candidat Anonyme";
                            const docAffiche = dem.type_document || dem.type || "NON SPÉCIFIÉ";
                            const centreAffiche = dem.centre_examen || dem.centre || "Bureau Central";
                            const dateAffiche = dem.date_depot || dem.date_demande || "En cours";
                            const statutAffiche = (dem.statut || "EN_ATTENTE").toString().toUpperCase().trim();

                            const estVerrouille = ['EN_COURS', 'TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE'].includes(statutAffiche);
                            const estTermine = statutAffiche === 'TERMINER' || statutAffiche === 'TERMINÉ';
                            const estDejaRecu = statutAffiche === 'RETIRE';

                            const idDemUnique = dem.id_demande || dem.id || index;
                            const isCochee = (demandesListeCochees || []).includes(idDemUnique);

                            return (
                              <tr key={idDemUnique} className={isCochee ? 'row-selected' : ''}>
                                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                                  <input
                                    type="checkbox"
                                    disabled={estVerrouille}
                                    checked={isCochee}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setDemandesListeCochees(prev => [...(prev || []), idDemUnique]);
                                      } else {
                                        setDemandesListeCochees(prev => (prev || []).filter(id => id !== idDemUnique));
                                      }
                                    }}
                                    style={{
                                      cursor: estVerrouille ? 'not-allowed' : 'pointer',
                                      transform: 'scale(1.1)'
                                    }}
                                  />
                                </td>

                                <td style={{ fontSize: '0.8rem', fontWeight: '500' }}><strong>{matriculeAffiche}</strong></td>
                                <td style={{ fontWeight: '600', fontSize: '0.8rem' }}>{nomAffiche}</td>
                                <td><span style={{ fontWeight: 600, color: '#0284c7' }}>{docAffiche}</span></td>
                                <td title={centreAffiche} style={{ fontWeight: '600', fontSize: '0.8rem', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {centreAffiche}
                                </td>
                                <td>{dateAffiche}</td>

                                <td>
                                  {(() => {
                                    if (estDejaRecu) {
                                      return <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem', backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }}>🤝 Reçu</span>;
                                    }
                                    if (statutAffiche === 'OBTENU') {
                                      return <span className="status-badge" style={{ padding: '4px 8px', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', backgroundColor: '#e6f4ea', color: '#137333' }}>🎓 Obtenu</span>;
                                    }
                                    if (statutAffiche === 'EN_COURS') {
                                      return <span className="status-badge" style={{ padding: '4px 8px', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', backgroundColor: '#fef3c7', color: '#b45309' }}>⏳ En cours</span>;
                                    }
                                    if (statutAffiche === 'EN_TRAITEMENT') {
                                      return <span className="status-badge" style={{ padding: '4px 8px', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', backgroundColor: '#e0f2fe', color: '#0369a1' }}>⏳ En traitement</span>;
                                    }
                                    if (estTermine) {
                                      return <span className="status-badge" style={{ padding: '4px 8px', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', backgroundColor: '#d1fae5', color: '#047857' }}>✅ Terminer</span>;
                                    }
                                    return <span className="status-badge" style={{ padding: '4px 8px', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }}>⏳ En attente</span>;
                                  })()}
                                </td>

                                <td style={{ textAlign: 'center' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                    <button
                                      type="button"
                                      disabled={!estTermine}
                                      onClick={() => {
                                        if (!estTermine) return;
                                        setModalRemiseDemande(dem);
                                      }}
                                      title={
                                        estDejaRecu
                                          ? "Titre déjà remis au candidat"
                                          : !estTermine
                                          ? "Disponible uniquement lorsque le statut est Terminé"
                                          : "Confirmer la remise en main propre (Vérification CIN)"
                                      }
                                      style={{
                                        backgroundColor: estDejaRecu ? '#dcfce7' : estTermine ? '#118a62' : '#e2e8f0',
                                        color: estDejaRecu ? '#15803d' : estTermine ? '#ffffff' : '#94a3b8',
                                        border: 'none',
                                        borderRadius: '5px',
                                        padding: '5px 10px',
                                        fontSize: '0.78rem',
                                        fontWeight: '700',
                                        cursor: estTermine ? 'pointer' : 'not-allowed',
                                        opacity: estTermine || estDejaRecu ? 1 : 0.65,
                                        transition: 'all 0.15s ease',
                                      }}
                                    >
                                      {estDejaRecu ? '✅ Reçu' : '🤝 Reçu'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!estDejaRecu}
                                      onClick={() => {
                                        if (!estDejaRecu) return;
                                        handleSupprimerUneDemande(dem);
                                      }}
                                      title={
                                        estDejaRecu
                                          ? "Supprimer cette demande déjà retirée par le candidat"
                                          : "Suppression verrouillée : le candidat n'a pas encore retiré son document"
                                      }
                                      style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '8px',
                                        border: estDejaRecu ? '1px solid #fecaca' : '1px solid #cbd5e1',
                                        backgroundColor: estDejaRecu ? '#f7eeee' : '#f7eeee',
                                        color: estDejaRecu ? '#f71111' : '#94a3b8',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: estDejaRecu ? 'pointer' : 'not-allowed',
                                        opacity: estDejaRecu ? 1 : 0.6,
                                        transition: 'all 0.15s ease',
                                        boxShadow: '0 2px 4px rgba(220, 38, 38, 0.25)',
                                        transition: 'transform 0.15s ease, background-color 0.2s ease, box-shadow 0.2s ease',
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#e974748e';
                                        e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                                        e.currentTarget.style.boxShadow = '0 4px 10px rgba(230, 229, 229, 0.84)';
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = '#f7eeee';
                                        e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                        e.currentTarget.style.boxShadow = '0 2px 4px rgba(255, 250, 250, 0.77)';
                                      }}
                                    >
                                      <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      >
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                        <path d="M10 11v6" />
                                        <path d="M14 11v6" />
                                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                      </svg>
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
                </div>
              </div>
          )}

          {activeMenu === 'demandes_en_ligne' && (
            <div>
              <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                <span>🌐 Gestion des Demandes Déposées en Ligne </span>
                
              </div>

              {(demandesEnLigneCochees || []).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#e8f0fe', border: '1px solid #1a73e8', padding: '12px 20px', borderRadius: '6px', marginBottom: '15px', marginTop: '15px' }}>
                  <span style={{ color: '#185abc', fontWeight: '600' }}>⚡ En masse : <strong>{demandesEnLigneCochees.length}</strong> dossier(s) en ligne prêt(s) pour traitement</span>
                  <button
                    type="button"
                    onClick={handlePrendreEnChargeGroupes}
                    style={{ backgroundColor: '#1a73e8', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem' }}
                  >
                    📥 Prendre en charge les demandes sélectionnées
                  </button>
                </div>
              )}

              <div className="data-table-container" style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={(() => {
                            const catalogue = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
                            const enAttente = catalogue.filter(d => (d.statut || "").toUpperCase() === 'EN_ATTENTE');
                            return enAttente.length > 0 && (demandesEnLigneCochees || []).length === enAttente.length;
                          })()}
                          onChange={(e) => {
                            const catalogue = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
                            if (e.target.checked) {
                              const idsEnAttente = catalogue
                                .filter(d => (d.statut || "").toUpperCase() === 'EN_ATTENTE')
                                .map(d => d.id_demande ?? d.id);
                              setDemandesEnLigneCochees(idsEnAttente);
                            } else {
                              setDemandesEnLigneCochees([]);
                            }
                          }}
                          style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                        />
                      </th>
                      <th>Matricule</th>
                      <th>Nom & Prénoms</th>
                      <th>Type de Document</th>
                      <th>Établissement/Centre</th>
                      <th>Session</th>
                      <th>Date d'Envoi</th>
                      <th>Statut Portail</th>
                      <th style={{ textAlign: 'center' }}>Action Guichet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const catalogue = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
                      const demandesEnLigne = catalogue.filter(d => (d.statut || "").toUpperCase() === 'EN_ATTENTE');

                      if (demandesEnLigne.length === 0) {
                        return (
                          <tr>
                            <td colSpan="9" className="no-entries" style={{ padding: '3rem', textAlign: 'center', color: '#5f6368' }}>
                              📭 Aucune nouvelle demande en ligne à prendre en charge pour le moment.
                            </td>
                          </tr>
                        );
                      }

                      return demandesEnLigne.map((dem, index) => {
                        const idDemUnique = dem.id_demande ?? dem.id ?? index;
                        const isCochee = (demandesEnLigneCochees || []).includes(idDemUnique);

                        return (
                          <tr key={idDemUnique} style={{ backgroundColor: isCochee ? '#f8f9fa' : 'transparent' }}>
                            
                            <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                              <input
                                type="checkbox"
                                checked={isCochee}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setDemandesEnLigneCochees(prev => [...(prev || []), idDemUnique]);
                                  } else {
                                    setDemandesEnLigneCochees(prev => (prev || []).filter(id => id !== idDemUnique));
                                  }
                                }}
                                style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                              />
                            </td>

                            <td><strong>{dem.im_apprenant}</strong></td>
                            <td style={{ fontWeight: '500' }}>{dem.nom_complet}</td>
                            <td><span className="type-badge" style={{ backgroundColor: '#e8f0fe', color: '#1a73e8', padding: '3px 6px', borderRadius: '4px', fontSize: '0.82rem', fontWeight: '600' }}>{dem.type_document}</span></td>
                            <td>
                              <strong style={{ color: '#002f6c' }}>
                                {
                                  dem.centre_examen ? dem.centre_examen.toUpperCase() : "LTP AMBOSITRA"
                                }
                              </strong>
                            </td>

                            <td>{dem.session || "N/A"}</td>
                            <td>{dem.date_depot || "14/10/2026"}</td>
                            <td>
                              <span className="status-badge" style={{ backgroundColor: '#fef7e0', color: '#b06000', padding: '4px 8px', borderRadius: '4px', fontWeight: '600', fontSize: '0.85rem' }}>
                                ⏳ En attente
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                className="btn-valider-import"
                                style={{ backgroundColor: '#1a73e8', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}
                                
                              >
                                📥 Prendre
                              </button>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMenu === 'simulateur_etudiant' && (
            <PortailPublic 
              listeEtablissements={listeEtablissements} 
              etablissementsOptions={etablissementsOptions} 
            />
          )}

          {activeMenu === 'traitement_attestation' && (
            <div className="tab-content-fade">
                <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                  <div className="dashboard-header-line">
                    <div>
                      <h1 className="main-dashboard-title">Traitement et Édition des Attestations</h1>
                      <p className="dashboard-subtitle">Génération unique des attestations de réussite après vérification des résultats</p>
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1.6fr 1fr 1fr',
                    gap: '14px',
                    marginBottom: '18px',
                    alignItems: 'center'
                  }}>
                    <input
                      type="text"
                      placeholder="🔍 Numéro d'inscription ou Nom et Prénoms..."
                      value={searchAttestationTexte}
                      onChange={(e) => setSearchAttestationTexte(e.target.value)}
                      style={{ height: '38px', padding: '0 12px', borderRadius: '6px', border: '1px solid #dadce0', fontSize: '0.85rem', backgroundColor: 'var(--bg-card)', color: '#68696b' }}
                    />

                    <select
                      value={filterAttestationExamen}
                      onChange={(e) => setFilterAttestationExamen(e.target.value)}
                      style={{ height: '38px', padding: '0 12px', borderRadius: '6px', border: '1px solid #dadce0', fontSize: '0.85rem', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                    >
                      <option value=""> Tous les Examens</option>
                      {(listeExamens || []).map((ex) => {
                        const nomEx = ex.nom_exam || ex.nom_examen || '';
                        return <option key={ex.id_examen ?? ex.id ?? nomEx} value={nomEx}>{nomEx}</option>;
                      })}
                    </select>

                    <select
                      value={filterAttestationStatut}
                      onChange={(e) => setFilterAttestationStatut(e.target.value)}
                      style={{ height: '38px', padding: '0 12px', borderRadius: '6px', border: '1px solid #dadce0', fontSize: '0.85rem', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                    >
                      <option value=""> Tous les Statuts</option>
                      <option value="EN_COURS">⏳ En cours</option>
                      <option value="TERMINER">✅ Terminé</option>
                      <option value="RETIRE">🤝 Retiré</option>
                    </select>
                  </div>
                </div>

              <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>

                {attestationsCochesIds.length > 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#e8f0fe',
                    border: '1px solid #1a73e8',
                    borderRadius: '6px',
                    padding: '12px 20px',
                    marginBottom: '15px'
                  }}>
                    <span style={{ color: '#002f6c', fontWeight: '600' }}>
                      <strong>{attestationsCochesIds.length}</strong> attestation(s) sélectionnée(s) pour impression groupée
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={telechargerAttestationsGroupesPDF}
                        style={{ backgroundColor: '#002f6c', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem' }}
                      >
                        🖨️ Éditer les {attestationsCochesIds.length} Attestations PDF ensemble
                      </button>

                      <button
                        type="button"
                        onClick={handleSupprimerTraitementsAttestationsGroupes}
                        title="Supprimer les attestations sélectionnées"
                        style={{ backgroundColor: '#d93025', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 12px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem' }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                )}

                {(() => {
                  const sourceDemandes = demandes || [];
                  const listeApp = apprenants || [];
                  const catalogueExamens = listeExamens || [];

                  const attestationsEnTraitement = sourceDemandes.filter((d) => {
                    const docType = String(d.type_document || d.document || '').toUpperCase();
                    const statut = String(d.statut || '').toUpperCase();
                    const estAttestation = docType.includes('ATTESTATION');
                    const estEnvoyeEnTraitement = ['EN_COURS', 'EN_TRAITEMENT', 'TERMINER', 'TERMINÉ', 'RETIRE'].includes(statut);
                    if (!estAttestation || !estEnvoyeEnTraitement) return false;

                    const matriculeDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
                    const apprenantLie = listeApp.find((a) => String(a.im || a.im_apprenant || a.matricule || '').trim().toUpperCase() === matriculeDem);

                    const nomComplet = (d.nom_complet || `${d.nom || apprenantLie?.nom || apprenantLie?.nom_apprenant || ''} ${d.prenom || apprenantLie?.prenom || apprenantLie?.prenom_apprenant || ''}`).toLowerCase();
                    const idExamApp = apprenantLie?.examen_id ?? apprenantLie?.id_examen ?? d.examen_id;
                    const examTrouve = catalogueExamens.find((ex) => Number(ex.id_examen ?? ex.id) === Number(idExamApp));
                    const nomExamen = (d.nom_examen || d.examen || apprenantLie?.nom_examen || apprenantLie?.nom_exam || apprenantLie?.examen || examTrouve?.nom_exam || examTrouve?.nom_examen || '').toLowerCase();

                    const q = searchAttestationTexte.trim().toLowerCase();
                    const matchTexte = !q || matriculeDem.toLowerCase().includes(q) || nomComplet.includes(q);
                    const matchExam = !filterAttestationExamen || nomExamen === filterAttestationExamen.toLowerCase();
                    const matchStatut = !filterAttestationStatut
                      || (filterAttestationStatut === 'TERMINER' && (statut === 'TERMINER' || statut === 'TERMINÉ'))
                      || (filterAttestationStatut === 'EN_COURS' && statut !== 'TERMINER' && statut !== 'TERMINÉ');

                    return matchTexte && matchExam && matchStatut;
                  });

                  const idsEditables = attestationsEnTraitement
                    .filter((demande) => {
                      const st = String(demande.statut || '').toUpperCase().trim();
                      return !['TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE', 'RETIRÉ'].includes(st);
                    })
                    .map((demande) => {
                      const matriculeDem = String(demande.im_apprenant || demande.im || demande.matricule || '').trim().toUpperCase();
                      const apprenantLie = listeApp.find((a) => String(a.im || a.im_apprenant || a.matricule || '').trim().toUpperCase() === matriculeDem);
                      return Number(apprenantLie?.id_apprenant ?? apprenantLie?.id ?? demande.id_apprenant);
                    })
                    .filter(Boolean);

                  return (
                    <div className="data-table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th style={{ width: '45px', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                disabled={idsEditables.length === 0}
                                checked={idsEditables.length > 0 && attestationsCochesIds.length === idsEditables.length}
                                onChange={(e) => setAttestationsCochesIds(e.target.checked ? idsEditables : [])}
                                style={{ cursor: idsEditables.length === 0 ? 'not-allowed' : 'pointer', transform: 'scale(1.1)' }}
                              />
                            </th>
                            <th>Numéro d'inscription</th>
                            <th>Nom et Prénoms</th>
                            <th>Examen</th>
                            <th>Statut</th>
                            <th style={{ textAlign: 'center' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attestationsEnTraitement.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="no-entries" style={{ textAlign: 'center', padding: '25px', color: '#777', fontStyle: 'italic' }}>
                                Aucune demande d'attestation en attente d'édition.
                              </td>
                            </tr>
                          ) : (
                            attestationsEnTraitement.map((demande) => {
                              const matriculeDem = String(demande.im_apprenant || demande.im || demande.matricule || '').trim().toUpperCase();
                              const apprenantLie = listeApp.find((a) => String(a.im || a.im_apprenant || a.matricule || '').trim().toUpperCase() === matriculeDem);

                              const idApp = Number(apprenantLie?.id_apprenant ?? apprenantLie?.id ?? demande.id_apprenant);
                              const nomAffiche = demande.nom_complet || `${demande.nom || apprenantLie?.nom || apprenantLie?.nom_apprenant || ''} ${demande.prenom || apprenantLie?.prenom || apprenantLie?.prenom_apprenant || ''}`.trim() || 'Candidat';

                              const idExamApp = apprenantLie?.examen_id ?? apprenantLie?.id_examen ?? demande.examen_id;
                              const examTrouve = catalogueExamens.find((ex) => Number(ex.id_examen ?? ex.id) === Number(idExamApp));
                              const examenAffiche = demande.nom_examen || demande.examen || apprenantLie?.nom_examen || apprenantLie?.nom_exam || apprenantLie?.examen || examTrouve?.nom_exam || examTrouve?.nom_examen || 'Non spécifié';

                              const stActuel = String(demande.statut || '').toUpperCase().trim();
                              const estRetire = stActuel === 'RETIRE' || stActuel === 'RETIRÉ';
                              const estDejaEdite = ['TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE', 'RETIRÉ'].includes(stActuel);
                              const estCoche = Boolean(idApp && !estDejaEdite && attestationsCochesIds.includes(idApp));

                              return (
                                <tr key={demande.id_demande ?? demande.id} style={{ backgroundColor: estCoche ? '#f1f6fe' : 'transparent' }}>
                                  <td style={{ textAlign: 'center' }}>
                                    <input
                                      type="checkbox"
                                      disabled={!idApp || estDejaEdite}
                                      checked={estCoche}
                                      onChange={(e) => {
                                        if (!idApp || estDejaEdite) return;
                                        setAttestationsCochesIds((prev) => (e.target.checked ? [...prev, idApp] : prev.filter((id) => id !== idApp)));
                                      }}
                                      style={{ cursor: !idApp || estDejaEdite ? 'not-allowed' : 'pointer', transform: 'scale(1.1)' }}
                                    />

                                  </td>
                                  <td style={{ fontSize: '0.8rem', fontWeight: '600' }}><strong>{matriculeDem || 'N/A'}</strong></td>
                                  <td style={{ fontWeight: '700', fontSize: '0.8rem' }}>{nomAffiche}</td>
                                  <td style={{ maxWidth: '40px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#002f6c' }} title={examenAffiche}><strong>{examenAffiche}</strong></td>
                                  <td>
                                    {estRetire ? (
                                      <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '12px', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: '700', fontSize: '0.78rem' }}>
                                        🤝 Retiré
                                      </span>
                                    ) : estDejaEdite ? (
                                      <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '12px', backgroundColor: '#d1fae5', color: '#047857', fontWeight: '700', fontSize: '0.78rem' }}>
                                        ✅ Terminé
                                      </span>
                                    ) : (
                                      <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '12px', backgroundColor: '#fef3c7', color: '#b45309', fontWeight: '700', fontSize: '0.78rem' }}>
                                        ⏳ En cours
                                      </span>
                                    )}
                                  </td>

                                  <td style={{ textAlign: 'center' }}>
                                    <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                      <button
                                        type="button"
                                        disabled={!idApp || estDejaEdite}
                                        onClick={() => telechargerAttestationPDF(idApp, matriculeDem, demande.id_demande ?? demande.id)}
                                        style={{
                                          backgroundColor: estDejaEdite ? '#e0e0e0' : '#002f6c',
                                          color: estDejaEdite ? '#757575' : '#ffffff',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '6px 12px',
                                          cursor: (!idApp || estDejaEdite) ? 'not-allowed' : 'pointer',
                                          fontWeight: 'bold',
                                          fontSize: '0.8rem'
                                        }}
                                      >
                                        {estRetire ? '🤝 Déjà retiré' : estDejaEdite ? '🔒 Déjà éditée' : '🖨️ Editer pdf'}
                                      </button>

                                      <button
                                        type="button"
                                        disabled={!estRetire}
                                        onClick={() => {
                                          if (!estRetire) return;
                                          handleSupprimerTraitementAttestation(demande, idApp);
                                        }}
                                        title={
                                          estRetire
                                            ? "Archiver ce dossier déjà retiré par le candidat"
                                            : "Suppression verrouillée : le candidat n'a pas encore retiré son document"
                                        }
                                        style={{
                                          backgroundColor: estRetire ? '#d93025' : '#e2e8f0',
                                          color: estRetire ? '#ffffff' : '#94a3b8',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '6px 10px',
                                          cursor: estRetire ? 'pointer' : 'not-allowed',
                                          opacity: estRetire ? 1 : 0.6,
                                          fontWeight: 'bold',
                                          fontSize: '0.8rem',
                                          transition: 'all 0.15s ease',
                                        }}
                                      >
                                        🗑️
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
                  );
                })()}
                
              </div>

            </div>
          )}

         {activeMenu === 'traitement_releve_notes' && (
            <div className="tab-content-fade">
              <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                <div className="dashboard-header-line">
                  <div>
                    <h1 className="main-dashboard-title">Traitement et Édition des Relevés de Notes</h1>
                    <p className="dashboard-subtitle">Génération unique des relevés de notes officiels après contrôle du procès-verbal d'examen</p>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1.6fr 1fr 1fr',
                    gap: '14px',
                    marginBottom: '18px',
                    alignItems: 'center'
                  }}>
                    <input
                      type="text"
                      placeholder="🔍 Numéro d'inscription ou Nom et Prénoms..."
                      value={searchReleveTexte}
                      onChange={(e) => setSearchReleveTexte(e.target.value)}
                      style={{
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '6px',
                        border: '1px solid #dadce0',
                        fontSize: '0.85rem',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-primary)'
                      }}
                    />

                    <select
                      value={filterReleveExamen}
                      onChange={(e) => setFilterReleveExamen(e.target.value)}
                      style={{
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '6px',
                        border: '1px solid #dadce0',
                        fontSize: '0.85rem',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <option value=""> Tous les Examens</option>
                      {(listeExamens || []).map((ex) => {
                        const nomEx = ex.nom_exam || ex.nom_examen || '';
                        return (
                          <option key={ex.id_examen ?? ex.id ?? nomEx} value={nomEx}>
                            {nomEx}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      value={filterReleveStatut}
                      onChange={(e) => setFilterReleveStatut(e.target.value)}
                      style={{
                        height: '38px',
                        padding: '0 12px',
                        borderRadius: '6px',
                        border: '1px solid #dadce0',
                        fontSize: '0.85rem',
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      <option value=""> Tous les Statuts</option>
                      <option value="EN_COURS">⏳ En cours</option>
                      <option value="TERMINER">✅ Terminé</option>
                      <option value="RETIRE">🤝 Retiré</option>
                    </select>
                  </div>
                </div>
              </div>

              <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                {relevesCochesIds.length > 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#e8f0fe',
                    border: '1px solid #1a73e8',
                    borderRadius: '6px',
                    padding: '12px 20px',
                    marginBottom: '15px'
                  }}>
                    <span style={{ color: '#002f6c', fontWeight: '600' }}>
                      <strong>{relevesCochesIds.length}</strong> relevé(s) sélectionné(s) pour impression groupée
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={telechargerRelevesNotesGroupesPDF}
                        style={{
                          backgroundColor: '#002f6c',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '4px',
                          padding: '8px 16px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          fontSize: '0.88rem'
                        }}
                      >
                        🖨️ Éditer les {relevesCochesIds.length} Relevés PDF ensemble
                      </button>

                      <button
                        type="button"
                        onClick={handleSupprimerTraitementsRelevesGroupes}
                        title="Supprimer les relevés sélectionnés"
                        style={{
                          backgroundColor: '#d93025',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '4px',
                          padding: '8px 12px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          fontSize: '0.88rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e69999'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#d93025'; }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                )}

                {(() => {
                  const sourceDemandes = demandes || [];
                  const listeApp = typeof apprenants !== 'undefined' ? apprenants : [];
                  const catalogueExamens = typeof listeExamens !== 'undefined' ? listeExamens : [];

                  const relevesEnTraitement = sourceDemandes.filter((d) => {
                    const docType = String(d.type_document || d.document || '').toUpperCase();
                    const statut = String(d.statut || '').toUpperCase();
                    const estReleve = docType.includes('RELEVE') || docType.includes('NOTE');
                    const estEnvoyeEnTraitement = ['EN_COURS', 'EN_TRAITEMENT', 'TERMINER', 'TERMINÉ', 'RETIRE'].includes(statut);
                    if (!estReleve || !estEnvoyeEnTraitement) return false;

                    const matriculeDem = String(d.im_apprenant || d.im || d.matricule || '').trim().toUpperCase();
                    const apprenantLie = listeApp.find((a) => String(a.im || a.im_apprenant || a.matricule || '').trim().toUpperCase() === matriculeDem);

                    const nomComplet = (d.nom_complet || `${d.nom || apprenantLie?.nom || apprenantLie?.nom_apprenant || ''} ${d.prenom || apprenantLie?.prenom || apprenantLie?.prenom_apprenant || ''}`).toLowerCase();
                    
                    const idExamApp = apprenantLie?.examen_id ?? apprenantLie?.id_examen ?? d.examen_id;
                    const examTrouve = catalogueExamens.find((ex) => Number(ex.id_examen ?? ex.id) === Number(idExamApp));
                    const nomExamen = (d.nom_examen || d.examen || apprenantLie?.nom_examen || apprenantLie?.nom_exam || apprenantLie?.examen || examTrouve?.nom_exam || examTrouve?.nom_examen || '').toLowerCase();

                    const q = searchReleveTexte.trim().toLowerCase();
                    const matchTexte = !q || matriculeDem.toLowerCase().includes(q) || nomComplet.includes(q);
                    const matchExam = !filterReleveExamen || nomExamen === filterReleveExamen.toLowerCase();
                    const matchStatut = !filterReleveStatut
                      || (filterReleveStatut === 'TERMINER' && (statut === 'TERMINER' || statut === 'TERMINÉ'))
                      || (filterReleveStatut === 'EN_COURS' && statut !== 'TERMINER' && statut !== 'TERMINÉ');

                    return matchTexte && matchExam && matchStatut;
                  });

                  const idsEditables = relevesEnTraitement
                    .filter((demande) => {
                      const st = String(demande.statut || '').toUpperCase().trim();
                      return !['TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE', 'RETIRÉ'].includes(st);
                    })
                    .map((demande) => {
                      const matriculeDem = String(demande.im_apprenant || demande.im || demande.matricule || '').trim().toUpperCase();
                      const apprenantLie = listeApp.find((a) => String(a.im || a.im_apprenant || a.matricule || '').trim().toUpperCase() === matriculeDem);
                      return Number(apprenantLie?.id_apprenant ?? apprenantLie?.id ?? demande.id_apprenant);
                    })
                    .filter(Boolean);



                  return (
                    <div className="data-table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th style={{ width: '45px', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                disabled={idsEditables.length === 0}
                                checked={idsEditables.length > 0 && idsEditables.every((id) => relevesCochesIds.includes(id))}
                                onChange={(e) => setRelevesCochesIds(e.target.checked ? [...new Set(idsEditables)] : [])}
                                style={{ cursor: idsEditables.length === 0 ? 'not-allowed' : 'pointer', transform: 'scale(1.1)' }}
                              />

                            </th>
                            <th>Numéro d'inscription</th>
                            <th>Nom et Prénoms</th>
                            <th>Examen</th>
                            <th>Statut</th>
                            <th style={{ textAlign: 'center' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {relevesEnTraitement.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="no-entries" style={{ textAlign: 'center', padding: '25px', color: '#777', fontStyle: 'italic' }}>
                                Aucune demande de relevé de notes en attente d'édition.
                              </td>
                            </tr>
                          ) : (
                            relevesEnTraitement.map((demande) => {
                              const matriculeDem = String(demande.im_apprenant || demande.im || demande.matricule || '').trim().toUpperCase();
                              const apprenantLie = listeApp.find((a) => String(a.im || a.im_apprenant || a.matricule || '').trim().toUpperCase() === matriculeDem);

                              const idApp = Number(apprenantLie?.id_apprenant ?? apprenantLie?.id ?? demande.id_apprenant);
                              const nomAffiche = demande.nom_complet
                                || `${demande.nom || apprenantLie?.nom || apprenantLie?.nom_apprenant || ''} ${demande.prenom || apprenantLie?.prenom || apprenantLie?.prenom_apprenant || ''}`.trim()
                                || 'Candidat';

                              const idExamApp = apprenantLie?.examen_id ?? apprenantLie?.id_examen ?? demande.examen_id;
                              const examTrouve = catalogueExamens.find((ex) => Number(ex.id_examen ?? ex.id) === Number(idExamApp));
                              const examenAffiche = demande.nom_examen
                                || demande.examen
                                || apprenantLie?.nom_examen
                                || apprenantLie?.nom_exam
                                || apprenantLie?.examen
                                || examTrouve?.nom_exam
                                || examTrouve?.nom_examen
                                || 'Non spécifié';

                              const stActuel = String(demande.statut || '').toUpperCase().trim();
                              const estRetire = stActuel === 'RETIRE' || stActuel === 'RETIRÉ';
                              const estDejaEdite = ['TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE', 'RETIRÉ'].includes(stActuel);
                              const estCoche = Boolean(idApp && !estDejaEdite && relevesCochesIds.includes(idApp));

                              return (
                                <tr key={demande.id_demande ?? demande.id} style={{ backgroundColor: estCoche ? '#f1f6fe' : 'transparent' }}>
                                  <td style={{ textAlign: 'center' }}>
                                    <input
                                      type="checkbox"
                                      disabled={!idApp || estDejaEdite}
                                      checked={estCoche}
                                      onChange={(e) => {
                                        if (!idApp || estDejaEdite) return;
                                        if (e.target.checked) {
                                          setRelevesCochesIds((prev) => (prev.includes(idApp) ? prev : [...prev, idApp]));
                                        } else {
                                          setRelevesCochesIds((prev) => prev.filter((id) => id !== idApp));
                                        }
                                      }}
                                      style={{ cursor: !idApp || estDejaEdite ? 'not-allowed' : 'pointer', transform: 'scale(1.1)' }}
                                    />

                                  </td>
                                  <td style={{ fontSize: '0.8rem', fontWeight: '600' }}><strong>{matriculeDem || 'N/A'}</strong></td>
                                  <td style={{ fontWeight: '700', fontSize: '0.8rem' }}>{nomAffiche}</td>
                                  <td style={{ maxWidth: '40px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#002f6c' }} title={examenAffiche}><strong>{examenAffiche}</strong></td>
                                  <td>
                                    {estRetire ? (
                                      <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '12px', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: '700', fontSize: '0.78rem' }}>
                                        🤝 Retiré
                                      </span>
                                    ) : estDejaEdite ? (
                                      <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '12px', backgroundColor: '#d1fae5', color: '#047857', fontWeight: '700', fontSize: '0.78rem' }}>
                                        ✅ Terminé
                                      </span>
                                    ) : (
                                      <span className="status-badge" style={{ padding: '4px 10px', borderRadius: '12px', backgroundColor: '#fef3c7', color: '#b45309', fontWeight: '700', fontSize: '0.78rem' }}>
                                        ⏳ En cours
                                      </span>
                                    )}
                                  </td>

                                  <td style={{ textAlign: 'center' }}>
                                    <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                      <button
                                        type="button"
                                        disabled={!idApp || estDejaEdite}
                                        onClick={() => telechargerRelevePDF(idApp, matriculeDem, demande.id_demande ?? demande.id)}
                                        style={{
                                          backgroundColor: estDejaEdite ? '#e0e0e0' : '#002f6c',
                                          color: estDejaEdite ? '#757575' : '#ffffff',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '6px 12px',
                                          cursor: (!idApp || estDejaEdite) ? 'not-allowed' : 'pointer',
                                          fontWeight: 'bold',
                                          fontSize: '0.8rem'
                                        }}
                                      >
                                        {estRetire ? '🤝 Déjà retiré' : estDejaEdite ? '🔒 Déjà éditée' : '🖨️ Editer pdf'}
                                      </button>


                                      <button
                                        type="button"
                                        disabled={!estRetire}
                                        onClick={() => {
                                          if (!estRetire) return;
                                          handleSupprimerTraitementReleve(demande, idApp);
                                        }}
                                        title={
                                          estRetire
                                            ? "Archiver ce dossier déjà retiré par le candidat"
                                            : "Suppression verrouillée : le candidat n'a pas encore retiré son document"
                                        }
                                        style={{
                                          backgroundColor: estRetire ? '#d93025' : '#e2e8f0',
                                          color: estRetire ? '#ffffff' : '#94a3b8',
                                          border: 'none',
                                          borderRadius: '4px',
                                          padding: '6px 10px',
                                          cursor: estRetire ? 'pointer' : 'not-allowed',
                                          opacity: estRetire ? 1 : 0.6,
                                          fontWeight: 'bold',
                                          fontSize: '0.8rem',
                                          transition: 'all 0.15s ease',
                                        }}
                                      >
                                        🗑️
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
                  );
                })()}
              </div>
            </div>
          )}


         {activeMenu === 'traitement_diplome' && (
            <div>
              <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                <div className="section-title"> 
                  Traitement des demandes Diplômes 
                </div>

                <div className="search-filter-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px', alignItems: 'center', backgroundColor: 'var(--bg-card)', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="🔍 Rechercher un diplôme par nom ou matricule..."
                      value={searchTraitement}
                      onChange={(e) => setSearchTraitement(e.target.value)}
                      style={{ flex: '1', minWidth: '200px', height: '38px', padding: '0 12px', borderRadius: '6px', border: '1px solid #dadce0', fontSize: '0.90rem' }}
                    />

                    <select
                      className="filter-select"
                      value={sessionTraitement}
                      onChange={(e) => setSessionTraitement(e.target.value)}
                      style={{ height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #dadce0', backgroundColor: 'var(--bg-card)', cursor: 'pointer', fontSize: '0.88rem' }}
                    >
                      <option value="Tous"> Session: Toutes</option>
                      {[...new Set(catalogueGlobalDemandes.map(d => d.session).filter(Boolean))].sort((a, b) => b - a).map(annee => (
                        <option key={annee} value={annee}>{annee}</option>
                      ))}
                    </select>

                    <select
                      className="filter-select"
                      value={filterDocTraitement}
                      onChange={(e) => setFilterDocTraitement(e.target.value)}
                      style={{ height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #dadce0', backgroundColor: 'var(--bg-card)', cursor: 'pointer', fontSize: '0.88rem' }}
                    >
                      <option value="Tous"> Document: Tous</option>
                      <option value="ATTESTATION">Attestation</option>
                      <option value="DIPLOME">Diplôme</option>
                    </select>

                    <select
                      className="filter-select"
                      value={filterCentreTraitement}
                      onChange={(e) => setFilterCentreTraitement(e.target.value)}
                      style={{ height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #dadce0', backgroundColor: 'var(--bg-card)', cursor: 'pointer', fontSize: '0.88rem', maxWidth: '200px' }}
                    >
                      <option value="Tous"> Centre: Tous</option>
                      {[...new Set(catalogueGlobalDemandes.map(d => d.centre_examen || "LTP AMBOSITRA").filter(Boolean))].sort().map(centre => (
                        <option key={centre} value={centre}>{centre.toUpperCase()}</option>
                      ))}
                    </select>

                    <select
                      className="filter-select"
                      value={filterStatutTraitement}
                      onChange={(e) => setFilterStatutTraitement(e.target.value)}
                      style={{ height: '38px', padding: '0 10px', borderRadius: '6px', border: '1px solid #dadce0', backgroundColor: 'var(--bg-card)', cursor: 'pointer', fontSize: '0.88rem' }}
                    >
                      <option value="Tous"> Statut: Tous</option>
                      <option value="EN_COURS"> En cours</option>
                      <option value="TERMINER"> Obtenu</option>
                    </select>
                  </div>
              </div>
              
                <div className="data-table-container">
                  <div style={{  marginBottom: '18px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #424241'}}>
                    {(diplomesCoches || []).length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#e8f0fe', border: '1px solid #1a73e8', padding: '12px 20px', borderRadius: '6px', marginBottom: '15px' }}>
                        <span style={{ color: '#185abc', fontWeight: '600' }}>⚡ En masse : <strong>{diplomesCoches.length}</strong> diplôme(s) prêt(s) pour l'exportation</span>
                        <button
                          type="button"
                          onClick={handleExporterGroupesDiplomesExcel}
                          style={{ backgroundColor: '#1e7e34', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          Exporter les demandes en Excel
                        </button>
                      </div>
                    )}


                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px', textAlign: 'center' }}>
                          {(() => {
                            const statutsVerrouilles = ['TERMINER', 'TERMINÉ', 'OBTENU', 'RETIRE', 'RETIRÉ'];
                            const lignesSelectionnables = (diplomesTraitesFiltres || []).filter(
                              (d) => !statutsVerrouilles.includes(String(d.statut || '').toUpperCase().trim())
                            );
                            const idsSelectionnables = lignesSelectionnables.map((d) => d.id_demande ?? d.id);
                            const toutCoche =
                              idsSelectionnables.length > 0 &&
                              idsSelectionnables.every((id) => (diplomesCoches || []).includes(id));

                            return (
                              <input
                                type="checkbox"
                                disabled={idsSelectionnables.length === 0}
                                checked={toutCoche}
                                onChange={(e) => setDiplomesCoches(e.target.checked ? [...new Set(idsSelectionnables)] : [])}
                                style={{ cursor: idsSelectionnables.length === 0 ? 'not-allowed' : 'pointer', transform: 'scale(1.1)' }}
                              />
                            );
                          })()}
                        </th>
                        <th>N° d'inscription</th>
                        <th>Nom et Prénoms</th>
                        <th>Date et Lieu Naiss.</th>
                        <th>Diplôme et Session</th>
                        <th>Établissement et Secteur</th>
                        <th>Filière et Métier</th>
                        <th>Mention</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    
                    <tbody>
                      {(() => {
                        const fluxFiltre = typeof diplomesTraitesFiltres !== 'undefined' ? diplomesTraitesFiltres : [];

                        if (fluxFiltre.length === 0) {
                          return <tr><td colSpan="9" className="no-entries" style={{ padding: '2rem', textAlign: 'center', color: '#5f6368' }}>🔍 Aucun diplôme ne correspond à vos critères de recherche.</td></tr>;
                        }

                        return fluxFiltre.map((dem, index) => {
                          const statutAffiche = (dem.statut || 'EN_COURS').toString().toUpperCase().trim();
                          const estRetire = statutAffiche === 'RETIRE' || statutAffiche === 'RETIRÉ';
                          const estTermine = ['TERMINER', 'TERMINÉ', 'OBTENU'].includes(statutAffiche);
                          const estVerrouille = estRetire || estTermine;
                          const idDemUnique = dem.id_demande ?? dem.id ?? index;
                          const isDemCochee = !estVerrouille && (diplomesCoches || []).includes(idDemUnique);


                          const cibleApprenant = (apprenants || []).find(app => 
                            String(app.im_apprenant).trim() === String(dem.im_apprenant).trim()
                          );

                          const nomSec = (listeSecteurs || []).find(s => (s.id_secteur || s.id)?.toString() === cibleApprenant?.secteur_id?.toString())?.nom_secteur || "GENIE CIVIL";
                          const nomFil = (listeFilieres || []).find(f => (f.id_filiere || f.id)?.toString() === cibleApprenant?.filiere_id?.toString())?.nom_filiere || "BATIMENT ET TRAVAUX PUBLICS";
                          const nomMet = (listeMetiers || []).find(m => (m.id_metier || m.id)?.toString() === cibleApprenant?.metier_id?.toString())?.nom_metier || "CHEF D'EQUIPE DE CHANTIER";
                          const etabTrouve = (listeEtablissements || []).find(e => (e.id_etablissement ?? e.id ?? e.id_centre)?.toString() === cibleApprenant?.etablissement_id?.toString());
                          const nomEtab = etabTrouve ? (etabTrouve.nom_etablissement || etabTrouve.nom) : (dem.centre_examen || "LTP AMBOSITRA");

                          let dateNaissance = "23/05/2002";
                          if (cibleApprenant?.date_naiss) {
                            dateNaissance = cibleApprenant.date_naiss.includes('-') 
                              ? new Date(cibleApprenant.date_naiss).toLocaleDateString('fr-FR') 
                              : cibleApprenant.date_naiss;
                          }

                          const examTrouve = (listeExamens || []).find(
                            (ex) => String(ex.id_examen ?? ex.id) === String(cibleApprenant?.examen_id ?? dem.examen_id)
                          );
                          const nomExamenAffiche =
                            examTrouve?.nom_exam ||
                            examTrouve?.nom_examen ||
                            cibleApprenant?.nom_exam ||
                            cibleApprenant?.nom_examen ||
                            dem.nom_examen ||
                            "B.E.P";


                          return (
                            <tr key={idDemUnique} style={{ backgroundColor: isDemCochee ? '#f8f9fa' : 'transparent' }}>
                              <td style={{ textAlign: 'center' }}>
                                <input
                                  type="checkbox"
                                  disabled={estVerrouille}
                                  checked={isDemCochee}
                                  onChange={(e) => {
                                    if (estVerrouille) return;
                                    if (e.target.checked) {
                                      setDiplomesCoches(prev => (prev.includes(idDemUnique) ? prev : [...(prev || []), idDemUnique]));
                                    } else {
                                      setDiplomesCoches(prev => (prev || []).filter(id => id !== idDemUnique));
                                    }
                                  }}
                                  style={{ 
                                    cursor: estVerrouille ? 'not-allowed' : 'pointer',
                                    transform: 'scale(1.1)' 
                                  }}
                                />
                              </td>
                              <td style={{ fontWeight: '700', fontSize: '0.75rem'}}><strong>{dem.im_apprenant}</strong></td>
                              <td style={{ fontWeight: '600', fontSize: '0.8rem' }}>{cibleApprenant?.nom_apprenant || dem.nom_complet} {cibleApprenant?.prenom_apprenant || ""}</td>
                              <td>{dateNaissance} à <span style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>{cibleApprenant?.lieu_naiss || "Ambositra"}</span></td>
                              <td><span style={{ fontSize: '0.7rem',fontWeight: '600',overflow: 'hidden', color: '#002f6c' }} title={nomExamenAffiche} >{nomExamenAffiche}</span> ({cibleApprenant?.session || dem.session || "N/A"})</td>
                              <td style={{ fontWeight: '600',fontSize: '0.6rem',overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}><strong>{nomEtab}</strong><br/><small style={{ fontSize: '0.6rem', color: '#5f6368', fontStyle: 'italic' }}>{nomSec}</small></td>
                              <td><strong style={{ fontWeight: '700', fontSize: '0.7rem', maxWidth: '40px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#2c4050' }}>{nomFil}</strong><br/><small style={{ fontSize: '0.6rem', color: '#5f6368', fontStyle: 'italic' }}>{nomMet}</small></td>
                              <td><em style={{ color: 'var(--primary-color)', fontWeight: 600, fontSize: '0.7rem' }}>{cibleApprenant?.mention || 'Passable'}</em></td>                      
                              <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                                {estRetire ? (
                                  <span 
                                    className="status-badge" 
                                    style={{ padding: '6px 12px', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #86efac', display: 'inline-block' }}
                                  >
                                    🤝 Retiré
                                  </span>
                                ) : estTermine ? (
                                  <span 
                                    className="status-badge obtained" 
                                    style={{ padding: '6px 12px', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem', backgroundColor: '#e6f4ea', color: '#137333', border: '1px solid #ceead6', display: 'inline-block' }}
                                  >
                                    ✅ Terminé
                                  </span>
                                ) : (
                                  <span 
                                    className="status-badge clickable-en-cours" 
                                    style={{ 
                                      padding: '6px 12px', borderRadius: '6px', fontWeight: '700', fontSize: '0.82rem',
                                      backgroundColor: '#fef7e0', color: '#b06000', border: '1px solid #fce8b2',
                                      cursor: 'pointer', display: 'inline-block', transition: 'all 0.2s ease'
                                    }}
                                  >
                                    ⏳ En cours
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'liste_etablissements' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div className="section-title" style={{ margin: 0 }}>
                  Répertoire Officiel des Établissements et Centres de Formation (DRETFP)
                </div>
                
                <button 
                  className="btn-action-top" 
                  style={{ backgroundColor: '#002f6c' }} 
                  onClick={() => setShowAddEtablissement(true)}
                >
                  + Ajouter Établissement
                </button>
              </div>
              
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input 
                          type="checkbox"
                          className="table-checkbox"
                          checked={etablissements.length > 0 && selectedEtabIds.length === etablissements.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedEtabIds(etablissements.map(emp => emp.id_centre));
                            } else {
                              setSelectedEtabIds([]);
                            }
                          }}
                        />
                      </th>
                      <th>Centre de codage</th>
                      <th>Nom de l'Établissement</th>
                      <th>Localisation / District</th>
                      <th>Contact</th>
                      <th>E-mail</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {etablissements.length === 0 ? (
                      <tr><td colSpan="7" className="no-entries">Aucun établissement enregistré.</td></tr>
                    ) : (
                      etablissements.map((centre, index) => {
                        const isCoche = selectedEtabIds.includes(centre.id_centre);
                        return (
                          <tr key={centre.id_centre} className={isCoche ? 'row-selected' : ''}>
                            
                            <td style={{ textAlign: 'center' }}>
                              <input 
                                type="checkbox"
                                className="table-checkbox"
                                checked={isCoche}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedEtabIds([...selectedEtabIds, centre.id_centre]);
                                  } else {
                                    setSelectedEtabIds(selectedEtabIds.filter(id => id !== centre.id_centre));
                                  }
                                }}
                              />
                            </td>

                            <td><strong>{centre.code_centre}</strong></td>
                            <td>{centre.nom_etablissement}</td>
                            <td>{centre.localisation_district}</td>
                            <td>{centre.contact}</td>
                            <td style={{ color: '#1a73e8' }}>{centre.email}</td>
                            
                            <td>
                              <div className="dropdown-action-container">
                                <button 
                                  className="btn-three-dots"
                                  onClick={() => setOpenEtabMenuId(openEtabMenuId === centre.id_centre ? null : centre.id_centre)}
                                >
                                  ⋮
                                </button>

                                {openEtabMenuId === centre.id_centre && (
                                  <div className={`dropdown-action-menu ${index === etablissements.length - 1 ? 'open-upward' : ''}`}>
                                    <button className="dropdown-action-item" onClick={() => { setSelectedEtablissement(centre); setShowDetailsEtablissement(true); setOpenEtabMenuId(null); }}
                                      style={{
                                        padding: '9px 14px',
                                        fontSize: '0.84rem',
                                        color: '#615d5d',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #f1f3f4',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                      }}>
                                      👁️ Details
                                    </button>
                                    <button className="dropdown-action-item" onClick={() => { setSelectedEtablissement(centre); setContactEtab(centre.contact.replace('+261 ', '').replace(/\s+/g, '')); setShowEditEtablissement(true); setOpenEtabMenuId(null); }}
                                      style={{
                                        padding: '9px 14px',
                                        fontSize: '0.84rem',
                                        color: '#615d5d',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #f1f3f4',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                      }}>
                                        ✏️ Modificateur</button>
                                                                                 
                                    <div
                                      onClick={() => {
                                        const idCentreLigne = openMenuId;
                                        
                                        if (typeof setOpenMenuId === 'function') setOpenMenuId(null);
                                        setPreselectedEtabId(idCentreLigne?.toString() || '');
                                        setShowAddChefModal(true);
                                      }}
                                      style={{
                                        padding: '9px 14px',
                                        fontSize: '0.84rem',
                                        color: '#615d5d',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #f1f3f4',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                      }}
                                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f3f4'; }}
                                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                                    >
                                      <span>👤</span> Ajouter Chef-Centre
                                    </div>
                                    
                                    <button 
                                      className="dropdown-action-item btn-item-delete" 
                                      onClick={async () => { 
                                        if(await window.confirmModal(`⚠️ ATTENTION : Voulez-vous supprimer définitivement l'établissement "${centre.nom_etablissement}" du répertoire officiel ?`)) {
                                          try {
                                            await API.delete(`/etablissements/supprimer/${centre.id_centre}`);
                                            
                                            alert(`🗑️ L'établissement "${centre.nom_etablissement}" a été supprimé avec succès de la base SQL !`);
                                            
                                            await chargerEtablissements(); 
                                          } catch (err) {
                                            alert(err.response?.data?.detail || "Erreur lors de la suppression sur le serveur central.");
                                          }
                                        }
                                        setOpenEtabMenuId(null); 
                                      }}
                                    >
                                      🗑️ Supprimer
                                    </button>


                                  </div>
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

              <div style={{ display: 'flex', gap: '15px', marginTop: '1.5rem', alignItems: 'center' }}>
                
                <button
                  className="btn-action-top"
                  style={{ backgroundColor: '#25D366', color: 'white' }}
                  disabled={selectedEtabIds.length === 0}
                   onClick={() => {
                    const centresCoches = etablissements.filter(e => selectedEtabIds.includes(e.id_centre));
                    
                    centresCoches.forEach(centre => {
                      const numNettoye = centre.contact.replace(/\s+/g, '').replace('+', '').replace('(', '').replace(')', '').replace(/-/g, '');
                      
                      const texteBrut = "Bonjour Monsieur le Chef de Centre,\n\nVoici votre lien d'accès sécurisé à distance pour enregistrer les notes :\nhttps://loca.lt\n\n⚠️ *CONSIGNE IMPORTANT AU PREMIER CLIC :*\nUne page bleue de sécurité va s'ouvrir. Descendez un peu, collez le code de sécurité suivant dans la case 'Endpoint IP' : [153.67.85.106] et cliquez sur 'Click to Continue' pour afficher votre formulaire.";
                      
                      const messageCode = encodeURIComponent(texteBrut);
                      window.open("https://wa.me/" + numNettoye + "?text=" + messageCode, "_blank");
                    });
                  }}
                >
                  💬 Envoyer le lien sur WhatsApp ({selectedEtabIds.length})
                </button>



                <button
                  className="btn-action-top"
                  style={{ 
                    backgroundColor: '#002f6c', 
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    opacity: selectedEtabIds.length > 0 ? 1 : 0.5,
                    cursor: selectedEtabIds.length > 0 ? 'pointer' : 'not-allowed'
                  }}
                  disabled={selectedEtabIds.length === 0}
                  onClick={() => {
                    const centresCoches = etablissements.filter(e => selectedEtabIds.includes(e.id_centre));
                    const listeEmails = centresCoches.map(e => e.email).join(',');
                    const sujet = encodeURIComponent("DRETFP Fianarantsoa — Portail de saisie des fiches d'examen");
                    const message = encodeURIComponent(`Bonjour, voici le lien de saisie sécurisé DRETFP pour votre centre d'examen : https://loca.lt , Le Responsable de la Direction Régionale.`);
                    
                    window.open(`mailto:${listeEmails}?subject=${sujet}&body=${corps}`, '_blank');
                  }}
                >
                  ✉️ Envoyer le lien sur E-mail ({selectedEtabIds.length})
                </button>

                {selectedEtabIds.length > 0 && (
                  <span style={{ fontSize: '0.85rem', color: '#5f6368', fontWeight: '500' }}>
                    {selectedEtabIds.length} centre(s) sélectionné(s) pour l'envoi à distance.
                  </span>
                )}
              </div>

            

            </div>
          )}

          {activeMenu === 'liste_examens' && (
            <div>
            {!selectedExamMatieres ? (

            <div className="tab-content-fade">
              <div className="dashboard-header-line">
                <div>
                  <h1 className="main-dashboard-title">Répertoire des Examens Officiels</h1>
                  <p className="dashboard-subtitle">Gestion des titres et des diplômes d'État de la DRETFP Amoron'i Mania</p>
                </div>
              </div>

              <div className="filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '15px' }}>
                <input 
                  type="text" 
                  placeholder="Rechercher un examen par son nom (Ex: CAP, BEP)..." 
                  className="search-input"
                  style={{ width: '320px', height: '38px' }}
                  value={searchExamen || ''}
                  onChange={(e) => setSearchExamen(e.target.value)}
                />

                <button 
                  type="button"
                  title="Créer un nouvel examen"
                  onClick={() => {
                    setSelectedExamen(null);
                    setExamenModalMode('ajouter');
                    setShowExamenModal(true);
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px', height: '38px', padding: '0 16px',
                    borderRadius: '4px', border: '1px solid #1a73e8', backgroundColor: '#e8f0fe',
                    color: '#1a73e8', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#1a73e8'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#e8f0fe'; e.currentTarget.style.color = '#1a73e8'; }}
                >
                  ➕ Ajouter un Examen
                </button>
              </div>

              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '150px' }}>Code Examen</th>
                      <th>Examen existe</th>
                      <th>Description / Remarques</th>
                      <th style={{ textAlign: 'center', width: '150px' }}>Actions / Matières</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(listeExamens || []).filter(ex => {
                      const nomAFiltrer = ex.nom_exam || ex.nom_examen || "";
                      return !searchExamen || nomAFiltrer.toLowerCase().includes(searchExamen.toLowerCase());
                    }).length === 0 ? (
                      <tr><td colSpan="4" className="no-entries">Aucun examen enregistré ne correspond à votre recherche.</td></tr>
                    ) : (
                      (listeExamens || [])
                        .filter(ex => {
                          const nomAFiltrer = ex.nom_exam || ex.nom_examen || "";
                          return !searchExamen || nomAFiltrer.toLowerCase().includes(searchExamen.toLowerCase());
                        })
                        .map((ex, index) => {
                          const idActuel = ex.id_examen ?? ex.id ?? index;                         
                          const nomAffichage = ex.nom_exam || ex.nom_examen || "INTITULÉ INCONNU";

                          return (
                            <tr key={idActuel}>
                              <td><strong>EXAM-{idActuel}</strong></td>
                              
                              <td style={{ color: '#002f6c', fontWeight: '600' }}>{nomAffichage}</td>
                              
                              <td style={{ color: '#5f6368', fontStyle: 'italic', fontSize: '0.88rem' }}>
                                {ex.description_exam || ex.description || "Aucune description enregistrée pour ce diplôme."}
                              </td>
                              
                              <td style={{ position: 'relative', textAlign: 'center' }}>
                                <span 
                                  style={{ cursor: 'pointer', fontSize: '1.2rem', padding: '4px 10px', fontWeight: 'bold', color: '#5f6368', display: 'inline-block' }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenExamenMenuId(openExamenMenuId === idActuel ? null : idActuel);
                                  }}
                                >
                                  ⋮
                                </span>

                                {openExamenMenuId === idActuel && (
                                  <div className="dropdown-action-menu" style={{
                                    position: 'absolute', right: '10px', top: '30px', backgroundColor: 'var(--bg-card)',
                                    border: '1px solid #dadce0', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                    zIndex: 110, minWidth: '150px', padding: '4px 0'
                                  }}>
                                    <div 
                                      type="button" 
                                      className="dropdown-action-item"
                                      onClick={() => {
                                        setSelectedExamen(ex);
                                        setExamenModalMode('modifier');
                                        setShowExamenModal(true);
                                        setOpenExamenMenuId(null);
                                      }}
                                      style={{
                                        padding: '9px 14px',
                                        fontSize: '0.85rem',
                                        color: '#353436',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #f1f3f4',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        width: '100%'
                                      }}
                                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f3f4'; }}
                                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                                    >
                                      ✏️ Modifier
                                    </div>
                                    
                                    <div
                                      onClick={() => {
                                        setOpenExamenMenuId(null);
                                        ouvrirListeMatieres(ex);
                                      }}
                                      style={{
                                        padding: '9px 14px',
                                        fontSize: '0.85rem',
                                        color: '#353436',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #f1f3f4',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                      }}
                                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f3f4'; }}
                                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                                    >
                                      <span>📚</span> Liste Matière
                                    </div>

                                    <button 
                                      type="button" 
                                      className="dropdown-action-item btn-item-delete"
                                      onClick={() => {
                                        handleSupprimerExamen(idActuel);
                                        setOpenExamenMenuId(null);
                                      }}
                                      style={{
                                        width: '100%'
                                      }}
                                    >
                                      🗑️ Supprimer
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>

                </table>
              </div>
            </div>

            ) : (
                <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid #dadce0', padding: '24px' }}>
                  
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    borderBottom: '1px solid #e0e0e0', 
                    paddingBottom: '16px', 
                    marginBottom: '20px',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#002f6c', fontSize: '1.15rem', fontWeight: '700' }}>
                        📚 Programme et Matières : {selectedExamMatieres.nom_exam || selectedExamMatieres.nom_examen}
                      </h3>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: '#5f6368' }}>
                        Code officiel : <strong>EXAM-{selectedExamMatieres.id_examen ?? selectedExamMatieres.id}</strong> • {listeMatieresExam.length} matière(s) enregistrée(s)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedExamMatieres(null)}
                      style={{
                        padding: '9px 16px',
                        backgroundColor: '#f1f3f4',
                        border: '1px solid #dadce0',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        color: '#333',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      ← Retour aux Examens
                    </button>
                  </div>

                  <div style={{ backgroundColor: '#f8f9fa', padding: '16px', borderRadius: '8px', border: '1px solid #e8eaed', marginBottom: '24px' }}>
                    <h4 style={{ margin: '0 0 12px 0', color: '#002f6c', fontSize: '0.92rem' }}>
                      {editingMatiereId ? '✏️ Modifier la matière sélectionnée' : '➕ Ajouter une matière au référentiel de cet examen'}
                    </h4>
                    <form onSubmit={handleSaveMatiere} style={{ display: 'grid', gridTemplateColumns: '2.5fr 1.2fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '4px', color: '#555' }}>Intitulé de la matière *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Mathématiques Appliquées, Technologie..."
                          value={nouvelleMatiere.nom_matiere}
                          onChange={(e) => setNouvelleMatiere({ ...nouvelleMatiere, nom_matiere: e.target.value })}
                          style={{ width: '100%', height: '38px', padding: '0 12px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '4px', color: '#555' }}>Nature de l'épreuve</label>
                        <select
                          value={nouvelleMatiere.type_epreuve}
                          onChange={(e) => setNouvelleMatiere({ ...nouvelleMatiere, type_epreuve: e.target.value })}
                          style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', backgroundColor: 'var(--bg-card)' }}
                        >
                          <option value="Écrite">Écrite</option>
                          <option value="Pratique">Pratique</option>
                          <option value="Orale">Orale</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '4px', color: '#555' }}>Coefficient *</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          required
                          value={nouvelleMatiere.coefficient}
                          onChange={(e) => setNouvelleMatiere({ ...nouvelleMatiere, coefficient: e.target.value })}
                          style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="submit"
                          style={{
                            height: '38px',
                            backgroundColor: editingMatiereId ? '#56a35a' : '#1a73e8',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '5px',
                            padding: '0 16px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {editingMatiereId ? '✅ Mettre à jour' : '💾 Enregistrer'}
                        </button>

                        {editingMatiereId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMatiereId(null);
                              setNouvelleMatiere({ nom_matiere: '', coefficient: 1, type_epreuve: 'Écrite' });
                            }}
                            style={{
                              height: '38px',
                              backgroundColor: '#f1f3f4',
                              color: '#333',
                              border: '1px solid #ccc',
                              borderRadius: '5px',
                              padding: '0 12px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  <div className="data-table-container">
                    <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={{ width: '120px' }}>Code Matière</th>
                          <th>Intitulé de la Matière</th>
                          <th style={{ width: '150px', textAlign: 'center' }}>Nature de l'épreuve</th>
                          <th style={{ width: '120px', textAlign: 'center' }}>Coefficient</th>
                          <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {listeMatieresExam.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="no-entries" style={{ textAlign: 'center', padding: '25px', color: '#777', fontStyle: 'italic' }}>
                              📭 Aucune matière n'est encore configurée pour l'examen <strong>{selectedExamMatieres.nom_exam || selectedExamMatieres.nom_examen}</strong>.
                            </td>
                          </tr>
                        ) : (
                          listeMatieresExam.map((matiere, index) => {
                            const estPratique = matiere.type_epreuve === 'Pratique';
                            const estOrale = matiere.type_epreuve === 'Orale';
                            const badgeBg = estPratique ? '#e6f4ea' : (estOrale ? '#fef7e0' : '#e8f0fe');
                            const badgeColor = estPratique ? '#137333' : (estOrale ? '#b06000' : '#1a73e8');

                            return (
                              <tr key={matiere.id_matiere ?? index}>
                                <td><strong>MAT-{matiere.id_matiere ?? index + 1}</strong></td>
                                
                                <td style={{ color: '#002f6c', fontWeight: '600' }}>
                                  {matiere.nom_matiere}
                                </td>
                                
                                <td style={{ textAlign: 'center' }}>
                                  <span style={{
                                    padding: '4px 10px',
                                    borderRadius: '12px',
                                    fontSize: '0.78rem',
                                    fontWeight: 'bold',
                                    backgroundColor: badgeBg,
                                    color: badgeColor
                                  }}>
                                    {matiere.type_epreuve}
                                  </span>
                                </td>
                                
                                <td style={{ textAlign: 'center' }}>
                                  <span style={{
                                    backgroundColor: '#f1f3f4',
                                    color: '#202124',
                                    padding: '4px 10px',
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    fontSize: '0.85rem'
                                  }}>
                                    {matiere.coefficient}
                                  </span>
                                </td>
                                
                                <td style={{ textAlign: 'center' }}>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const idMat = matiere.id_matiere ?? matiere.id;
                                      setEditingMatiereId(idMat);
                                      setNouvelleMatiere({
                                        nom_matiere: matiere.nom_matiere || '',
                                        coefficient: matiere.coefficient || 1,
                                        type_epreuve: matiere.type_epreuve || 'Écrite'
                                      });
                                    }}
                                    title={`Modifier ${matiere.nom_matiere}`}
                                    style={{
                                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                      width: '32px', height: '32px', backgroundColor: '#e8f0fe', color: '#1a73e8',
                                      border: '1px solid #d2e3fc', borderRadius: '6px', cursor: 'pointer'
                                    }}
                                  >
                                    ✏️
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleSupprimerMatiere(matiere.id_matiere)}
                                    title={`Supprimer ${matiere.nom_matiere}`}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      width: '32px',
                                      height: '32px',
                                      backgroundColor: '#fce8e6',
                                      color: '#c5221f',
                                      border: '1px solid #fad2cf',
                                      borderRadius: '6px',
                                      cursor: 'pointer'
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e69999'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#d93025'; }}
                                  >
                                    🗑️
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                </div>
              )}
            </div>
          )}
        
         {activeMenu === 'liste_secteurs' && (
            <div>
              <div className="section-title">Nomenclature des Secteurs d'Enseignement Technique</div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', gap: '20px' }}>
                <input 
                  type="text" 
                  placeholder="🔍 Rechercher par Code ID, Nom ou Établissement..." 
                  className="search-input"
                  style={{ width: '400px', height: '38px', padding: '0 12px', borderRadius: '4px', border: '1px solid #dadce0' }}
                  value={searchSecteur}
                  onChange={(e) => setSearchSecteur(e.target.value)}
                />
                <button 
                  className="btn-action-top" 
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '38px', padding: '0 16px' }}
                  onClick={() => {
                  setSecteurModalMode('ajouter');
                  setSelectedSecteur(null);
                  setSecteurEtabsCoches([]);
                  setShowSecteurModal(true);
                }}
>
                  ➕ Ajouter un Secteur
                </button>
              </div>

              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code Secteur</th>
                      <th>Nom du Secteur</th>
                      <th>Établissements de Rattachement</th>
                      <th>Description</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {secteursVisualises.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="no-entries">
                          Aucun secteur ne correspond à tes critères de recherche.
                        </td>
                      </tr>
                    ) : (
                      secteursVisualises.map((sec, index) => {
                        const idActuel = sec.id_secteur ?? sec.id ?? index;

                        const idsEtabsLies = Array.isArray(sec.etablissements_ids) && sec.etablissements_ids.length > 0
                          ? sec.etablissements_ids
                          : (sec.etablissement_id ? [sec.etablissement_id] : []);

                        const nomsEtabsLies = idsEtabsLies.map((idTarget) => {
                          const etabTrouve = (listeEtablissements || []).find((e) => {
                            const idBddEtab = e.id_etablissement ?? e.id ?? e.id_centre ?? e.centre_id;
                            return idBddEtab?.toString() === idTarget?.toString();
                          });
                          return etabTrouve
                            ? (etabTrouve.nom_etablissement || etabTrouve.nom || etabTrouve.nom_centre)
                            : `Établissement N° ${idTarget}`;
                        });

                        return (
                          <tr key={idActuel}>
                            <td><strong>SEC-{idActuel}</strong></td>
                            <td style={{ color: '#002f6c', fontWeight: '600' }}>{sec.nom_secteur}</td>
                            
                            <td>
                              {nomsEtabsLies.length === 0 ? (
                                <span style={{ color: '#9aa0a6', fontStyle: 'italic', fontSize: '0.82rem' }}>Aucun rattachement</span>
                              ) : (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                  {nomsEtabsLies.map((nom, idxBadge) => (
                                    <span
                                      key={idxBadge}
                                      style={{
                                        backgroundColor: '#e8f0fe',
                                        color: '#185abc',
                                        border: '1px solid #d2e3fc',
                                        padding: '3px 9px',
                                        borderRadius: '12px',
                                        fontSize: '0.78rem',
                                        fontWeight: '600'
                                      }}
                                    >
                                      🏫 {nom}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            
                            <td>
                              <span style={{ fontSize: '0.85rem', color: '#5f6368', fontStyle: 'italic' }}>
                                {sec.description_sec || "Aucune description."}
                              </span>
                            </td>
                            
                            <td style={{ position: 'relative', textAlign: 'center' }}>
                              <span 
                                style={{ cursor: 'pointer', fontSize: '1.2rem', padding: '0 10px', fontWeight: 'bold', color: '#5f6368', display: 'inline-block' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenSecteurMenuId(openSecteurMenuId === idActuel ? null : idActuel);
                                }}
                              >
                                ⋮
                              </span>

                              {openSecteurMenuId === idActuel && (
                                <div className="dropdown-action-menu" style={{
                                  position: 'absolute', right: '40%', top: '30px', backgroundColor: 'var(--bg-card)',
                                  border: '1px solid #dadce0', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                  zIndex: 110, minWidth: '130px', padding: '4px 0'
                                }}>
                                  <button 
                                    type="button"
                                    className="dropdown-action-item" 
                                    style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer', color: '#3c4043' }}
                                    onClick={() => {
                                      const idsInitiaux = Array.isArray(sec.etablissements_ids) && sec.etablissements_ids.length > 0
                                        ? sec.etablissements_ids.map(Number)
                                        : (sec.etablissement_id ? [Number(sec.etablissement_id)] : []);

                                      setSelectedSecteur(sec);
                                      setSecteurModalMode('modifier');
                                      setSecteurEtabsCoches(idsInitiaux);
                                      setShowSecteurModal(true);
                                      setOpenSecteurMenuId(null);
                                    }}
                                  >
                                    ✏️ Modifier
                                  </button>
                                  <button 
                                    type="button"
                                    className="dropdown-action-item btn-item-delete" 
                                    style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer', color: '#d93025' }}
                                    onClick={() => { 
                                      handleSupprimerSecteur(idActuel); 
                                      setOpenSecteurMenuId(null); 
                                    }}
                                  >
                                    🗑️ Supprimer
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMenu === 'liste_filieres' && (
            <div>
              <div className="section-title">Nomenclature des Filières d'Enseignement Technique</div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', gap: '20px' }}>
                <input 
                  type="text" 
                  placeholder="🔍 Rechercher par ID, Filière ou Secteur rattaché..." 
                  className="search-input"
                  style={{ width: '400px', height: '38px', padding: '0 12px', borderRadius: '4px', border: '1px solid #dadce0' }}
                  value={searchFiliere}
                  onChange={(e) => setSearchFiliere(e.target.value)}
                />
                <button 
                  className="btn-action-top" 
                  style={{ height: '38px', padding: '0 16px' }}
                  onClick={() => { setFiliereModalMode('ajouter'); setSelectedFiliere(null); setShowFiliereModal(true); }}
                >
                  ➕ Ajouter une Filière
                </button>
              </div>

              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code Filière</th>
                      <th>Nom de la Filière</th>
                      <th>Secteur Technologique Affilié</th>
                      <th>Description</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(listeFilieres || [])
                      .filter(f => {
                        const nomSecteur = listeSecteurs.find(s => (s.id_secteur || s.id)?.toString() === f.secteur_id?.toString())?.nom_secteur || "";
                        const saisie = searchFiliere.toLowerCase();
                        return `FIL-${f.id_filiere || f.id}`.toLowerCase().includes(saisie) || f.nom_filiere?.toLowerCase().includes(saisie) || nomSecteur.toLowerCase().includes(saisie);
                      })
                      .map((fil, index) => {
                        const idFil = fil.id_filiere || fil.id;
                        const nomSec = listeSecteurs.find(s => (s.id_secteur || s.id)?.toString() === fil.secteur_id?.toString())?.nom_secteur || `${fil.secteur_id}`;

                        return (
                          <tr key={idFil || index}>
                            <td><strong>FIL-{idFil}</strong></td>
                            <td style={{ color: '#002f6c', fontWeight: '600' }}>{fil.nom_filiere}</td>
                            <td style={{ fontWeight: '500', color: '#202124' }}>{nomSec}</td>
                            <td><span style={{ fontSize: '0.85rem', color: '#5f6368', fontStyle: 'italic' }}>{fil.description_fil || "Aucune description."}</span></td>
                            <td style={{ position: 'relative', textAlign: 'center' }}>
                              <span 
                                style={{ cursor: 'pointer', fontSize: '1.2rem', padding: '0 10px', fontWeight: 'bold', color: '#5f6368' }}
                                onClick={(e) => { e.stopPropagation(); setOpenFiliereMenuId(openFiliereMenuId === idFil ? null : idFil); }}
                              >
                                ⋮
                              </span>
                              {openFiliereMenuId === idFil && (
                                <div className="dropdown-action-menu" style={{ position: 'absolute', right: '40%', top: '30px', backgroundColor: 'var(--bg-card)', border: '1px solid #dadce0', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', zIndex: 110, minWidth: '130px', padding: '4px 0' }}>
                                  <button className="dropdown-action-item" style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer', color: '#3c4043' }}
                                    onClick={() => { setSelectedFiliere(fil); setFiliereModalMode('modifier'); setShowFiliereModal(true); setOpenFiliereMenuId(null); }}
                                  >✏️ Modifier</button>
                                  <button className="dropdown-action-item btn-item-delete" style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer', color: '#d93025' }}
                                    onClick={() => { handleSupprimerFiliere(idFil); setOpenFiliereMenuId(null); }}
                                  >🗑️ Supprimer</button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMenu === 'liste_metiers' && (
            <div>
              <div className="section-title">Nomenclature des Métiers d'Enseignement Technique</div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', gap: '20px' }}>
                <input 
                  type="text" 
                  placeholder="🔍 Rechercher par ID, Métier ou Filière affiliée..." 
                  className="search-input"
                  style={{ width: '400px', height: '38px', padding: '0 12px', borderRadius: '4px', border: '1px solid #dadce0' }}
                  value={searchMetier}
                  onChange={(e) => setSearchMetier(e.target.value)}
                />
                <button 
                  className="btn-action-top" 
                  style={{ height: '38px', padding: '0 16px' }}
                  onClick={() => { setMetierModalMode('ajouter'); setSelectedMetier(null); setShowMetierModal(true); }}
                >
                  ➕ Ajouter un Métier
                </button>
              </div>

              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code Métier</th>
                      <th>Nom du Métier</th>
                      <th>Filière Technique Affiliée</th>
                      <th>Description / Débouchés</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(listeMetiers || [])
                      .filter(m => {
                        const nomFiliere = listeFilieres.find(f => (f.id_filiere || f.id)?.toString() === m.filiere_id?.toString())?.nom_filiere || "";
                        const saisie = searchMetier.toLowerCase();
                        return `MET-${m.id_metier || m.id}`.toLowerCase().includes(saisie) || m.nom_metier?.toLowerCase().includes(saisie) || nomFiliere.toLowerCase().includes(saisie);
                      })
                      .map((met, index) => {
                        const idMet = met.id_metier || met.id;
                        const nomFil = listeFilieres.find(f => (f.id_filiere || f.id)?.toString() === met.filiere_id?.toString())?.nom_filiere || `Filière N° ${met.filiere_id}`;

                        return (
                          <tr key={idMet || index}>
                            <td><strong>MET-{idMet}</strong></td>
                            <td style={{ color: '#002f6c', fontWeight: '600' }}>{met.nom_metier}</td>
                            <td style={{ fontWeight: '500', color: '#202124' }}>{nomFil}</td>
                            <td><span style={{ fontSize: '0.85rem', color: '#5f6368', fontStyle: 'italic' }}>{met.description_met || "Aucune description."}</span></td>
                            <td style={{ position: 'relative', textAlign: 'center' }}>
                              <span 
                                style={{ cursor: 'pointer', fontSize: '1.2rem', padding: '0 10px', fontWeight: 'bold', color: '#5f6368' }}
                                onClick={(e) => { e.stopPropagation(); setOpenMetierMenuId(openMetierMenuId === idMet ? null : idMet); }}
                              >
                                ⋮
                              </span>
                              {openMetierMenuId === idMet && (
                                <div className="dropdown-action-menu" style={{ position: 'absolute', right: '40%', top: '30px', backgroundColor: 'var(--bg-card)', border: '1px solid #dadce0', borderRadius: '4px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', zIndex: 110, minWidth: '130px', padding: '4px 0' }}>
                                  <button className="dropdown-action-item" style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer', color: '#3c4043' }}
                                    onClick={() => { setSelectedMetier(met); setMetierModalMode('modifier'); setShowMetierModal(true); setOpenMetierMenuId(null); }}
                                  >✏️ Modifier</button>
                                  <button className="dropdown-action-item btn-item-delete" style={{ width: '100%', border: 'none', background: 'none', padding: '8px 12px', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer', color: '#d93025' }}
                                    onClick={() => { handleSupprimerMetier(idMet); setOpenMetierMenuId(null); }}
                                  >🗑️ Supprimer</button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMenu === 'resultat_etablissement' && (
            <div>
               <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '10px',
                    marginBottom: '18px',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, color: '#002f6c', fontSize: '1.05rem', fontWeight: '700' }}>
                      Toutes les Chefs de centre déjà occupés
                    </h3>
                    <p style={{ margin: '2px 0 0 0', fontSize: '0.82rem', color: '#5f6368' }}>
                      Liste officielle des responsables habilités par établissement ({(chefsCentre || []).length} actif{(chefsCentre || []).length > 1 ? 's' : ''})
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={ouvrirArchiveTousDocuments}
                      style={{
                        backgroundColor: '#118a62',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '10px 16px',
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 2px 5px rgba(17, 138, 98, 0.25)',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#0e7050'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#118a62'; }}
                    >
                      <span>📂 Tous les documents</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (typeof setShowAddChefModal === 'function') {
                          setShowAddChefModal(true);
                        } else if (typeof setShowModalChef === 'function') {
                          setShowModalChef(true);
                        } else {
                          alert("Formulaire d'ajout prêt à être lié à votre modale !");
                        }
                      }}
                      style={{
                        backgroundColor: '#1a73e8',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '10px 16px',
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: '0 2px 5px rgba(26, 115, 232, 0.25)',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#1557b0'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#1a73e8'; }}
                    >
                      <span style={{ fontSize: '1.1rem', lineHeight: '1' }}>+</span>
                      <span>Ajouter un Chef de Centre</span>
                    </button>
                  </div>
                </div>

              {!selectedChefView ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px', marginTop: '15px' }}>               
                    {(chefsCentre || []).map((chef, index) => {
                      const idChefUnique = chef.id_chef ?? chef.id ?? chef.username ?? `carte_chef_${index}`;
                      const isMenuOpen = openCardMenuId === idChefUnique;
                      const initiale = (chef.nom_complet || chef.nom || chef.username || 'C').charAt(0).toUpperCase();

                      const tousLesEtab = typeof etablissements !== 'undefined' ? etablissements : (typeof listeEtablissements !== 'undefined' ? listeEtablissements : []);
                      const idEtabChef = (chef.id_etablissement ?? chef.etablissement_id)?.toString();
                      
                      const etabTrouve = tousLesEtab.find(
                        (et) => (et.id_centre ?? et.id_etablissement ?? et.id)?.toString() === idEtabChef
                      );

                      const nomReelCentre = etabTrouve?.nom_etablissement || chef.nom_etablissement || chef.etablissement || `Centre ${idEtabChef || ''}`;

                    return (
                      <div 
                        key={idChefUnique} 
                        style={{ 
                          backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid #dadce0', 
                          overflow: 'visible', position: 'relative', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' 
                        }}
                      >
                        <div style={{ backgroundColor: '#e8eff7', height: '105px', borderRadius: '8px 8px 0 0', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenCardMenuId(isMenuOpen ? null : idChefUnique);
                            }}
                            style={{
                              position: 'absolute', top: '12px', left: '12px',
                              background: isMenuOpen ? '#002f6c' : 'transparent',
                              color: isMenuOpen ? '#ffffff' : '#1f1f1f',
                              border: 'none', borderRadius: '4px', width: '30px', height: '30px',
                              fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}
                            title="Options du Chef de Centre"
                          >
                            ☰
                          </button>

                          {isMenuOpen && (
                            <div style={{
                              position: 'absolute', top: '45px', left: '12px', zIndex: 50,
                              backgroundColor: 'var(--bg-card)', border: '1px solid #dadce0', borderRadius: '6px',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.15)', width: '195px', overflow: 'hidden'
                            }}>
                              <div
                                onClick={() => ouvrirInterfaceChef(chef, 'profil')}
                                style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#202124', cursor: 'pointer', borderBottom: '1px solid #f1f3f4', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                              >
                                <span>👤</span> Profil complet
                              </div>

                              <div
                                onClick={() => ouvrirInterfaceChef(chef, 'documents')}
                                style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#202124', cursor: 'pointer', borderBottom: '1px solid #f1f3f4', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                              >
                                <span>📂</span> Liste des documents
                              </div>

                              <div
                                onClick={() => ouvrirInterfaceChef(chef, 'parametres')}
                                style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#202124', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                              >
                                <span>⚙️</span> Paramètres
                              </div>
                            </div>
                          )}

                          {(() => {
                            const idEtabStr = (chef.id_etablissement ?? chef.etablissement_id)?.toString() || '';
                            const totalDocs = chef.nb_documents_envoyes ?? chef.nb_apprenants_envoyes ?? 0;
                            const dejaVus = docsConsultesParEtab[idEtabStr] || 0;
                            const nonLus = Math.max(totalDocs - dejaVus, 0);
                            const aNouvelleNotif = nonLus > 0;

                            return (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (totalDocs > 0) {
                                    marquerDocumentsCommeLus(chef);
                                    ouvrirInterfaceChef(chef, 'documents');
                                  } else {
                                    alert(`⏳ Aucun document n'a encore été transmis par ${chef.nom_chefcentre} pour cet établissement.`);
                                  }
                                }}
                                title={
                                  aNouvelleNotif
                                    ? `🔔 ${nonLus} nouveau(x) document(s) reçu(s). Cliquez pour consulter.`
                                    : totalDocs > 0
                                    ? `📁 ${totalDocs} document(s) déjà consulté(s). Cliquez pour rouvrir.`
                                    : "🔕 Aucun document transmis"
                                }
                                style={{
                                  position: 'absolute',
                                  top: '12px',
                                  right: '12px',
                                  backgroundColor: aNouvelleNotif ? '#ffffff' : 'transparent',
                                  border: aNouvelleNotif ? '1px solid #d2e3fc' : 'none',
                                  borderRadius: '50%',
                                  width: '32px',
                                  height: '32px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  boxShadow: aNouvelleNotif ? '0 2px 5px rgba(26, 115, 232, 0.2)' : 'none',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  width="17"
                                  height="17"
                                  stroke={aNouvelleNotif ? '#1a73e8' : '#80868b'}
                                  strokeWidth="2.2"
                                  fill={aNouvelleNotif ? '#e8f0fe' : 'none'}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                </svg>

                                {aNouvelleNotif && (
                                  <span
                                    style={{
                                      position: 'absolute',
                                      top: '-4px',
                                      right: '-4px',
                                      backgroundColor: '#ea4335',
                                      color: '#ffffff',
                                      fontSize: '0.65rem',
                                      fontWeight: 'bold',
                                      minWidth: '16px',
                                      height: '16px',
                                      borderRadius: '10px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      padding: '0 4px',
                                      border: '1.5px solid #ffffff'
                                    }}
                                  >
                                    {nonLus}
                                  </span>
                                )}
                              </button>
                            );
                          })()}




                          <div style={{ position: 'relative', width: '54px', height: '54px' }}>
                            <div style={{ 
                              width: '54px', 
                              height: '54px', 
                              borderRadius: '50%', 
                              backgroundColor: '#9ab9e8', 
                              color: '#ffffff', 
                              fontSize: '1.3rem', 
                              fontWeight: 'bold', 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center' 
                            }}>
                              {initiale}
                            </div>

                            <span
                              title={chef.est_connecte ? " Compte activé et connecté sur le Chef de Centre" : " Pas encore connecté / Non activé"}
                              style={{
                                position: 'absolute',
                                bottom: '1px',
                                right: '1px',
                                width: '13px',
                                height: '13px',
                                borderRadius: '50%',
                                backgroundColor: chef.est_connecte ? '#22c55e' : '#ffffff',
                                border: '2px solid #ffffff',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.25)'
                              }}
                            />
                          </div>

                        </div>

                        <div style={{ padding: '16px', textAlign: 'center' }}>
                          <div style={{ fontWeight: '700', color: '#202124', fontSize: '0.95rem', textTransform: 'uppercase' }}>
                            {chef.nom_complet || chef.nom || chef.username || 'Responsable'}
                          </div>
                          <div style={{ color: '#5f6368', fontSize: '0.85rem', marginTop: '2px' }}>
                            {chef.prenom || chef.email || ''}
                          </div>
                          <div style={{ marginTop: '12px', display: 'inline-block', backgroundColor: '#f1f3f4', padding: '4px 10px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: '600', color: '#3c4043' }}>
                            🏛️  {nomReelCentre}
                          </div>

                          {(() => {
                            const cleStatut = (chef.id_chefcentre ?? chef.id ?? chef.username)?.toString();
                            const statutEnvoi = statutsEnvoiChefs[cleStatut] || { email: false, whatsapp: false };

                            let texteLegende = "Aucun accès envoyé";
                            let couleurFond = "#fef7e0";
                            let couleurTexte = "#b06000";
                            let couleurBordure = "#fde293";
                            let iconeLegende = "⏳";

                            if (statutEnvoi.email && statutEnvoi.whatsapp) {
                              texteLegende = "Accès envoyé (E-mail & WhatsApp)";
                              couleurFond = "#e6f4ea";
                              couleurTexte = "#137333";
                              couleurBordure = "#ceead6";
                              iconeLegende = "✅";
                            } else if (statutEnvoi.email) {
                              texteLegende = "Accès envoyé sur Email";
                              couleurFond = "#e8f0fe";
                              couleurTexte = "#1a73e8";
                              couleurBordure = "#d2e3fc";
                              iconeLegende = "✉️";
                            } else if (statutEnvoi.whatsapp) {
                              texteLegende = "Accès envoyé sur WhatsApp";
                              couleurFond = "#e6f4ea";
                              couleurTexte = "#137333";
                              couleurBordure = "#ceead6";
                              iconeLegende = "💬";
                            }

                            return (
                              <div style={{ marginTop: '10px' }}>
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  backgroundColor: couleurFond,
                                  color: couleurTexte,
                                  border: `1px solid ${couleurBordure}`,
                                  padding: '3px 10px',
                                  borderRadius: '12px',
                                  fontSize: '0.73rem',
                                  fontWeight: '600'
                                }}>
                                  <span>{iconeLegende}</span>
                                  <span>{texteLegende}</span>
                                </span>
                              </div>
                            );
                          })()}


                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid #dadce0', padding: '24px', marginTop: '15px' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e0e0e0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedChefView(null)}
                        style={{ padding: '8px 14px', backgroundColor: '#f1f3f4', border: '1px solid #dadce0', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', color: '#333' }}
                      >
                        ← 
                      </button>
                      <div>
                        <h3 style={{ margin: 0, color: '#002f6c', fontSize: '1.1rem' }}>
                          {selectedChefView.chef.nom} {selectedChefView.chef.prenom}
                        </h3>
                        <span style={{ fontSize: '0.82rem', color: '#5f6368' }}>
                           {selectedChefView.chef.nom_etablissement || 'Établissement'} • Identifiant : <strong>{selectedChefView.chef.username}</strong>
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedChefView({ ...selectedChefView, tab: 'profil' })}
                        style={{
                          padding: '8px 14px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem',
                          backgroundColor: selectedChefView.tab === 'profil' ? '#1a73e8' : '#f1f3f4',
                          color: selectedChefView.tab === 'profil' ? '#ffffff' : '#333'
                        }}
                      >
                        👤 Profil
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedChefView({ ...selectedChefView, tab: 'documents' })}
                        style={{
                          padding: '8px 14px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem',
                          backgroundColor: selectedChefView.tab === 'documents' ? '#1a73e8' : '#f1f3f4',
                          color: selectedChefView.tab === 'documents' ? '#ffffff' : '#333'
                        }}
                      >
                        📋 Liste des documents
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedChefView({ ...selectedChefView, tab: 'parametres' })}
                        style={{
                          padding: '8px 14px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem',
                          backgroundColor: selectedChefView.tab === 'parametres' ? '#1a73e8' : '#f1f3f4',
                          color: selectedChefView.tab === 'parametres' ? '#ffffff' : '#333'
                        }}
                      >
                        ⚙️ Paramètres
                      </button>
                    </div>
                  </div>

                    {selectedChefView.tab === 'profil' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                        <form onSubmit={handleUpdateChefDetails} style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                          <h4 style={{ margin: '0 0 16px 0', color: '#002f6c' }}>Renseignements du Responsable</h4>
                          
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                            
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Nom</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <input 
                                  type="text" 
                                  value={chefEditForm.nom} 
                                  readOnly={!editingChefFields.nom}
                                  onChange={(e) => setChefEditForm({ ...chefEditForm, nom: e.target.value })} 
                                  style={{ 
                                    flex: 1, padding: '8px', borderRadius: '4px', boxSizing: 'border-box',
                                    border: editingChefFields.nom ? '1px solid #1a73e8' : '1px solid #ccc',
                                    backgroundColor: editingChefFields.nom ? '#ffffff' : '#eef1f5',
                                    color: '#202124', fontWeight: '500'
                                  }} 
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingChefFields({ ...editingChefFields, nom: !editingChefFields.nom })}
                                  title="Modifier le nom"
                                  style={{
                                    padding: '7px 10px', borderRadius: '4px', cursor: 'pointer',
                                    border: '1px solid #dadce0',
                                    backgroundColor: editingChefFields.nom ? '#e8f0fe' : '#ffffff'
                                  }}
                                >
                                  ✏️
                                </button>
                              </div>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Prénom</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <input 
                                  type="text" 
                                  value={chefEditForm.prenom} 
                                  readOnly={!editingChefFields.prenom}
                                  onChange={(e) => setChefEditForm({ ...chefEditForm, prenom: e.target.value })} 
                                  style={{ 
                                    flex: 1, padding: '8px', borderRadius: '4px', boxSizing: 'border-box',
                                    border: editingChefFields.prenom ? '1px solid #1a73e8' : '1px solid #ccc',
                                    backgroundColor: editingChefFields.prenom ? '#ffffff' : '#eef1f5',
                                    color: '#202124', fontWeight: '500'
                                  }} 
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingChefFields({ ...editingChefFields, prenom: !editingChefFields.prenom })}
                                  title="Modifier le prénom"
                                  style={{
                                    padding: '7px 10px', borderRadius: '4px', cursor: 'pointer',
                                    border: '1px solid #dadce0',
                                    backgroundColor: editingChefFields.prenom ? '#e8f0fe' : '#ffffff'
                                  }}
                                >
                                  ✏️
                                </button>
                              </div>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Adresse E-mail</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <input 
                                  type="email" 
                                  value={chefEditForm.email} 
                                  readOnly={!editingChefFields.email}
                                  onChange={(e) => setChefEditForm({ ...chefEditForm, email: e.target.value })} 
                                  style={{ 
                                    flex: 1, padding: '8px', borderRadius: '4px', boxSizing: 'border-box',
                                    border: editingChefFields.email ? '1px solid #1a73e8' : '1px solid #ccc',
                                    backgroundColor: editingChefFields.email ? '#ffffff' : '#eef1f5',
                                    color: '#202124', fontWeight: '500'
                                  }} 
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingChefFields({ ...editingChefFields, email: !editingChefFields.email })}
                                  title="Modifier l'e-mail"
                                  style={{
                                    padding: '7px 10px', borderRadius: '4px', cursor: 'pointer',
                                    border: '1px solid #dadce0',
                                    backgroundColor: editingChefFields.email ? '#e8f0fe' : '#ffffff'
                                  }}
                                >
                                  ✏️
                                </button>
                              </div>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Téléphone / WhatsApp</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <input 
                                  type="text" 
                                  value={chefEditForm.telephone} 
                                  readOnly={!editingChefFields.telephone}
                                  onChange={(e) => setChefEditForm({ ...chefEditForm, telephone: e.target.value })} 
                                  style={{ 
                                    flex: 1, padding: '8px', borderRadius: '4px', boxSizing: 'border-box',
                                    border: editingChefFields.telephone ? '1px solid #1a73e8' : '1px solid #ccc',
                                    backgroundColor: editingChefFields.telephone ? '#ffffff' : '#eef1f5',
                                    color: '#202124', fontWeight: '500'
                                  }} 
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditingChefFields({ ...editingChefFields, telephone: !editingChefFields.telephone })}
                                  title="Modifier le numéro"
                                  style={{
                                    padding: '7px 10px', borderRadius: '4px', cursor: 'pointer',
                                    border: '1px solid #dadce0',
                                    backgroundColor: editingChefFields.telephone ? '#e8f0fe' : '#ffffff'
                                  }}
                                >
                                  ✏️
                                </button>
                              </div>
                            </div>

                          </div>

                          <button 
                            type="submit" 
                            style={{ marginTop: '18px', backgroundColor: '#002f6c', color: '#fff', border: 'none', borderRadius: '4px', padding: '10px 18px', fontWeight: 'bold', cursor: 'pointer' }}
                          >
                            💾 Enregistrer les modifications
                          </button>
                        </form>
                        <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '6px', border: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ margin: '0 0 8px 0', color: '#002f6c' }}>Actions Rapides</h4>
                          
                           <button
                              type="button"
                              onClick={async () => {
                                const emailDest = (chefEditForm.email || selectedChefView.chef.mail_chefcentre || '').trim();
                                const nomDest = `${chefEditForm.nom || selectedChefView.chef.nom_chefcentre || ''} ${chefEditForm.prenom || selectedChefView.chef.prenom_chefcentre || ''}`.trim();
                                const userDest = chefEditForm.username || selectedChefView.chef.username || '';

                                if (!emailDest) {
                                  alert("⚠️ Aucune adresse e-mail renseignée pour ce responsable.");
                                  return;
                                }

                                try {
                                  await API.post('/chefs-centre/envoyer-acces-email', {
                                    destinataire: emailDest,
                                    nom_complet: nomDest,
                                    username: userDest
                                  });
                                  marquerAccesEnvoye(selectedChefView.chef, 'email');
      
                                  alert(`✅ E-mail d'accès envoyé automatiquement à ${emailDest} !`);
                                } catch (err) {
                                  alert(err.response?.data?.detail || "❌ Erreur lors de l'envoi automatique de l'e-mail.");
                                }
                              }}
                              style={{
                                backgroundColor: '#1a73e8', color: '#ffffff', border: 'none', borderRadius: '4px',
                                padding: '10px', fontWeight: 'bold', cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', gap: '8px'
                              }}
                            >
                              <span>✉️</span> Envoyer ses accès par E-mail
                           </button>

                           <button
                              type="button"
                              onClick={async () => {
                                const userACopier = chefEditForm.username || selectedChefView.chef.username || '';
                                if (!userACopier) {
                                  alert("⚠️ Aucun identifiant disponible.");
                                  return;
                                }
                                try {
                                  await navigator.clipboard.writeText(userACopier);
                                  alert(`📋 Identifiant "${userACopier}" copié dans le presse-papiers !`);
                                } catch (err) {
                                  const tempInput = document.createElement('input');
                                  tempInput.value = userACopier;
                                  document.body.appendChild(tempInput);
                                  tempInput.select();
                                  document.execCommand('copy');
                                  document.body.removeChild(tempInput);
                                  alert(`📋 Identifiant "${userACopier}" copié !`);
                                }
                              }}
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: '#333333',
                                border: '1px solid #ccc',
                                borderRadius: '4px',
                                padding: '10px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f3f4'; }}
                              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                            >
                              <span>📋</span> Copier son identifiant docs
                           </button>

                           <button
                              type="button"
                              onClick={() => setSelectedChefView(null)}
                              style={{ padding: '8px 14px', backgroundColor: '#dadce0', border: '1px solid #dadce0', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', color: '#333' }}
                            >
                              <span> ← </span> Fermer ce Chef de Centre 
                           </button>

                           <button
                              type="button"
                              onClick={async () => {
                                const idChef = selectedChefView.chef.id_chefcentre ?? selectedChefView.chef.id;
                                const nomComplet = `${chefEditForm.nom || selectedChefView.chef.nom_chefcentre || ''} ${chefEditForm.prenom || selectedChefView.chef.prenom_chefcentre || ''}`.trim();

                                if (!(await window.confirmModal(`⚠️ ATTENTION : Voulez-vous vraiment révoquer et supprimer définitivement ${nomComplet} ?\n\nSon accès au portail terrain sera immédiatement coupé.`))) {
                                  return;
                                }

                                try {
                                  await API.delete(`/chefs-centre/${idChef}`);
                                  alert(`✅ Le responsable ${nomComplet} a été révoqué avec succès.`);
                                  
                                  setSelectedChefView(null);
                                  if (typeof chargerChefsCentre === 'function') {
                                    await chargerChefsCentre();
                                  }
                                } catch (err) {
                                  console.error("Erreur lors de la révocation :", err);
                                  alert(err.response?.data?.detail || "❌ Impossible de révoquer ce chef de centre sur le serveur.");
                                }
                              }}
                              style={{
                                backgroundColor: '#fce8e6',
                                color: '#c5221f',
                                border: '1px solid #fad2cf',
                                borderRadius: '4px',
                                padding: '10px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                marginTop: 'auto',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'background-color 0.2s'
                              }}
                              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fad2cf'; }}
                              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#fce8e6'; }}
                            >
                              <span>🗑️</span> Révoquer ce Chef de Centre
                           </button>

                           

                        </div>
                      </div>
                    )}

                  {selectedChefView.tab === 'documents' && (() => {
                    const baseUrlServeur = API.defaults.baseURL.replace('/api', '');

                    return (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <div>
                            <h4 style={{ margin: 0, color: '#002f6c' }}>
                              📂 Documents transmis par {selectedChefView.chef.nom_chefcentre} ({documentsChef.length})
                            </h4>
                            <p style={{ margin: '3px 0 0 0', fontSize: '0.8rem', color: '#5f6368' }}>
                              Fichiers officiels reçus depuis le terrain (Excel, Word, PDF)
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => chargerDocumentsDuChef(selectedChefView.chef.id_etablissement)}
                            style={{ padding: '7px 12px', backgroundColor: '#f1f3f4', border: '1px solid #dadce0', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '0.82rem' }}
                          >
                            🔄 Actualiser
                          </button>
                        </div>

                        {loadingDocsChef ? (
                          <div style={{ textAlign: 'center', padding: '30px', color: '#5f6368' }}>Chargement des documents...</div>
                        ) : (
                          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr>
                                <th style={{ width: '110px' }}>Format</th>
                                <th>Nom du fichier</th>
                                <th style={{ width: '180px' }}>Date de transmission</th>
                                <th style={{ width: '160px', textAlign: 'center' }}>Statut</th>
                                <th style={{ width: '160px', textAlign: 'center' }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {documentsChef.length === 0 ? (
                                <tr>
                                  <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#70757a', fontStyle: 'italic' }}>
                                    📭 Aucun document (Excel, Word ou PDF) n'a encore été envoyé par ce chef de centre.
                                  </td>
                                </tr>
                              ) : (
                                documentsChef.map((doc) => {
                                  const estExcel = ['XLSX', 'XLS'].includes(doc.type_fichier);
                                  const estPdf = doc.type_fichier === 'PDF';
                                  const badgeBg = estExcel ? '#e6f4ea' : (estPdf ? '#fce8e6' : '#e8f0fe');
                                  const badgeColor = estExcel ? '#137333' : (estPdf ? '#c5221f' : '#1a73e8');
                                  const iconeDoc = estExcel ? '📊' : (estPdf ? '📕' : '📘');
                                  const estTelecharge = Boolean(docsTelecharges[doc.id_document?.toString()]);

                                  return (
                                    <tr key={doc.id_document}>
                                      <td>
                                        <span style={{
                                          padding: '4px 8px',
                                          borderRadius: '4px',
                                          fontSize: '0.75rem',
                                          fontWeight: 'bold',
                                          backgroundColor: badgeBg,
                                          color: badgeColor,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: '4px'
                                        }}>
                                          <span>{iconeDoc}</span> {doc.type_fichier}
                                        </span>
                                      </td>
                                      <td><strong>{doc.nom_fichier}</strong></td>
                                      <td style={{ fontSize: '0.85rem', color: '#5f6368' }}>
                                        {new Date(doc.date_envoi).toLocaleString('fr-FR', {
                                          day: '2-digit', month: '2-digit', year: 'numeric',
                                          hour: '2-digit', minute: '2-digit'
                                        })}
                                      </td>
                                      <td style={{ textAlign: 'center' }}>
                                        {estTelecharge ? (
                                          <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600',
                                            backgroundColor: '#e6f4ea',
                                            color: '#137333',
                                            border: '1px solid #ceead6'
                                          }}>
                                            ✅ Déjà téléchargé
                                          </span>
                                        ) : (
                                          <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600',
                                            backgroundColor: '#f1f3f4',
                                            color: '#5f6368',
                                            border: '1px solid #dadce0'
                                          }}>
                                            ⏳ Non téléchargé
                                          </span>
                                        )}
                                      </td>
                                      <td style={{ textAlign: 'center' }}>
                                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                          
                                          <button
                                            type="button"
                                            title={`Télécharger ${doc.nom_fichier}`}
                                            onClick={async () => {
                                              try {
                                                const response = await API.get(`/chefs-centre/telecharger-document/${doc.id_document}`, {
                                                  responseType: 'blob'
                                                });

                                                const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
                                                const lienTelechargement = document.createElement('a');
                                                lienTelechargement.href = blobUrl;
                                                lienTelechargement.setAttribute('download', doc.nom_fichier);
                                                document.body.appendChild(lienTelechargement);
                                                lienTelechargement.click();
                                                
                                                lienTelechargement.remove();
                                                window.URL.revokeObjectURL(blobUrl);

                                                marquerDocTelecharge(doc.id_document);
                                              } catch (err) {
                                                console.error("Erreur de téléchargement :", err);
                                                alert("❌ Impossible de télécharger ce fichier.");
                                              }
                                            }}
                                            style={{
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              width: '34px',
                                              height: '34px',
                                              backgroundColor: '#002f6c',
                                              color: '#ffffff',
                                              border: 'none',
                                              borderRadius: '6px',
                                              cursor: 'pointer',
                                              transition: 'background-color 0.2s'
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#1a73e8'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#002f6c'; }}
                                          >
                                            <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                              <polyline points="7 10 12 15 17 10"></polyline>
                                              <line x1="12" y1="15" x2="12" y2="3"></line>
                                            </svg>
                                          </button>

                                          <button
                                            type="button"
                                            title={`Supprimer définitivement ${doc.nom_fichier}`}
                                            onClick={async () => {
                                              if (!(await window.confirmModal(`🗑️ Voulez-vous vraiment supprimer définitivement le document "${doc.nom_fichier}" ?`))) {
                                                return;
                                              }

                                              try {
                                                await API.delete(`/chefs-centre/supprimer-document/${doc.id_document}`);
                                                
                                                setDocumentsChef((prev) => prev.filter((item) => item.id_document !== doc.id_document));
                                                
                                                if (typeof chargerChefsCentre === 'function') {
                                                  chargerChefsCentre();
                                                }
                                              } catch (err) {
                                                console.error("Erreur lors de la suppression :", err);
                                                alert(err.response?.data?.detail || "❌ Erreur lors de la suppression du document.");
                                              }
                                            }}
                                            style={{
                                              display: 'inline-flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              width: '34px',
                                              height: '34px',
                                              backgroundColor: '#fce8e6',
                                              color: '#c5221f',
                                              border: '1px solid #fad2cf',
                                              borderRadius: '6px',
                                              cursor: 'pointer',
                                              transition: 'background-color 0.2s'
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#fad2cf'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#fce8e6'; }}
                                          >
                                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                              <polyline points="3 6 5 6 21 6"></polyline>
                                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                              <line x1="10" y1="11" x2="10" y2="17"></line>
                                              <line x1="14" y1="11" x2="14" y2="17"></line>
                                            </svg>
                                          </button>

                                        </div>
                                      </td>

                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        )}
                      </div>
                    );
                  })()}


                  {selectedChefView.tab === 'parametres' && (
                    <div style={{ maxWidth: '550px', backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                      <h4 style={{ margin: '0 0 14px 0', color: '#002f6c' }}>⚙️ Paramètres d'Accès & Permissions du Centre</h4>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', marginBottom: '4px' }}>Identifiant de connexion officiel (Username)</label>
                          <input
                            type="text"
                            value={chefEditForm.username}
                            onChange={(e) => setChefEditForm({ ...chefEditForm, username: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', fontWeight: 'bold' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', marginBottom: '4px' }}>État du compte sur le terrain</label>
                          <select
                            value={chefEditForm.statut}
                            onChange={(e) => setChefEditForm({ ...chefEditForm, statut: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'var(--bg-card)' }}
                          >
                            <option value="ACTIF">🟢 ACTIF (Autorisé à transmettre les fiches et notes)</option>
                            <option value="SUSPENDU">🔴 SUSPENDU (Accès bloqué temporairement)</option>
                          </select>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                          <button
                            type="button"
                            onClick={handleUpdateChefDetails}
                            style={{ backgroundColor: '#002f6c', color: '#fff', border: 'none', borderRadius: '4px', padding: '10px 16px', fontWeight: 'bold', cursor: 'pointer' }}
                          >
                            ✅ Appliquer les paramètres
                          </button>
                        </div>

                      </div>

                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {activeMenu === 'tous_les_documents' && (() => {
            const listeEtabsUniques = [...new Set(tousDocsArchives.map((d) => d.nom_etablissement).filter(Boolean))].sort();
            const listeSessionsUniques = [...new Set(tousDocsArchives.map((d) => d.session).filter(Boolean))].sort((a, b) => b.localeCompare(a));
            const listeTypesUniques = [...new Set(tousDocsArchives.map((d) => d.categorie).filter(Boolean))].sort();

            const docsFiltres = tousDocsArchives.filter((d) => {
              const matchEtab = filtreDocEtab === 'Tous' || d.nom_etablissement === filtreDocEtab;
              const matchSess = filtreDocSession === 'Tous' || String(d.session) === String(filtreDocSession);
              const matchType = filtreDocType === 'Tous' || d.categorie === filtreDocType;
              return matchEtab && matchSess && matchType;
            });

            const baseUrlServeur = (API.defaults?.baseURL || 'http://127.0.0.1:8000').replace(/\/api\/?$/, '');

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    backgroundColor: 'var(--bg-card)',
                    padding: '16px 20px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#118a62' }}>
                      📂 Tous les Documents des Centres ({docsFiltres.length} document(s))
                    </h2>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: 'var(--text-secondary, #64748b)' }}>
                      Archives permanentes classées par Établissement, Session et Type de document (conservées même après révocation d’un chef de centre).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveMenu('resultat_etablissement')}
                    style={{
                      backgroundColor: '#002f6c',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 16px',
                      fontWeight: '700',
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    ← 
                  </button>
                </div>

                <div
                  className="search-filter-bar"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    padding: '16px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '14px',
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '6px' }}>
                      🏫 Par Établissement :
                    </label>
                    <select
                      value={filtreDocEtab}
                      onChange={(e) => setFiltreDocEtab(e.target.value)}
                      style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-card)' }}
                    >
                      <option value="Tous">Tous les établissements ({listeEtabsUniques.length})</option>
                      {listeEtabsUniques.map((et) => (
                        <option key={et} value={et}>{et}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '6px' }}>
                      📅 Par Session :
                    </label>
                    <select
                      value={filtreDocSession}
                      onChange={(e) => setFiltreDocSession(e.target.value)}
                      style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-card)' }}
                    >
                      <option value="Tous">Toutes les sessions</option>
                      {listeSessionsUniques.map((sess) => (
                        <option key={sess} value={sess}>Session {sess}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '6px' }}>
                      📑 Par Type de document :
                    </label>
                    <select
                      value={filtreDocType}
                      onChange={(e) => setFiltreDocType(e.target.value)}
                      style={{ width: '100%', padding: '9px', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-card)' }}
                    >
                      <option value="Tous">Tous les types</option>
                      {listeTypesUniques.map((tp) => (
                        <option key={tp} value={tp}>{tp}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div
                  className="data-table-container"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    padding: '12px',
                  }}
                >
                  {loadingDocsArchives ? (
                    <p style={{ textAlign: 'center', padding: '30px' }}>⏳ Chargement des archives en cours...</p>
                  ) : docsFiltres.length === 0 ? (
                    <p style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary, #64748b)' }}>
                      Aucun document trouvé pour ces critères.
                    </p>
                  ) : (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Établissement</th>
                          <th>Session</th>
                          <th>Type</th>
                          <th>Nom du fichier</th>
                          <th>Expéditeur</th>
                          <th>Date d’envoi</th>
                          <th style={{ textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {docsFiltres.map((doc) => (
                          <tr key={doc.id_document}>
                            <td style={{ fontWeight: '700', fontSize: '0.84rem' }}>{doc.nom_etablissement}</td>
                            <td>
                              <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '3px 10px', borderRadius: '12px', fontWeight: '700', fontSize: '0.78rem' }}>
                                {doc.session}
                              </span>
                            </td>
                            <td style={{ fontWeight: '600', fontSize: '0.82rem' }}>{doc.categorie}</td>
                            <td style={{ fontSize: '0.82rem' }}>{doc.nom_fichier}</td>
                            <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #64748b)' }}>{doc.chef_username}</td>
                            <td style={{ fontSize: '0.8rem' }}>{doc.date_envoi || '—'}</td>
                            <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <button
                                  type="button"
                                  onClick={() => handleTelechargerDocumentDirect(doc)}
                                  title={`Télécharger ${doc.nom_fichier} sur votre PC`}
                                  style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: '#0b2c59',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 4px rgba(11, 44, 89, 0.25)',
                                    transition: 'transform 0.15s ease, background-color 0.2s ease, box-shadow 0.2s ease',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#164587';
                                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                                    e.currentTarget.style.boxShadow = '0 4px 10px rgba(11, 44, 89, 0.35)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#0b2c59';
                                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(11, 44, 89, 0.25)';
                                  }}
                                >
                                  <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                  </svg>
                                </button>


                                <button
                                  type="button"
                                  onClick={() => handleSupprimerDocumentArchive(doc)}
                                  title={`Supprimer ${doc.nom_fichier}`}
                                  style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: '#dc2626',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 4px rgba(220, 38, 38, 0.25)',
                                    transition: 'transform 0.15s ease, background-color 0.2s ease, box-shadow 0.2s ease',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#b91c1c';
                                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
                                    e.currentTarget.style.boxShadow = '0 4px 10px rgba(220, 38, 38, 0.35)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#dc2626';
                                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(220, 38, 38, 0.25)';
                                  }}
                                >
                                  <svg
                                    width="17"
                                    height="17"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                    <path d="M10 11v6" />
                                    <path d="M14 11v6" />
                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                  </svg>
                                </button>
                              </div>
                            </td>

                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            );
          })()}


          {activeMenu === 'historique' && (
            <div style={{ backgroundColor: 'var(--bg-card)', padding: '25px', borderRadius: '8px', border: '1px solid #dadce0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#002f6c' }}>🕒 Journal d'Audit & Historique des Événements</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#5f6368' }}>
                    Conservation réglementaire : purge automatique des entrées de plus de 3 mois (90 jours).
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {selectedHistoriqueIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleSupprimerHistoriqueSelection}
                      style={{
                        padding: '8px 14px',
                        backgroundColor: '#c5221f',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 4px rgba(197, 34, 31, 0.2)'
                      }}
                    >
                      🗑️ Supprimer ({selectedHistoriqueIds.length})
                    </button>
                  )}

                  <button 
                    type="button" 
                    onClick={() => {
                      setSelectedHistoriqueIds([]);
                      chargerHistorique();
                    }}
                    style={{ padding: '8px 14px', backgroundColor: '#f1f3f4', border: '1px solid #dadce0', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}
                  >
                    🔄 Actualiser
                  </button>
                </div>
              </div>

              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={listeHistorique.length > 0 && selectedHistoriqueIds.length === listeHistorique.length}
                        onChange={handleSelectAllHistorique}
                        style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                        title="Tout sélectionner"
                      />
                    </th>
                    <th style={{ width: '180px' }}>Date & Heure</th>
                    <th>Acteur / Utilisateur</th>
                    <th>Profil</th>
                    <th>Action effectuée</th>
                    <th>Détails de l'opération</th>
                  </tr>
                </thead>
                <tbody>
                  {listeHistorique.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#70757a', fontStyle: 'italic' }}>
                        📭 Aucun événement enregistré dans le journal d'audit.
                      </td>
                    </tr>
                  ) : (
                    listeHistorique.map((item) => {
                      const isChecked = selectedHistoriqueIds.includes(item.id_historique);
                      return (
                        <tr 
                          key={item.id_historique}
                          style={{ backgroundColor: isChecked ? '#fce8e6' : 'transparent', transition: 'background-color 0.15s' }}
                        >
                          <td style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleSelectHistorique(item.id_historique)}
                              style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                            />
                          </td>
                          <td style={{ fontSize: '0.85rem', color: '#3c4043', fontWeight: '500' }}>
                            {new Date(item.date_evenement).toLocaleString('fr-FR', {
                              day: '2-digit', month: '2-digit', year: 'numeric',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </td>
                          <td><strong>{item.acteur}</strong></td>
                          <td>
                            <span style={{
                              padding: '3px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              backgroundColor: item.role_acteur === 'ADMIN_DRETFP' ? '#e8f0fe' : '#e6f4ea',
                              color: item.role_acteur === 'ADMIN_DRETFP' ? '#1a73e8' : '#137333'
                            }}>
                              {item.role_acteur === 'ADMIN_DRETFP' ? 'Bureau Admin' : 'Chef Terrain'}
                            </span>
                          </td>
                          <td style={{ fontWeight: '600', color: '#202124' }}>{item.action_effectuee}</td>
                          <td style={{ fontSize: '0.85rem', color: '#5f6368' }}>{item.details || '-'}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeMenu === 'parametres' && (
            <div style={{ backgroundColor: '#f8f9fa', padding: '24px', borderRadius: '8px', border: '1px solid #dadce0', fontFamily: "'Segoe UI', Roboto, sans-serif" }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e0e0e0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#002f6c', fontSize: '1.2rem' }}>⚙️ Paramètres Généraux du Système</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#5f6368' }}>
                    Configuration institutionnelle, règles d'examens, sécurité et maintenance — DRETFP Amoron'i Mania
                  </p>
                </div>
                
              </div>

              <form onSubmit={handleSaveParametres}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  
                  <div style={{ backgroundColor: 'var(--bg-card)', padding: '18px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                    <h4 style={{ margin: '0 0 14px 0', color: '#002f6c', fontSize: '0.95rem', borderBottom: '1px solid #f1f3f4', paddingBottom: '8px' }}>
                      🏛️ 1. Identité & Signataire des Titres
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Intitulé de la Direction</label>
                        <input
                          type="text"
                          value={parametresSysteme.nomDirection}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, nomDirection: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Adresse du Bureau Central</label>
                        <input
                          type="text"
                          value={parametresSysteme.adresseBureau}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, adresseBureau: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Nom & Titre du Signataire (PDF Attestations)</label>
                        <input
                          type="text"
                          value={parametresSysteme.nomSignataire}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, nomSignataire: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--bg-card)', padding: '18px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                    <h4 style={{ margin: '0 0 14px 0', color: '#002f6c', fontSize: '0.95rem', borderBottom: '1px solid #f1f3f4', paddingBottom: '8px' }}>
                      📅 2. Session Active & Contrôle des Portails
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Année / Session d'Examen en cours</label>
                        <select
                          value={parametresSysteme.sessionActive}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, sessionActive: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        >
                          <option value="2025">Session 2025</option>
                          <option value="2026">Session 2026</option>
                          <option value="2027">Session 2027</option>
                        </select>
                      </div>

                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.85rem', marginTop: '6px' }}>
                        <input
                          type="checkbox"
                          checked={parametresSysteme.portailDemandesOuvert}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, portailDemandesOuvert: e.target.checked })}
                          style={{ width: '16px', height: '16px' }}
                        />
                        <span>Autoriser les nouvelles demandes de diplômes en ligne (Public)</span>
                      </label>

                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>
                        <input
                          type="checkbox"
                          checked={parametresSysteme.saisieTerrainOuverte}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, saisieTerrainOuverte: e.target.checked })}
                          style={{ width: '16px', height: '16px' }}
                        />
                        <span>Autoriser la transmission des notes par les Chefs de Centre</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--bg-card)', padding: '18px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                    <h4 style={{ margin: '0 0 14px 0', color: '#002f6c', fontSize: '0.95rem', borderBottom: '1px solid #f1f3f4', paddingBottom: '8px' }}>
                      🎓 3. Règles de Délibération & Mentions (/20)
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Seuil d'Admission</label>
                        <input
                          type="number"
                          step="0.5"
                          value={parametresSysteme.moyenneAdmission}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, moyenneAdmission: Number(e.target.value) })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Mention Assez Bien</label>
                        <input
                          type="number"
                          step="0.5"
                          value={parametresSysteme.seuilAssezBien}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, seuilAssezBien: Number(e.target.value) })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Mention Bien</label>
                        <input
                          type="number"
                          step="0.5"
                          value={parametresSysteme.seuilBien}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, seuilBien: Number(e.target.value) })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Mention Très Bien</label>
                        <input
                          type="number"
                          step="0.5"
                          value={parametresSysteme.seuilTresBien}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, seuilTresBien: Number(e.target.value) })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--bg-card)', padding: '18px', borderRadius: '6px', border: '1px solid #e0e0e0' }}>
                    <h4 style={{ margin: '0 0 14px 0', color: '#002f6c', fontSize: '0.95rem', borderBottom: '1px solid #f1f3f4', paddingBottom: '8px' }}>
                      🔔 4. Notifications & Journal d'Audit
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>E-mail Expéditeur Officiel (SMTP)</label>
                        <input
                          type="email"
                          value={parametresSysteme.emailNotification}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, emailNotification: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '4px' }}>Modèle SMS / WhatsApp de Validation</label>
                        <textarea
                          rows="2"
                          value={parametresSysteme.modeleMessageWhatsApp}
                          onChange={(e) => setParametresSysteme({ ...parametresSysteme, modeleMessageWhatsApp: e.target.value })}
                          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', fontFamily: 'inherit', fontSize: '0.82rem' }}
                        />
                      </div>
                    </div>
                  </div>

                  <div style={{ gridColumn: '1 / -1', backgroundColor: 'var(--bg-card)', padding: '20px', borderRadius: '6px', border: '1px solid #e0e0e0', borderTop: '3px solid #c5221f' }}>
                    <h4 style={{ margin: '0 0 16px 0', color: '#c5221f', fontSize: '0.95rem', borderBottom: '1px solid #f1f3f4', paddingBottom: '8px' }}>
                      🛡️ 5. Sécurité & Gestion des Accès Direction
                    </h4>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                      
                      <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '6px', border: '1px solid #e8eaed' }}>
                        <h5 style={{ margin: '0 0 12px 0', color: '#002f6c', fontSize: '0.88rem' }}>
                          🔑 Modification du Mot de Passe Administrateur
                        </h5>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '3px' }}>E-mail du compte connecté *</label>
                            <input
                              type="email"
                              placeholder="admin@dretfp.mg"
                              value={pwdForm.email}
                              onChange={(e) => setPwdForm({ ...pwdForm, email: e.target.value })}
                              style={{ width: '100%', padding: '7px 10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '3px' }}>Ancien mot de passe *</label>
                            <input
                              type="password"
                              placeholder="••••••••"
                              value={pwdForm.ancienPassword}
                              onChange={(e) => setPwdForm({ ...pwdForm, ancienPassword: e.target.value })}
                              style={{ width: '100%', padding: '7px 10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                            />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '3px' }}>Nouveau mot de passe *</label>
                              <input
                                type="password"
                                placeholder="Min. 6 caractères"
                                value={pwdForm.nouveauPassword}
                                onChange={(e) => setPwdForm({ ...pwdForm, nouveauPassword: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '600', marginBottom: '3px' }}>Confirmer *</label>
                              <input
                                type="password"
                                placeholder="••••••••"
                                value={pwdForm.confirmerPassword}
                                onChange={(e) => setPwdForm({ ...pwdForm, confirmerPassword: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleUpdateAdminPassword}
                            disabled={pwdLoading}
                            style={{
                              marginTop: '6px', backgroundColor: '#c5221f', color: '#ffffff', border: 'none',
                              borderRadius: '4px', padding: '8px 14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.82rem'
                            }}
                          >
                            {pwdLoading ? 'Mise à jour en cours...' : '🔒 Mettre à jour mon mot de passe'}
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'space-between' }}>
                        <div style={{ backgroundColor: '#fff9e6', padding: '15px', borderRadius: '6px', border: '1px solid #fde293' }}>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#b06000', marginBottom: '6px' }}>
                            🗝️ Clé Secrète d'Enregistrement Direction
                          </label>
                          <p style={{ margin: '0 0 8px 0', fontSize: '0.76rem', color: '#666' }}>
                            Requise pour initialiser un nouveau compte administrateur ou réinitialiser un accès.
                          </p>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type={showSecretKey ? 'text' : 'password'}
                              value={parametresSysteme.cleSecreteDirection}
                              onChange={(e) => setParametresSysteme({ ...parametresSysteme, cleSecreteDirection: e.target.value })}
                              style={{ flex: 1, padding: '7px 10px', borderRadius: '4px', border: '1px solid #b06000', backgroundColor: 'var(--bg-card)', fontWeight: 'bold', boxSizing: 'border-box' }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowSecretKey(!showSecretKey)}
                              style={{ padding: '0 12px', backgroundColor: 'var(--bg-card)', border: '1px solid #b06000', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600', color: '#b06000' }}
                            >
                              {showSecretKey ? '🙈 Masquer' : '👁️ Afficher'}
                            </button>
                          </div>
                        </div>

                        <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '6px', border: '1px solid #e8eaed' }}>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: '#002f6c', marginBottom: '6px' }}>
                            ⏳ Durée de conservation de l'Historique (Audit)
                          </label>
                          <p style={{ margin: '0 0 8px 0', fontSize: '0.76rem', color: '#666' }}>
                            Délai avant la suppression automatique des anciens journaux d'événements.
                          </p>
                          <select
                            value={parametresSysteme.retentionHistoriqueJours}
                            onChange={(e) => setParametresSysteme({ ...parametresSysteme, retentionHistoriqueJours: Number(e.target.value) })}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'var(--bg-card)', fontWeight: '600' }}
                          >
                            <option value={30}>30 jours (1 mois)</option>
                            <option value={60}>60 jours (2 mois)</option>
                            <option value={90}>90 jours (3 mois — Recommandé)</option>
                            <option value={180}>180 jours (6 mois)</option>
                            <option value={365}>365 jours (1 an)</option>
                          </select>
                        </div>

                      </div>
                    </div>
                  </div>


                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #dadce0' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const backupData = JSON.stringify({
                        date: new Date().toISOString(),
                        parametres: parametresSysteme,
                        apprenants: typeof apprenants !== 'undefined' ? apprenants : [],
                        demandes: typeof demandes !== 'undefined' ? demandes : []
                      }, null, 2);
                      const blob = new Blob([backupData], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `Sauvegarde_DRETFP_${new Date().toISOString().slice(0, 10)}.json`;
                      a.click();
                    }}
                    style={{
                      backgroundColor: '#f1f3f4', color: '#333', border: '1px solid #ccc',
                      borderRadius: '4px', padding: '10px 16px', fontWeight: '600', cursor: 'pointer'
                    }}
                  >
                    💾 Télécharger une Sauvegarde de Sécurité
                  </button>

                  <button
                    type="submit"
                    style={{
                      backgroundColor: '#002f6c', color: '#ffffff', border: 'none',
                      borderRadius: '4px', padding: '10px 24px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.92rem'
                    }}
                  >
                    ✅ Enregistrer les Paramètres
                  </button>
                </div>
              </form>
            </div>
          )}



        </div> 
      </div> 


      {showAddChefModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ backgroundColor: 'var(--bg-card)', borderRadius: '10px', width: '450px', padding: '25px', boxShadow: '0 8px 30px rgba(0,0,0,0.15)', boxSizing: 'border-box', position: 'relative' }}>
            
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#002f6c', fontSize: '1.2rem', borderBottom: '2px solid #f0f0f0', paddingBottom: '10px' }}>
              ➕ Enregistrer un Chef de Centre
            </h3>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              const form = e.target;
              const payload = {
                nom_chefcentre: form.nom.value,
                prenom_chefcentre: form.prenom.value,
                username: form.username.value,
                tel_chefcentre: form.tel.value,
                mail_chefcentre: form.mail.value,
                id_etablissement: parseInt(form.etablissement.value, 10)
              };

              try {
                const response = await API.post('/chefs-centre/enregistrer', payload);
                
                if (response.data.status === 'success' || response.data) {
                  alert("🎉 Chef de centre enregistré avec succès dans MySQL (WampServer) !");
                  form.reset();
                  setShowAddChefModal(false); 
                  
                  if (typeof chargerChefsCentre === 'function') {
                    await chargerChefsCentre();
                  }
                  setPreselectedEtabId('');
                  setSelectedChefView(null);
                  setActiveMenu('resultat_etablissement');  


                  
                }
              } catch (err) {
                console.error("❌ Échec d'écriture du Chef de centre :", err);
                alert(`❌ Erreur : ${err.response?.data?.detail || "Impossible de sauvegarder sur le serveur central."}`);
              }
            }} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600', color: '#555' }}>Nom :</label>
                <input name="nom" type="text" required placeholder="EX: RAKOTO" style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600', color: '#555' }}>Prénom :</label>
                <input name="prenom" type="text" placeholder="EX: Jean" style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600', color: '#555' }}>Nom d'utilisateur (Username) :</label>
                <input name="username" type="text" required placeholder="EX: chef_ambositra" style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600', color: '#555' }}>Téléphone :</label>
                <input name="tel" type="text" placeholder="EX: +261 34 00 000 00" style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600', color: '#555' }}>Adresse Email :</label>
                <input name="mail" type="email" placeholder="EX: chef@gmail.com" style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.85rem', fontWeight: '600', color: '#555' }}>Établissement d'Affectation :</label>
                <select 
                  name="etablissement" 
                  defaultValue={preselectedEtabId} 
                  required 
                  style={{ width: '100%', height: '38px', padding: '0 10px', borderRadius: '5px', border: '1px solid #ccc', backgroundColor: 'var(--bg-card)' }}
                >
                  <option value="">-- Sélectionner l'établissement --</option>
                  {(listeEtablissements || etablissementsOptions || [
                    { id_centre: 1, nom_etablissement: "LTP AMBOSITRA" },
                    { id_centre: 2, nom_etablissement: "LTP FANDRIANA" },
                    { id_centre: 3, nom_etablissement: "CFP AMBOSITRA" },
                    { id_centre: 4, nom_etablissement: "LTP AMBATOFINANDRAHANA" }
                  ]).map(etab => {
                    const idEtab = etab.id_centre ?? etab.id_etablissement ?? etab.id;
                    return (
                      <option key={idEtab} value={idEtab}>
                        {etab.nom_etablissement || etab.nom}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAddChefModal(false)} 
                  style={{ flex: 1, height: '42px', backgroundColor: '#f1f3f4', color: '#3c4043', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  style={{ flex: 2, height: '42px', backgroundColor: '#002f6c', color: '#ffffff', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  💾 Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

                  
      {showAddEtablissement && (
        <div className="modal-overlay" onClick={() => setShowAddEtablissement(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
            
            <div className="modal-header">
              <h2> 🏫➕ Ajouter un nouvel Établissement</h2>
              <button className="btn-close-modal" onClick={() => setShowAddEtablissement(false)}>&times;</button>
            </div>

            <div className="modal-body">
              <form className="modal-form-grid">
                <div className="modal-field" >
                  <label>Centre de codage (Code unique)</label>
                  <input 
                    type="text" 
                    style={{ backgroundColor:'#d7cfcf' }}
                    placeholder="Ex: LTP-AMBOSTR-306" 
                    value={codeCentre} 
                    onChange={(e) => setCodeCentre(e.target.value)} 
                    required 
                  />
                </div>
                
                <div className="modal-field">
                  <label>Localisation / District</label>
                  <input 
                    type="text" 
                    style={{ backgroundColor:'#d7cfcf' }}
                    placeholder="Ex: Ambositra I" 
                    value={district} 
                    onChange={(e) => setDistrict(e.target.value)} 
                    required 
                  />
                </div>

                <div className="modal-field" style={{ gridColumn: 'span 2' }}>
                  <label>Nom complet de l'Établissement</label>
                  <input 
                    type="text" 
                    style={{ backgroundColor:'#d7cfcf' }}
                    placeholder="Ex: LTP AMBOSITRA" 
                    value={nomEtab} 
                    onChange={(e) => setNomEtab(e.target.value)} 
                    required 
                  />
                </div>

                <div className="modal-field">
                  <label>Téléphone / Contact</label>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #dadce0', borderRadius: '4px', overflow: 'hidden', background: '#f8f9fa' }}>
                    
                    <span style={{ padding: '0.65rem', color: '#5f6368', fontWeight: 'bold', borderRight: '1px solid #dadce0', fontSize: '0.95rem', userSelect: 'none' }}>
                      +261
                    </span>
                    
                    <input 
                      type="text" 
                      placeholder="Ex: 345214587" 
                      maxLength={9} 
                      value={contactEtab} 
                      onChange={(e) => setContactEtab(e.target.value.replace(/\D/g, ''))} 
                      style={{ border: 'none', padding: '0.65rem', flex: 1, outline: 'none', background: '#d7cfcf', fontSize: '0.95rem' }}
                      required 
                    />
                  </div>
                </div>

                <div className="modal-field">
                  <label>Adresse E-mail Officielle</label>
                  <input 
                    type="email" 
                    style={{ backgroundColor:'#d7cfcf' }}
                    placeholder="Ex: etablissement@dretfp.mg" 
                    value={emailEtab} 
                    onChange={(e) => setEmailEtab(e.target.value)} 
                    required 
                  />
                </div>
              </form>
            </div>

            <div className="modal-footer">
              <button className="btn-table-action" onClick={() => setShowAddEtablissement(false)}>
                Annuler
              </button>
              <button 
                className="btn-action-top" 
                onClick={handleEnregistrerEtablissement}
              >
                💾 Enregistrer le centre
              </button>
            </div>

          </div>
        </div>
      )}
         
      {showEditEtablissement && selectedEtablissement && (
        <div className="modal-overlay" onClick={() => { setShowEditEtablissement(false); setSelectedEtablissement(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#6ebe73' }}>
              <h2>✏️ Modifier l'Établissement : {selectedEtablissement.nom_etablissement}</h2>
              <button className="btn-close-modal" onClick={() => { setShowEditEtablissement(false); setSelectedEtablissement(null); }}>&times;</button>
            </div>

            <div className="modal-body">
              <form className="modal-form-grid" onSubmit={handleModifierEtablissement}>
                <div className="modal-field">
                  <label>Centre de codage</label>
                  <input type="text" id="edit-code-centre" defaultValue={selectedEtablissement.code_centre} required />
                </div>
                
                <div className="modal-field">
                  <label>Localisation / District</label>
                  <input type="text" id="edit-localisation" defaultValue={selectedEtablissement.localisation_district} required />
                </div>

                <div className="modal-field" style={{ gridColumn: 'span 2' }}>
                  <label>Nom complet de l'Établissement</label>
                  <input type="text" id="edit-nom-etablissement" defaultValue={selectedEtablissement.nom_etablissement} required />
                </div>

                <div className="modal-field">
                  <label>Téléphone / Contact</label>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #dadce0', borderRadius: '4px', overflow: 'hidden', background: '#f8f9fa' }}>
                    <span style={{ padding: '0.65rem', color: '#5f6368', fontWeight: 'bold', borderRight: '1px solid #dadce0', fontSize: '0.95rem', userSelect: 'none' }}>+261</span>
                    <input 
                      type="text" 
                      maxLength={9}
                      value={contactEtab} 
                      onChange={(e) => setContactEtab(e.target.value.replace(/\D/g, ''))}
                      style={{ border: 'none', padding: '0.65rem', flex: 1, outline: 'none', background: '#ffffff', fontSize: '0.95rem' }}
                      required 
                    />
                  </div>
                </div>

                <div className="modal-field">
                  <label>Adresse E-mail Officielle</label>
                  <input type="email" id="edit-email" defaultValue={selectedEtablissement.email} required />
                </div>
              </form>
            </div>

            <div className="modal-footer">
              <button className="btn-table-action" onClick={() => { setShowEditEtablissement(false); setSelectedEtablissement(null); }}>
                Annuler
              </button>
              <button className="btn-action-top" style={{ backgroundColor: '#6ebe73' }} onClick={handleModifierEtablissement}>
                💾 Enregistrer les modifications
              </button>
            </div>

          </div>
        </div>
      )}
     
      {showDetailsEtablissement && selectedEtablissement && (
        <div className="modal-overlay" onClick={() => { setShowDetailsEtablissement(false); setSelectedEtablissement(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#6ebe73' }}>
              <h2>📄 Fiche d'Information de: {selectedEtablissement.nom_etablissement}</h2>
              <button className="btn-close-modal" onClick={() => { setShowDetailsEtablissement(false); setSelectedEtablissement(null); }}>&times;</button>
            </div>

            <div className="modal-body">
              <form className="modal-form-grid">
                <div className="modal-field">
                  <label>Centre de codage</label>
                  <input type="text" value={selectedEtablissement.code_centre} readOnly />
                </div>
                
                <div className="modal-field">
                  <label>Localisation / District</label>
                  <input type="text" value={selectedEtablissement.localisation_district} readOnly />
                </div>

                <div className="modal-field" style={{ gridColumn: 'span 2' }}>
                  <label>Nom complet de l'Établissement</label>
                  <input type="text" value={selectedEtablissement.nom_etablissement} readOnly />
                </div>

                <div className="modal-field">
                  <label>Téléphone / Contact</label>
                  <input type="text" value={selectedEtablissement.contact} readOnly />
                </div>

                <div className="modal-field">
                  <label>Adresse E-mail Officielle</label>
                  <input type="email" value={selectedEtablissement.email} readOnly />
                </div>
              </form>
            </div>

            <div className="modal-footer">
              <button className="btn-table-action" onClick={() => { setShowDetailsEtablissement(false); setSelectedEtablissement(null); }}>
                Fermer la fiche
              </button>
            </div>

          </div>
        </div>
      )}
      
      {selectedApprenant === null && modalMode === 'ajouter' && (
        <div className="modal-overlay" onClick={() => setModalMode('')}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#1a73e8' }}>
              <h2>➕ Ajouter un Nouvel Apprenant au Registre</h2>
              <button className="btn-close-modal" onClick={() => setModalMode('')}>&times;</button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <form className="modal-form-grid" id="form_ajout_apprenant" onSubmit={(e) => e.preventDefault()}>
                
                <div className="modal-field">
                  <label>N° IM (Matricule)</label>
                  <input type="text" id="add_im" placeholder="Ex: 2026503" required />
                </div>
                <div className="modal-field">
                  <label>Nom de l'Apprenant</label>
                  <input type="text" id="add_nom" placeholder="Saisir le nom..." required />
                </div>
                <div className="modal-field">
                  <label>Prénoms</label>
                  <input type="text" id="add_prenom" placeholder="Saisir les prénoms..." />
                </div>
                <div className="modal-field">
                  <label>Date de Naissance</label>
                  <input type="date" id="add_date_naiss" required />
                </div>
                <div className="modal-field">
                  <label>Lieu de Naissance</label>
                  <input type="text" id="add_lieu_naiss" placeholder="Ex: AMBOSITRA" required />
                </div>

                <div className="modal-field" style={{ marginBottom: '1rem' }}>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px' }}>Examen</label>
                  <select 
                    value={nouvelApprenantExamen || ''} 
                    onChange={(e) => setNouvelApprenantExamen(e.target.value)}
                    style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0' }}
                  >
                    <option value="">-- Sélectionner l'examen --</option>
                    {(listeExamens || []).map(ex => {
                      if (!ex) return null;
                      const idEx = ex.id_examen ?? ex.id;
                      const nomEx = ex.nom_exam || ex.nom_examen || "Inconnu";
                      return <option key={idEx} value={nomEx}>{nomEx}</option>;
                    })}
                  </select>
                </div>

                <div className="modal-field">
                  <label>Session Examen (Année)</label>
                  <input type="number" id="add_session" defaultValue="2026" />
                </div>
                <div className="modal-field">
                  <label>Mention</label>
                  <select id="add_mention" className="filter-select" style={{ width: '100%', height: '36px' }}>
                    <option value="Passable">Passable</option>
                    <option value="Assez Bien">Assez Bien</option>
                    <option value="Bien">Bien</option>
                    <option value="Très Bien">Très Bien</option>
                  </select>
                </div>

                <div className="modal-field" style={{ gridColumn: 'span 2' }}>
                  <label>Établissement d'Origine</label>
                  <select 
                    id="add_etablissement_id" 
                    value={modalEtabId} 
                    onChange={(e) => {
                      const val = e.target.value;
                      setModalEtabId(val);
                      setModalSecteurId(''); 
                      setModalFiliereId('');
                      setModalMetierId('');
                    }}
                    className="filter-select" style={{ width: '100%', height: '36px' }}
                  >
                    <option value="">-- Choisir un Établissement --</option>
                    {(listeEtablissements || []).map((e, i) => {
                      const idNum = e.id_etablissement || e.id;
                      const nomTexte = e.nom_etablissement || e.nom;
                      return <option key={i} value={idNum}>{nomTexte}</option>;
                    })}
                  </select>
                </div>

               <div className="modal-field" style={{ marginBottom: '1rem' }}>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px' }}>Secteur</label>
                <select 
                  value={nouvelApprenantSecteur || ''} 
                  onChange={(e) => {
                    setNouvelApprenantSecteur(e.target.value);
                    setNouvelApprenantFiliere(''); 
                    setNouvelApprenantMetier('');
                  }}
                  style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0' }}
                >
                  <option value="">-- Sélectionner le secteur --</option>
                  {(listeSecteurs || []).map(sec => {
                    if (!sec) return null;
                    const idSec = sec.id_secteur ?? sec.id;
                    return <option key={idSec} value={idSec || ''}>{sec.nom_secteur || "Secteur sans nom"}</option>;
                  })}
                </select>
              </div>

              <div className="modal-field" style={{ marginBottom: '1rem' }}>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px' }}>Filière</label>
                <select 
                  value={nouvelApprenantFiliere || ''} 
                  onChange={(e) => {
                    setNouvelApprenantFiliere(e.target.value);
                    setNouvelApprenantMetier(''); 
                  }}
                  disabled={!nouvelApprenantSecteur}
                  style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0' }}
                >
                  <option value="">-- Sélectionner la filière --</option>
                  {(listeFilieres || [])
                    .filter(f => {
                      if (!f || !f.secteur_id) return false;
                      return f.secteur_id.toString() === (nouvelApprenantSecteur || "").toString();
                    })
                    .map(fil => {
                      const idFil = fil.id_filiere ?? fil.id;
                      return <option key={idFil} value={idFil || ''}>{fil.nom_filiere || "Filière sans nom"}</option>;
                    })}
                </select>
              </div>

              <div className="modal-field" style={{ marginBottom: '1rem' }}>
                <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px' }}>Métier</label>
                <select 
                  value={nouvelApprenantMetier || ''} 
                  onChange={(e) => setNouvelApprenantMetier(e.target.value)}
                  disabled={!nouvelApprenantFiliere}
                  style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0' }}
                >
                  <option value="">-- Sélectionner le métier --</option>
                  {(listeMetiers || [])
                    .filter(m => {
                      if (!m || !m.filiere_id) return false;
                      return m.filiere_id.toString() === (nouvelApprenantFiliere || "").toString();
                    })
                    .map(met => {
                      const idMet = met.id_metier ?? met.id;
                      return <option key={idMet} value={idMet || ''}>{met.nom_metier || "Métier sans nom"}</option>;
                    })}
                </select>
              </div> 

              </form>
            </div>
            
            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <button className="btn-table-action" onClick={() => setModalMode('')}>Annuler</button>
              
             <button 
                className="btn-action-top" 
                style={{ backgroundColor: '#1a73e8' }}
                onClick={async () => {
                  try {
                    const imSaisi = document.getElementById('add_im')?.value?.trim()?.toUpperCase();
                    const nomSaisi = document.getElementById('add_nom')?.value?.trim();
                    const prenomSaisi = document.getElementById('add_prenom')?.value?.trim() || "";
                    const dateNaissSaisie = document.getElementById('add_date_naiss')?.value;
                    const lieuNaissSaisi = document.getElementById('add_lieu_naiss')?.value?.trim();
                    const examenIdSaisi = document.getElementById('add_examen_id')?.value?.trim() || "CAP";
                    const sessionSaisie = document.getElementById('add_session')?.value;
                    const mentionSaisie = document.getElementById('add_mention')?.value;
                    const etabIdSaisi = document.getElementById('add_etablissement_id')?.value;
                    const secteurIdSaisi = document.getElementById('add_secteur_id')?.value;
                    const filiereIdSaisi = document.getElementById('add_filiere_id')?.value;
                    const metierIdSaisi = document.getElementById('add_metier_id')?.value;

                    if (!imSaisi || !nomSaisi || !dateNaissSaisie || !lieuNaissSaisi) {
                      alert("⚠️ Veuillez renseigner au moins le Matricule (IM), le Nom, la Date et le Lieu de naissance.");
                      return;
                    }

                    const imPropre = String(imSaisi).trim();
                    let structureValide = true;

                    if (imPropre.length !== 12) {
                      structureValide = false;
                    }
                    else if (imPropre.charAt(3) !== '-' || imPropre.charAt(8) !== '-') {
                      structureValide = false;
                    }
                    else {
                      const caracteresDuMilieu = imPropre.substring(4, 8); 
                      if (isNaN(caracteresDuMilieu) || caracteresDuMilieu.includes(' ')) {
                        structureValide = false;
                      }
                    }

                    if (!structureValide) {
                      alert(`🚨 FORMAT DE MATRICULE INVALIDE :\n\nLe matricule saisi "${imPropre}" ne respecte pas la structure réglementaire.\n\nStructure exigée : XXX-0000-XXX (Ex: 1HG-0001-DRT)\n👉 Les 4 caractères du milieu doivent être STRICTEMENT des CHIFFRES.\n👉 Longueur exacte : 12 caractères.`);
                      return; 
                    }

                    const nouvelApprenant = {
                      im_apprenant: String(imPropre),
                      nom_apprenant: String(nomSaisi).toUpperCase(),
                      prenom_apprenant: String(prenomSaisi),
                      date_naiss: String(dateNaissSaisie),
                      lieu_naiss: String(lieuNaissSaisi).toUpperCase(),
                      examen_id: String(examenIdSaisi).toUpperCase(),
                      session: parseInt(sessionSaisie, 10) || 2026,
                      mention: String(mentionSaisie || "Passable"),
                      etablissement_id: parseInt(etabIdSaisi, 10) || 1,
                      secteur_id: parseInt(secteurIdSaisi, 10) || 1,
                      filiere_id: parseInt(filiereIdSaisi, 10) || 1,
                      metier_id: parseInt(metierIdSaisi, 10) || 1,
                      progression: "AUCUNE_DEMANDE"
                    };

                    await API.post('http://localhost:8000/api/apprenants/creer', nouvelApprenant);
                    
                    alert("✅ Apprenant enregistré avec succès !");
                    
                    if (typeof chargerApprenants === 'function') {
                      await chargerApprenants();
                    }
                    
                    setModalMode('');
                  } catch (err) {
                    console.error(err);
                    alert("⚠️ Échec d'enregistrement : Le format de certaines données est incorrect ou la passerelle réseau de l'administration est hors ligne.");
                  }
                }}
              >
                 Enregistrer l'Apprenant
              </button>


            </div>
          </div>
        </div>
      )}

      {selectedApprenant && modalMode && (
        <div className="modal-overlay" onClick={() => { setSelectedApprenant(null); setModalMode(''); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px', width: '90%' }}>
            
            <div className="modal-header" style={{ backgroundColor: modalMode === 'details' ? '#002f6c' : '#137333', color: '#ffffff', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                {modalMode === 'details' ? '📄 Fiche d\'Information de l\'Apprenant' : '✏️ Modifier les Renseignements'}
              </h2>
              <button className="btn-close-modal" onClick={() => { setSelectedApprenant(null); setModalMode(''); }} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem', maxHeight: '72vh', overflowY: 'auto' }}>
              <form className="modal-form-grid" onSubmit={(e) => e.preventDefault()}>
                
                <div className="modal-field">
                  <label>N° IM (Matricule)</label>
                  <input type="text" value={selectedApprenant.im_apprenant || selectedApprenant.im || ''} readOnly style={{ background: '#f1f3f4', fontWeight: 'bold' }} />
                </div>

                <div className="modal-field">
                  <label>Nom de l'Apprenant</label>
                  <input 
                    type="text" 
                    defaultValue={selectedApprenant.nom_apprenant || selectedApprenant.nom || ''} 
                    readOnly={modalMode === 'details'} 
                    id="edit_nom"
                    style={{ background: modalMode === 'details' ? '#f1f3f4' : '#fff' }}
                  />
                </div>

                <div className="modal-field">
                  <label>Prénoms</label>
                  <input 
                    type="text" 
                    defaultValue={selectedApprenant.prenom_apprenant || selectedApprenant.prenom || ''} 
                    readOnly={modalMode === 'details'} 
                    id="edit_prenom"
                    style={{ background: modalMode === 'details' ? '#f1f3f4' : '#fff' }}
                  />
                </div>

                <div className="modal-field">
                  <label>Date de Naissance</label>
                  <input 
                    key={`date_${selectedApprenant.id_apprenant || selectedApprenant.id}_${modalMode}`}
                    type={modalMode === 'details' ? 'text' : 'date'} 
                    defaultValue={(() => {
                      const rawDate = String(selectedApprenant.date_naiss || selectedApprenant.date_naissance || '').trim();
                      if (!rawDate) return '';

                      if (modalMode !== 'details') {
                        const dateSeule = rawDate.split(' ')[0];
                        
                        if (dateSeule.includes('/')) {
                          const [jour, mois, annee] = dateSeule.split('/');
                          if (annee && mois && jour) {
                            return `${annee}-${mois.padStart(2, '0')}-${jour.padStart(2, '0')}`;
                          }
                        }
                        if (dateSeule.includes('-')) {
                          const morceaux = dateSeule.split('-');
                          if (morceaux.length === 3 && morceaux[0].length === 2) {
                            return `${morceaux[2]}-${morceaux[1].padStart(2, '0')}-${morceaux[0].padStart(2, '0')}`;
                          }
                        }
                        return dateSeule;
                      }

                      return rawDate;
                    })()} 
                    readOnly={modalMode === 'details'} 
                    id="edit_date_naiss"
                    style={{ background: modalMode === 'details' ? '#f1f3f4' : '#fff' }}
                  />
                </div>




                <div className="modal-field">
                  <label>Lieu de Naissance</label>
                  <input 
                    type="text" 
                    defaultValue={selectedApprenant.lieu_naiss || selectedApprenant.lieu_naissance || ''} 
                    readOnly={modalMode === 'details'} 
                    id="edit_lieu_naiss"
                    style={{ background: modalMode === 'details' ? '#f1f3f4' : '#fff' }}
                  />
                </div>

                <div className="modal-field">
                  <label>Type d'Examen</label>
                  {modalMode === 'details' ? (
                    <input 
                      type="text" 
                      value={
                        selectedApprenant.nom_exam 
                        || selectedApprenant.nom_examen 
                        || selectedApprenant.examen 
                        || (listeExamens || []).find(ex => (ex.id_examen || ex.id)?.toString() === selectedApprenant.examen_id?.toString())?.nom_exam 
                        || (listeExamens || []).find(ex => (ex.id_examen || ex.id)?.toString() === selectedApprenant.examen_id?.toString())?.nom_examen 
                        || selectedApprenant.examen_id 
                        || ''
                      } 
                      readOnly 
                      style={{ background: '#f1f3f4', fontWeight: '600' }} 
                    />
                  ) : (
                    <select 
                      id="edit_examen_id" 
                      defaultValue={selectedApprenant.examen_id || ''} 
                      className="filter-select" 
                      style={{ width: '100%', height: '36px' }}
                    >
                      <option value="">-- Choisir un Examen --</option>
                      {(listeExamens || []).map((ex, i) => (
                        <option key={i} value={ex.id_examen || ex.id}>
                          {ex.nom_exam || ex.nom_examen}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="modal-field">
                  <label>Session Examen (Année)</label>
                  <input 
                    type="number" 
                    defaultValue={selectedApprenant.session || 2026} 
                    readOnly={modalMode === 'details'} 
                    id="edit_session"
                    style={{ background: modalMode === 'details' ? '#f1f3f4' : '#fff' }}
                  />
                </div>

                <div className="modal-field">
                  <label>Mention obtenue</label>
                  <input 
                    type="text" 
                    value={selectedApprenant.mention || '— (En attente des notes)'} 
                    readOnly 
                    style={{ background: '#f1f3f4', fontWeight: selectedApprenant.mention ? 'bold' : 'normal', color: selectedApprenant.mention ? '#002f6c' : '#777' }} 
                  />
                </div>

                <div className="modal-field" style={{ gridColumn: 'span 2' }}>
                  <label>Établissement/Centre d'Examen</label>
                  {(() => {
                    const secApp = (listeSecteurs || []).find(
                      (s) => String(s.id_secteur ?? s.id) === String(selectedApprenant.secteur_id ?? selectedApprenant.id_secteur)
                    );

                    const idEtabExact = String(
                      modalEtabId ||
                      secApp?.etablissement_id ||
                      secApp?.id_etablissement ||
                      selectedApprenant.etablissement_id ||
                      selectedApprenant.id_etablissement ||
                      ''
                    );

                    const etabTrouve = (listeEtablissements || []).find(
                      (e) => String(e.id_etablissement ?? e.id ?? e.id_centre) === idEtabExact
                    );

                    if (modalMode === 'details') {
                      const nomEtabAffiche = etabTrouve
                        ? (etabTrouve.nom_etablissement || etabTrouve.nom)
                        : (selectedApprenant.nomEtabResolu || 'CENTRE TECHNIQUE REGIONAL');

                      return (
                        <input 
                          type="text" 
                          value={nomEtabAffiche} 
                          readOnly 
                          style={{ background: '#f1f3f4', fontWeight: '600' }} 
                        />
                      );
                    }

                    return (
                      <select 
                        key={`etab_${selectedApprenant.id_apprenant || selectedApprenant.id}_${idEtabExact}`}
                        id="edit_etablissement_id" 
                        defaultValue={idEtabExact} 
                        onChange={(e) => {
                          setModalEtabId(e.target.value);
                          setModalSecteurId(''); 
                          setModalFiliereId('');
                          setModalMetierId('');
                        }}
                        className="filter-select" 
                        style={{ width: '100%', height: '36px' }}
                      >
                        <option value="">-- Choisir un Établissement --</option>
                        {(listeEtablissements || []).map((e, i) => (
                          <option key={i} value={String(e.id_etablissement ?? e.id ?? e.id_centre)}>
                            {e.nom_etablissement || e.nom}
                          </option>
                        ))}
                      </select>
                    );
                  })()}
                </div>

                <div className="modal-field">
                  <label>Secteur</label>
                  {modalMode === 'details' ? (
                    <input 
                      type="text" 
                      value={
                        listeSecteurs.find(s => (s.id_secteur || s.id)?.toString() === selectedApprenant.secteur_id?.toString())?.nom_secteur 
                        || selectedApprenant.secteur 
                        || ''
                      } 
                      readOnly 
                      style={{ background: '#f1f3f4' }} 
                    />
                  ) : (
                    <select 
                      id="edit_secteur_id" 
                      value={modalSecteurId} 
                      onChange={(e) => {
                        setModalSecteurId(e.target.value);
                        setModalFiliereId(''); 
                        setModalMetierId('');
                      }}
                      disabled={!modalEtabId}
                      className="filter-select" style={{ width: '100%', height: '36px' }}
                    >
                      <option value="">-- Choisir un Secteur --</option>
                      {secteursModaleFiltrés.map((s, i) => <option key={i} value={s.id_secteur || s.id}>{s.nom_secteur || s.nom}</option>)}
                    </select>
                  )}
                </div>

                <div className="modal-field">
                  <label>Filière</label>
                  {modalMode === 'details' ? (
                    <input 
                      type="text" 
                      value={
                        listeFilieres.find(f => (f.id_filiere || f.id)?.toString() === selectedApprenant.filiere_id?.toString())?.nom_filiere 
                        || selectedApprenant.filiere 
                        || ''
                      } 
                      readOnly 
                      style={{ background: '#f1f3f4' }} 
                    />
                  ) : (
                    <select 
                      id="edit_filiere_id" 
                      value={modalFiliereId} 
                      onChange={(e) => {
                        setModalFiliereId(e.target.value);
                        setModalMetierId(''); 
                      }}
                      disabled={!modalSecteurId}
                      className="filter-select" style={{ width: '100%', height: '36px' }}
                    >
                      <option value="">-- Choisir une Filière --</option>
                      {filieresModaleFiltrées.map((f, i) => <option key={i} value={f.id_filiere || f.id}>{f.nom_filiere || f.nom}</option>)}
                    </select>
                  )}
                </div>

                <div className="modal-field" style={{ gridColumn: 'span 2' }}>
                  <label>Métier </label>
                  {modalMode === 'details' ? (
                    <input 
                      type="text" 
                      value={
                        listeMetiers.find(m => (m.id_metier || m.id)?.toString() === selectedApprenant.metier_id?.toString())?.nom_metier 
                        || selectedApprenant.metier 
                        || ''
                      } 
                      readOnly 
                      style={{ background: '#f1f3f4' }} 
                    />
                  ) : (
                    <select 
                      id="edit_metier_id" 
                      value={modalMetierId} 
                      onChange={(e) => setModalMetierId(e.target.value)}
                      disabled={!modalFiliereId}
                      className="filter-select" style={{ width: '100%', height: '36px' }}
                    >
                      <option value="">-- Choisir un Métier --</option>
                      {metiersModaleFiltrés.map((m, i) => <option key={i} value={m.id_metier || m.id}>{m.nom_metier || m.nom}</option>)}
                    </select>
                  )}
                </div>

              </form>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 1.5rem', borderTop: '1px solid #dadce0' }}>
              <button 
                type="button" 
                className="btn-table-action" 
                onClick={() => { setSelectedApprenant(null); setModalMode(''); }}
              >
                Fermer
              </button>

               {modalMode === 'modifier' && (
                <button 
                  type="button" 
                  className="btn-action-top" 
                  style={{ backgroundColor: '#137333', color: '#ffffff', cursor: 'pointer', padding: '8px 16px', borderRadius: '4px', border: 'none', fontWeight: '600' }}
                  onClick={async () => {
                    try {
                      const matriculeCible = selectedApprenant?.im_apprenant;
                      
                      if (!matriculeCible) {
                        alert("⚠️ Erreur interne : Impossible de récupérer le numéro de matricule (IM) de cet élève.");
                        return;
                      }

                      const nomSaisi = document.getElementById('edit_nom')?.value?.trim();
                      const prenomSaisi = document.getElementById('edit_prenom')?.value?.trim() || "";
                      const dateNaissSaisie = document.getElementById('edit_date_naiss')?.value;
                      const lieuNaissSaisi = document.getElementById('edit_lieu_naiss')?.value?.trim();
                      const examenIdSaisi = document.getElementById('edit_examen_id')?.value?.trim();
                      const sessionSaisie = document.getElementById('edit_session')?.value;
                      const mentionSaisie = document.getElementById('edit_mention')?.value;
                      const etabIdSaisi = document.getElementById('edit_etablissement_id')?.value;
                      const secteurIdSaisi = document.getElementById('edit_secteur_id')?.value;
                      const filiereIdSaisi = document.getElementById('edit_filiere_id')?.value;
                      const metierIdSaisi = document.getElementById('edit_metier_id')?.value;

                      if (!nomSaisi || !dateNaissSaisie || !lieuNaissSaisi || !examenIdSaisi) {
                        alert("⚠️ Veuillez remplir tous les champs obligatoires avant d'enregistrer.");
                        return;
                      }

                      const donneesModifiees = {
                        im_apprenant: String(matriculeCible),
                        nom_apprenant: String(nomSaisi).toUpperCase(),
                        prenom_apprenant: String(prenomSaisi),
                        date_naiss: String(dateNaissSaisie),
                        lieu_naiss: String(lieuNaissSaisi),
                        examen_id: String(examenIdSaisi).toUpperCase(),
                        session: parseInt(sessionSaisie, 10) || 2026,
                        mention: String(mentionSaisie),
                        etablissement_id: parseInt(etabIdSaisi, 10) || 1,
                        secteur_id: parseInt(secteurIdSaisi, 10) || 1,
                        filiere_id: parseInt(filiereIdSaisi, 10) || 1,
                        metier_id: parseInt(metierIdSaisi, 10) || 1,
                        progression: selectedApprenant?.progression || "AUCUNE_DEMANDE"
                      };

                      await API.put(`http://localhost:8000/api/apprenants/modifier/${matriculeCible}`, donneesModifiees);

                      alert("✅ Les renseignements de l'apprenant ont été enregistrés avec succès !");
                      
                      if (typeof chargerApprenants === 'function') {
                        await chargerApprenants();
                      }
                      
                      setSelectedApprenant(null);
                      setModalMode('');
                    } catch (err) {
                      console.error(err);
                      const msgErreur = err.response?.data?.detail;
                      alert("⚠️ Échec de l'enregistrement : " + (typeof msgErreur === 'string' ? msgErreur : "Vérifiez que votre serveur FastAPI sur le port 8000 est bien actif."));
                    }
                  }}
                >
                  💾 Enregistrer les modifications
                </button>
              )}

            </div>

          </div>
        </div>
      )}
    
      {showTraiteModal && selectedDemande && (
        <div className="modal-overlay" onClick={() => { setShowTraiteModal(false); setSelectedDemande(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
            <div className="modal-header" style={{ backgroundColor: '#137333' }}>
              <h2> Décision du Titre</h2>
              <button className="btn-close-modal" onClick={() => { setShowTraiteModal(false); setSelectedDemande(null); }}>&times;</button>
            </div>
            <div className="modal-body" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <p style={{ fontSize: '1rem', margin: '0 0 1rem 0' }}>
                Voulez-vous valider et accorder cette demande ?
              </p>
              <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '6px', textAlign: 'left', border: '1px dashed #dadce0', fontSize: '0.9rem' }}>
                 <strong>Candidat :</strong> {selectedDemande.nom_complet}<br/>
                 <strong>Matricule :</strong> {selectedDemande.im_apprenant}<br/>
                 <strong>Document Acté :</strong> {selectedDemande.type_document}<br/>
                 <strong>Établissement d'examen :</strong> {selectedDemande.centre_examen}
              </div>
            </div>
            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              <button className="btn-table-action" onClick={() => { setShowTraiteModal(false); setSelectedDemande(null); }}>Annuler</button>
              <button 
                className="btn-action-top" 
                style={{ backgroundColor: '#96b9e7' }} 
                onClick={handleEnvoyerAuTraitement}
              >
                Envoyer à la Liste de Traitement
              </button>
            </div>
          </div>
        </div>
      )}

      {showSecteurModal && (
        <div className="modal-overlay" onClick={() => { setShowSecteurModal(false); setSelectedSecteur(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#002f6c' }}>
              <h2>{secteurModalMode === 'ajouter' ? '📂 Enregistrer un Nouveau Secteur' : '✏️ Modifier le Secteur'}</h2>
              <button className="btn-close-modal" onClick={() => { setShowSecteurModal(false); setSelectedSecteur(null); }}>&times;</button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <form className="modal-form-grid" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }} onSubmit={handleEnregistrerSecteur}>
                
                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Nom du Secteur Technologique</label>
                  <input 
                    type="text" 
                    id="sec_nom" 
                    defaultValue={selectedSecteur ? selectedSecteur.nom_secteur : ''} 
                    placeholder="Ex: Génie Civil, Génie Mécanique..."
                    required
                    style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                  />
                </div>

                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                    Établissement(s) d'Accueil (cochez un ou plusieurs centres)
                  </label>
                  <div style={{
                    border: '1px solid #ccc',
                    borderRadius: '6px',
                    padding: '10px',
                    maxHeight: '160px',
                    overflowY: 'auto',
                    backgroundColor: '#f8f9fa',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    {(listeEtablissements || []).map((e, i) => {
                      const idNum = Number(e.id_etablissement ?? e.id ?? e.id_centre ?? e.centre_id);
                      const nomTexte = e.nom_etablissement || e.nom || e.nom_centre || `Centre ${i + 1}`;
                      const estCoche = secteurEtabsCoches.includes(idNum);

                      return (
                        <label
                          key={idNum || i}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            cursor: 'pointer',
                            fontSize: '0.88rem',
                            color: '#202124',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            backgroundColor: estCoche ? '#e8f0fe' : '#ffffff',
                            border: estCoche ? '1px solid #8ab4f8' : '1px solid #e8eaed'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={estCoche}
                            onChange={(ev) => {
                              if (ev.target.checked) {
                                setSecteurEtabsCoches((prev) => [...new Set([...prev, idNum])]);
                              } else {
                                setSecteurEtabsCoches((prev) => prev.filter((id) => id !== idNum));
                              }
                            }}
                            style={{ transform: 'scale(1.1)', cursor: 'pointer' }}
                          />
                          <span>🏫 {nomTexte}</span>
                        </label>
                      );
                    })}

                  </div>
                </div>

                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Description Complémentaire</label>
                  <textarea 
                    id="sec_desc" 
                    defaultValue={selectedSecteur ? selectedSecteur.description_sec : ''} 
                    placeholder="Saisir les détails optionnels du secteur..."
                    style={{ width: '100%', height: '75px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                </div>

                <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0 0 0', marginTop: '10px' }}>
                  <button type="button" className="btn-table-action" onClick={() => { setShowSecteurModal(false); setSelectedSecteur(null); }}>
                    Annuler
                  </button>
                  <button type="submit" className="btn-action-top" style={{ backgroundColor: '#137333' }}>
                    💾 Sauvegarder
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}


      {showFiliereModal && (
        <div className="modal-overlay" onClick={() => { setShowFiliereModal(false); setSelectedFiliere(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#002f6c' }}>
              <h2>{filiereModalMode === 'ajouter' ? '📜 Enregistrer une Nouvelle Filière' : '✏️ Modifier la Filière'}</h2>
              <button className="btn-close-modal" onClick={() => { setShowFiliereModal(false); setSelectedFiliere(null); }}>&times;</button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <form className="modal-form-grid" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }} onSubmit={handleEnregistrerFiliere}>
                
                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Nom de la Filière Technique</label>
                  <input 
                    type="text" 
                    id="fil_nom" 
                    defaultValue={selectedFiliere ? selectedFiliere.nom_filiere : ''} 
                    placeholder="Ex: Génie Logiciel, Ouvrage Bois, Ouvrages Métalliques..."
                    style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                </div>

                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Secteur Technologique de Rattachement</label>
                  <select 
                    id="fil_sec_id" 
                    defaultValue={selectedFiliere ? selectedFiliere.secteur_id : ''} 
                    className="filter-select"
                    style={{ width: '100%', height: '36px', borderRadius: '4px', border: '1px solid #ccc', padding: '0 6px' }}
                  >
                    <option value="">-- Sélectionner un Secteur --</option>
                    {(listeSecteurs || []).map((s, i) => {
                      const idNum = s.id_secteur || s.id;
                      const nomTexte = s.nom_secteur || s.nom;
                      return <option key={i} value={idNum}>{nomTexte}</option>;
                    })}
                  </select>
                </div>

                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Description</label>
                  <textarea 
                    id="fil_desc" 
                    defaultValue={selectedFiliere ? selectedFiliere.description_fil : ''} 
                    placeholder="Saisir les détails de la filière..."
                    style={{ width: '100%', height: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                  />
                </div>

                <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0 0 0', marginTop: '10px' }}>
                  <button type="button" className="btn-table-action" onClick={() => { setShowFiliereModal(false); setSelectedFiliere(null); }}>Annuler</button>
                  <button type="submit" className="btn-action-top" style={{ backgroundColor: '#137333' }}>💾 Sauvegarder dans SQLite</button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}

      {showMetierModal && (
        <div className="modal-overlay" onClick={() => { setShowMetierModal(false); setSelectedMetier(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#002f6c' }}>
              <h2>{metierModalMode === 'ajouter' ? '🛠️ Enregistrer un Nouveau Métier' : '✏️ Modifier le Métier'}</h2>
              <button className="btn-close-modal" onClick={() => { setShowMetierModal(false); setSelectedMetier(null); }}>&times;</button>
            </div>

            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <form className="modal-form-grid" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }} onSubmit={handleEnregistrerMetier}>
                
                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Nom du Métier Spécifique</label>
                  <input 
                    type="text" 
                    id="met_nom" 
                    defaultValue={selectedMetier ? selectedMetier.nom_metier : ''} 
                    placeholder="Ex: Chef de chantier, Électricien d'équipement, Ouvrier qualifié..."
                    style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
                </div>

                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Filière d'Affiliation</label>
                  <select 
                    id="met_fil_id" 
                    defaultValue={selectedMetier ? selectedMetier.filiere_id : ''} 
                    className="filter-select"
                    style={{ width: '100%', height: '36px', borderRadius: '4px', border: '1px solid #ccc', padding: '0 6px' }}
                  >
                    <option value="">-- Sélectionner une Filière --</option>
                    {(listeFilieres || []).map((f, i) => {
                      const idNum = f.id_filiere || f.id;
                      const nomTexte = f.nom_filiere || f.nom;
                      return <option key={i} value={idNum}>{nomTexte}</option>;
                    })}
                  </select>
                </div>

                <div className="modal-field" style={{ width: '100%' }}>
                  <label style={{ fontWeight: '600', marginBottom: '4px', display: 'block' }}>Description / Débouchés</label>
                  <textarea 
                    id="met_desc" 
                    defaultValue={selectedMetier ? selectedMetier.description_met : ''} 
                    placeholder="Saisir les détails ou débouchés du métier..."
                    style={{ width: '100%', height: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', fontFamily: 'inherit' }}
                  />
                </div>

                <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0 0 0', marginTop: '10px' }}>
                  <button type="button" className="btn-table-action" onClick={() => { setShowMetierModal(false); setSelectedMetier(null); }}>Annuler</button>
                  <button type="submit" className="btn-action-top" style={{ backgroundColor: '#137333' }}>💾 Sauvegarder </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}

      {showExamenModal && (
        <div className="modal-overlay" onClick={() => { setShowExamenModal(false); setSelectedExamen(null); }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header" style={{ backgroundColor: examenModalMode === 'ajouter' ? '#1a73e8' : '#137333' }}>
              <h2>{examenModalMode === 'ajouter' ? '📝➕ Enregistrer un Nouvel Examen' : '✏️ Modifier l\'Examen'}</h2>
              <button className="btn-close-modal" onClick={() => { setShowExamenModal(false); setSelectedExamen(null); }}>&times;</button>
            </div>
            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <form onSubmit={(e) => e.preventDefault()}>
                <div className="modal-field" style={{ marginBottom: '1rem' }}>
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px' }}>Nom de l'Examen</label>
                  <input 
                    type="text" 
                    id="exam_nom" 
                    placeholder="Ex: CAP, BEP, CFA..." 
                    defaultValue={selectedExamen ? selectedExamen.nom_exam : ''}
                    style={{ width: '100%', height: '36px', padding: '0 8px', borderRadius: '4px', border: '1px solid #dadce0' }}
                  />
                </div>
                <div className="modal-field">
                  <label style={{ fontWeight: '600', display: 'block', marginBottom: '6px' }}>Description ou Remarques</label>
                  <textarea 
                    id="exam_desc" 
                    rows="4"
                    placeholder="Saisir les détails concernant cet examen officiel..."
                    defaultValue={selectedExamen ? selectedExamen.description_exam : ''}
                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #dadce0', resize: 'vertical' }}
                  />
                </div>
              </form>
            </div>
            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 1.5rem', borderTop: '1px solid #dadce0' }}>
              <button type="button" className="btn-table-action" onClick={() => { setShowExamenModal(false); setSelectedExamen(null); }}>Annuler</button>
              <button 
                type="button" 
                className="btn-action-top" 
                style={{ backgroundColor: examenModalMode === 'ajouter' ? '#1a73e8' : '#137333' }}
                onClick={async () => {
                  const nom = document.getElementById('exam_nom')?.value?.trim();
                  const desc = document.getElementById('exam_desc')?.value?.trim() || "";

                  if (!nom) {
                    alert("⚠️ Veuillez saisir le nom de l'examen.");
                    return;
                  }

                  const payload = { nom_exam: nom, description_exam: desc };

                  try {
                    if (examenModalMode === 'ajouter') {
                      await API.post('http://localhost:8000/api/examens/creer', payload);
                      alert("✅ Examen enregistré avec succès !");
                    } else {
                      const idCible = selectedExamen.id_examen ?? selectedExamen.id;
                      await API.put(`http://localhost:8000/api/examens/modifier/${idCible}`, payload);
                      alert("✅ Les modifications ont été enregistrées dans la base MySQL !");
                    }
                    
                    await chargerExamens(); 
                    
                    setShowExamenModal(false);
                    setSelectedExamen(null);
                  } catch (err) {
                    alert("⚠️ Erreur lors de la communication réseau avec l'API.");
                  }
                }}

              >
                💾 Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}
      
      {showEnLigneModal && (
        <div className="modal-overlay" onClick={() => { setShowEnLigneModal(false); setDemandesCochees([]); }} style={{ zIndex: 1200 }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '950px', width: '95%' }}>
            
            <div className="modal-header" style={{ backgroundColor: '#1a73e8', color: '#ffffff', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem' }}>🌐</span>
                <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Flux des Demandes Apprenants soumises en Ligne</h2>
              </div>
              <button className="btn-close-modal" onClick={() => { setShowEnLigneModal(false); setDemandesCochees([]); }}>&times;</button>
            </div>

            <div style={{ 
              padding: '1rem 1.5rem 0 1.5rem', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center' 
            }}>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                
                <div style={{ 
                  backgroundColor: '#e8f0fe', 
                  color: '#1a73e8', 
                  padding: '6px 12px', 
                  borderRadius: '4px', 
                  fontSize: '0.85rem', 
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: '1px solid #d2e3fc'
                }}>
                  📜 Attestations : <strong>{(demandes || []).filter(d => d.type_document === 'ATTESTATION').length}</strong>
                </div>

                <div style={{ 
                  backgroundColor: '#fef7e0', 
                  color: '#b06000', 
                  padding: '6px 12px', 
                  borderRadius: '4px', 
                  fontSize: '0.85rem', 
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: '1px solid #feefc3'
                }}>
                  🎓 Diplômes : <strong>{(demandes || []).filter(d => d.type_document === 'DIPLOME').length}</strong>
                </div>

              </div>

              <button
                type="button"
                disabled={demandesCochees.length === 0}
                onClick={async () => {
                  if (await window.confirmModal(`📥 Voulez-vous vraiment transférer et actionner les ${demandesCochees.length} demande(s) sélectionnée(s) vers la Liste des Demandes ?`)) {
                    try {
                      for (const idDem of demandesCochees) {
                        const demandeObj = demandes.find(d => (d.id_demande || d.id) === idDem);
                        if (demandeObj) {
                          const payloadTransfert = {
                            im_apprenant: demandeObj.im_apprenant,
                            nom_apprenant: demandeObj.nom_apprenant,
                            prenom_apprenant: demandeObj.prenom_apprenant || "",
                            session: parseInt(demandeObj.session, 10),
                            type_document: demandeObj.type_document,
                            statut: "EN_COURS"
                          };
                          await API.post('http://localhost:8000/api/demandes/creer-depuis-enligne', payloadTransfert);
                        }
                      }

                      alert("✅ Transfert et actionnement réussis au Guichet unique !");
                      setDemandesCochees([]);
                      if (typeof chargerDemandes === 'function') await chargerDemandes();
                      if (typeof chargerApprenants === 'function') await chargerApprenants();
                      setShowEnLigneModal(false);
                    } catch (err) {
                      console.error(err);
                      alert("⚠️ Erreur lors du transfert des données vers MySQL.");
                    }
                  }
                }}
                style={{
                  height: '36px',
                  padding: '0 16px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: demandesCochees.length > 0 ? '#137333' : '#e0e0e0',
                  color: demandesCochees.length > 0 ? '#ffffff' : '#9aa0a6',
                  fontWeight: 'bold',
                  cursor: demandesCochees.length > 0 ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                ⚙️ Traiter {demandesCochees.length > 0 && `(${demandesCochees.length})`}
              </button>
            </div>


            <div className="modal-body" style={{ padding: '1rem 1.5rem 1.5rem 1.5rem', maxHeight: '60vh', overflowY: 'auto' }}>
              <div className="data-table-container" style={{ boxShadow: 'none', border: '1px solid #dadce0' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input 
                          type="checkbox"
                          checked={demandes.length > 0 && demandesCochees.length === demandes.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              const tousLesIds = demandes.map(d => d.id_demande || d.id);
                              setDemandesCochees(tousLesIds);
                            } else {
                              setDemandesCochees([]);
                            }
                          }}
                          style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                        />
                      </th>
                      <th>Matricule (IM)</th>
                      <th>Candidat En ligne</th>
                      <th>Type de Pièce</th>
                      <th>Session</th>
                      <th style={{ textAlign: 'center' }}>Origine</th>
                      <th>Statut Actuel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(demandes || []).length === 0 ? (
                      <tr>
                        <td colSpan="7" className="no-entries" style={{ padding: '2rem' }}>
                           Aucune démarche en ligne en attente dans le système central.
                        </td>
                      </tr>
                    ) : (
                      (demandes || []).map((dem, index) => {
                        const idDemandeUnic = dem.id_demande || dem.id;
                        const statutBrut = (dem.statut || "EN_ATTENTE").toUpperCase();
                        const estCoche = demandesCochees.includes(idDemandeUnic);
                        
                        return (
                          <tr key={idDemandeUnic || index} style={{ backgroundColor: estCoche ? '#f1f8e9' : 'transparent' }}>
                            
                            <td style={{ textAlign: 'center' }}>
                              <input 
                                type="checkbox"
                                checked={estCoche}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setDemandesCochees([...demandesCochees, idDemandeUnic]);
                                  } else {
                                    setDemandesCochees(demandesCochees.filter(id => id !== idDemandeUnic));
                                  }
                                }}
                                style={{ cursor: 'pointer', transform: 'scale(1.1)' }}
                              />
                            </td>

                            <td><strong>{dem.im_apprenant}</strong></td>
                            <td style={{ fontWeight: '500' }}>
                              {dem.nom_apprenant || "Apprenant"} {dem.prenom_apprenant || ""}
                            </td>
                            <td>
                              {dem.type_document === 'ATTESTATION' ? (
                                <span style={{ color: '#1a73e8', fontWeight: '600' }}>📜 Attestation</span>
                              ) : (
                                <span style={{ color: '#b06000', fontWeight: '600' }}>🎓 Diplôme</span>
                              )}
                            </td>
                            <td>{dem.session || "N/A"}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span style={{ backgroundColor: '#e8f0fe', color: '#1a73e8', fontSize: '0.75rem', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                                PORTAIL_WEB
                              </span>
                            </td>
                            <td>
                              {statutBrut === 'TERMINER' && <span className="status-badge valide">✅ Signé & Délivré</span>}
                              {statutBrut === 'EN_COURS' && <span className="status-badge en-cours" style={{ backgroundColor: '#e8f0fe', color: '#1a73e8' }}>⏳ En traitement</span>}
                              {statutBrut === 'EN_ATTENTE' && <span className="status-badge en-attente" style={{ backgroundColor: '#fef7e0', color: '#b06000' }}>⏳ En attente</span>}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem 1.5rem', borderTop: '1px solid #dadce0' }}>
              <button 
                type="button" 
                className="btn-table-action" 
                onClick={() => { setShowEnLigneModal(false); setDemandesCochees([]); }}
                style={{ padding: '8px 20px' }}
              >
                Fermer la vue en ligne
              </button>
            </div>

          </div>
        </div>
      )}

      {modalRemiseDemande && (
        <div className="modal-overlay" onClick={() => setModalRemiseDemande(null)}>
          <div className="modal-box" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🤝 Confirmation de Retrait de Titre</h2>
              <button type="button" className="btn-close-modal" onClick={() => setModalRemiseDemande(null)}>×</button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                Veuillez vérifier l’identité du candidat avant de lui remettre son document officiel :
              </p>

              <div style={{ backgroundColor: 'var(--bg-input)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.88rem', lineHeight: '1.7' }}>
                <div><strong>Numéro d'inscription :</strong> {modalRemiseDemande.im_apprenant}</div>
                <div><strong>Nom et Prénoms :</strong> {modalRemiseDemande.nom_complet}</div>
                <div><strong>Document :</strong> {modalRemiseDemande.type_document}</div>
                <div>
                  <strong>Numéro CIN :</strong>{' '}
                  {modalRemiseDemande.cin ? (
                    <span style={{ color: '#118a62', fontWeight: '800', fontSize: '0.95rem', letterSpacing: '1px' }}>
                      🪪 {modalRemiseDemande.cin}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                      Mineur (&lt; 18 ans) — Vérifier l’acte de naissance / carte scolaire
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn-table-action" onClick={() => setModalRemiseDemande(null)}>
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmerRemiseCandidat}
                style={{ backgroundColor: '#118a62', color: '#ffffff', border: 'none', borderRadius: '6px', padding: '9px 18px', fontWeight: '700', cursor: 'pointer' }}
              >
                ✅ Confirmer le retrait (Passer à Reçu)
              </button>
            </div>
          </div>
        </div>
      )}

      




    </div>
  );
};

export default DashboardAdmin;
