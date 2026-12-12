import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../store/AppContext';
import { BilanDeFormeRequest, User } from '../../types';
import { exportBilanToPDF } from '../../utils/pdfExport';
import { 
  ClipboardCheck, Clock, CheckCircle2, AlertTriangle, 
  Phone, Mail, Calendar, UserPlus, FileText, ChevronRight, 
  X, Check, Sparkles, MapPin, Briefcase, Heart, Dumbbell, Send, Trash2,
  Moon, Droplets, Cigarette, Utensils, Activity, Target, Download, KeyRound
} from 'lucide-react';

export const PendingBilanRequests: React.FC = () => {
  const { 
    users,
    bilanRequests, 
    addBilanInternalNote, 
    createMemberFromBilan 
  } = useAppContext();

  const [filterStatus, setFilterStatus] = useState<'all' | 'valide' | 'en_attente' | 'refuse'>('all');
  const [selectedRequest, setSelectedRequest] = useState<BilanDeFormeRequest | null>(null);
  const [newNote, setNewNote] = useState('');
  const [createdMemberInfo, setCreatedMemberInfo] = useState<{ name: string; pin: string; email: string } | null>(null);

  const getLinkedMemberCredentials = (req: BilanDeFormeRequest): { email: string; pin: string; user?: User } | null => {
    const linkedUser =
      (req.createdUserId ? users.find(u => u.id === req.createdUserId) : undefined) ||
      users.find(u => u.email.toLowerCase() === (req.createdUserEmail || req.data.email || '').toLowerCase());
    if (linkedUser) {
      return {
        email: linkedUser.email,
        pin: linkedUser.pin || req.createdUserPin || '—',
        user: linkedUser,
      };
    }
    if (req.createdUserEmail || req.createdUserPin) {
      return {
        email: req.createdUserEmail || req.data.email,
        pin: req.createdUserPin || '—',
      };
    }
    return null;
  };

  const filteredRequests = bilanRequests.filter(req => {
    if (filterStatus === 'all') return true;
    return req.status === filterStatus;
  });

  const createdCount = bilanRequests.filter(r => r.status === 'valide').length;
  const pendingCount = bilanRequests.filter(r => r.status === 'en_attente').length;

  const handleCreateMember = (requestId: string) => {
    try {
      const newUser = createMemberFromBilan(requestId);
      setCreatedMemberInfo({
        name: newUser.name,
        pin: newUser.pin || '1234',
        email: newUser.email
      });
      const updatedReq = bilanRequests.find(r => r.id === requestId);
      if (updatedReq) {
        setSelectedRequest({
          ...updatedReq,
          status: 'valide',
          createdUserId: newUser.id,
          createdUserEmail: newUser.email,
          createdUserPin: newUser.pin,
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNote = (requestId: string) => {
    if (!newNote.trim()) return;
    addBilanInternalNote(requestId, newNote.trim());
    setNewNote('');
    // refresh drawer request
    if (selectedRequest) {
      setSelectedRequest({
        ...selectedRequest,
        notesInternes: [...(selectedRequest.notesInternes || []), newNote.trim()]
      });
    }
  };

  useEffect(() => {
    if (!selectedRequest) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedRequest(null);
        setCreatedMemberInfo(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRequest]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black text-white tracking-tight">Bilans de forme &amp; Inscriptions</h1>
            {createdCount > 0 && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black">
                {createdCount} compte{createdCount > 1 ? 's' : ''} créé{createdCount > 1 ? 's' : ''}
              </span>
            )}
            {pendingCount > 0 && (
              <span className="px-3 py-1 rounded-full bg-amber-500 text-zinc-950 text-xs font-black">
                {pendingCount} à traiter
              </span>
            )}
          </div>
          <p className="text-zinc-400 text-sm">
            Chaque bilan validé crée automatiquement le compte adhérent (identifiant + PIN). L'adhérent complète ensuite Natif Training et Natif Food dès sa première connexion.
          </p>
        </div>

        {/* STATUS TABS */}
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-1">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'valide', label: 'Comptes créés' },
            { id: 'en_attente', label: 'En attente' },
            { id: 'refuse', label: 'Archivés' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterStatus === tab.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* REQUESTS LIST */}
      {filteredRequests.length === 0 ? (
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 space-y-3">
          <ClipboardCheck className="w-12 h-12 mx-auto stroke-1" />
          <p className="text-base font-bold text-zinc-400">Aucun bilan de forme dans cette catégorie</p>
          <p className="text-xs">Les futurs adhérents qui remplissent le bilan depuis la page d'accueil apparaîtront automatiquement ici avec leurs accès générés.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRequests.map(req => {
            const d = req.data;
            const isPending = req.status === 'en_attente';
            const hasPain = !d.aucuneContrainte && d.contraintesPhysiquesDetails;
            const creds = getLinkedMemberCredentials(req);

            return (
              <div
                key={req.id}
                className={`bg-zinc-900/70 border rounded-3xl p-5 transition-all hover:border-zinc-700 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                  isPending ? 'border-amber-500/40 shadow-lg shadow-amber-500/5' : 'border-zinc-800'
                }`}
              >
                {/* CANDIDATE INFO */}
                <div className="space-y-2.5 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-black text-white">{d.prenom} {d.nom}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      isPending ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    }`}>
                      {req.status === 'en_attente' ? 'Compte à créer' : req.status === 'valide' ? 'Compte créé auto' : 'Archivé'}
                    </span>
                    <span className="text-xs text-zinc-500">Reçu le {req.createdAt}</span>
                  </div>

                  <div className="text-xs text-zinc-300 space-y-1">
                    <p>
                      <strong>Objectif n°1 :</strong> <span className="text-emerald-400 font-bold">{d.objectifPrioritaire}</span> • Souhait : {d.premiersResultatsDelai}
                    </p>
                    <p className="text-zinc-400">
                      Disponibilité : <span className="text-zinc-200">{d.frequenceHebdo} séances / semaine</span> • Démarrage : <span className="text-zinc-200">{d.demarrage}</span>
                    </p>
                  </div>

                  {/* ACCESS CREDENTIALS STRIP */}
                  {creds && (
                    <div className="inline-flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-xl bg-zinc-950 border border-emerald-500/25 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Accès membre :</span>
                      </span>
                      <span className="font-mono text-zinc-200">{creds.email}</span>
                      <span className="text-zinc-600">•</span>
                      <span className="text-zinc-400">
                        PIN : <strong className="font-mono text-emerald-400 text-sm">{creds.pin}</strong>
                      </span>
                    </div>
                  )}

                  {/* PAIN HIGHLIGHT */}
                  <div>
                    {hasPain ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Contraintes physiques : {d.contraintesPhysiquesDetails}</span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 font-medium">
                        <Check className="w-3 h-3 text-emerald-500" /> Aucune contrainte physique
                      </span>
                    )}
                  </div>
                </div>

                {/* CONTACT & ACTION */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href={`tel:${d.telephone}`}
                    className="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl border border-zinc-700 text-xs font-bold transition-colors flex items-center gap-1.5"
                    title={`Appeler (${d.meilleurHoraireContact || 'En journée'})`}
                  >
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>{d.telephone}</span>
                  </a>

                  <button
                    onClick={() => setSelectedRequest(req)}
                    className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2"
                  >
                    <span>Consulter le bilan (17 étapes)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL 17-STEP CENTERED MODAL */}
      {selectedRequest && (
        <div
          onClick={() => {
            setSelectedRequest(null);
            setCreatedMemberInfo(null);
          }}
          className="fixed inset-0 bg-zinc-950/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92vh] bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
          >
            {/* STICKY MODAL HEADER */}
            <div className="flex items-start sm:items-center justify-between gap-4 border-b border-zinc-800 px-6 sm:px-8 py-5 bg-zinc-900/95 shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                    Bilan de forme complet
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    selectedRequest.status === 'en_attente'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  }`}>
                    {selectedRequest.status === 'en_attente' ? 'À traiter' : selectedRequest.status === 'valide' ? 'Compte créé' : 'Archivé'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white truncate">
                  {selectedRequest.data.prenom} {selectedRequest.data.nom}
                </h2>
                <p className="text-xs text-zinc-400">Reçu le {selectedRequest.createdAt}</p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => exportBilanToPDF(selectedRequest)}
                  title="Télécharger le bilan complet en PDF"
                  className="h-10 px-3.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 flex items-center gap-2 text-xs font-bold transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Télécharger PDF</span>
                  <span className="sm:hidden">PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRequest(null);
                    setCreatedMemberInfo(null);
                  }}
                  title="Fermer"
                  className="w-10 h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* SCROLLABLE CONTENT BODY */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">

            {/* MEMBER ACCOUNT CREDENTIALS BANNER (AUTO-CREATED OR JUST CREATED) */}
            {(() => {
              const modalCreds = createdMemberInfo
                ? { email: createdMemberInfo.email, pin: createdMemberInfo.pin }
                : getLinkedMemberCredentials(selectedRequest);
              if (!modalCreds) return null;
              return (
                <div className="p-5 bg-emerald-500/10 border border-emerald-500/40 rounded-2xl space-y-2.5 animate-in zoom-in-95">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Espace membre actif — Identifiants de connexion</span>
                  </div>
                  <p className="text-xs text-zinc-300">
                    Ces identifiants permettent à l'adhérent de se connecter pour remplir ses questionnaires <strong>Natif Training</strong> et <strong>Natif Food</strong>. Vous choisirez son programme sportif et validerez son plan alimentaire depuis sa fiche client.
                  </p>
                  <div className="bg-zinc-950 rounded-xl p-3.5 text-xs font-mono grid grid-cols-1 sm:grid-cols-2 gap-2 text-zinc-200 border border-zinc-800">
                    <div>
                      <span className="text-zinc-500 block font-sans text-[10px] uppercase font-bold mb-0.5">Identifiant (email)</span>
                      <span className="text-white font-bold">{modalCreds.email}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block font-sans text-[10px] uppercase font-bold mb-0.5">Code PIN</span>
                      <span className="text-emerald-400 font-black text-base tracking-widest">{modalCreds.pin}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* QUICK ACTIONS BAR */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selectedRequest.data.telephone}`}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Appeler</span>
                </a>
                <a
                  href={`mailto:${selectedRequest.data.email}`}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Email</span>
                </a>
              </div>

              {selectedRequest.status === 'en_attente' && !getLinkedMemberCredentials(selectedRequest) && (
                <button
                  onClick={() => handleCreateMember(selectedRequest.id)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/30 flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Créer le compte membre</span>
                </button>
              )}
            </div>

            {/* 17 STEPS ANSWERS BREAKDOWN (2-COLUMN RESPONSIVE GRID) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs items-start">
              
              {/* Section 1 : État actuel */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-2.5">
                <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400">
                  1 à 3. Condition physique & Ressentis
                </h4>
                <div className="grid grid-cols-2 gap-2 text-zinc-300">
                  <div><strong>Condition physique :</strong> {selectedRequest.data.conditionPhysique}</div>
                  <div><strong>Durée de la situation :</strong> {selectedRequest.data.dureeSituation}</div>
                </div>
                <div>
                  <strong className="block text-zinc-400 mb-1">Ressentis au quotidien :</strong>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.data.ressentis.map(r => (
                      <span key={r} className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 text-[11px] font-medium">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Section 2 : Contraintes physiques (Mise en avant) */}
              <div className={`rounded-2xl p-4 space-y-2 border-2 ${
                !selectedRequest.data.aucuneContrainte && selectedRequest.data.contraintesPhysiquesDetails 
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-200' 
                  : 'bg-zinc-950/70 border-zinc-800 text-zinc-300'
              }`}>
                <div className="flex items-center gap-2 font-black text-sm uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>4. Contraintes physiques & Antécédents</span>
                </div>
                {selectedRequest.data.aucuneContrainte ? (
                  <p className="text-zinc-400">Aucune contrainte physique signalée par l'adhérent.</p>
                ) : (
                  <div className="text-white font-medium bg-zinc-900/80 p-3 rounded-xl border border-amber-500/30">
                    {selectedRequest.data.contraintesPhysiquesDetails}
                  </div>
                )}
              </div>

              {/* Section 3 : Déclic & Objectifs */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400">
                  5 à 8. Déclic & Objectifs
                </h4>
                <p><strong>Déclic :</strong> {selectedRequest.data.declic}</p>
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                  <p className="font-bold text-emerald-400 text-sm">
                    Objectif n°1 prioritaire : {selectedRequest.data.objectifPrioritaire}
                  </p>
                  <p className="text-zinc-400 mt-1">Délai souhaité pour les premiers résultats : {selectedRequest.data.premiersResultatsDelai}</p>
                </div>
                <div>
                  <strong className="block text-zinc-400 mb-1">Tous les résultats recherchés :</strong>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.data.resultatsRecherches.map(res => (
                      <span key={res} className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-[11px]">
                        {res}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Section 4 : Motivations & Vision */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-2">
                <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400">
                  Motivations, Temporalité & Détermination
                </h4>
                <p><strong>Impact et importance :</strong> {selectedRequest.data.impactAttendu}</p>
                {selectedRequest.data.importancePersonnelle && selectedRequest.data.importancePersonnelle !== selectedRequest.data.impactAttendu && (
                  <p><strong>Importance personnelle :</strong> {selectedRequest.data.importancePersonnelle}</p>
                )}
                <p><strong>Pense à reprendre depuis :</strong> {selectedRequest.data.tempsPenseeReprise}</p>
                {selectedRequest.data.determination !== undefined && (
                  <div className="flex items-center gap-2 pt-1">
                    <strong className="text-zinc-300">Niveau de détermination (1-10) :</strong>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-black text-xs border border-emerald-500/30">
                      <Target className="w-3.5 h-3.5" />
                      {selectedRequest.data.determination} / 10
                    </span>
                  </div>
                )}
              </div>

              {/* Section 4 bis : Mode de vie & Habitudes */}
              {(selectedRequest.data.sommeil || selectedRequest.data.stress !== undefined || selectedRequest.data.eauParJour || selectedRequest.data.tabac || selectedRequest.data.alimentationType || selectedRequest.data.activitePhysiqueNiveau) && (
                <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-3">
                  <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    <span>Mode de vie & Habitudes quotidiennes</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-zinc-300">
                    {selectedRequest.data.sommeil && (
                      <div className="flex items-center gap-2 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                        <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">Sommeil</div>
                          <div className="font-semibold text-zinc-200">{selectedRequest.data.sommeil}</div>
                        </div>
                      </div>
                    )}
                    {selectedRequest.data.stress !== undefined && (
                      <div className="flex items-center gap-2 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                        <Heart className="w-4 h-4 text-rose-400 shrink-0" />
                        <div>
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">Stress (1-10)</div>
                          <div className="font-semibold text-zinc-200">{selectedRequest.data.stress} / 10</div>
                        </div>
                      </div>
                    )}
                    {selectedRequest.data.eauParJour && (
                      <div className="flex items-center gap-2 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                        <Droplets className="w-4 h-4 text-cyan-400 shrink-0" />
                        <div>
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">Hydratation Eau/jour</div>
                          <div className="font-semibold text-zinc-200">{selectedRequest.data.eauParJour}</div>
                        </div>
                      </div>
                    )}
                    {selectedRequest.data.tabac && (
                      <div className="flex items-center gap-2 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/80">
                        <Cigarette className="w-4 h-4 text-amber-400 shrink-0" />
                        <div>
                          <div className="text-[10px] text-zinc-500 uppercase font-bold">Tabac</div>
                          <div className="font-semibold text-zinc-200">{selectedRequest.data.tabac}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Alimentation & Activité physique */}
                  <div className="space-y-2 pt-1 border-t border-zinc-800/60 text-xs">
                    {(selectedRequest.data.alimentationType || selectedRequest.data.alimentationContraintes) && (
                      <div className="bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-1.5 font-bold text-zinc-200 mb-1">
                          <Utensils className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Alimentation :</span>
                        </div>
                        <p className="text-zinc-300">
                          <strong>Type :</strong> {selectedRequest.data.alimentationType || 'Non spécifié'} 
                          {selectedRequest.data.alimentationContraintes && (
                            <span className="ml-2 text-zinc-400">• Contraintes : {selectedRequest.data.alimentationContraintes}</span>
                          )}
                        </p>
                      </div>
                    )}
                    {(selectedRequest.data.activitePhysiqueNiveau || selectedRequest.data.activitePhysiqueDetails) && (
                      <div className="bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-1.5 font-bold text-zinc-200 mb-1">
                          <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Activité Physique actuelle :</span>
                        </div>
                        <p className="text-zinc-300">
                          <strong>Niveau :</strong> {selectedRequest.data.activitePhysiqueNiveau || 'Non spécifié'}
                          {selectedRequest.data.activitePhysiqueDetails && (
                            <span className="ml-2 text-zinc-400">• Détails : {selectedRequest.data.activitePhysiqueDetails}</span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Section 5 : Fréquence & Disponibilités */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400">
                  12 & 13. Fréquence & Disponibilités
                </h4>
                <p><strong>Fréquence hebdomadaire sûre :</strong> <span className="text-white font-bold">{selectedRequest.data.frequenceHebdo} fois / semaine</span></p>
                
                {/* Grille disponibilités */}
                <div className="border border-zinc-800 rounded-xl overflow-hidden">
                  <table className="w-full text-center text-[11px]">
                    <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                      <tr>
                        <th className="py-1 px-2 text-left">Jour</th>
                        <th>Créneaux cochés</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/50">
                      {Object.entries(selectedRequest.data.disponibilites).map(([jour, slots]: [string, any]) => (
                        <tr key={jour}>
                          <td className="py-1.5 px-2 text-left font-bold text-zinc-300">{jour}</td>
                          <td className="py-1.5 px-2 text-left">
                            {Array.isArray(slots) && slots.length > 0 ? (
                              <span className="text-emerald-400 font-semibold">{slots.join(', ')}</span>
                            ) : (
                              <span className="text-zinc-600">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 6 : Entourage & Démarrage */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-2">
                <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400">
                  14 & 15. Entourage & Démarrage
                </h4>
                <p><strong>Entourage encourageant :</strong> {selectedRequest.data.encouragement}</p>
                <p><strong>Démarrage souhaité :</strong> <span className="text-emerald-400 font-bold">{selectedRequest.data.demarrage}</span></p>
              </div>

              {/* Section 7 : Coordonnées complètes */}
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-4 space-y-2">
                <h4 className="font-black text-white text-sm uppercase tracking-wider text-emerald-400">
                  16. Coordonnées de contact
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-zinc-300">
                  <div><strong>Téléphone :</strong> {selectedRequest.data.telephone}</div>
                  <div><strong>Email :</strong> {selectedRequest.data.email}</div>
                  {selectedRequest.data.profession && <div><strong>Profession :</strong> {selectedRequest.data.profession}</div>}
                  {selectedRequest.data.meilleurHoraireContact && <div><strong>Horaire contact :</strong> {selectedRequest.data.meilleurHoraireContact}</div>}
                  {selectedRequest.data.adressePostale && <div className="sm:col-span-2"><strong>Adresse :</strong> {selectedRequest.data.adressePostale}</div>}
                </div>
              </div>

            </div>

            {/* INTERNAL COACH NOTES */}
            <div className="border-t border-zinc-800 pt-5 space-y-3">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Notes internes de suivi Coach</span>
              </h4>

              {selectedRequest.notesInternes && selectedRequest.notesInternes.length > 0 && (
                <div className="space-y-2">
                  {selectedRequest.notesInternes.map((note, idx) => (
                    <div key={idx} className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-300">
                      {note}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="Ajouter une note de suivi (ex: Appelé le 15/03, motivé)..."
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleAddNote(selectedRequest.id)}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Ajouter
                </button>
              </div>
            </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
