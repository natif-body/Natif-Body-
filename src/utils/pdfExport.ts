import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { genericFoodsDB } from '../data/genericFoodsDB';
import { getVisualMeasure } from '../lib/measurements';

export const exportPlanToPDF = (
  userName: string,
  dayType: string,
  plan: any,
  macros: any,
  filename: string
) => {
  const pdf = new jsPDF('p', 'pt', 'a4');

  // En-tête
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(24, 24, 27);
  pdf.text('Plan Alimentaire', 40, 60);

  pdf.setFontSize(14);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Client : ${userName}`, 40, 85);
  pdf.text(`Journée : ${dayType}`, 40, 105);

  // Objectifs
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(24, 24, 27);
  pdf.text('Objectifs Journaliers', 40, 145);

  autoTable(pdf, {
    startY: 160,
    head: [['Calories', 'Protéines', 'Glucides', 'Lipides']],
    body: [
      [
        `${Number(macros.kcal).toFixed(1).replace(/\.0$/, "")} kcal`,
        `${Number(macros.protein).toFixed(1).replace(/\.0$/, "")} g`,
        `${Number(macros.carbs).toFixed(1).replace(/\.0$/, "")} g`,
        `${Number(macros.fat).toFixed(1).replace(/\.0$/, "")} g`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 12, halign: 'center', cellPadding: 8 },
  });

  // Repas
  const lastY = (pdf as any).lastAutoTable.finalY + 40;
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Détails des Repas', 40, lastY);

  let mealData: any[] = [];
  
  if (plan.isCustom && plan.customMeals) {
    // Dynamic generation
    const storedState = localStorage.getItem('nutrition_app_state');
    let foods: any[] = [];
    let pmms: any[] = [];
    if (storedState) {
      const parsed = JSON.parse(storedState);
      foods = parsed.foods || [];
      pmms = parsed.prepMyMeals || [];
    }

    if (plan.customMeals && Array.isArray(plan.customMeals)) {
      plan.customMeals.forEach((meal: any) => {
        mealData.push([{ content: meal.name, colSpan: 2, styles: { fontStyle: 'bold', fillColor: [244, 244, 245], textColor: [0,0,0] } }]);
        if (meal.pmms && Array.isArray(meal.pmms)) {
          meal.pmms.forEach((pmmItem: any) => {
             const pData = pmms.find((p: any) => p.id === pmmItem.id);
             const qty = pmmItem.quantity || 500;
             if (pData) mealData.push([pData.name, `${qty} g (${qty >= 900 ? '1 barquette XL' : '1/2 barquette'})`]);
          });
        }
        if (meal.items && Array.isArray(meal.items)) {
          meal.items.forEach((item: any) => {
             const fData = foods.find((f: any) => f.id === item.foodId) || genericFoodsDB.find((f: any) => f.id === item.foodId);
             if (fData) {
               const unitStr = fData.unit === 'portion' ? 'portion(s)' : fData.unit.replace('100', '');
               const measure = getVisualMeasure(fData.name, item.quantity, fData.unit, fData.family);
               mealData.push([fData.name, measure ? `${item.quantity} ${unitStr} (${measure})` : `${item.quantity} ${unitStr}`]);
             }
          });
        }
      });
    }
  } else {
    // Legacy generation
    mealData = [
      [{ content: 'Matin (Shaker liquide)', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [244, 244, 245], textColor: [0,0,0] } }],
      ['Whey isolate Nutripure', `${plan.wheyG} g`],
      ['Flocons d\'avoine', `${plan.avoineG} g`],
      ['Fruits rouges', `${plan.fruitsRougesG} g`],
      ['Lait végétal (amande/noisette)', `${plan.bjorgMl} ml`],

      [{ content: 'Midi & Pré-entraînement', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [244, 244, 245], textColor: [0,0,0] } }],
      ['Prep My Meal (Midi)', '500 g'],
      ['Banane', `${plan.bananeG} g`],
      ['Pain complet / seigle', `${plan.painSeigleG} g`],
      ['Beurre de cacahuètes', `${plan.beurreCacahuetesG} g`],

      [{ content: 'Soir (Repas principal)', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [244, 244, 245], textColor: [0,0,0] } }],
      ['Prep My Meal (Soir)', '500 g'],
      ['Skyr 0%', `${plan.skyrG} g`],
      ['Soupe aux légumes', `${plan.soupeMl} ml`],
      ['Huile d\'olive', `${plan.huileOliveG} g`],
    ];
  }

  autoTable(pdf, {
    startY: lastY + 15,
    head: [['Aliment', 'Quantité']],
    body: mealData,
    theme: 'grid',
    headStyles: { fillColor: [24, 24, 27], textColor: [255, 255, 255] },
    styles: { fontSize: 11, cellPadding: 6 },
    columnStyles: {
      1: { halign: 'right', fontStyle: 'bold' }
    }
  });

  // Footer
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'italic');
  pdf.setTextColor(150, 150, 150);
  const footerY = pdf.internal.pageSize.getHeight() - 30;
  pdf.text('Généré par l\'application Natif Food.', 40, footerY);

  pdf.save(`${filename}.pdf`);
};

export const exportBilanToPDF = (request: {
  id: string;
  createdAt: string;
  status: string;
  notesInternes?: string[];
  data: {
    prenom: string;
    nom: string;
    conditionPhysique?: string;
    dureeSituation?: string;
    ressentis?: string[];
    aucuneContrainte?: boolean;
    contraintesPhysiquesDetails?: string;
    declic?: string;
    objectifPrioritaire?: string;
    premiersResultatsDelai?: string;
    resultatsRecherches?: string[];
    impactAttendu?: string;
    importancePersonnelle?: string;
    tempsPenseeReprise?: string;
    determination?: number;
    sommeil?: string;
    stress?: number;
    eauParJour?: string;
    tabac?: string;
    alimentationType?: string;
    alimentationContraintes?: string;
    activitePhysiqueNiveau?: string;
    activitePhysiqueDetails?: string;
    frequenceHebdo?: number;
    disponibilites?: Record<string, string[]>;
    encouragement?: string;
    demarrage?: string;
    telephone?: string;
    email?: string;
    profession?: string;
    meilleurHoraireContact?: string;
    adressePostale?: string;
  };
}) => {
  const d = request.data;
  const pdf = new jsPDF('p', 'pt', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 40;

  // Bandeau d'en-tête
  pdf.setFillColor(24, 24, 27);
  pdf.rect(0, 0, pageWidth, 92, 'F');
  pdf.setFillColor(16, 185, 129);
  pdf.rect(0, 92, pageWidth, 4, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.setTextColor(52, 211, 153);
  pdf.text('NATIF BODY • BILAN DE FORME COMPLET (17 ÉTAPES)', margin, 32);

  pdf.setFontSize(22);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`${d.prenom || ''} ${d.nom || ''}`.trim() || 'Adhérent', margin, 60);

  const statusLabel =
    request.status === 'en_attente'
      ? 'Statut : En attente'
      : request.status === 'valide'
      ? 'Statut : Validé (compte créé)'
      : 'Statut : Archivé';
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(212, 212, 216);
  pdf.text(`Reçu le ${request.createdAt || '—'}   •   ${statusLabel}`, margin, 78);

  let currentY = 116;

  const addSectionTable = (
    title: string,
    rows: [string, string][],
    accentColor: [number, number, number] = [16, 185, 129]
  ) => {
    const cleanRows = rows.filter(([, val]) => val && val.trim().length > 0);
    if (cleanRows.length === 0) return;

    autoTable(pdf, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [[{ content: title, colSpan: 2 }]],
      body: cleanRows,
      theme: 'grid',
      headStyles: {
        fillColor: accentColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10.5,
        cellPadding: 7,
      },
      styles: {
        fontSize: 9.5,
        cellPadding: 6,
        textColor: [39, 39, 42],
        lineColor: [228, 228, 231],
        lineWidth: 0.5,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { cellWidth: 165, fontStyle: 'bold', fillColor: [250, 250, 250], textColor: [63, 63, 70] },
        1: { cellWidth: pageWidth - margin * 2 - 165 },
      },
    });
    currentY = ((pdf as any).lastAutoTable?.finalY || currentY) + 14;
  };

  // 1 à 3. Condition physique & Ressentis
  addSectionTable('1 à 3. Condition physique & Ressentis', [
    ['Condition physique', d.conditionPhysique || 'Non renseignée'],
    ['Durée de la situation', d.dureeSituation || 'Non renseignée'],
    ['Ressentis au quotidien', (d.ressentis && d.ressentis.length > 0) ? d.ressentis.join(', ') : 'Aucun précisé'],
  ]);

  // 4. Contraintes physiques & Antécédents
  const hasPain = !d.aucuneContrainte && Boolean(d.contraintesPhysiquesDetails?.trim());
  addSectionTable(
    '4. Contraintes physiques & Antécédents',
    [
      [
        'Déclaration',
        hasPain
          ? d.contraintesPhysiquesDetails!.trim()
          : 'Aucune contrainte physique signalée par le futur adhérent.',
      ],
    ],
    hasPain ? [217, 119, 6] : [16, 185, 129]
  );

  // 5 à 8. Déclic & Objectifs
  addSectionTable('5 à 8. Déclic & Objectifs', [
    ['Déclic', d.declic || '—'],
    ['Objectif n°1 prioritaire', d.objectifPrioritaire || '—'],
    ['Délai souhaité', d.premiersResultatsDelai || '—'],
    [
      'Résultats recherchés',
      (d.resultatsRecherches && d.resultatsRecherches.length > 0) ? d.resultatsRecherches.join(', ') : '—',
    ],
  ]);

  // Motivations & Détermination
  addSectionTable('Motivations, Temporalité & Détermination', [
    ['Impact attendu', d.impactAttendu || '—'],
    ['Importance personnelle', d.importancePersonnelle || '—'],
    ['Pense à reprendre depuis', d.tempsPenseeReprise || '—'],
    ['Niveau de détermination', d.determination !== undefined ? `${d.determination} / 10` : '—'],
  ]);

  // Mode de vie & Habitudes
  const lifestyleRows: [string, string][] = [];
  if (d.sommeil) lifestyleRows.push(['Sommeil', d.sommeil]);
  if (d.stress !== undefined) lifestyleRows.push(['Niveau de stress', `${d.stress} / 10`]);
  if (d.eauParJour) lifestyleRows.push(['Hydratation (eau/jour)', d.eauParJour]);
  if (d.tabac) lifestyleRows.push(['Tabac', d.tabac]);
  if (d.alimentationType || d.alimentationContraintes) {
    lifestyleRows.push([
      'Alimentation',
      [d.alimentationType, d.alimentationContraintes ? `Contraintes : ${d.alimentationContraintes}` : '']
        .filter(Boolean)
        .join(' • '),
    ]);
  }
  if (d.activitePhysiqueNiveau || d.activitePhysiqueDetails) {
    lifestyleRows.push([
      'Activité physique actuelle',
      [d.activitePhysiqueNiveau, d.activitePhysiqueDetails].filter(Boolean).join(' • '),
    ]);
  }
  if (lifestyleRows.length > 0) {
    addSectionTable('Mode de vie & Habitudes quotidiennes', lifestyleRows);
  }

  // 12 & 13. Fréquence & Disponibilités
  const dispoRows: [string, string][] = [
    ['Fréquence hebdomadaire', d.frequenceHebdo ? `${d.frequenceHebdo} fois / semaine` : '—'],
  ];
  if (d.disponibilites) {
    Object.entries(d.disponibilites).forEach(([jour, slots]) => {
      dispoRows.push([
        jour,
        Array.isArray(slots) && slots.length > 0 ? slots.join(', ') : '—',
      ]);
    });
  }
  addSectionTable('12 & 13. Fréquence & Disponibilités', dispoRows);

  // 14 & 15. Entourage & Démarrage
  addSectionTable('14 & 15. Entourage & Démarrage', [
    ['Entourage encourageant', d.encouragement || '—'],
    ['Démarrage souhaité', d.demarrage || '—'],
  ]);

  // 16. Coordonnées de contact
  addSectionTable('16. Coordonnées de contact', [
    ['Téléphone', d.telephone || '—'],
    ['Email', d.email || '—'],
    ['Profession', d.profession || '—'],
    ['Meilleur horaire de contact', d.meilleurHoraireContact || '—'],
    ['Adresse postale', d.adressePostale || '—'],
  ]);

  // Notes internes coach
  if (request.notesInternes && request.notesInternes.length > 0) {
    addSectionTable(
      'Notes internes de suivi Coach',
      request.notesInternes.map((note, idx) => [`Note #${idx + 1}`, note]),
      [63, 63, 70]
    );
  }

  // Pied de page sur chaque page
  const pageCount = pdf.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    const pageH = pdf.internal.pageSize.getHeight();
    pdf.setFont('helvetica', 'italic');
    pdf.setFontSize(9);
    pdf.setTextColor(140, 140, 145);
    pdf.text('Natif Body • Bilan de forme confidentiel', margin, pageH - 22);
    pdf.text(`Page ${i} / ${pageCount}`, pageWidth - margin, pageH - 22, { align: 'right' });
  }

  const safeName = `${d.prenom || 'Adherent'}_${d.nom || ''}`
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_');

  pdf.save(`Bilan_Forme_${safeName}.pdf`);
};
