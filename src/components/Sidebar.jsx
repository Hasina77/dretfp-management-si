import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoDretfp from '/src/assets/images/logo.jpeg';
import { 
  LuLayoutDashboard, 
  LuUsers, 
  LuFileText, 
  LuBriefcase, 
  LuFolder, 
  LuLayers, 
  LuHammer,
  LuSchool,
  LuCalendar,
  LuUserCheck,
  LuChevronDown,
  LuChevronsLeft,
  LuChevronsRight,
  LuAward
} from 'react-icons/lu'; 

const Sidebar = ({ activeMenu, setActiveMenu, notifCount, setNotifCount, filterType, setFilterType, demandes = [], isSidebarOpen, setIsSidebarOpen }) => {
  const [sousMenuOuvert, setSousMenuOuvert] = useState(false);
  const [champOuvert, setChampOuvert] = useState(false);
  const navigate = useNavigate();

  const countAttestationsEnCours = demandes.filter(
    d => (d.statut || "").toUpperCase() === 'EN_COURS' && (d.type_document || "").toUpperCase() === 'ATTESTATION'
  ).length;

  const countDiplomesEnCours = demandes.filter(
    d => (d.statut || "").toUpperCase() === 'EN_COURS' && (d.type_document || "").toUpperCase() === 'DIPLOME'
  ).length;

  return (
    <div 
      className="sidebar notranslate" 
      translate="no"
      style={{ 
        backgroundColor: 'var(--bg-card)', 
        borderRight: '1px solid #dadce0', 
        height: '100vh', 
        padding: '1rem 0', 
        width: isSidebarOpen ? '260px' : '75px', 
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
        overflowY: 'auto', 
        overflowX: 'hidden', 
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
      }}
    >
      
      <div className="sidebar-logo" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: isSidebarOpen ? 'space-between' : 'center', 
        padding: isSidebarOpen ? '0 1.2rem' : '0', 
        marginBottom: '2rem',
        width: '100%',
        boxSizing: 'border-box',
        height: '40px'
      }}>
        {isSidebarOpen && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={logoDretfp} alt="Logo" style={{ width: '35px', height: '34px', borderRadius: '4px' }} />
            <span style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: '1.15rem', whiteSpace: 'nowrap' }}>DRETFP</span>
          </div>
        )}

        <button 
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            fontSize: '1.3rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px',
            borderRadius: '50%',
            backgroundColor: isSidebarOpen ? 'transparent' : '#6ab985',
            width: '40px',
            height: '40px',
            flexShrink: 0
          }}
          title={isSidebarOpen ? "Masquer le menu" : "Afficher le menu"}
        >
          {isSidebarOpen ? <LuChevronsLeft /> : <LuChevronsRight />}
        </button>
      </div>

        <div style={{  marginBottom: '15px', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-card)', border: '1px solid #d5dbd7'}}>

          <ul className="sidebar-menu" style={{ listStyle: 'none', padding: 0, margin: 0, flex: 1 }}>
            
            <li 
              className={`sidebar-item ${activeMenu === 'dashboard' ? 'active' : ''}`} 
              onClick={() => setActiveMenu('dashboard')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'flex-start' : 'center', gap: '14px', padding: '12px 1.5rem', cursor: 'pointer', color: '#5f6368', whiteSpace: 'nowrap' }}
              title="Tableau de bord"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'dashboard' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'dashboard' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <LuLayoutDashboard style={{ fontSize: '1.35rem', flexShrink: 0 }} />
              {isSidebarOpen && <span>Tableau de bord</span>}
            </li>

            <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '8px 12px' }} />
            
            <li 
              className={`sidebar-item ${activeMenu === 'liste_apprenants' ? 'active' : ''}`} 
              onClick={() => setActiveMenu('liste_apprenants')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'flex-start' : 'center', gap: '14px', padding: '12px 1.5rem', cursor: 'pointer', color: '#5f6368', whiteSpace: 'nowrap' }}
              title="Liste des Apprenants"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'liste_apprenants' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'liste_apprenants' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <LuUsers style={{ fontSize: '1.35rem', flexShrink: 0 }} />
              {isSidebarOpen && <span>Liste des Apprenants</span>}
            </li>

            <li 
              className={`sidebar-item ${activeMenu === 'notes_apprenants' ? 'active' : ''}`}
              onClick={() => setActiveMenu('notes_apprenants')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'flex-start' : 'center', gap: '14px', padding: '12px 1.5rem', cursor: 'pointer', color: '#5f6368', whiteSpace: 'nowrap' }}
              title="Note des apprenants"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'notes_apprenants' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'notes_apprenants' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <LuCalendar style={{ fontSize: '1.2rem', color: '#5f6368', flexShrink: 0 }} />
              {isSidebarOpen && <span>Note des apprenants</span>}
            </li>

            <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '8px 12px' }} />

            {(() => {
              const nbDemandesRecues = (demandes || []).filter(
                (d) => String(d.statut || '').toUpperCase().trim() === 'RECU'
              ).length;
              const totalNotifDemandes = nbDemandesRecues > 0 ? nbDemandesRecues : notifCount;

              return (
                <li 
                  className={`sidebar-item ${activeMenu === 'liste_demandes' ? 'active' : ''}`} 
                  onClick={() => {
                    setActiveMenu('liste_demandes');
                    setFilterType('Tous');
                    setNotifCount(0);
                  }}
                  style={{ 
                    position: 'relative',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: isSidebarOpen ? 'space-between' : 'center', 
                    padding: '12px 1.5rem', 
                    cursor: 'pointer', 
                    color: '#5f6368', 
                    whiteSpace: 'nowrap' 
                  }}
                  title="Liste des Demandes"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f1f3f4';
                    e.currentTarget.style.transform = 'scale(1.05)';
                    e.currentTarget.style.color = '#1ae870';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = activeMenu === 'liste_demandes' ? 'var(--bg-card)' : 'var(--bg-card)';
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.color = activeMenu === 'liste_demandes' ? 'var(--text-primary)' : 'var(--text-primary)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <LuFileText style={{ fontSize: '1.35rem', flexShrink: 0 }} />
                    {isSidebarOpen && <span>Liste des Demandes</span>}
                  </div>
                  
                  {totalNotifDemandes > 0 && (
                    <span 
                      style={{ 
                        backgroundColor: '#e53e3e', 
                        color: 'white', 
                        fontSize: '0.75rem', 
                        fontWeight: 'bold', 
                        padding: '2px 8px', 
                        borderRadius: '10px', 
                        flexShrink: 0,
                        ...(isSidebarOpen ? {} : { position: 'absolute', top: '6px', right: '10px', padding: '1px 5px', fontSize: '0.68rem' })
                      }}
                    >
                      {totalNotifDemandes}
                    </span>
                  )}
                </li>
              );
            })()}


            <li 
              className={`sidebar-item ${activeMenu.startsWith('traitement_') ? 'active' : ''}`} 
              onClick={() => isSidebarOpen && setSousMenuOuvert(!sousMenuOuvert)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'space-between' : 'center', padding: '12px 1.5rem', cursor: 'pointer', color: '#5f6368', whiteSpace: 'nowrap' }}
              title="Liste des Traitements"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'traitement_' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'traitement_' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <LuLayers style={{ fontSize: '1.3rem', flexShrink: 0 }} />
                {isSidebarOpen && <span>Liste des Traitements</span>}
                {isSidebarOpen && (countAttestationsEnCours + countDiplomesEnCours) > 0 && !sousMenuOuvert && (
                  <span style={{ backgroundColor: '#dd6b20', color: 'white', fontSize: '0.7rem', padding: '1px 6px', borderRadius: '8px', fontWeight: 'bold', flexShrink: 0 }}>
                    {countAttestationsEnCours + countDiplomesEnCours}
                  </span>
                )}
              </div>
              {isSidebarOpen && <LuChevronDown style={{ fontSize: '0.9rem', color: '#a0aec0', transform: sousMenuOuvert ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }} />}
            </li>

            {isSidebarOpen && sousMenuOuvert && (
              <ul style={{
                listStyle: 'none',
                margin: '4px 0 8px 22px',
                paddingLeft: '12px',
                borderLeft: '1.5px solid #dadce0',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}>
                <li 
                  className={`sidebar-item sub-item ${activeMenu === 'traitement_attestation' ? 'active' : ''}`} 
                  onClick={() => { setFilterType('ATTESTATION'); setActiveMenu('traitement_attestation'); }}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  title="Traitement attestation"
                >
                  <span>📜 Traitement attestation</span>
                  {countAttestationsEnCours > 0 && (
                    <span style={{ backgroundColor: '#e53e3e', color: 'white', fontSize: '0.7rem', fontWeight: 'bold', padding: '1px 6px', borderRadius: '8px' }}>
                      {countAttestationsEnCours}
                    </span>
                  )}
                </li>
                <li 
                  className={`sidebar-item sub-item ${activeMenu === 'traitement_releve_notes' ? 'active' : ''}`} 
                  onClick={() => { setFilterType(''); setActiveMenu('traitement_releve_notes'); }}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  title="Traitement relevé de notes"
                >
                  <span>📜 Traitement relevé de notes</span>
                  {(() => {
                    const sourceDemandes = typeof listeDemandes !== 'undefined' ? listeDemandes : (typeof demandes !== 'undefined' ? demandes : []);
                    const nbReleves = sourceDemandes.filter((d) => {
                      const doc = String(d.type_document || d.document || '').toUpperCase();
                      const st = String(d.statut || '').toUpperCase();
                      return (doc.includes('RELEVE') || doc.includes('NOTE')) && (st === 'EN_TRAITEMENT' || st === 'EN_COURS');
                    }).length;

                    return nbReleves > 0 ? (
                      <span style={{ backgroundColor: '#e53e3e', color: 'white', fontSize: '0.7rem', fontWeight: 'bold', padding: '1px 6px', borderRadius: '8px' }}>
                        {nbReleves}
                      </span>
                    ) : null;
                  })()}
                </li>
                

                <li 
                  className={`sidebar-item sub-item ${activeMenu === 'traitement_diplome' ? 'active' : ''}`} 
                  onClick={() => { setFilterType('DIPLOME'); setActiveMenu('traitement_diplome'); }}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  title="Traitement diplôme"
                >
                  <span>🎓 Traitement diplôme</span>
                  {countDiplomesEnCours > 0 && (
                    <span style={{ backgroundColor: '#e53e3e', color: 'white', fontSize: '0.7rem', fontWeight: 'bold', padding: '1px 6px', borderRadius: '8px' }}>
                      {countDiplomesEnCours}
                    </span>
                  )}
                </li>
              </ul>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '8px 12px' }} />

            <li 
              className={`sidebar-item ${activeMenu === 'liste_etablissements' ? 'active' : ''}`} 
              onClick={() => setActiveMenu('liste_etablissements')}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: isSidebarOpen ? 'flex-start' : 'center', 
                gap: '12px', 
                padding: '10px 1.5rem', 
                cursor: 'pointer', 
                color: '#5f6368',
                whiteSpace: 'nowrap'
              }}
              title="Liste des Établissements"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'liste_etablissements' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'liste_etablissements' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <LuSchool style={{ fontSize: '1.2rem', color: '#5f6368', flexShrink: 0 }} />
              {isSidebarOpen && <span>Liste des Établissements</span>}
            </li>

            <li 
              className={`sidebar-item ${activeMenu === 'liste_examens' ? 'active' : ''}`} 
              onClick={() => setActiveMenu('liste_examens')}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: isSidebarOpen ? 'flex-start' : 'center', 
                gap: '14px', 
                padding: '12px 1.5rem', 
                cursor: 'pointer', 
                color: '#5f6368', 
                whiteSpace: 'nowrap' 
              }}
              title="Examens et Matières"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'liste_examens' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'liste_examens' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <LuAward style={{ fontSize: '1.35rem', flexShrink: 0 }} />
              {isSidebarOpen && <span>Examens et Matières</span>}
            </li>

            <li 
              className={`sidebar-item ${activeMenu.startsWith('liste_') && ['liste_secteurs', 'liste_filieres', 'liste_metiers'].includes(activeMenu) ? 'active' : ''}`} 
              onClick={() => isSidebarOpen && setChampOuvert(!champOuvert)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: isSidebarOpen ? 'space-between' : 'center', 
                padding: '10px 1.5rem', 
                cursor: isSidebarOpen ? 'pointer' : 'default', 
                color: '#5f6368',
                whiteSpace: 'nowrap'
              }}
              title="Champ professionnel"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'liste_' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'liste_' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <LuBriefcase style={{ fontSize: '1.2rem', color: '#5f6368', flexShrink: 0 }} />
                {isSidebarOpen && <span>Champ professionnel</span>}
              </div>
              {isSidebarOpen && (
                <LuChevronDown style={{ 
                  fontSize: '0.9rem', 
                  color: '#a0aec0', 
                  transform: champOuvert ? 'rotate(180deg)' : 'rotate(0deg)', 
                  transition: 'transform 0.2s' 
                }} />
              )}
            </li>

            {isSidebarOpen && champOuvert && (
              <ul style={{
                listStyle: 'none',
                margin: '4px 0 8px 22px',
                paddingLeft: '12px',
                borderLeft: '1.5px solid #dadce0',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}>
                <li 
                  className={`sidebar-item sub-item ${activeMenu === 'liste_secteurs' ? 'active' : ''}`} 
                  onClick={() => setActiveMenu('liste_secteurs')}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  title="Secteurs"
                >
                  <LuFolder style={{ fontSize: '1rem', color: '#718096', flexShrink: 0 }} />
                  <span>Secteurs</span>
                </li>
                
                <li 
                  className={`sidebar-item sub-item ${activeMenu === 'liste_filieres' ? 'active' : ''}`} 
                  onClick={() => setActiveMenu('liste_filieres')}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  title="Filières"
                >
                  <LuFileText style={{ fontSize: '1rem', color: '#718096', flexShrink: 0 }} />
                  <span>Filières</span>
                </li>
                
                <li 
                  className={`sidebar-item sub-item ${activeMenu === 'liste_metiers' ? 'active' : ''}`} 
                  onClick={() => setActiveMenu('liste_metiers')}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  title="Métiers"
                >
                  <LuHammer style={{ fontSize: '1rem', color: '#718096', flexShrink: 0 }} />
                  <span>Métiers</span>
                </li>
              </ul>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '8px 12px' }} />

            <li 
              className={`sidebar-item ${activeMenu === 'resultat_etablissement' ? 'active' : ''}`}
              onClick={() => setActiveMenu('resultat_etablissement')}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                gap: '12px', 
                padding: '10px 1.5rem', 
                cursor: 'pointer', 
                color: '#5f6368',
                whiteSpace: 'nowrap'
              }}
              title="Résultat par Etablissement"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'resultat_etablissement' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'resultat_etablissement' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
              >
              <LuCalendar style={{ fontSize: '1.2rem', color: '#5f6368', flexShrink: 0 }} />
              <span>Résultat par Etablissement</span>
            </li>

            

            <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '8px 12px' }} />
            
            <li 
              className={`sidebar-item ${activeMenu === 'historique' ? 'active' : ''}`} 
              onClick={() => setActiveMenu('historique')} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                gap: '12px', 
                padding: '10px 1.5rem', 
                cursor: 'pointer', 
                color: activeMenu === 'historique' ? '#1a73e8' : '#5f6368',
                backgroundColor: activeMenu === 'historique' ? '#e8f0fe' : 'transparent',
                fontWeight: activeMenu === 'historique' ? '600' : 'normal',
                borderRadius: '0 24px 24px 0',
                whiteSpace: 'nowrap'
              }}
              title="Historique"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f3f4';
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.color = '#1ae870';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = activeMenu === 'Historique' ? 'var(--bg-card)' : 'var(--bg-card)';
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.color = activeMenu === 'Historique' ? 'var(--text-primary)' : 'var(--text-primary)';
                }}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: activeMenu === 'historique' ? '#1a73e8' : '#5f6368', flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>

              {isSidebarOpen && <span>Historique</span>}
            </li>

            <button 
              type="button" 
              onClick={() => setActiveMenu('simulateur_etudiant')}
              style={{ backgroundColor: '#34a853', color: '#fff', margin: '10px', padding: '8px', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
            >
              📱 Simuler un Étudiant
            </button>


          </ul>
        </div>
    </div>
  );
};

export default Sidebar;
