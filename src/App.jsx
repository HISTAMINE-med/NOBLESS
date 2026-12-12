import React, { useState, useEffect, useRef } from 'react';
import {
  Home, User, ShoppingBag, Wallet, Menu, Bell, QrCode, Calendar,
  Clock, Award, Stethoscope, Activity, FileText, BookOpen, Palette,
  ChevronRight, ChevronLeft, Check, X, Search, UserPlus,
  Send, ArrowUpRight, ArrowDownLeft, Plus, ShieldCheck,
  MapPin, Heart, Sparkles, Camera, Phone, Package, Truck, CheckCircle2,
  Volume2, Square, AlertCircle, Eye, Microscope, Radiation,
  Scale, Pill, Droplets, Bone, Flame, Bug, Compass, HardHat, LogOut, Lock, KeyRound
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  setDoc,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';

// Configuration Firebase Web (nobless-ufr)
const FIREBASE_CONFIG = {
  apiKey:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_API_KEY) ||
    'AIzaSyBLiYQwguGI63zXfmnchYWkSLcl60LFfak',
  authDomain:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN) ||
    'nobless-ufr.firebaseapp.com',
  projectId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_PROJECT_ID) ||
    'nobless-ufr',
  storageBucket:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_STORAGE_BUCKET) ||
    'nobless-ufr.firebasestorage.app',
  messagingSenderId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID) ||
    '48702945875',
  appId:
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FIREBASE_APP_ID) ||
    '1:48702945875:web:307f95a08e8d5eb126e4a6'
};

let db = null;
try {
  const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  db = getFirestore(app);
} catch (_err) {
  db = null;
}

// Initialisation globale sécurisée de tailwind pour éviter ReferenceError dans le sandbox d'aperçu
if (typeof globalThis !== 'undefined' && typeof globalThis.tailwind === 'undefined') {
  globalThis.tailwind = { config: {} };
}

// ============================================================================
// 1. DONNÉES DES THÈMES PAR SPÉCIALITÉ MÉDICALE (ORDRE CROISSANT DE GOMBOS)
// ============================================================================
const SPECIALTY_THEMES = [
  {
    id: 'default',
    name: 'NOBLESS Officiel UFR',
    price: 0,
    unlocked: true,
    primary: '#0284c7',
    secondary: '#0f172a',
    accent: '#38bdf8',
    bgSoft: '#f0f9ff',
    cardBg: '#ffffff',
    gradient: 'from-sky-600 via-blue-600 to-indigo-700',
    badgeText: 'NOBLESS • UFR Abidjan',
    objectLabel: 'Caducée & Stéthoscope',
    motifType: 'caduceus',
    description: 'Thème officiel de NOBLESS pour l’UFR des Sciences Médicales d’Abidjan.'
  },
  {
    id: 'med_travail',
    name: 'Médecine du travail',
    price: 150,
    unlocked: false,
    primary: '#d97706',
    secondary: '#451a03',
    accent: '#fbbf24',
    bgSoft: '#fffbeb',
    cardBg: '#ffffff',
    gradient: 'from-amber-600 via-yellow-600 to-orange-700',
    badgeText: 'Santé au Travail',
    objectLabel: 'Casque & Poumon Industriel',
    motifType: 'workmed',
    description: 'Sécurité professionnelle, ergonomie et prévention des risques.'
  },
  {
    id: 'bacterio',
    name: 'Bactériologie',
    price: 250,
    unlocked: false,
    primary: '#059669',
    secondary: '#064e3b',
    accent: '#34d399',
    bgSoft: '#ecfdf5',
    cardBg: '#ffffff',
    gradient: 'from-emerald-600 via-teal-600 to-green-700',
    badgeText: 'Labo Bactério',
    objectLabel: 'Boîte de Pétri & Bacilles',
    motifType: 'bacteria',
    description: 'Cultures microbiologiques, antibiogrammes et flore bactérienne.'
  },
  {
    id: 'pharmaco',
    name: 'Pharmacologie',
    price: 350,
    unlocked: false,
    primary: '#0d9488',
    secondary: '#134e4a',
    accent: '#2dd4bf',
    bgSoft: '#f0fdfa',
    cardBg: '#ffffff',
    gradient: 'from-teal-600 via-cyan-600 to-emerald-700',
    badgeText: 'Pharmaco Clinique',
    objectLabel: 'Gélules & Molécule',
    motifType: 'pharma',
    description: 'Pharmacocinétique, galénique et thérapeutique rationnelle.'
  },
  {
    id: 'med_legale',
    name: 'Médecine légale',
    price: 450,
    unlocked: false,
    primary: '#475569',
    secondary: '#0f172a',
    accent: '#94a3b8',
    bgSoft: '#f8fafc',
    cardBg: '#ffffff',
    gradient: 'from-slate-700 via-zinc-800 to-neutral-900',
    badgeText: 'Médecine Légale',
    objectLabel: 'Balance & Empreinte',
    motifType: 'forensic',
    description: 'Expertise médico-légale, thanatologie et droit médical.'
  },
  {
    id: 'parasito',
    name: 'Parasitologie',
    price: 550,
    unlocked: false,
    primary: '#65a30d',
    secondary: '#365314',
    accent: '#a3e635',
    bgSoft: '#f7fee7',
    cardBg: '#ffffff',
    gradient: 'from-lime-600 via-green-600 to-emerald-800',
    badgeText: 'Parasito-Myco',
    objectLabel: 'Microscope & Plasmodium',
    motifType: 'parasite',
    description: 'Paludisme, helminthiases tropicales et diagnostic microscopique.'
  },
  {
    id: 'med_nucleaire',
    name: 'Médecine nucléaire',
    price: 700,
    unlocked: false,
    primary: '#ca8a04',
    secondary: '#1e1b4b',
    accent: '#facc15',
    bgSoft: '#fefce8',
    cardBg: '#ffffff',
    gradient: 'from-yellow-500 via-amber-600 to-slate-900',
    badgeText: 'Isotopes & Scinti',
    objectLabel: 'Atome & Trèfle Radioactif',
    motifType: 'nuclear',
    description: 'Scintigraphie, TEP-Scan et radiothérapie métabolique.'
  },
  {
    id: 'infectieux',
    name: 'Maladies infectieuses',
    price: 850,
    unlocked: false,
    primary: '#ea580c',
    secondary: '#7c2d12',
    accent: '#fb923c',
    bgSoft: '#fff7ed',
    cardBg: '#ffffff',
    gradient: 'from-orange-600 via-amber-600 to-red-700',
    badgeText: 'SMIT Treichville',
    objectLabel: 'Bouclier & Capside Virale',
    motifType: 'infectious',
    description: 'Pathologies tropicales, VIH, fièvres hémorragiques et antisepsie.'
  },
  {
    id: 'hemato',
    name: 'Hématologie',
    price: 1000,
    unlocked: false,
    primary: '#dc2626',
    secondary: '#7f1d1d',
    accent: '#f87171',
    bgSoft: '#fef2f2',
    cardBg: '#ffffff',
    gradient: 'from-red-600 via-rose-700 to-red-900',
    badgeText: 'Hémato Clinique',
    objectLabel: 'Hématies & Frottis',
    motifType: 'hemato',
    description: 'Drépanocytose, hémogramme, hémostase et hémopathies.'
  },
  {
    id: 'nephro',
    name: 'Néphrologie',
    price: 1200,
    unlocked: false,
    primary: '#2563eb',
    secondary: '#1e3a8a',
    accent: '#60a5fa',
    bgSoft: '#eff6ff',
    cardBg: '#ffffff',
    gradient: 'from-blue-600 via-indigo-600 to-sky-800',
    badgeText: 'Néphro & Dialyse',
    objectLabel: 'Néphron & Filtration',
    motifType: 'nephro',
    description: 'Équilibre hydro-électrolytique, glomérulopathies et hémodialyse.'
  },
  {
    id: 'gastro',
    name: 'Gastro-entérologie',
    price: 1400,
    unlocked: false,
    primary: '#c2410c',
    secondary: '#431407',
    accent: '#fdba74',
    bgSoft: '#fff7ed',
    cardBg: '#ffffff',
    gradient: 'from-orange-700 via-amber-700 to-stone-800',
    badgeText: 'Hépato-Gastro',
    objectLabel: 'Endoscope & Foie',
    motifType: 'gastro',
    description: 'Hépatites virales, endoscopie digestive et pathologie biliaire.'
  },
  {
    id: 'ophtalmo',
    name: 'Ophtalmologie',
    price: 1600,
    unlocked: false,
    primary: '#0891b2',
    secondary: '#164e63',
    accent: '#22d3ee',
    bgSoft: '#ecfeff',
    cardBg: '#ffffff',
    gradient: 'from-cyan-600 via-sky-600 to-blue-800',
    badgeText: 'Ophtalmo & Rétine',
    objectLabel: 'Iris & Ophtalmoscope',
    motifType: 'ophtalmo',
    description: 'Fond d’œil, glaucome, cataracte et chirurgie réfractive.'
  },
  {
    id: 'urologie',
    name: 'Urologie',
    price: 1800,
    unlocked: false,
    primary: '#4f46e5',
    secondary: '#312e81',
    accent: '#818cf8',
    bgSoft: '#eef2ff',
    cardBg: '#ffffff',
    gradient: 'from-indigo-600 via-blue-700 to-violet-800',
    badgeText: 'Chirurgie Urologique',
    objectLabel: 'Voies Urinaires & Laser',
    motifType: 'urology',
    description: 'Lithiases urinaires, pathologie prostatique et endourologie.'
  },
  {
    id: 'med_interne',
    name: 'Médecine interne',
    price: 2000,
    unlocked: false,
    primary: '#7c3aed',
    secondary: '#4c1d95',
    accent: '#a78bfa',
    bgSoft: '#f5f3ff',
    cardBg: '#ffffff',
    gradient: 'from-violet-700 via-purple-700 to-indigo-900',
    badgeText: 'Médecine Interne',
    objectLabel: 'Caducée Royal & Boussole',
    motifType: 'internal',
    description: 'Maladies systémiques, auto-immunes et diagnostics complexes.'
  },
  {
    id: 'radiologie',
    name: 'Radiologie',
    price: 2300,
    unlocked: false,
    primary: '#1e293b',
    secondary: '#020617',
    accent: '#38bdf8',
    bgSoft: '#f1f5f9',
    cardBg: '#ffffff',
    gradient: 'from-slate-800 via-cyan-950 to-sky-900',
    badgeText: 'Imagerie & Scanner',
    objectLabel: 'Cliché Rayons X & IRM',
    motifType: 'radiology',
    description: 'Radiographie thoracique, TDM, IRM et radiologie interventionnelle.'
  },
  {
    id: 'rea_anesthesie',
    name: 'Réanimation & Anesthésie',
    price: 2600,
    unlocked: false,
    primary: '#be123c',
    secondary: '#4c0519',
    accent: '#fb7185',
    bgSoft: '#fff1f2',
    cardBg: '#ffffff',
    gradient: 'from-rose-700 via-red-700 to-slate-900',
    badgeText: 'Réa & Bloc Opératoire',
    objectLabel: 'Moniteur ECG & Seringue',
    motifType: 'reanimation',
    description: 'Urgences vitales, ventilation mécanique et anesthésie locorégionale.'
  },
  {
    id: 'dermato',
    name: 'Dermatologie',
    price: 3000,
    unlocked: false,
    primary: '#db2777',
    secondary: '#831843',
    accent: '#f472b6',
    bgSoft: '#fdf2f8',
    cardBg: '#ffffff',
    gradient: 'from-pink-600 via-rose-500 to-fuchsia-700',
    badgeText: 'Dermato-Vénérologie',
    objectLabel: 'Dermoscope & Éclat Cellulaire',
    motifType: 'dermato',
    description: 'Dermatoscopie, lésions élémentaires et esthétique médicale.'
  }
];

// ============================================================================
// 2. AVATARS ET DONNÉES ÉTUDIANTS / AMIS / CO-STAGIAIRES
// ============================================================================
const generateAvatarSvg = (bg, skin, hair, coat = true, glasses = false) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="60" fill="${bg}"/>
    <circle cx="60" cy="46" r="22" fill="${skin}"/>
    <path d="M38 42 Q60 16 82 42 Q80 24 60 22 Q40 24 38 42Z" fill="${hair}"/>
    ${coat ? `<path d="M24 115 Q28 78 60 78 Q92 78 96 115 Z" fill="#ffffff"/>
    <path d="M46 78 L60 98 L74 78" fill="none" stroke="#0284c7" stroke-width="3"/>
    <circle cx="48" cy="96" r="3" fill="#334155"/>` : `<path d="M24 115 Q28 78 60 78 Q92 78 96 115 Z" fill="#0ea5e9"/>`}
    <circle cx="52" cy="45" r="2.2" fill="#1e293b"/>
    <circle cx="68" cy="45" r="2.2" fill="#1e293b"/>
    <path d="M54 55 Q60 60 66 55" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
    ${glasses ? `<rect x="44" y="40" width="13" height="9" rx="2" fill="none" stroke="#1e293b" stroke-width="1.8"/><rect x="63" y="40" width="13" height="9" rx="2" fill="none" stroke="#1e293b" stroke-width="1.8"/><line x1="57" y1="44" x2="63" y2="44" stroke="#1e293b" stroke-width="1.8"/>` : ''}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const INITIAL_FRIENDS = [
  {
    id: 'f1',
    name: 'Kouassi Jean-Marc',
    matricule: 'UFR-21048',
    year: '5ème Année (Master 2)',
    service: 'Gynécologie-Obstétrique — CHU Treichville',
    avatar: generateAvatarSvg('#dbeafe', '#8d5524', '#111827', true, true),
    guards: [3, 10, 17, 24]
  },
  {
    id: 'f2',
    name: 'Aka Aude Marie-Claire',
    matricule: 'UFR-21092',
    year: '5ème Année (Master 2)',
    service: 'Gynécologie-Obstétrique — CHU Treichville',
    avatar: generateAvatarSvg('#fce7f3', '#a5694f', '#1f2937', true, false),
    guards: [5, 12, 19, 26]
  },
  {
    id: 'f3',
    name: 'Yao Bénédicte',
    matricule: 'UFR-21115',
    year: '5ème Année (Master 2)',
    service: 'Cardiologie — ICA Treichville',
    avatar: generateAvatarSvg('#dcfce7', '#6f4e37', '#090d16', true, false),
    guards: [4, 11, 18, 25]
  },
  {
    id: 'f4',
    name: 'Koné Ibrahim',
    matricule: 'UFR-21164',
    year: '5ème Année (Master 2)',
    service: 'Urgences Chirurgicales — CHU Yopougon',
    avatar: generateAvatarSvg('#fef3c7', '#7b4b2a', '#111827', true, true),
    guards: [6, 13, 20, 27]
  }
];

const FRIEND_REQUESTS_INIT = [
  {
    id: 'req1',
    name: 'Touré Mariam',
    matricule: 'UFR-21203',
    year: '5ème Année (Master 2)',
    service: 'Gynécologie-Obstétrique — CHU Treichville',
    mutual: 14,
    avatar: generateAvatarSvg('#e0e7ff', '#8d5524', '#1e1b4b', true, false),
    guards: [7, 14, 21, 28]
  },
  {
    id: 'req2',
    name: 'N’Guessan Cédric',
    matricule: 'UFR-21077',
    year: '5ème Année (Master 2)',
    service: 'Pédiatrie Médicale — CHU Cocody',
    mutual: 9,
    avatar: generateAvatarSvg('#ffedd5', '#5c3824', '#0f172a', true, true),
    guards: [2, 9, 16, 23]
  }
];

const FRIEND_SUGGESTIONS_INIT = [
  {
    id: 'sug1',
    name: 'Yao Marc-Olivier',
    matricule: 'UFR-21301',
    year: '5ème Année (Master 2)',
    service: 'Gynécologie-Obstétrique — CHU Treichville',
    tag: 'Même service de stage',
    avatar: generateAvatarSvg('#ccfbf1', '#7c4d32', '#111827', true, false),
    guards: [8, 15, 22, 29]
  },
  {
    id: 'sug2',
    name: 'Koné Sarah',
    matricule: 'UFR-21289',
    year: '5ème Année (Master 2)',
    service: 'Gynécologie-Obstétrique — CHU Treichville',
    tag: 'Même service de stage',
    avatar: generateAvatarSvg('#fae8ff', '#9c6644', '#1f2937', true, true),
    guards: [1, 8, 15, 22]
  },
  {
    id: 'sug3',
    name: 'Bamba Sekou',
    matricule: 'UFR-21412',
    year: '5ème Année (Master 2)',
    service: 'Pneumologie — CHU Cocody',
    tag: 'Promo 5ème Année',
    avatar: generateAvatarSvg('#e0f2fe', '#6b4226', '#0f172a', true, false),
    guards: [4, 14, 21, 28]
  }
];

// ============================================================================
// 3. DONNÉES PÉDAGOGIQUES : QUIZ & CAS CLINIQUES (PAR ANNÉE & MATIÈRE)
// ============================================================================
const QUIZ_BANK = [
  {
    id: 'q1',
    year: 'Master 2 (5ème Année)',
    subject: 'Gynécologie-Obstétrique',
    type: 'Cas Clinique',
    reward: 25,
    title: 'Hémorragie du 3ème trimestre chez une multipare',
    vignette: 'Mme K.A., 34 ans, G4P3, à 35 SA, consulte aux urgences de Gynécologie du CHU de Treichville pour des métrorragies de sang rouge vif, indolores, survenues brutalement au repos. L’utérus est souple, sans contracture. Les BCF sont perçus à 142 bpm.',
    question: 'Quel est le diagnostic le plus probable et quel geste est formellement contre-indiqué ?',
    options: [
      'Hématome rétro-placentaire (HRP) — Contre-indication à la césarienne',
      'Placenta prævia — Contre-indication absolue au toucher vaginal (TV) avant échographie',
      'Rupture utérine — Contre-indication à la perfusion de solutés',
      'Menace d’accouchement prématuré — Contre-indication aux corticoïdes'
    ],
    correctIndex: 1,
    explanation: 'Devant des métrorragies indolores de sang rouge vif au 3e trimestre avec utérus souple, il faut évoquer un placenta prævia. Le toucher vaginal est formellement proscrit avant d’avoir éliminé un placenta recouvrant par échographie obstétricale (risque d’hémorragie cataclysmique).'
  },
  {
    id: 'q2',
    year: 'Master 2 (5ème Année)',
    subject: 'Cardiologie',
    type: 'Quiz Rapide',
    reward: 10,
    title: 'Auscultation du Rétrécissement Aortique',
    vignette: 'Patient de 68 ans présentant une dyspnée d’effort et un angor syncopal.',
    question: 'Où irradie classiquement le souffle systolique d’un rétrécissement aortique serré ?',
    options: [
      'Vers l’aisselle gauche',
      'Vers les vaisseaux du cou (carotides)',
      'Dans le dos en inter-scapulaire',
      'Vers l’épigastre uniquement'
    ],
    correctIndex: 1,
    explanation: 'Le souffle mésosystolique éjectionnel, rude et râpeux du rétrécissement aortique siège au foyer aortique (2e EIC droit) et irradie classiquement vers les vaisseaux du cou.'
  },
  {
    id: 'q3',
    year: 'Master 1 (4ème Année)',
    subject: 'Pneumologie',
    type: 'Cas Clinique',
    reward: 25,
    title: 'Détresse respiratoire aiguë fébrile',
    vignette: 'Un patient de 42 ans est admis pour fièvre à 39,8°C d’apparition brutale, point de côté thoracique droit et toux ramenant des expectorations rouillées. L’auscultation retrouve un foyer de râles crépitants en base droite avec souffle tubaire.',
    question: 'Quel germe est le plus fréquemment responsable de ce tableau typique ?',
    options: [
      'Mycoplasma pneumoniae',
      'Streptococcus pneumoniae (Pneumocoque)',
      'Pneumocystis jirovecii',
      'Bordetella pertussis'
    ],
    correctIndex: 1,
    explanation: 'Il s’agit d’une Pneumonie Franche Lobaire Aiguë (PFLA) typique, dont l’agent principal est Streptococcus pneumoniae, justifiant une antibiothérapie probabiliste par Amoxicilline en première intention.'
  },
  {
    id: 'q4',
    year: 'Licence 3 (3ème Année)',
    subject: 'Sémiologie Médicale',
    type: 'Quiz Rapide',
    reward: 10,
    title: 'Triade de Fontan / Insuffisance Cardiaque Droite',
    vignette: 'Examen clinique d’un patient présentant des œdèmes des membres inférieurs blancs, mous et prenant le godet.',
    question: 'Quel signe clinique recherche-t-on par la compression prolongée de l’hypochondre droit ?',
    options: [
      'Le signe de Murphy',
      'Le reflux hépato-jugulaire (RHJ)',
      'Le signe de Blumberg',
      'Le signe de Harzer'
    ],
    correctIndex: 1,
    explanation: 'Le reflux hépato-jugulaire traduit une élévation des pressions de remplissage des cavités droites, caractéristique de l’insuffisance cardiaque droite.'
  },
  {
    id: 'q5',
    year: 'Licence 2 (2ème Année)',
    subject: 'Parasitologie',
    type: 'Quiz Rapide',
    reward: 10,
    title: 'Diagnostic du Paludisme grave en Côte d’Ivoire',
    vignette: 'Enfant de 4 ans amené en consultation pour fièvre élevée et convulsions.',
    question: 'Quel examen de référence permet d’identifier l’espèce plasmodiale et de quantifier la parasitémie ?',
    options: [
      'La goutte épaisse couplée au frottis sanguin mince',
      'La coproculture standard',
      'Le test de Widal et Félix',
      'La radiographie du thorax'
    ],
    correctIndex: 0,
    explanation: 'La goutte épaisse concentre les parasites (sensibilité) tandis que le frottis mince permet le diagnostic précis d’espèce (Plasmodium falciparum en Côte d’Ivoire) et le calcul du pourcentage d’hématies parasitées.'
  },
  {
    id: 'q6',
    year: 'Licence 1 (1ère Année)',
    subject: 'Anatomie',
    type: 'Quiz Rapide',
    reward: 10,
    title: 'Vascularisation cardiaque',
    vignette: 'Rappel d’anatomie descriptive du cœur.',
    question: 'De quelle structure anatomique naissent les artères coronaires droite et gauche ?',
    options: [
      'De la crosse de l’aorte horizontale',
      'Des sinus de Valsalva (aorte ascendante initiale)',
      'Du tronc artériel brachiocéphalique',
      'Du sinus coronaire'
    ],
    correctIndex: 1,
    explanation: 'Les artères coronaires naissent juste au-dessus des valvules sigmoïdes aortiques au niveau des sinus de Valsalva et se remplissent principalement durant la diastole.'
  }
];

// ============================================================================
// 4. BRUITS PULMONAIRES & CARDIAQUES + PATHOLOGIES ASSOCIÉES
// ============================================================================
const AUSCULTATION_SOUNDS = {
  pulmonaire: [
    {
      id: 'p1',
      name: 'Murmure vésiculaire normal',
      category: 'Physiologique',
      soundType: 'vesicular',
      characteristics: 'Bruit doux, continu, de basse tonalité, prédominant à l’inspiration, audible sur l’ensemble des champs pulmonaires.',
      pathologies: [
        'Poumon sain (Examen physiologique normal)',
        'Absence d’épanchement pleural ou de condensation parenchymateuse'
      ]
    },
    {
      id: 'p2',
      name: 'Râles sibilants (Wheezing)',
      category: 'Pathologique — Bronchique',
      soundType: 'wheeze',
      characteristics: 'Bruits continus, aigus, musicaux (sifflements), prédominant nettement à l’expiration, traduisant un rétrécissement des bronches de petit calibre.',
      pathologies: [
        'Crise d’asthme aiguë (sibilants diffus)',
        'Exacerbation de BPCO (Bronchopneumopathie Chronique Obstructive)',
        'Bronchiolite aiguë du nourrisson',
        'Asthme cardiaque (sub-OAP)'
      ]
    },
    {
      id: 'p3',
      name: 'Râles crépitants',
      category: 'Pathologique — Alvéolaire / Interstitiel',
      soundType: 'crackle',
      characteristics: 'Bruits discontinus, fins, secs, brefs, comparables au froissement d’une mèche de cheveux ou au bruit du velcro, audibles en fin d’inspiration.',
      pathologies: [
        'Œdème Aigu du Poumon (OAP cardiogénique) — crépitants en marée montante aux bases',
        'Pneumonie Franche Lobaire Aiguë (PFLA) — foyer localisé',
        'Pneumopathies interstitielles diffuses (Fibrose pulmonaire — crépitants secs type velcro)'
      ]
    },
    {
      id: 'p4',
      name: 'Ronchi (Râles ronflants)',
      category: 'Pathologique — Bronchique',
      soundType: 'rhonchi',
      characteristics: 'Bruits continus, graves, ronflants, inspiratoires et expiratoires, modifiés ou disparaissant après la toux (sécrétions dans les grosses bronches).',
      pathologies: [
        'Bronchite aiguë sécrétante',
        'Dilatation des bronches (DDB / Bronchectasies)',
        'Surinfection bronchique de BPCO'
      ]
    },
    {
      id: 'p5',
      name: 'Frottement pleural',
      category: 'Pathologique — Pleural',
      soundType: 'pleural',
      characteristics: 'Bruit superficiel, râpeux, comparé au froissement de cuir neuf, aux deux temps respiratoires, disparaissant en apnée.',
      pathologies: [
        'Pleurésie sèche (débutante avant l’épanchement abondant)',
        'Infarctus pulmonaire périphérique (Embolie pulmonaire)',
        'Tuberculose pleurale débutante'
      ]
    }
  ],
  cardiaque: [
    {
      id: 'c1',
      name: 'Bruits du cœur normaux (B1 - B2)',
      category: 'Physiologique',
      soundType: 'normal_heart',
      characteristics: 'Rythme régulier à deux temps ("Toum - Ta") : B1 (fermeture mitrale et tricuspide) suivi de la petite pause (systole), puis B2 (fermeture aortique et pulmonaire) suivi de la grande pause (diastole).',
      pathologies: [
        'Cœur sain (Auscultation cardiaque normale)',
        'Rythme sinusal régulier sans valvulopathie'
      ]
    },
    {
      id: 'c2',
      name: 'Souffle systolique d’éjection',
      category: 'Pathologique — Systolique',
      soundType: 'systolic_murmur',
      characteristics: 'Souffle mésosystolique crescendo-decrescendo ("losangique"), rude, râpeux, maximum au foyer aortique avec irradiation vers les carotides.',
      pathologies: [
        'Rétrécissement aortique (RAo) calcifié ou rhumatismal',
        'Rétrécissement pulmonaire congénital',
        'Cardiomyopathie hypertrophique obstructive (CMHO)',
        'Souffle fonctionnel d’hyperdébit (anémie sévère, fièvre)'
      ]
    },
    {
      id: 'c3',
      name: 'Souffle holosystolique de régurgitation',
      category: 'Pathologique — Systolique',
      soundType: 'holosystolic',
      characteristics: 'Souffle en jet de vapeur, continu de B1 à B2, d’intensité constante, siégeant à la pointe et irradiant vers l’aisselle gauche.',
      pathologies: [
        'Insuffisance mitrale (IM) organique ou fonctionnelle',
        'Insuffisance tricuspide (IT) — signe de Carvalho',
        'Communication interventriculaire (CIV)'
      ]
    },
    {
      id: 'c4',
      name: 'Bruit de Galop (B3 / B4)',
      category: 'Pathologique — Diastolique',
      soundType: 'gallop',
      characteristics: 'Rythme à 3 temps rappelant le galop d’un cheval, associé à une tachycardie, traduisant une baisse de compliance ventriculaire.',
      pathologies: [
        'Insuffisance cardiaque gauche décompensée',
        'Cardiomyopathie dilatée (CMD)',
        'Myocardite aiguë',
        'Cardiopathie hypertensive évoluée (Galop B4 présystolique)'
      ]
    },
    {
      id: 'c5',
      name: 'Souffle diastolique d’insuffisance aortique',
      category: 'Pathologique — Diastolique',
      soundType: 'diastolic_murmur',
      characteristics: 'Souffle protodiastolique doux, humé, aspiratif, decrescendo, mieux entendu patient penché en avant en expiration forcée.',
      pathologies: [
        'Insuffisance aortique (IAo) aiguë ou chronique',
        'Endocardite infectieuse sur valve aortique',
        'Dissection aortique proximale (Type A de Stanford)',
        'Rhumatisme Articulaire Aigu (RAA)'
      ]
    }
  ]
};

// ============================================================================
// 5. DOCUMENTS DE COCHAGE (ANCIENS SUJETS UFR ABIDJAN)
// ============================================================================
const COCHAGE_DATA = {
  'Master 2': {
    '2025-2026': [
      {
        id: 'c_m2_1',
        subject: 'Gynécologie-Obstétrique (Session 1)',
        yearsRange: '2019 - 2025',
        questions: [
          {
            q: 'Concernant la pré-éclampsie sévère, quels sont les critères de gravité ? (Cocher les réponses exactes)',
            choices: [
              'A. Pression artérielle ≥ 160/110 mmHg',
              'B. Protéinurie < 0,3 g/24h',
              'C. Barre épigastrique (Signe de Chaussier)',
              'D. Thrombopénie < 100 000 /mm³ (HELLP syndrome)',
              'E. Hypoglycémie isolée sans signes neurologiques'
            ],
            correct: [0, 2, 3],
            note: 'A, C et D sont des critères formels de pré-éclampsie sévère imposant une prise en charge urgente.'
          },
          {
            q: 'Dans la prise en charge de l’hémorragie de la délivrance (HDD), quelles mesures sont immédiates ?',
            choices: [
              'A. Révision utérine systématique sous asepsie rigoureuse',
              'B. Perfusion d’Ocytocine (Syntocinon®)',
              'C. Examen sous valves du col et du vagin',
              'D. Attente de 2 heures avant tout remplissage vasculaire',
              'E. Massage utérin continu'
            ],
            correct: [0, 1, 2, 4],
            note: 'La révision utérine, l’examen sous valves, l’ocytocine et le massage utérin constituent le trépied immédiat.'
          }
        ]
      },
      {
        id: 'c_m2_2',
        subject: 'Pédiatrie & Néonatologie',
        yearsRange: '2018 - 2025',
        questions: [
          {
            q: 'Quels éléments composent le score d’Apgar évalué à 1, 5 et 10 minutes de vie ?',
            choices: [
              'A. Fréquence cardiaque',
              'B. Température rectale',
              'C. Mouvements respiratoires',
              'D. Tonus musculaire',
              'E. Coloration cutanée et réactivité'
            ],
            correct: [0, 2, 3, 4],
            note: 'Les 5 critères d’Apgar sont : Fréquence cardiaque, Respiration, Tonus, Réactivité à la stimulation, Coloration.'
          }
        ]
      }
    ],
    '2024-2025': [
      {
        id: 'c_m2_3',
        subject: 'Cardiologie & Pathologie Vasculaire',
        yearsRange: '2018 - 2024',
        questions: [
          {
            q: 'Devant un Syndrome Coronarien Aigu avec sus-décalage persistant du segment ST (SCA ST+) :',
            choices: [
              'A. Le dosage de la troponine est indispensable avant de débuter la reperfusion',
              'B. L’ECG 18 dérivations doit être réalisé en moins de 10 minutes',
              'C. La fibrinolyse ou l’angioplastie primaire est une urgence absolue',
              'D. L’aspirine + clopidogrel font partie du traitement antiagrégant initial'
            ],
            correct: [1, 2, 3],
            note: 'On n’attend JAMAIS le résultat de la troponine pour reperfuser un SCA ST+ diagnostiqué à l’ECG.'
          }
        ]
      }
    ]
  },
  'Master 1': {
    '2025-2026': [
      {
        id: 'c_m1_1',
        subject: 'Pneumologie Médicale',
        yearsRange: '2019 - 2025',
        questions: [
          {
            q: 'Quels sont les signes radiologiques d’un épanchement pleural liquidien de moyenne abondance ?',
            choices: [
              'A. Opacité dense, homogène, déclive',
              'B. Limite supérieure concave en haut et en dedans (ligne de Damoiseau)',
              'C. Hyperclarté avasculaire refoulant le poumon au hile',
              'D. Effacement de la coupole diaphragmatique homolatérale'
            ],
            correct: [0, 1, 3],
            note: 'La ligne bordante de Damoiseau avec opacité déclive homogène est caractéristique de la pleurésie.'
          }
        ]
      }
    ]
  },
  'Licence 3': {
    '2025-2026': [
      {
        id: 'c_l3_1',
        subject: 'Sémiologie Chirurgicale & Médicale',
        yearsRange: '2020 - 2025',
        questions: [
          {
            q: 'Dans le syndrome appendiculaire aigu typique :',
            choices: [
              'A. La douleur débute souvent à l’épigastre avant de migrer en fosse iliaque droite (FID)',
              'B. Le signe de Blumberg traduit une irritation péritonéale',
              'C. Une hyperleucocytose à polynucléaires neutrophiles est fréquente',
              'D. La fièvre est toujours supérieure à 40°C dès la première heure'
            ],
            correct: [0, 1, 2],
            note: 'La fébricule (37,8°C - 38,5°C) est habituelle au début ; une fièvre >39,5°C évoque plutôt une complication (abcès/péritonite).'
          }
        ]
      }
    ]
  }
};

// ============================================================================
// 6. PRODUITS DU STORE MÉDICAL + COMMANDES INIT
// ============================================================================
const STORE_PRODUCTS = [
  {
    id: 'prod1',
    name: 'Stéthoscope Littmann Classic III™',
    category: 'Diagnostic',
    price: 55000,
    oldPrice: 65000,
    rating: 4.9,
    seller: 'MedEquip Abidjan (Cocody)',
    whatsapp: '2250700000001',
    stock: 'En stock (CHU Treichville / Cocody)',
    iconType: 'stethoscope',
    color: 'from-sky-500 to-blue-700',
    description: 'Double pavillon acier inoxydable haute sensibilité acoustique, idéal pour l’auscultation cardiaque et pulmonaire en stage.'
  },
  {
    id: 'prod2',
    name: 'Blouse Médicale Blanche Broderie UFR',
    category: 'Tenues',
    price: 12000,
    oldPrice: 15000,
    rating: 4.8,
    seller: 'Atelier Santé UFR SM',
    whatsapp: '2250700000002',
    stock: 'Tailles S, M, L, XL disponibles',
    iconType: 'coat',
    color: 'from-emerald-500 to-teal-700',
    description: 'Tissu polycoton épais infroissable, manches longues ou courtes, poche poitrine porte-stylo et broderie officielle UFR SM.'
  },
  {
    id: 'prod3',
    name: 'Tensiomètre Manuel + Brassard Adulte',
    category: 'Diagnostic',
    price: 18500,
    oldPrice: 22000,
    rating: 4.7,
    seller: 'BioMed CI Store',
    whatsapp: '2250700000003',
    stock: 'En stock',
    iconType: 'bp',
    color: 'from-rose-500 to-red-700',
    description: 'Manomètre haute précision antichoc avec brassard nylon calibré et trousse de transport.'
  },
  {
    id: 'prod4',
    name: 'Otoscope LED Fibre Optique + Spéculums',
    category: 'Instruments',
    price: 28000,
    oldPrice: 34000,
    rating: 4.8,
    seller: 'MedEquip Abidjan',
    whatsapp: '2250700000001',
    stock: 'Derniers exemplaires',
    iconType: 'otoscope',
    color: 'from-amber-500 to-orange-700',
    description: 'Éclairage LED blanc pur sans reflet, loupe grossissante 3x orientable, livré avec 10 spéculums réutilisables.'
  },
  {
    id: 'prod5',
    name: 'Oxymètre de Pouls OLED Professionnel',
    category: 'Diagnostic',
    price: 9500,
    oldPrice: 12000,
    rating: 4.9,
    seller: 'PharmaTech Abidjan',
    whatsapp: '2250700000004',
    stock: 'En stock',
    iconType: 'oximeter',
    color: 'from-indigo-500 to-violet-700',
    description: 'Mesure rapide SpO2, fréquence cardiaque et courbe pléthysmographique. Indispensable pour les gardes aux urgences.'
  },
  {
    id: 'prod6',
    name: 'Marteau à Réflexes Babinski + Diapason',
    category: 'Instruments',
    price: 11000,
    oldPrice: 14000,
    rating: 4.6,
    seller: 'BioMed CI Store',
    whatsapp: '2250700000003',
    stock: 'En stock',
    iconType: 'hammer',
    color: 'from-purple-500 to-fuchsia-700',
    description: 'Kit complet d’examen neurologique : marteau Babinski télescopique avec pointe et pinceau + diapason 128 Hz.'
  }
];

const INITIAL_ORDERS = [
  {
    id: 'CMD-8841',
    productName: 'Blouse Médicale Blanche Broderie UFR',
    price: 12000,
    date: '18 Nov. 2026',
    seller: 'Atelier Santé UFR SM',
    whatsapp: '2250700000002',
    step: 3,
    statusLabel: 'Livrée au CHU de Treichville'
  },
  {
    id: 'CMD-9012',
    productName: 'Oxymètre de Pouls OLED Professionnel',
    price: 9500,
    date: '24 Nov. 2026',
    seller: 'PharmaTech Abidjan',
    whatsapp: '2250700000004',
    step: 2,
    statusLabel: 'En cours de livraison (Entrée UFR)'
  }
];

// ============================================================================
// 7. EMPLOI DU TEMPS, NOTIFICATIONS & IDs DE RECENSEMENT PRÉALABLES
// ============================================================================
const ANNUAL_SCHEDULE = [
  {
    period: 'Octobre – Décembre 2026 (Trimestre 1)',
    service: 'Gynécologie-Obstétrique — CHU de Treichville',
    courses: 'Pathologies Infectieuses, Gynéco-Obstétrique, Cardiologie',
    hours: 'Stage : 07h30 - 12h00 | Cours : 14h30 - 18h30 | Gardes : 14h00 - 08h00',
    status: 'En cours'
  },
  {
    period: 'Janvier – Mars 2027 (Trimestre 2)',
    service: 'Pédiatrie Médicale — CHU de Cocody',
    courses: 'Pédiatrie, Néonatologie, Neurologie, Hématologie',
    hours: 'Stage : 07h30 - 12h00 | Cours : 14h30 - 18h30 | Gardes : 14h00 - 08h00',
    status: 'À venir'
  },
  {
    period: 'Avril – Juin 2027 (Trimestre 3)',
    service: 'Urgences Chirurgicales — CHU de Yopougon',
    courses: 'Chirurgie Viscérale, Orthopédie-Traumatologie, Réanimation',
    hours: 'Stage : 07h30 - 12h00 | Cours : 14h30 - 18h30 | Gardes : 14h00 - 08h00',
    status: 'À venir'
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    category: 'Stages',
    title: 'Publication des listes de stage — CHU Treichville',
    time: 'Il y a 15 min',
    unread: true,
    body: 'La répartition officielle des étudiants de 5ème Année (Master 2) dans les services du CHU de Treichville est disponible. Émargement QR obligatoire chaque matin à 07h30.'
  },
  {
    id: 'n2',
    category: 'Résultats',
    title: 'Résultats Compo de Neurologie & Psychiatrie',
    time: 'Il y a 2h',
    unread: true,
    body: 'Les notes de la session principale de Neurologie (Master 2) ont été publiées par le secrétariat pédagogique. Consultez votre relevé dans votre espace Profil.'
  },
  {
    id: 'n3',
    category: 'Examens',
    title: 'Planning des compos du 2nd Semestre (14h30 - 18h30)',
    time: 'Hier, 16:40',
    unread: false,
    body: 'Les épreuves écrites et QCM de cochage se dérouleront aux Amphithéâtres A, B et Ronsard de 14h30 à 18h30. Carte d’étudiant UFR obligatoire.'
  },
  {
    id: 'n4',
    category: 'Doyenné',
    title: 'Note de la Doyenné — Surveillance des Gardes (14h00 - 08h00)',
    time: '22 Nov. 2026',
    unread: false,
    body: 'Rappel : Toute permutation de garde entre étudiants doit être validée sur NOBLESS au moins 24h avant le début de la garde à 14h00.'
  }
];

const INITIAL_ACCESS_IDS = {
  'NOB-STU-2026-01': {
    role: 'student',
    status: 'unused',
    fullName: 'Broffoue Nathan Ezéchiel',
    level: 'M2',
    expectedMatricule: 'UFR3675',
    phone: '+225 07 58 42 19 04',
    email: 'nathan.broffoue@ufrsma.ci',
    service: 'Gynécologie-Obstétrique — CHU Treichville'
  },
  'NOB-STU-L1-104': {
    role: 'student',
    status: 'unused',
    fullName: 'Koffi Aya Grâce',
    level: 'L1',
    expectedMatricule: '',
    phone: '+225 05 44 12 88 10',
    email: 'aya.koffi@ufrsma.ci',
    service: 'Tronc Commun L1 — UFR SMA'
  },
  'NOB-TCH-2026-01': {
    role: 'teacher',
    status: 'unused',
    fullName: 'Dr. Kouamé Yao Arsène',
    specialty: 'Gynécologie-Obstétrique • CHU Treichville',
    phone: '+225 07 09 11 22 33',
    email: 'y.kouame@chu-treichville.ci'
  },
  'NOB-VND-2026-01': {
    role: 'vendor',
    status: 'unused',
    shopName: 'NOBLESS Market — Abidjan',
    contactName: 'Diallo Moussa',
    phone: '+225 01 02 03 04 05',
    email: 'contact@nobless-market.ci'
  }
};

const INITIAL_ACCOUNTS = [
  {
    id: 'acc-stu-1',
    role: 'student',
    accessId: 'NOB-STU-SEED-00',
    fullName: 'Broffoue Nathan Ezéchiel',
    matricule: 'UFR3675',
    level: 'M2',
    phone: '0758421904',
    displayPhone: '+225 07 58 42 19 04',
    email: 'nathan.broffoue@ufrsma.ci',
    service: 'Gynécologie-Obstétrique — CHU Treichville',
    secret: '1234'
  },
  {
    id: 'acc-tch-1',
    role: 'teacher',
    accessId: 'NOB-TCH-SEED-00',
    fullName: 'Dr. Kouamé Yao Arsène',
    identifier: 'SEN-KOUAME',
    specialty: 'Gynécologie-Obstétrique • CHU Treichville',
    phone: '0709112233',
    displayPhone: '+225 07 09 11 22 33',
    email: 'y.kouame@chu-treichville.ci',
    secret: '1234'
  },
  {
    id: 'acc-vnd-1',
    role: 'vendor',
    accessId: 'NOB-VND-SEED-00',
    fullName: 'NOBLESS Market — Abidjan',
    identifier: 'VND-ABJ-01',
    shopName: 'NOBLESS Market — Abidjan',
    contactName: 'Diallo Moussa',
    phone: '0102030405',
    displayPhone: '+225 01 02 03 04 05',
    email: 'contact@nobless-market.ci',
    secret: '1234'
  }
];

const normalizeMatricule = (val) => (val || '').toUpperCase().replace(/\s+/g, '').trim();
const normalizePhoneDigits = (val) => (val || '').replace(/\D+/g, '');

// ============================================================================
// 8. COMPOSANT DÉCORATIF THÉMATIQUE (OBJETS & MOTIFS MÉDICAUX CRÉATIFS)
// ============================================================================
const ThemeDecorativeLayer = ({ theme }) => {
  const renderIcon = () => {
    switch (theme.motifType) {
      case 'dermato': return <Sparkles className="w-28 h-28" />;
      case 'reanimation': return <Activity className="w-28 h-28" />;
      case 'radiology': return <Bone className="w-28 h-28" />;
      case 'internal': return <Compass className="w-28 h-28" />;
      case 'urology': return <Droplets className="w-28 h-28" />;
      case 'ophtalmo': return <Eye className="w-28 h-28" />;
      case 'gastro': return <Flame className="w-28 h-28" />;
      case 'nephro': return <Droplets className="w-28 h-28" />;
      case 'hemato': return <Heart className="w-28 h-28" />;
      case 'infectious': return <ShieldCheck className="w-28 h-28" />;
      case 'nuclear': return <Radiation className="w-28 h-28" />;
      case 'parasite': return <Microscope className="w-28 h-28" />;
      case 'forensic': return <Scale className="w-28 h-28" />;
      case 'pharma': return <Pill className="w-28 h-28" />;
      case 'bacteria': return <Bug className="w-28 h-28" />;
      case 'workmed': return <HardHat className="w-28 h-28" />;
      default: return <Stethoscope className="w-28 h-28" />;
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 flex justify-center">
      <div className="w-full max-w-[430px] relative h-full">
        <div
          className="absolute -top-4 -right-6 opacity-[0.07] transform rotate-12 transition-all duration-500"
          style={{ color: theme.primary }}
        >
          {renderIcon()}
        </div>
        <div
          className="absolute bottom-20 -left-6 opacity-[0.06] transform -rotate-12 transition-all duration-500"
          style={{ color: theme.primary }}
        >
          {renderIcon()}
        </div>
      </div>
    </div>
  );
};

const ThemeBadgeIcon = ({ motifType, className = 'w-4 h-4' }) => {
  switch (motifType) {
    case 'dermato': return <Sparkles className={className} />;
    case 'reanimation': return <Activity className={className} />;
    case 'radiology': return <Bone className={className} />;
    case 'internal': return <Compass className={className} />;
    case 'urology': return <Droplets className={className} />;
    case 'ophtalmo': return <Eye className={className} />;
    case 'gastro': return <Flame className={className} />;
    case 'nephro': return <Droplets className={className} />;
    case 'hemato': return <Heart className={className} />;
    case 'infectious': return <ShieldCheck className={className} />;
    case 'nuclear': return <Radiation className={className} />;
    case 'parasite': return <Microscope className={className} />;
    case 'forensic': return <Scale className={className} />;
    case 'pharma': return <Pill className={className} />;
    case 'bacteria': return <Bug className={className} />;
    case 'workmed': return <HardHat className={className} />;
    default: return <Stethoscope className={className} />;
  }
};

// ============================================================================
// 9. COMPOSANT PRINCIPAL DE L'APPLICATION NOBLESS (FIRESTORE)
// ============================================================================
export default function App() {
  const [accessIds, setAccessIds] = useState(INITIAL_ACCESS_IDS);
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [currentAccount, setCurrentAccount] = useState(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'activate'
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'teacher' | 'vendor'

  const [loginIdOrPhone, setLoginIdOrPhone] = useState('UFR3675');
  const [loginSecret, setLoginSecret] = useState('1234');

  const [activationCode, setActivationCode] = useState('NOB-STU-2026-01');
  const [stuMatricule, setStuMatricule] = useState('UFR3675');
  const [stuLevel, setStuLevel] = useState('M2');
  const [tchNameTitle, setTchNameTitle] = useState('');
  const [tchCustomId, setTchCustomId] = useState('');
  const [vndShopOrResp, setVndShopOrResp] = useState('');
  const [vndContact, setVndContact] = useState('');
  const [newSecret, setNewSecret] = useState('');
  const [confirmSecret, setConfirmSecret] = useState('');

  const [appRole, setAppRole] = useState('etudiant');
  const [teacherTab, setTeacherTab] = useState('scanner');
  const [vendorTab, setVendorTab] = useState('commandes');
  const [activeTab, setActiveTab] = useState('accueil');
  const [subView, setSubView] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [studentPhoto, setStudentPhoto] = useState(
    generateAvatarSvg('#0284c7', '#7b4b2a', '#0f172a', true, false)
  );
  const [studentPhone, setStudentPhone] = useState('+225 07 58 42 19 04');
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const fileInputRef = useRef(null);

  const [gombos, setGombos] = useState(2353);
  const [themes, setThemes] = useState(SPECIALTY_THEMES);
  const [activeThemeId, setActiveThemeId] = useState('default');
  const activeTheme = themes.find(t => t.id === activeThemeId) || themes[0];

  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const [qrModal, setQrModal] = useState(null);
  const [qrTimer, setQrTimer] = useState(30);
  const [qrToken, setQrToken] = useState('UFR-3675-98A2');
  const [attendanceLog, setAttendanceLog] = useState([
    { id: 'a1', label: 'Arrivée Stage Gynéco (CHU Treichville)', time: 'Aujourd’hui, 07h28', status: 'Validé par Dr. Kouamé' }
  ]);

  useEffect(() => {
    if (!qrModal) return;
    setQrTimer(30);
    const interval = setInterval(() => {
      setQrTimer(prev => {
        if (prev <= 1) {
          setQrToken('UFR-3675-' + Math.random().toString(36).substring(2, 6).toUpperCase());
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [qrModal]);

  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const unreadCount = notifications.filter(n => n.unread).length;

  const [friends, setFriends] = useState(INITIAL_FRIENDS);
  const [friendRequests, setFriendRequests] = useState(FRIEND_REQUESTS_INIT);
  const [friendSuggestions, setFriendSuggestions] = useState(FRIEND_SUGGESTIONS_INIT);
  const [friendSearch, setFriendSearch] = useState('');

  const [myGuards, setMyGuards] = useState([2, 9, 14, 20, 26]);
  const [selectedMyGuard, setSelectedMyGuard] = useState(9);
  const [selectedSwapFriendId, setSelectedSwapFriendId] = useState('f1');
  const [selectedFriendGuard, setSelectedFriendGuard] = useState(10);
  const [incomingSwapRequests, setIncomingSwapRequests] = useState([
    {
      id: 'sw1',
      friendId: 'f1',
      friendName: 'Kouassi Jean-Marc',
      friendAvatar: INITIAL_FRIENDS[0].avatar,
      hisDate: 17,
      myDate: 14,
      status: 'pending'
    }
  ]);

  const [balance, setBalance] = useState(45000);
  const [transactions, setTransactions] = useState([
    {
      id: 'tx1',
      title: 'Achat Blouse Médicale UFR',
      amount: -12000,
      date: '18 Nov. 2026',
      type: 'store',
      avatar: null
    },
    {
      id: 'tx2',
      title: 'Rechargement Wave Côte d’Ivoire',
      amount: 35000,
      date: '15 Nov. 2026',
      type: 'reload',
      avatar: null
    },
    {
      id: 'tx3',
      title: 'Transfert P2P à Aka Aude Marie-Claire',
      amount: -5000,
      date: '12 Nov. 2026',
      type: 'transfer',
      avatar: INITIAL_FRIENDS[1].avatar
    }
  ]);
  const [walletModal, setWalletModal] = useState(null);
  const [reloadAmount, setReloadAmount] = useState('10000');
  const [reloadProvider, setReloadProvider] = useState('Wave CI');
  const [transferRecipientId, setTransferRecipientId] = useState('f1');
  const [transferAmount, setTransferAmount] = useState('2500');
  const [transferNote, setTransferNote] = useState('Participation repas de garde');

  const [storeTab, setStoreTab] = useState('catalogue');
  const [storeCategory, setStoreCategory] = useState('Tous');
  const [storeSearch, setStoreSearch] = useState('');
  const [products, setProducts] = useState(STORE_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  // Synchronisation initiale avec Firebase Firestore
  useEffect(() => {
    if (!db) return;
    let isMounted = true;

    const loadFirestoreData = async () => {
      try {
        const [idsSnap, accSnap, attSnap, prodSnap, ordSnap] = await Promise.all([
          getDocs(collection(db, 'access_ids')),
          getDocs(collection(db, 'accounts')),
          getDocs(collection(db, 'attendance_logs')),
          getDocs(collection(db, 'products')),
          getDocs(collection(db, 'orders'))
        ]);

        if (!isMounted) return;

        if (!idsSnap.empty) {
          const mappedIds = { ...INITIAL_ACCESS_IDS };
          idsSnap.forEach((docSnap) => {
            const row = docSnap.data();
            const code = row.code || docSnap.id;
            if (code) {
              mappedIds[code] = {
                role: row.role,
                status: row.status || 'unused',
                fullName: row.fullName || row.full_name || '',
                level: row.level || 'M2',
                expectedMatricule: row.expectedMatricule || row.expected_matricule || '',
                phone: row.phone || '',
                email: row.email || '',
                service: row.service || '',
                specialty: row.specialty || '',
                shopName: row.shopName || row.shop_name || '',
                contactName: row.contactName || row.contact_name || ''
              };
            }
          });
          setAccessIds(mappedIds);
        }

        if (!accSnap.empty) {
          const loadedAccs = [];
          accSnap.forEach((docSnap) => {
            const row = docSnap.data();
            loadedAccs.push({
              id: row.id || docSnap.id,
              role: row.role,
              accessId: row.accessId || row.access_id,
              fullName: row.fullName || row.full_name,
              matricule: row.matricule,
              identifier: row.identifier,
              level: row.level,
              specialty: row.specialty,
              shopName: row.shopName || row.shop_name,
              contactName: row.contactName || row.contact_name,
              phone: normalizePhoneDigits(row.phone),
              displayPhone: row.displayPhone || row.phone,
              email: row.email,
              service: row.service,
              secret: row.secret
            });
          });
          if (loadedAccs.length > 0) {
            setAccounts(prev => {
              const existingIds = new Set(loadedAccs.map(a => a.id));
              return [...loadedAccs, ...prev.filter(p => !existingIds.has(p.id))];
            });
          }
        }

        if (!attSnap.empty) {
          const loadedAtt = [];
          attSnap.forEach((docSnap) => {
            const row = docSnap.data();
            loadedAtt.push({
              id: row.id || docSnap.id,
              label: row.label,
              time: row.time || row.time_label || 'Aujourd’hui',
              status: row.status || 'Validé'
            });
          });
          if (loadedAtt.length > 0) {
            setAttendanceLog(loadedAtt);
          }
        }

        if (!prodSnap.empty) {
          const loadedProds = [];
          prodSnap.forEach((docSnap) => {
            const row = docSnap.data();
            loadedProds.push({
              id: row.id || docSnap.id,
              name: row.name,
              category: row.category || 'Diagnostic',
              price: Number(row.price) || 0,
              oldPrice: Number(row.oldPrice || row.old_price) || Number(row.price) || 0,
              rating: Number(row.rating) || 4.8,
              seller: row.seller || 'NOBLESS Market Abidjan',
              whatsapp: row.whatsapp || '2250700000001',
              stock: row.stock || 'En stock',
              iconType: 'stethoscope',
              color: row.color || 'from-sky-500 to-blue-700',
              description: row.description || ''
            });
          });
          if (loadedProds.length > 0) {
            setProducts(prev => {
              const existingIds = new Set(loadedProds.map(p => p.id));
              return [...loadedProds, ...prev.filter(p => !existingIds.has(p.id))];
            });
          }
        }

        if (!ordSnap.empty) {
          const loadedOrds = [];
          ordSnap.forEach((docSnap) => {
            const row = docSnap.data();
            loadedOrds.push({
              id: row.id || docSnap.id,
              productName: row.productName || row.product_name,
              price: Number(row.price) || 0,
              date: row.date || row.order_date || 'Aujourd’hui',
              seller: row.seller || 'NOBLESS Market Abidjan',
              whatsapp: row.whatsapp || '2250700000001',
              step: Number(row.step) || 1,
              statusLabel: row.statusLabel || row.status_label || 'En préparation chez le vendeur'
            });
          });
          if (loadedOrds.length > 0) {
            setOrders(prev => {
              const existingIds = new Set(loadedOrds.map(o => o.id));
              return [...loadedOrds, ...prev.filter(o => !existingIds.has(o.id))];
            });
          }
        }
      } catch (_err) {
        // Fallback silencieux si Firestore n'est pas encore accessible
      }
    };

    loadFirestoreData();
    return () => {
      isMounted = false;
    };
  }, []);

  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Diagnostic');
  const [newProdPrice, setNewProdPrice] = useState('15000');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [vendorPayoutModal, setVendorPayoutModal] = useState(false);
  const [vendorPayoutNetwork, setVendorPayoutNetwork] = useState('Wave CI');

  const [seniorScanTargetId, setSeniorScanTargetId] = useState('self');
  const [seniorScanType, setSeniorScanType] = useState('Garde (14h00 – 08h00)');
  const [seniorScanTime, setSeniorScanTime] = useState('07:30');
  const [seniorIsScanning, setSeniorIsScanning] = useState(false);
  const [seniorManualReason, setSeniorManualReason] = useState('');
  const [bulkSelectedStudents, setBulkSelectedStudents] = useState(['self', 'f1', 'f2']);
  const [bulkValidationType, setBulkValidationType] = useState('Arrivée Stage (07h30)');
  const [seniorSwapApprovals, setSeniorSwapApprovals] = useState([
    {
      id: 'ap1',
      studentA: 'Broffoue Nathan Ezéchiel',
      studentB: 'Aka Aude Marie-Claire',
      dateA: '20 Nov. 2026',
      dateB: '19 Nov. 2026',
      service: 'Gynécologie-Obstétrique — CHU Treichville',
      status: 'En attente Senior'
    }
  ]);
  const [internEvaluations, setInternEvaluations] = useState({
    self: { note: '16.5', comment: 'Excellente assiduité aux gardes et bonne maîtrise de l’examen obstétrical.', validated: true },
    f1: { note: '15.0', comment: 'Sérieux en salle d’accouchement, observations bien rédigées.', validated: false },
    f2: { note: '16.0', comment: 'Très impliquée aux urgences gynécologiques.', validated: false }
  });
  const [newNotifCategory, setNewNotifCategory] = useState('Stages');
  const [newNotifTitle, setNewNotifTitle] = useState('');
  const [newNotifBody, setNewNotifBody] = useState('');
  const [newQuizSubject, setNewQuizSubject] = useState('Gynécologie-Obstétrique');
  const [newQuizTitle, setNewQuizTitle] = useState('');
  const [newQuizQuestion, setNewQuizQuestion] = useState('');
  const [newQuizCorrectOpt, setNewQuizCorrectOpt] = useState('');
  const [newQuizWrongOpt, setNewQuizWrongOpt] = useState('');

  const [quizBank, setQuizBank] = useState(QUIZ_BANK);
  const [quizYearFilter, setQuizYearFilter] = useState('Toutes');
  const [quizSubjectFilter, setQuizSubjectFilter] = useState('Toutes');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [auscultTab, setAuscultTab] = useState('pulmonaire');
  const [playingSoundId, setPlayingSoundId] = useState(null);
  const audioCtxRef = useRef(null);
  const soundTimerRef = useRef(null);

  const [obsStep, setObsStep] = useState(0);
  const [obsNotes, setObsNotes] = useState({
    motif: 'Dyspnée d’effort et orthopnée évoluant depuis 2 semaines chez un patient de 54 ans.',
    histoire: 'Début progressif marqué par une gêne respiratoire à la montée des escaliers, puis au repos depuis 48h, sans douleur thoracique constrictive.',
    antecedents: 'HTA connue depuis 6 ans sous traitement irrégulier. Pas de diabète ni de tabagisme actif. Pas d’allergie connue.',
    examen: 'TA : 155/95 mmHg, FC : 96 bpm, FR : 24 c/min, SpO2 : 95% à l’air libre, T° : 37,1°C. Râles crépitants aux deux bases pulmonaires.',
    resume: 'Syndrome d’insuffisance cardiaque gauche à explorer sur terrain d’HTA mal équilibrée.'
  });

  const [cochageLevel, setCochageLevel] = useState('Master 2');
  const [cochageYear, setCochageYear] = useState('2025-2026');
  const [selectedCochageDoc, setSelectedCochageDoc] = useState(null);
  const [userTicks, setUserTicks] = useState({});
  const [showCochageCorrection, setShowCochageCorrection] = useState(false);

  const [selectedScheduleDayIdx, setSelectedScheduleDayIdx] = useState(2);
  const [teacherPromoGroup, setTeacherPromoGroup] = useState('L3_M1'); // 'L3_M1' | 'M2'

  const [academicTab, setAcademicTab] = useState('pv');

  const openSessionForAccount = (acc) => {
    setCurrentAccount(acc);
    if (acc.role === 'teacher') {
      setAppRole('enseignant');
      setTeacherTab('scanner');
    } else if (acc.role === 'vendor') {
      setAppRole('vendeur');
      setVendorTab('commandes');
    } else {
      setAppRole('etudiant');
      setActiveTab('accueil');
      if (acc.displayPhone) setStudentPhone(acc.displayPhone);
    }
    setSubView(null);
    setDrawerOpen(false);
    setIsAuthenticated(true);
  };

  const handleDailyLogin = (e) => {
    e.preventDefault();
    const cleanInput = (loginIdOrPhone || '').trim();
    const normMat = normalizeMatricule(cleanInput);
    const normPh = normalizePhoneDigits(cleanInput);

    if (!cleanInput || !loginSecret.trim()) {
      showToast('Saisissez votre identifiant permanent ou téléphone et votre mot de passe.', 'error');
      return;
    }

    const found = accounts.find(acc => {
      if (acc.role !== selectedRole) return false;
      const matchesMatricule = acc.matricule && normalizeMatricule(acc.matricule) === normMat;
      const matchesIdentifier = acc.identifier && acc.identifier.toUpperCase() === cleanInput.toUpperCase();
      const matchesPhone = normPh.length >= 6 && acc.phone && acc.phone === normPh;
      return matchesMatricule || matchesIdentifier || matchesPhone;
    });

    if (!found) {
      showToast(
        `Aucun compte ${selectedRole === 'student' ? 'étudiant' : selectedRole === 'teacher' ? 'encadreur' : 'commerçant'} trouvé avec cet identifiant.`,
        'error'
      );
      return;
    }

    if (found.secret !== loginSecret.trim()) {
      showToast('Mot de passe incorrect.', 'error');
      return;
    }

    openSessionForAccount(found);
    const roleLabel =
      found.role === 'teacher' ? 'Encadreur' : found.role === 'vendor' ? 'Commerçant' : 'Étudiant UFR SMA';
    showToast(`Bienvenue ${found.fullName} (${roleLabel}).`);
  };

  const syncActivationToFirestore = async (code, role, createdAccount) => {
    if (!db) return;
    try {
      await setDoc(doc(db, 'access_ids', code), {
        code,
        role,
        status: 'used',
        fullName: createdAccount.fullName,
        level: createdAccount.level || null,
        expectedMatricule: createdAccount.matricule || null,
        phone: createdAccount.displayPhone || null,
        email: createdAccount.email || null,
        service: createdAccount.service || null,
        updatedAt: serverTimestamp()
      });
      await setDoc(doc(db, 'accounts', createdAccount.id), {
        ...createdAccount,
        createdAt: serverTimestamp()
      });
    } catch (_err) {
      // Garde l'activation locale fonctionnelle même hors ligne
    }
  };

  const handleActivateWithId = (e) => {
    e.preventDefault();
    const code = (activationCode || '').trim().toUpperCase();
    const record = accessIds[code];

    if (!record) {
      showToast('ID d’accès introuvable.', 'error');
      return;
    }

    if (record.role !== selectedRole) {
      showToast(
        `Cet ID appartient au rôle "${record.role === 'student' ? 'Étudiant' : record.role === 'teacher' ? 'Encadreur' : 'Commerçant'}", pas au rôle sélectionné.`,
        'error'
      );
      return;
    }

    if (record.status !== 'unused') {
      showToast('Cet ID d’accès a déjà été utilisé.', 'error');
      return;
    }

    if (accounts.some(acc => acc.accessId === code)) {
      showToast('Cet ID est déjà rattaché à un compte existant.', 'error');
      return;
    }

    if (!newSecret.trim() || newSecret.trim().length < 4) {
      showToast('Définissez un mot de passe (4 caractères minimum).', 'error');
      return;
    }

    if (newSecret.trim() !== confirmSecret.trim()) {
      showToast('La confirmation du mot de passe ne correspond pas.', 'error');
      return;
    }

    let createdAccount = null;

    if (selectedRole === 'student') {
      const cleanMat = normalizeMatricule(stuMatricule);
      if (!cleanMat) {
        showToast('Veuillez saisir votre identifiant permanent (ex: UFR202601).', 'error');
        return;
      }
      if (accounts.some(acc => acc.role === 'student' && normalizeMatricule(acc.matricule) === cleanMat)) {
        showToast(`L’identifiant permanent ${cleanMat} est déjà lié à un compte étudiant.`, 'error');
        return;
      }
      createdAccount = {
        id: 'acc-' + Date.now(),
        role: 'student',
        accessId: code,
        fullName: record.fullName || 'Étudiant UFR SMA',
        matricule: cleanMat,
        level: stuLevel,
        phone: normalizePhoneDigits(record.phone),
        displayPhone: record.phone || '+225 07 00 00 00 00',
        email: record.email || '',
        service: record.service || `Promotion ${stuLevel} — UFR SMA Abidjan`,
        secret: newSecret.trim()
      };
    } else if (selectedRole === 'teacher') {
      const cleanTitle = (tchNameTitle || record.fullName || '').trim();
      const chosenId = (tchCustomId || '').trim().toUpperCase();
      if (!cleanTitle || !chosenId) {
        showToast('Saisissez votre nom et votre identifiant.', 'error');
        return;
      }
      if (accounts.some(acc => acc.role === 'teacher' && acc.identifier?.toUpperCase() === chosenId)) {
        showToast(`L’identifiant ${chosenId} est déjà utilisé.`, 'error');
        return;
      }
      createdAccount = {
        id: 'acc-' + Date.now(),
        role: 'teacher',
        accessId: code,
        fullName: cleanTitle,
        identifier: chosenId,
        specialty: record.specialty || 'Encadreur UFR SMA • CHU Abidjan',
        phone: normalizePhoneDigits(record.phone),
        displayPhone: record.phone || '+225 07 00 00 00 00',
        email: record.email || '',
        secret: newSecret.trim()
      };
    } else {
      const cleanShop = (vndShopOrResp || record.shopName || '').trim();
      const cleanContact = (vndContact || record.phone || '').trim();
      if (!cleanShop || !cleanContact) {
        showToast('Saisissez le nom de la boutique et votre contact.', 'error');
        return;
      }
      const vendorLoginId = 'VND-' + code.slice(-6).replace(/[^A-Z0-9]/g, '');
      createdAccount = {
        id: 'acc-' + Date.now(),
        role: 'vendor',
        accessId: code,
        fullName: cleanShop,
        identifier: vendorLoginId,
        shopName: cleanShop,
        contactName: record.contactName || cleanShop,
        phone: normalizePhoneDigits(cleanContact),
        displayPhone: cleanContact,
        email: record.email || '',
        secret: newSecret.trim()
      };
    }

    setAccessIds(prev => ({
      ...prev,
      [code]: { ...prev[code], status: 'used' }
    }));
    setAccounts(prev => [createdAccount, ...prev]);
    syncActivationToFirestore(code, selectedRole, createdAccount);

    setNewSecret('');
    setConfirmSecret('');
    openSessionForAccount(createdAccount);
    showToast(`Compte activé avec succès !`);
  };

  const handleLogout = () => {
    stopAuscultationAudio();
    setDrawerOpen(false);
    setSubView(null);
    setIsAuthenticated(false);
    setCurrentAccount(null);
    setAuthScreen('login');
    showToast('Déconnexion effectuée.', 'info');
  };

  const stopAuscultationAudio = () => {
    if (soundTimerRef.current) {
      clearInterval(soundTimerRef.current);
      soundTimerRef.current = null;
    }
    setPlayingSoundId(null);
  };

  useEffect(() => {
    return () => stopAuscultationAudio();
  }, []);

  const playAuscultationSound = (sound) => {
    if (playingSoundId === sound.id) {
      stopAuscultationAudio();
      return;
    }
    stopAuscultationAudio();
    setPlayingSoundId(sound.id);

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const triggerCycle = () => {
        const now = ctx.currentTime;
        if (
          sound.soundType === 'normal_heart' ||
          sound.soundType === 'gallop' ||
          sound.soundType === 'systolic_murmur' ||
          sound.soundType === 'holosystolic' ||
          sound.soundType === 'diastolic_murmur'
        ) {
          const osc1 = ctx.createOscillator();
          const gain1 = ctx.createGain();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(65, now);
          osc1.frequency.exponentialRampToValueAtTime(35, now + 0.12);
          gain1.gain.setValueAtTime(0.45, now);
          gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.13);
          osc1.connect(gain1).connect(ctx.destination);
          osc1.start(now);
          osc1.stop(now + 0.14);

          if (sound.soundType === 'systolic_murmur' || sound.soundType === 'holosystolic') {
            const bufferSize = ctx.sampleRate * 0.25;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 320;
            const nGain = ctx.createGain();
            nGain.gain.setValueAtTime(0.05, now + 0.08);
            nGain.gain.linearRampToValueAtTime(0.28, now + 0.2);
            nGain.gain.linearRampToValueAtTime(0.02, now + 0.33);
            noise.connect(filter).connect(nGain).connect(ctx.destination);
            noise.start(now + 0.08);
          }

          const osc2 = ctx.createOscillator();
          const gain2 = ctx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(85, now + 0.34);
          osc2.frequency.exponentialRampToValueAtTime(45, now + 0.44);
          gain2.gain.setValueAtTime(0.4, now + 0.34);
          gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
          osc2.connect(gain2).connect(ctx.destination);
          osc2.start(now + 0.34);
          osc2.stop(now + 0.46);

          if (sound.soundType === 'gallop') {
            const osc3 = ctx.createOscillator();
            const gain3 = ctx.createGain();
            osc3.type = 'sine';
            osc3.frequency.setValueAtTime(55, now + 0.52);
            gain3.gain.setValueAtTime(0.32, now + 0.52);
            gain3.gain.exponentialRampToValueAtTime(0.01, now + 0.62);
            osc3.connect(gain3).connect(ctx.destination);
            osc3.start(now + 0.52);
            osc3.stop(now + 0.63);
          } else if (sound.soundType === 'diastolic_murmur') {
            const bufferSize = ctx.sampleRate * 0.35;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.3;
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 500;
            const nGain = ctx.createGain();
            nGain.gain.setValueAtTime(0.22, now + 0.45);
            nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
            noise.connect(filter).connect(nGain).connect(ctx.destination);
            noise.start(now + 0.45);
          }
        } else {
          const bufferSize = ctx.sampleRate * 1.4;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = sound.soundType === 'rhonchi' ? 180 : 420;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.18, now + 0.45);
          gain.gain.linearRampToValueAtTime(0.02, now + 0.7);
          gain.gain.linearRampToValueAtTime(0.14, now + 1.05);
          gain.gain.linearRampToValueAtTime(0.01, now + 1.38);
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);

          if (sound.soundType === 'wheeze') {
            const wheezeOsc = ctx.createOscillator();
            const wheezeGain = ctx.createGain();
            wheezeOsc.type = 'sine';
            wheezeOsc.frequency.setValueAtTime(680, now + 0.72);
            wheezeOsc.frequency.linearRampToValueAtTime(560, now + 1.3);
            wheezeGain.gain.setValueAtTime(0.01, now + 0.72);
            wheezeGain.gain.linearRampToValueAtTime(0.14, now + 0.9);
            wheezeGain.gain.linearRampToValueAtTime(0.001, now + 1.35);
            wheezeOsc.connect(wheezeGain).connect(ctx.destination);
            wheezeOsc.start(now + 0.72);
            wheezeOsc.stop(now + 1.36);
          }

          if (sound.soundType === 'crackle') {
            [0.35, 0.42, 0.48, 0.53, 0.59, 0.64].forEach((offset) => {
              const clickOsc = ctx.createOscillator();
              const clickGain = ctx.createGain();
              clickOsc.type = 'triangle';
              clickOsc.frequency.setValueAtTime(1400, now + offset);
              clickGain.gain.setValueAtTime(0.22, now + offset);
              clickGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.025);
              clickOsc.connect(clickGain).connect(ctx.destination);
              clickOsc.start(now + offset);
              clickOsc.stop(now + offset + 0.03);
            });
          }
        }
      };

      triggerCycle();
      const period = sound.soundType.includes('heart') || sound.soundType.includes('murmur') || sound.soundType === 'gallop' || sound.soundType === 'holosystolic' ? 900 : 1600;
      soundTimerRef.current = setInterval(triggerCycle, period);
    } catch (e) {
      showToast('Simulation audio active (vérifiez le volume de votre appareil)', 'info');
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStudentPhoto(reader.result);
        showToast('Photo de profil mise à jour avec succès !');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateSeniorScan = () => {
    if (!qrModal) return;
    const nowTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const entry = {
      id: 'att-' + Date.now(),
      label: qrModal.title,
      time: `Aujourd’hui, ${nowTime}`,
      status: 'Scanné & Validé par Prof. Konan (Senior)'
    };
    setAttendanceLog(prev => [entry, ...prev]);
    setGombos(g => g + 5);
    setQrModal(null);
    if (db) {
      addDoc(collection(db, 'attendance_logs'), {
        ...entry,
        studentId: currentAccount?.matricule || 'UFR3675',
        createdAt: serverTimestamp()
      }).catch(() => {});
    }
    showToast(`Émargement validé par le Médecin Senior ! +5 Gombos gagnés.`);
  };

  const handleUnlockOrApplyTheme = (theme) => {
    if (theme.unlocked) {
      setActiveThemeId(theme.id);
      showToast(`Thème "${theme.name}" activé !`);
      return;
    }
    if (gombos < theme.price) {
      showToast(`Solde insuffisant (${theme.price - gombos} Gombos manquants). Faites des Quiz !`, 'error');
      return;
    }
    setGombos(prev => prev - theme.price);
    setThemes(prev => prev.map(t => (t.id === theme.id ? { ...t, unlocked: true } : t)));
    setActiveThemeId(theme.id);
    showToast(`Thème "${theme.name}" débloqué et appliqué (-${theme.price} Gombos) !`);
  };

  const handleAcceptFriendReq = (req) => {
    setFriendRequests(prev => prev.filter(r => r.id !== req.id));
    setFriends(prev => [
      {
        id: req.id,
        name: req.name,
        matricule: req.matricule,
        year: req.year,
        service: req.service,
        avatar: req.avatar,
        guards: req.guards
      },
      ...prev
    ]);
    showToast(`${req.name} fait maintenant partie de vos amis !`);
  };

  const handleAddSuggestedFriend = (sug) => {
    setFriendSuggestions(prev => prev.filter(s => s.id !== sug.id));
    setFriends(prev => [
      {
        id: sug.id,
        name: sug.name,
        matricule: sug.matricule,
        year: sug.year,
        service: sug.service,
        avatar: sug.avatar,
        guards: sug.guards
      },
      ...prev
    ]);
    showToast(`Demande envoyée et acceptée par ${sug.name} !`);
  };

  const handleSendGuardSwap = () => {
    const friend = friends.find(f => f.id === selectedSwapFriendId);
    if (!friend) return;
    setSeniorSwapApprovals(prev => [
      {
        id: 'ap-' + Date.now(),
        studentA: currentAccount?.fullName || 'Broffoue Nathan Ezéchiel',
        studentB: friend.name,
        dateA: `${selectedMyGuard} Nov. 2026`,
        dateB: `${selectedFriendGuard} Nov. 2026`,
        service: 'Gynécologie-Obstétrique — CHU Treichville',
        status: 'En attente Senior'
      },
      ...prev
    ]);
    showToast(`Demande envoyée à ${friend.name} et transmise pour validation au Médecin Senior !`);
  };

  const handleRespondSwap = (swap, accept) => {
    setIncomingSwapRequests(prev => prev.filter(s => s.id !== swap.id));
    if (accept) {
      setMyGuards(prev => prev.map(d => (d === swap.myDate ? swap.hisDate : d)).sort((a, b) => a - b));
      showToast(`Échange de garde accepté avec ${swap.friendName} ! Planning mis à jour.`);
    } else {
      showToast(`Demande d’échange refusée.`, 'info');
    }
  };

  const handleReloadWallet = (e) => {
    e.preventDefault();
    const val = parseInt(reloadAmount, 10);
    if (isNaN(val) || val < 500) {
      showToast('Montant minimum : 500 FCFA', 'error');
      return;
    }
    setBalance(b => b + val);
    setTransactions(prev => [
      {
        id: 'tx-' + Date.now(),
        title: `Rechargement via ${reloadProvider}`,
        amount: val,
        date: 'À l’instant',
        type: 'reload',
        avatar: null
      },
      ...prev
    ]);
    setWalletModal(null);
    showToast(`+${val.toLocaleString('fr-FR')} FCFA crédités sur votre portefeuille !`);
  };

  const handleTransferMoney = (e) => {
    e.preventDefault();
    const val = parseInt(transferAmount, 10);
    const recipient = friends.find(f => f.id === transferRecipientId);
    if (!recipient) return;
    if (isNaN(val) || val <= 0 || val > balance) {
      showToast('Solde insuffisant ou montant invalide.', 'error');
      return;
    }
    setBalance(b => b - val);
    setTransactions(prev => [
      {
        id: 'tx-' + Date.now(),
        title: `Transfert à ${recipient.name}`,
        amount: -val,
        date: 'À l’instant',
        type: 'transfer',
        avatar: recipient.avatar
      },
      ...prev
    ]);
    setWalletModal(null);
    showToast(`Transfert de ${val.toLocaleString('fr-FR')} FCFA envoyé à ${recipient.name} !`);
  };

  const handleBuyProduct = (product) => {
    if (balance < product.price) {
      showToast('Solde portefeuille insuffisant. Rechargez votre compte !', 'error');
      setActiveTab('portefeuille');
      setSubView(null);
      return;
    }
    setBalance(b => b - product.price);
    setTransactions(prev => [
      {
        id: 'tx-' + Date.now(),
        title: `Achat Store : ${product.name}`,
        amount: -product.price,
        date: 'À l’instant',
        type: 'store',
        avatar: null
      },
      ...prev
    ]);
    const newOrder = {
      id: 'CMD-' + Math.floor(1000 + Math.random() * 9000),
      productName: product.name,
      price: product.price,
      date: 'Aujourd’hui',
      seller: product.seller,
      whatsapp: product.whatsapp,
      step: 1,
      statusLabel: 'En préparation chez le vendeur'
    };
    setOrders(prev => [newOrder, ...prev]);
    if (db) {
      setDoc(doc(db, 'orders', newOrder.id), {
        ...newOrder,
        createdAt: serverTimestamp()
      }).catch(() => {});
    }
    setStoreTab('commandes');
    showToast(`Commande confirmée pour "${product.name}" ! Suivez l’évolution ici.`);
  };

  const navigateToTab = (tab) => {
    stopAuscultationAudio();
    setSubView(null);
    setActiveTab(tab);
    setDrawerOpen(false);
  };

  const openSubView = (view) => {
    stopAuscultationAudio();
    setSubView(view);
    setDrawerOpen(false);
  };

  const renderSubView = () => {
    if (subView === 'calendrier') {
      const weekDaysSchedule = [
        {
          d: 'Lun',
          n: '23',
          fullDate: 'Lundi 23 Nov. 2026',
          guard: false,
          items: [
            { time: '07h30 – 12h00', period: 'Matin', title: 'Stage Hospitalier — Visite & Staff', place: 'Gynécologie-Obstétrique — CHU Treichville', color: 'sky' },
            { time: '14h30 – 18h30', period: 'Après-midi', title: 'Cours Magistral : Cardiologie', place: 'Amphi A (UFR Cocody)', color: 'amber' }
          ]
        },
        {
          d: 'Mar',
          n: '24',
          fullDate: 'Mardi 24 Nov. 2026',
          guard: false,
          items: [
            { time: '07h30 – 12h00', period: 'Matin', title: 'Stage Hospitalier — Bloc & Consultations', place: 'Gynécologie-Obstétrique — CHU Treichville', color: 'sky' },
            { time: '14h30 – 18h30', period: 'Après-midi', title: 'TD Sémiologie & Cas Cliniques', place: 'Salle TD 3 (UFR Cocody)', color: 'amber' }
          ]
        },
        {
          d: 'Mer',
          n: '25',
          fullDate: 'Mercredi 25 Nov. 2026',
          guard: true,
          items: [
            { time: '07h30 – 12h00', period: 'Matin', title: 'Stage Hospitalier', place: 'Service de Gynécologie-Obstétrique — CHU de Treichville', color: 'sky' },
            { time: '14h30 – 18h30', period: 'Après-midi', title: 'Cours Magistral & TD', place: 'Pathologies Infectieuses & Gynécologie — Amphi B (UFR Cocody)', color: 'amber' },
            { time: '14h00 – 08h00', period: 'Nuit', title: 'Garde Hospitalière', place: 'Urgences Gynéco-Obstétricales — CHU de Treichville', color: 'rose' }
          ]
        },
        {
          d: 'Jeu',
          n: '26',
          fullDate: 'Jeudi 26 Nov. 2026',
          guard: true,
          items: [
            { time: '08h00 – 12h00', period: 'Matin', title: 'Repos Post-Garde / Relève', place: 'Service de Gynécologie — CHU Treichville', color: 'sky' },
            { time: '14h30 – 18h30', period: 'Après-midi', title: 'Cours Magistral : Pédiatrie', place: 'Amphi Ronsard (UFR Cocody)', color: 'amber' },
            { time: '14h00 – 08h00', period: 'Nuit', title: 'Garde Hospitalière', place: 'Maternité — CHU de Treichville', color: 'rose' }
          ]
        },
        {
          d: 'Ven',
          n: '27',
          fullDate: 'Vendredi 27 Nov. 2026',
          guard: false,
          items: [
            { time: '07h30 – 12h00', period: 'Matin', title: 'Stage Hospitalier — Synthèse Hebdo', place: 'Gynécologie-Obstétrique — CHU Treichville', color: 'sky' },
            { time: '15h00 – 18h00', period: 'Après-midi', title: 'Conférence & Évaluation Continue', place: 'Amphi B (UFR Cocody)', color: 'amber' }
          ]
        }
      ];
      const activeDayData = weekDaysSchedule[selectedScheduleDayIdx] || weekDaysSchedule[2];

      return (
        <div className="space-y-4 pb-6 animate-fadeIn">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>
            <h2 className="font-bold text-slate-800 text-base">Calendrier & Année UFR</h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full text-white" style={{ backgroundColor: activeTheme.primary }}>2026-2027</span>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{activeDayData.fullDate}</span>
              <span className="text-xs font-semibold" style={{ color: activeTheme.primary }}>Niveau {currentAccount?.level || 'M2'}</span>
            </div>
            <div className="grid grid-cols-5 gap-2 text-center mb-4">
              {weekDaysSchedule.map((item, idx) => {
                const isSelected = selectedScheduleDayIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedScheduleDayIdx(idx)}
                    className={`py-2 rounded-xl border transition ${isSelected ? 'text-white shadow-md border-transparent' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'}`}
                    style={isSelected ? { backgroundColor: activeTheme.primary } : {}}
                  >
                    <div className="text-[11px] opacity-80">{item.d}</div>
                    <div className="font-bold text-sm">{item.n}</div>
                    {item.guard && <div className={`w-1.5 h-1.5 rounded-full mx-auto mt-0.5 ${isSelected ? 'bg-white' : 'bg-rose-500'}`} />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {activeDayData.items.map((slot, sIdx) => {
                const styleMap = {
                  sky: { box: 'bg-sky-50 border-sky-600', head: 'text-sky-900', text: 'text-sky-800' },
                  amber: { box: 'bg-amber-50 border-amber-500', head: 'text-amber-900', text: 'text-amber-800' },
                  rose: { box: 'bg-rose-50 border-rose-600', head: 'text-rose-900', text: 'text-rose-800' }
                };
                const st = styleMap[slot.color] || styleMap.sky;
                return (
                  <div key={sIdx} className={`p-3 rounded-xl border-l-4 ${st.box}`}>
                    <div className={`flex justify-between text-xs font-bold ${st.head}`}>
                      <span>{slot.time} • {slot.title}</span>
                      <span>{slot.period}</span>
                    </div>
                    <p className={`text-xs mt-0.5 font-medium ${st.text}`}>{slot.place}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4" style={{ color: activeTheme.primary }} />
              Emploi du temps de l’Année Universitaire
            </h3>
            <div className="space-y-3">
              {ANNUAL_SCHEDULE.map((block, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-800">{block.period}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${block.status === 'En cours' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                      {block.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold" style={{ color: activeTheme.primary }}>{block.service}</p>
                  <p className="text-[11px] text-slate-600 mt-1"><strong>Modules :</strong> {block.courses}</p>
                  <p className="text-[11px] text-slate-500 mt-1 bg-white p-1.5 rounded border border-slate-100">{block.hours}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (subView === 'notifications') {
      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Accueil
            </button>
            <h2 className="font-bold text-slate-800 text-base">Infos Fac & Promo</h2>
            <button
              onClick={() => {
                setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
                showToast('Toutes les notifications ont été marquées comme lues.');
              }}
              className="text-xs font-semibold underline"
              style={{ color: activeTheme.primary }}
            >
              Tout lire
            </button>
          </div>

          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => setNotifications(prev => prev.map(n => (n.id === notif.id ? { ...n, unread: false } : n)))}
                className={`p-4 rounded-2xl border transition cursor-pointer ${notif.unread ? 'bg-white border-sky-300 shadow-md' : 'bg-white/80 border-slate-100 shadow-sm'}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: activeTheme.primary }}>
                    {notif.category}
                  </span>
                  <span className="text-[11px] text-slate-400">{notif.time}</span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm mb-1 flex items-center gap-2">
                  {notif.unread && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                  {notif.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{notif.body}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subView === 'quiz') {
      const years = ['Toutes', 'Licence 1 (1ère Année)', 'Licence 2 (2ème Année)', 'Licence 3 (3ème Année)', 'Master 1 (4ème Année)', 'Master 2 (5ème Année)'];
      const subjects = ['Toutes', ...Array.from(new Set(quizBank.map(q => q.subject)))];
      const filteredQuizzes = quizBank.filter(q =>
        (quizYearFilter === 'Toutes' || q.year === quizYearFilter) &&
        (quizSubjectFilter === 'Toutes' || q.subject === quizSubjectFilter)
      );

      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => { setActiveQuiz(null); setSubView(null); }} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>
            <h2 className="font-bold text-slate-800 text-base">Quiz & Cas Cliniques</h2>
            <div className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full text-xs font-bold">
              <Award className="w-3.5 h-3.5" /> {gombos}
            </div>
          </div>

          {!activeQuiz ? (
            <>
              <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 space-y-2.5">
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 block mb-1">Filtrer par Année d’étude</label>
                  <select
                    value={quizYearFilter}
                    onChange={(e) => setQuizYearFilter(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700"
                  >
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 block mb-1">Filtrer par Matière / Spécialité</label>
                  <select
                    value={quizSubjectFilter}
                    onChange={(e) => setQuizSubjectFilter(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700"
                  >
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {filteredQuizzes.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">{item.year}</span>
                      <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">+{item.reward} Gombos</span>
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: activeTheme.primary }}>{item.subject} • {item.type}</p>
                    <h3 className="font-bold text-slate-800 text-sm mt-0.5">{item.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.vignette}</p>
                    <button
                      onClick={() => {
                        setActiveQuiz(item);
                        setSelectedOption(null);
                        setQuizSubmitted(false);
                      }}
                      className="mt-3 w-full py-2.5 rounded-xl text-white text-xs font-bold shadow-sm transition active:scale-98"
                      style={{ backgroundColor: activeTheme.primary }}
                    >
                      Commencer l’épreuve
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white p-4 rounded-2xl shadow-md border border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">{activeQuiz.subject}</span>
                <span className="text-xs font-bold text-amber-600">Gain : +{activeQuiz.reward} Gombos</span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Énoncé Clinique :</p>
                <p className="text-xs text-slate-800 leading-relaxed">{activeQuiz.vignette}</p>
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{activeQuiz.question}</h3>
              <div className="space-y-2">
                {activeQuiz.options.map((opt, idx) => {
                  let btnStyle = 'border-slate-200 bg-white text-slate-700';
                  if (quizSubmitted) {
                    if (idx === activeQuiz.correctIndex) btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                    else if (idx === selectedOption) btnStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                  } else if (selectedOption === idx) {
                    btnStyle = 'border-sky-600 bg-sky-50 text-sky-900 font-semibold';
                  }
                  return (
                    <button
                      key={idx}
                      disabled={quizSubmitted}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {!quizSubmitted ? (
                <button
                  disabled={selectedOption === null}
                  onClick={() => {
                    setQuizSubmitted(true);
                    if (selectedOption === activeQuiz.correctIndex) {
                      setGombos(g => g + activeQuiz.reward);
                      showToast(`Bonne réponse ! +${activeQuiz.reward} Gombos crédités !`);
                    } else {
                      showToast('Réponse incorrecte. Lisez la correction détaillée ci-dessous.', 'error');
                    }
                  }}
                  className="w-full py-3 rounded-xl text-white font-bold text-xs disabled:opacity-40"
                  style={{ backgroundColor: activeTheme.primary }}
                >
                  Valider ma réponse
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                    <strong>Explication médicale :</strong> {activeQuiz.explanation}
                  </div>
                  <button
                    onClick={() => setActiveQuiz(null)}
                    className="w-full py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold"
                  >
                    Retour à la liste des Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    if (subView === 'auscultation') {
      const list = AUSCULTATION_SOUNDS[auscultTab];
      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => { stopAuscultationAudio(); setSubView(null); }} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>
            <h2 className="font-bold text-slate-800 text-base">Stéthoscope Virtuel</h2>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">Audio HD</span>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
            <button
              onClick={() => { stopAuscultationAudio(); setAuscultTab('pulmonaire'); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${auscultTab === 'pulmonaire' ? 'text-white shadow' : 'text-slate-600'}`}
              style={auscultTab === 'pulmonaire' ? { backgroundColor: activeTheme.primary } : {}}
            >
              Bruits Pulmonaires
            </button>
            <button
              onClick={() => { stopAuscultationAudio(); setAuscultTab('cardiaque'); }}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${auscultTab === 'cardiaque' ? 'text-white shadow' : 'text-slate-600'}`}
              style={auscultTab === 'cardiaque' ? { backgroundColor: activeTheme.primary } : {}}
            >
              Bruits Cardiaques
            </button>
          </div>

          <div className="space-y-3">
            {list.map(sound => {
              const isPlaying = playingSoundId === sound.id;
              return (
                <div key={sound.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {sound.category}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm mt-1">{sound.name}</h3>
                    </div>
                    <button
                      onClick={() => playAuscultationSound(sound)}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition ${isPlaying ? 'bg-rose-600 animate-pulse' : ''}`}
                      style={!isPlaying ? { backgroundColor: activeTheme.primary } : {}}
                    >
                      {isPlaying ? <><Square className="w-3.5 h-3.5" /> Stop</> : <><Volume2 className="w-3.5 h-3.5" /> Écouter</>}
                    </button>
                  </div>

                  {isPlaying && (
                    <div className="flex items-center justify-center gap-1 h-8 bg-slate-900 rounded-xl px-4">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(bar => (
                        <div
                          key={bar}
                          className="w-1.5 bg-emerald-400 rounded-full animate-bounce"
                          style={{ height: `${(bar % 4 + 1) * 6}px`, animationDelay: `${bar * 0.08}s` }}
                        />
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-slate-600 leading-relaxed">{sound.characteristics}</p>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <p className="text-[11px] font-bold uppercase text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                      Pathologies associées à ce bruit :
                    </p>
                    <ul className="space-y-1">
                      {sound.pathologies.map((patho, i) => (
                        <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                          <span className="text-rose-500 font-bold">•</span>
                          <span>{patho}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (subView === 'observation') {
      const steps = [
        {
          title: '1. Identité & Motif d’hospitalisation',
          field: 'motif',
          guide: 'Préciser l’âge, le sexe, la profession, le lieu de résidence (ex: Abobo, Treichville) et le symptôme majeur motivant la consultation.',
          tip: 'Piège à éviter : Ne jamais écrire un diagnostic comme motif (ex: écrire "Dyspnée" et non "OAP").'
        },
        {
          title: '2. Histoire de la maladie',
          field: 'histoire',
          guide: 'Décrire chronologiquement le début (brutal/progressif), les caractères du symptôme, les signes accompagnateurs et les traitements déjà pris.',
          tip: 'Astuce CHU : Toujours préciser l’évolution des symptômes jusqu’au jour de l’examen.'
        },
        {
          title: '3. Antécédents & Mode de vie',
          field: 'antecedents',
          guide: 'Médicaux (HTA, diabète, drépanocytose, asthme), Chirurgicaux, Gynéco-obstétricaux (Gestité/Parité), Allergies, Tabac/Alcool.',
          tip: 'En zone tropicale : Toujours rechercher la notion de transfusion sanguine et de phytothérapie.'
        },
        {
          title: '4. Examen Physique (Appareil par appareil)',
          field: 'examen',
          guide: 'Constantes vitales (TA, FC, FR, T°, SpO2, poids) puis Inspection, Palpation, Percussion, Auscultation en commençant par l’appareil atteint.',
          tip: 'Toujours examiner de façon comparative et bilatérale.'
        },
        {
          title: '5. Résumé Syndromique & Hypothèses',
          field: 'resume',
          guide: 'Synthétiser les données en syndromes cliniques cohérents puis hiérarchiser les hypothèses diagnostiques et le bilan paraclinique.',
          tip: 'Un bon résumé tient en 4 à 5 lignes claires et structurées.'
        }
      ];
      const current = steps[obsStep];

      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>
            <h2 className="font-bold text-slate-800 text-base">Observation Médicale</h2>
            <span className="text-xs font-bold text-slate-500">{obsStep + 1}/5</span>
          </div>

          <div className="flex gap-1.5">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setObsStep(idx)}
                className="h-2 flex-1 rounded-full transition-all"
                style={{ backgroundColor: idx <= obsStep ? activeTheme.primary : '#cbd5e1' }}
              />
            ))}
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm" style={{ color: activeTheme.primary }}>{current.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{current.guide}</p>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Conseil Clinique :</strong> {current.tip}
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500 block mb-1">
                Simulateur de rédaction (Modifiez et complétez) :
              </label>
              <textarea
                rows={4}
                value={obsNotes[current.field]}
                onChange={(e) => setObsNotes({ ...obsNotes, [current.field]: e.target.value })}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2"
              />
            </div>

            <div className="flex justify-between gap-2 pt-2">
              <button
                disabled={obsStep === 0}
                onClick={() => setObsStep(s => s - 1)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold disabled:opacity-40"
              >
                Précédent
              </button>
              {obsStep < steps.length - 1 ? (
                <button
                  onClick={() => setObsStep(s => s + 1)}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-bold"
                  style={{ backgroundColor: activeTheme.primary }}
                >
                  Étape suivante
                </button>
              ) : (
                <button
                  onClick={() => {
                    setGombos(g => g + 15);
                    showToast('Observation médicale complète validée ! +15 Gombos gagnés.');
                    setSubView(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Valider l’observation (+15 Gombos)
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (subView === 'cochage') {
      const levels = ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2', '6ème & 7ème Année'];
      const docs = (COCHAGE_DATA[cochageLevel] && COCHAGE_DATA[cochageLevel][cochageYear]) || COCHAGE_DATA['Master 2']['2025-2026'];

      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                if (selectedCochageDoc) setSelectedCochageDoc(null);
                else setSubView(null);
              }}
              className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>
            <h2 className="font-bold text-slate-800 text-base">Document de Cochage</h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">Annales UFR</span>
          </div>

          {!selectedCochageDoc ? (
            <>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                <p className="text-xs font-bold text-slate-700">1. Sélectionnez le niveau d’études :</p>
                <div className="grid grid-cols-2 gap-2">
                  {levels.map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setCochageLevel(lvl)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${cochageLevel === lvl ? 'text-white border-transparent shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                      style={cochageLevel === lvl ? { backgroundColor: activeTheme.primary } : {}}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <p className="text-xs font-bold text-slate-700 pt-2">2. Année académique :</p>
                <div className="grid grid-cols-2 gap-2">
                  {['2025-2026', '2024-2025'].map(yr => (
                    <button
                      key={yr}
                      onClick={() => setCochageYear(yr)}
                      className={`py-2 rounded-xl text-xs font-bold border ${cochageYear === yr ? 'border-sky-600 bg-sky-50 text-sky-900' : 'border-slate-200 text-slate-600'}`}
                    >
                      Année {yr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-600 px-1">Matières disponibles ({cochageLevel}) :</p>
                {docs.map(docItem => (
                  <button
                    key={docItem.id}
                    onClick={() => {
                      setSelectedCochageDoc(docItem);
                      setUserTicks({});
                      setShowCochageCorrection(false);
                    }}
                    className="w-full text-left bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:border-sky-300 transition"
                  >
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{docItem.subject}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Anciens sujets : {docItem.yearsRange} • QCM interactif</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-100 text-sky-800">{cochageLevel} • {cochageYear}</span>
                <h3 className="font-bold text-slate-900 text-sm mt-1">{selectedCochageDoc.subject}</h3>
              </div>

              {selectedCochageDoc.questions.map((qItem, qIdx) => (
                <div key={qIdx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <p className="text-xs font-bold text-slate-800">Q{qIdx + 1}. {qItem.q}</p>
                  <div className="space-y-1.5">
                    {qItem.choices.map((ch, cIdx) => {
                      const key = `${qIdx}-${cIdx}`;
                      const checked = !!userTicks[key];
                      const isCorrect = qItem.correct.includes(cIdx);
                      let style = 'bg-white border-slate-200 text-slate-700';
                      if (showCochageCorrection) {
                        if (isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                        else if (checked && !isCorrect) style = 'bg-rose-50 border-rose-500 text-rose-900';
                      } else if (checked) {
                        style = 'bg-sky-50 border-sky-600 text-sky-900 font-semibold';
                      }

                      return (
                        <button
                          key={cIdx}
                          onClick={() => !showCochageCorrection && setUserTicks({ ...userTicks, [key]: !checked })}
                          className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between ${style}`}
                        >
                          <span>{ch}</span>
                          <span className={`w-4 h-4 rounded flex items-center justify-center border ${checked ? 'bg-sky-600 border-sky-600 text-white' : 'border-slate-300'}`}>
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {showCochageCorrection && (
                    <div className="p-2.5 rounded-lg bg-emerald-100/70 text-emerald-950 text-[11px]">
                      <strong>Grille officielle :</strong> {qItem.note}
                    </div>
                  )}
                </div>
              ))}

              <button
                onClick={() => setShowCochageCorrection(!showCochageCorrection)}
                className="w-full py-3 rounded-xl text-white font-bold text-xs shadow"
                style={{ backgroundColor: activeTheme.primary }}
              >
                {showCochageCorrection ? 'Masquer la correction' : 'Afficher la grille de correction officielle'}
              </button>
            </div>
          )}
        </div>
      );
    }

    if (subView === 'themes') {
      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Retour
            </button>
            <h2 className="font-bold text-slate-800 text-base">Thèmes Spécialités</h2>
            <div className="flex items-center gap-1 bg-amber-100 text-amber-900 px-3 py-1 rounded-full text-xs font-extrabold">
              <Award className="w-3.5 h-3.5 text-amber-600" /> {gombos}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl text-white shadow-md bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(135deg, ${activeTheme.primary}, ${activeTheme.secondary})` }}>
            <p className="text-xs font-bold uppercase opacity-80">Thème Actif</p>
            <div className="flex items-center justify-between mt-1">
              <div>
                <h3 className="font-extrabold text-base">{activeTheme.name}</h3>
                <p className="text-xs opacity-90">Objets & icônes : {activeTheme.objectLabel}</p>
              </div>
              <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
                <ThemeBadgeIcon motifType={activeTheme.motifType} className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 px-1">
            Chaque spécialité transforme les couleurs, les icônes et les objets médicaux de votre interface (classées par coût croissant en Gombos) :
          </p>

          <div className="space-y-3">
            {themes.map(theme => {
              const isCurrent = theme.id === activeThemeId;
              return (
                <div
                  key={theme.id}
                  className={`bg-white rounded-2xl p-3.5 shadow-sm border transition ${isCurrent ? 'border-2 ring-2 ring-offset-1' : 'border-slate-100'}`}
                  style={isCurrent ? { borderColor: theme.primary } : {}}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.gradient} flex flex-col items-center justify-center text-white shrink-0 shadow-sm relative overflow-hidden`}
                    >
                      <ThemeBadgeIcon motifType={theme.motifType} className="w-6 h-6" />
                      <span className="text-[8px] font-bold uppercase mt-1 tracking-tighter opacity-90">NOBLESS</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-bold text-slate-900 text-sm truncate">{theme.name}</h3>
                        {theme.price === 0 ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Gratuit</span>
                        ) : (
                          <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full shrink-0">
                            {theme.price.toLocaleString('fr-FR')} Gombos
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold mt-0.5" style={{ color: theme.primary }}>
                        Objets : {theme.objectLabel}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{theme.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleUnlockOrApplyTheme(theme)}
                    className={`mt-3 w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      isCurrent
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : theme.unlocked
                        ? 'bg-slate-800 text-white'
                        : 'text-white shadow-sm'
                    }`}
                    style={!isCurrent && !theme.unlocked ? { backgroundColor: theme.primary } : {}}
                  >
                    {isCurrent ? (
                      <><CheckCircle2 className="w-4 h-4" /> Thème actuellement appliqué</>
                    ) : theme.unlocked ? (
                      'Appliquer ce thème'
                    ) : (
                      `Débloquer pour ${theme.price.toLocaleString('fr-FR')} Gombos`
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (subView === 'amis') {
      const filteredSuggestions = friendSuggestions.filter(s =>
        s.name.toLowerCase().includes(friendSearch.toLowerCase()) ||
        s.matricule.toLowerCase().includes(friendSearch.toLowerCase())
      );

      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Profil
            </button>
            <h2 className="font-bold text-slate-800 text-base">Réseau & Confrères</h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">{friends.length} Amis</span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Rechercher un étudiant (Nom ou Matricule UFR)..."
              value={friendSearch}
              onChange={(e) => setFriendSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-slate-200 text-xs font-medium shadow-sm focus:outline-none"
            />
          </div>

          {friendRequests.length > 0 && (
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Demandes d’amitié reçues ({friendRequests.length})
              </h3>
              {friendRequests.map(req => (
                <div key={req.id} className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <img src={req.avatar} alt={req.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 text-xs truncate">{req.name}</h4>
                    <p className="text-[11px] text-slate-500 truncate">{req.year}</p>
                    <p className="text-[10px] font-semibold text-sky-600">{req.mutual} amis en commun</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleAcceptFriendReq(req)}
                      className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
                      title="Accepter"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setFriendRequests(prev => prev.filter(r => r.id !== req.id))}
                      className="p-2 rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200"
                      title="Refuser"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Suggestions — Promo 5ème Année UFR SM
            </h3>
            {filteredSuggestions.map(sug => (
              <div key={sug.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-100 bg-gradient-to-r from-white to-slate-50">
                <img src={sug.avatar} alt={sug.name} className="w-12 h-12 rounded-full object-cover border-2 border-sky-200 shadow-sm shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 text-xs truncate">{sug.name}</h4>
                  <p className="text-[10px] text-slate-500 truncate">{sug.service}</p>
                  <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {sug.tag}
                  </span>
                </div>
                <button
                  onClick={() => handleAddSuggestedFriend(sug)}
                  className="px-3 py-2 rounded-xl text-white text-xs font-bold flex items-center gap-1 shadow-sm shrink-0"
                  style={{ backgroundColor: activeTheme.primary }}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Mes Confrères ({friends.length})</h3>
            {friends.map(f => (
              <div key={f.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50">
                <img src={f.avatar} alt={f.name} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800 text-xs truncate">{f.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{f.service}</p>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">{f.matricule}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (subView === 'stage_list') {
      const sameServicePeers = [
        { name: `${currentAccount?.fullName || 'Broffoue Nathan Ezéchiel'} (Vous)`, role: `Externe — ${currentAccount?.level || 'M2'}`, avatar: studentPhoto },
        ...friends.filter(f => f.service.includes('Gynécologie')),
        ...friendSuggestions.filter(s => s.service.includes('Gynécologie'))
      ];

      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Profil
            </button>
            <h2 className="font-bold text-slate-800 text-base">Affectation de Stage</h2>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">Actif</span>
          </div>

          <div className="p-4 rounded-2xl text-white shadow-md" style={{ backgroundColor: activeTheme.primary }}>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Service d’affectation actuel (Trimestre 1)
            </span>
            <h3 className="font-extrabold text-base mt-2">Service de Gynécologie-Obstétrique</h3>
            <p className="text-xs opacity-90 mt-0.5">CHU de Treichville — Pavillon Mère-Enfant</p>
            <div className="mt-3 pt-3 border-t border-white/20 flex justify-between text-[11px]">
              <span>Chef de service : Prof. Konan</span>
              <span>Horaires : 07h30 – 12h00</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                Étudiants affectés dans ce service ({sameServicePeers.length})
              </h4>
            </div>
            <div className="space-y-2.5">
              {sameServicePeers.map((peer, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <img src={peer.avatar} alt={peer.name} className="w-10 h-10 rounded-full object-cover border border-white shadow-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-xs truncate">{peer.name}</p>
                    <p className="text-[11px] text-slate-500">{peer.role || '5ème Année (Master 2)'}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                    Gynéco-Obst.
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (subView === 'gardes') {
      const selectedFriend = friends.find(f => f.id === selectedSwapFriendId) || friends[0];

      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Profil
            </button>
            <h2 className="font-bold text-slate-800 text-base">Programme de Garde</h2>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">14h00 – 08h00</span>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-slate-800 text-xs uppercase">Novembre 2026 — CHU Treichville</span>
              <span className="text-[11px] font-semibold text-rose-600">{myGuards.length} gardes ce mois</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 mb-1.5">
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <div key={i}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {Array.from({ length: 30 }, (_, i) => i + 1).map(day => {
                const isGuard = myGuards.includes(day);
                const isSelected = selectedMyGuard === day;
                return (
                  <button
                    key={day}
                    onClick={() => isGuard && setSelectedMyGuard(day)}
                    className={`py-2 rounded-xl text-xs font-bold transition ${
                      isGuard
                        ? isSelected
                          ? 'bg-rose-600 text-white ring-2 ring-rose-300 shadow'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 mt-2.5">
              Dates entourées en rouge = Vos gardes (<strong>14h00 à 08h00</strong>). Touchez une date rouge pour l’échanger.
            </p>
          </div>

          {incomingSwapRequests.length > 0 && (
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-amber-200 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase text-amber-800">Demande d’échange reçue</h3>
              {incomingSwapRequests.map(sw => (
                <div key={sw.id} className="p-3 rounded-xl bg-amber-50/70 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <img src={sw.friendAvatar} alt={sw.friendName} className="w-10 h-10 rounded-full object-cover" />
                    <div className="text-xs">
                      <p className="font-bold text-slate-900">{sw.friendName}</p>
                      <p className="text-slate-600">Propose son <strong>{sw.hisDate} Nov</strong> contre votre <strong>{sw.myDate} Nov</strong></p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => handleRespondSwap(sw, true)} className="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                      Accepter ✓
                    </button>
                    <button onClick={() => handleRespondSwap(sw, false)} className="py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">
                      Refuser ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Échanger un jour de garde avec un ami</h3>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">1. Votre garde à céder :</label>
              <div className="flex flex-wrap gap-1.5">
                {myGuards.map(d => (
                  <button
                    key={d}
                    onClick={() => setSelectedMyGuard(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${selectedMyGuard === d ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    {d} Nov (14h-08h)
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">2. Choisir l’ami :</label>
              <div className="grid grid-cols-2 gap-2">
                {friends.map(f => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setSelectedSwapFriendId(f.id);
                      setSelectedFriendGuard(f.guards[0]);
                    }}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-left ${selectedSwapFriendId === f.id ? 'border-sky-600 bg-sky-50' : 'border-slate-200'}`}
                  >
                    <img src={f.avatar} alt={f.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                    <span className="text-[11px] font-bold text-slate-800 truncate">{f.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedFriend && (
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  3. Gardes de {selectedFriend.name} (choisir le jour souhaité) :
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedFriend.guards.map(gd => (
                    <button
                      key={gd}
                      onClick={() => setSelectedFriendGuard(gd)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${selectedFriendGuard === gd ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                    >
                      {gd} Nov
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleSendGuardSwap}
              className="w-full py-3 rounded-xl text-white font-bold text-xs shadow-sm"
              style={{ backgroundColor: activeTheme.primary }}
            >
              Envoyer la demande d’échange
            </button>
          </div>
        </div>
      );
    }

    if (subView === 'bulletins') {
      return (
        <div className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <button onClick={() => setSubView(null)} className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-full shadow-sm">
              <ChevronLeft className="w-4 h-4" /> Profil
            </button>
            <h2 className="font-bold text-slate-800 text-base">Scolarité & Résultats</h2>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">Admis</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
            {[
              { id: 'pv', label: 'PV Définitif' },
              { id: 'compos', label: 'Résultats Compos' },
              { id: 'bulletins', label: 'Bulletins' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setAcademicTab(t.id)}
                className={`py-2 rounded-xl text-xs font-bold transition ${academicTab === t.id ? 'text-white shadow' : 'text-slate-600'}`}
                style={academicTab === t.id ? { backgroundColor: activeTheme.primary } : {}}
              >
                {t.label}
              </button>
            ))}
          </div>

          {academicTab === 'pv' && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-center space-y-4">
              <div className="inline-block px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-sm">
                FÉLICITATIONS — ADMIS EN {currentAccount?.level || 'M2'}
              </div>
              <p className="text-xs text-slate-500">Procès-Verbal Définitif • UFR des Sciences Médicales d’Abidjan</p>

              <div className="border rounded-xl overflow-hidden text-left">
                <div className="bg-slate-100 px-3.5 py-2 flex justify-between text-xs font-bold text-slate-700">
                  <span>Unité d’Enseignement (UE)</span>
                  <span>Note / 20</span>
                </div>
                {[
                  { ue: 'Pneumologie – Cardiologie', note: '14,50' },
                  { ue: 'Gynécologie – Obstétrique', note: '13,75' },
                  { ue: 'Pédiatrie Clinique', note: '14,00' },
                  { ue: 'Chirurgie Viscérale & Urgences', note: '13,25' },
                  { ue: 'Stage Hospitalier & Gardes', note: '15,50' }
                ].map((row, i) => (
                  <div key={i} className="px-3.5 py-2.5 border-t flex justify-between text-xs">
                    <span className="text-slate-700 font-medium">{row.ue}</span>
                    <span className="font-bold text-slate-900">{row.note}</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between">
                <span className="font-bold text-slate-800 text-sm">Moyenne Générale Annuelle :</span>
                <span className="font-extrabold text-lg text-rose-600">14,20 / 20</span>
              </div>
            </div>
          )}

          {academicTab === 'compos' && (
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-bold text-slate-800 text-sm">Notes des Compositions (Session 2026)</h3>
              {[
                { matiere: 'Neurologie & Psychiatrie', date: '20 Nov. 2026', note: '13,5 / 20', status: 'Validé' },
                { matiere: 'Maladies Infectieuses (SMIT)', date: '10 Nov. 2026', note: '15,0 / 20', status: 'Validé' },
                { matiere: 'Hématologie Clinique', date: '28 Oct. 2026', note: '12,5 / 20', status: 'Validé' }
              ].map((c, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800 text-xs">{c.matiere}</p>
                    <p className="text-[11px] text-slate-500">Compo du {c.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-sm text-slate-900 block">{c.note}</span>
                    <span className="text-[10px] font-bold text-emerald-600">{c.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {academicTab === 'bulletins' && (
            <div className="space-y-3">
              {['Bulletin Année Universitaire 2025 - 2026', 'Bulletin Année Universitaire 2024 - 2025'].map((b, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-xs">{b}</p>
                      <p className="text-[11px] text-slate-500">Document officiel certifié UFR SM</p>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast(`Téléchargement du ${b} lancé (PDF)...`)}
                    className="px-3 py-1.5 rounded-xl text-white text-xs font-bold"
                    style={{ backgroundColor: activeTheme.primary }}
                  >
                    PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const renderMainTab = () => {
    const activeStudentName = currentAccount?.fullName || 'Broffoue Nathan Ezéchiel';
    const activeStudentMatricule = currentAccount?.matricule || 'UFR3675';
    const activeStudentLevel = currentAccount?.level || 'M2';

    const homeDays = [
      { label: 'Mer. 25 Nov.', idx: 2, slot1Time: '14h30 – 18h30', slot1Title: 'Cours Magistral', slot1Place: 'Amphi B • Infectiologie', slot2Time: '14h00 – 08h00', slot2Title: 'Garde Urgences', slot2Place: 'Gynéco • CHU Treichville' },
      { label: 'Jeu. 26 Nov.', idx: 3, slot1Time: '14h30 – 18h30', slot1Title: 'Cours Pédiatrie', slot1Place: 'Amphi Ronsard • UFR', slot2Time: '14h00 – 08h00', slot2Title: 'Garde Maternité', slot2Place: 'CHU Treichville' },
      { label: 'Ven. 27 Nov.', idx: 4, slot1Time: '07h30 – 12h00', slot1Title: 'Stage & Synthèse', slot1Place: 'Gynéco • CHU Treichville', slot2Time: '15h00 – 18h00', slot2Title: 'Conférence UFR', slot2Place: 'Amphi B • Cocody' }
    ];
    const currentHomeDay = homeDays.find(d => d.idx === selectedScheduleDayIdx) || homeDays[0];

    if (activeTab === 'accueil') {
      return (
        <div className="space-y-4 pb-6">
          <div
            className="rounded-3xl p-4 text-white shadow-lg relative overflow-hidden"
            style={{ backgroundImage: `linear-gradient(135deg, ${activeTheme.primary}, ${activeTheme.secondary})` }}
          >
            <div className="flex items-center gap-3.5 relative z-10">
              <div className="relative">
                <img
                  src={studentPhoto}
                  alt={activeStudentName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-white/80 shadow-md"
                />
                <span className="absolute -bottom-1 -right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                    {activeStudentLevel} • {activeStudentMatricule}
                  </span>
                </div>
                <h1 className="font-extrabold text-base mt-1 truncate">{activeStudentName}</h1>
                <p className="text-xs text-white/90 truncate flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {currentAccount?.service || 'Gynécologie-Obstétrique — CHU Treichville'}
                </p>
              </div>
            </div>

            <div className="mt-3.5 bg-rose-600/95 backdrop-blur-sm border border-rose-400/50 rounded-2xl px-3.5 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                <span className="text-xs font-bold">Vous êtes de garde aujourd’hui</span>
              </div>
              <span className="text-xs font-extrabold bg-white text-rose-700 px-2 py-0.5 rounded-lg">14h00 – 08h00</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg text-white" style={{ backgroundColor: activeTheme.primary }}>
                  <Calendar className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-slate-800 text-sm">Emploi du temps</h2>
              </div>
              <button
                type="button"
                onClick={() => openSubView('calendrier')}
                className="text-[11px] font-bold flex items-center"
                style={{ color: activeTheme.primary }}
              >
                Semaine & Année <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1.5">
              {homeDays.map(hd => (
                <button
                  key={hd.idx}
                  type="button"
                  onClick={() => setSelectedScheduleDayIdx(hd.idx)}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-extrabold border transition ${
                    currentHomeDay.idx === hd.idx
                      ? 'text-white border-transparent shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                  style={currentHomeDay.idx === hd.idx ? { backgroundColor: activeTheme.primary } : {}}
                >
                  {hd.label}
                </button>
              ))}
            </div>

            <div
              onClick={() => openSubView('calendrier')}
              className="grid grid-cols-2 gap-2 cursor-pointer"
            >
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80">
                <span className="text-[10px] font-extrabold text-amber-800 block">{currentHomeDay.slot1Time}</span>
                <span className="text-xs font-bold text-slate-800 block mt-0.5">{currentHomeDay.slot1Title}</span>
                <span className="text-[10px] text-slate-500">{currentHomeDay.slot1Place}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200/80">
                <span className="text-[10px] font-extrabold text-rose-700 block">{currentHomeDay.slot2Time}</span>
                <span className="text-xs font-bold text-slate-800 block mt-0.5">{currentHomeDay.slot2Title}</span>
                <span className="text-[10px] text-slate-500">{currentHomeDay.slot2Place}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Émargement Sécurisé (Scan Senior)</h2>
              <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> GPS CHU Actif
              </span>
            </div>

            <button
              onClick={() => setQrModal({ type: 'garde', title: 'Émargement Garde (14h00 – 08h00)' })}
              className="w-full py-3.5 px-4 rounded-2xl text-white font-bold text-sm shadow-md flex items-center justify-between transition active:scale-98"
              style={{ backgroundColor: activeTheme.primary }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-extrabold">Code QR pour la Garde</span>
                  <span className="block text-[11px] opacity-85">Garde de nuit : 14h00 – 08h00</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setQrModal({ type: 'arrivee', title: 'Arrivée Stage Matin (07h30)' })}
                className="py-3 px-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-100 transition"
              >
                <QrCode className="w-4 h-4 text-emerald-600" />
                QR Arrivée Stage
              </button>
              <button
                onClick={() => setQrModal({ type: 'depart', title: 'Départ Stage Matin (12h00)' })}
                className="py-3 px-3 rounded-2xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-200 transition"
              >
                <QrCode className="w-4 h-4 text-slate-600" />
                QR Départ Stage
              </button>
            </div>

            {attendanceLog[0] && (
              <div className="text-[11px] bg-slate-50 px-3 py-2 rounded-xl text-slate-600 flex items-center justify-between">
                <span className="truncate font-medium">✓ {attendanceLog[0].label}</span>
                <span className="text-emerald-700 font-bold shrink-0 ml-2">{attendanceLog[0].time}</span>
              </div>
            )}
          </div>

          <div
            onClick={() => openSubView('notifications')}
            className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 cursor-pointer hover:border-sky-300 transition"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-500" />
                <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Barre de Notification (Fac / Promo)</h2>
              </div>
              {unreadCount > 0 && (
                <span className="bg-rose-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  {unreadCount} nouvelles
                </span>
              )}
            </div>
            <ul className="space-y-1.5">
              {notifications.slice(0, 2).map(n => (
                <li key={n.id} className="text-xs text-slate-700 flex items-start gap-2">
                  <span className="text-sky-600 font-bold">•</span>
                  <span className="truncate font-medium">{n.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    if (activeTab === 'profil') {
      const activeStudentName = currentAccount?.fullName || 'Broffoue Nathan Ezéchiel';
      const activeStudentMatricule = currentAccount?.matricule || 'UFR3675';
      const activeStudentLevel = currentAccount?.level || 'M2';

      return (
        <div className="space-y-4 pb-6">
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <img
                  src={studentPhoto}
                  alt="Profil"
                  className="w-20 h-20 rounded-2xl object-cover border-2 shadow-sm"
                  style={{ borderColor: activeTheme.primary }}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 p-2 rounded-xl text-white shadow-md hover:scale-105 transition"
                  style={{ backgroundColor: activeTheme.primary }}
                  title="Changer la photo de profil"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="font-extrabold text-slate-900 text-base truncate">{activeStudentName}</h2>
                <p className="text-xs font-semibold text-slate-600">Niveau {activeStudentLevel} • {activeStudentMatricule}</p>

                <div className="mt-1 flex items-center gap-1.5">
                  {isEditingPhone ? (
                    <div className="flex items-center gap-1 w-full">
                      <input
                        type="tel"
                        value={studentPhone}
                        onChange={(e) => setStudentPhone(e.target.value)}
                        className="text-[11px] font-bold px-2 py-0.5 rounded-lg border border-sky-400 bg-sky-50 text-slate-800 w-36 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingPhone(false);
                          showToast('Numéro de téléphone étudiant mis à jour !');
                        }}
                        className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        <Phone className="w-3 h-3 text-emerald-600" /> {studentPhone}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsEditingPhone(true)}
                        className="text-[10px] font-bold underline text-slate-400 hover:text-slate-700"
                      >
                        Modifier
                      </button>
                    </>
                  )}
                </div>

                <p className="text-[11px] font-bold mt-1 truncate" style={{ color: activeTheme.primary }}>
                  {currentAccount?.service || 'Gynécologie-Obstétrique — CHU Treichville'}
                </p>

                <div className="flex items-center gap-2 mt-2.5">
                  <button
                    onClick={() => openSubView('amis')}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 text-xs font-extrabold"
                  >
                    {friends.length} Amis
                  </button>
                  <button
                    onClick={() => openSubView('themes')}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-extrabold flex items-center gap-1"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-600" /> {gombos} Gombos
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => openSubView('amis')}
            className="w-full py-3.5 px-4 rounded-2xl text-white font-bold text-sm shadow-md flex items-center justify-between transition active:scale-98"
            style={{ backgroundImage: `linear-gradient(135deg, ${activeTheme.primary}, ${activeTheme.secondary})` }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-xl">
                <UserPlus className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="block text-sm font-extrabold">Ajouter des Amis (Promo UFR)</span>
                <span className="block text-[11px] opacity-85">{friendRequests.length} demandes en attente • Suggestions UFR SMA</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase text-slate-400">Suggestions Promo UFR SMA</span>
              <button onClick={() => openSubView('amis')} className="text-[11px] font-bold" style={{ color: activeTheme.primary }}>
                Voir tout
              </button>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {friendSuggestions.map(s => (
                <div key={s.id} className="min-w-[125px] p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center shrink-0">
                  <img src={s.avatar} alt={s.name} className="w-11 h-11 rounded-full mx-auto object-cover border border-white shadow-sm" />
                  <p className="font-bold text-slate-800 text-[11px] truncate mt-1.5">{s.name.split(' ')[0]} {s.name.split(' ')[1]?.[0]}.</p>
                  <button
                    onClick={() => handleAddSuggestedFriend(s)}
                    className="mt-1.5 w-full py-1 rounded-lg text-white text-[10px] font-bold"
                    style={{ backgroundColor: activeTheme.primary }}
                  >
                    + Ajouter
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => openSubView('stage_list')}
              className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-left hover:border-sky-300 transition"
            >
              <div className="p-2 rounded-xl bg-sky-50 text-sky-700 w-fit mb-2">
                <Stethoscope className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-xs block">Liste de Stage</span>
              <span className="text-[10px] text-slate-500">Service actuel & binômes</span>
            </button>

            <button
              onClick={() => openSubView('gardes')}
              className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-left hover:border-rose-300 transition"
            >
              <div className="p-2 rounded-xl bg-rose-50 text-rose-600 w-fit mb-2">
                <Clock className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-xs block">Programme de Garde</span>
              <span className="text-[10px] text-slate-500">14h–08h & Échange ami</span>
            </button>

            <button
              onClick={() => { setAcademicTab('compos'); openSubView('bulletins'); }}
              className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-left hover:border-amber-300 transition"
            >
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600 w-fit mb-2">
                <Award className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-xs block">Résultats de Compos</span>
              <span className="text-[10px] text-slate-500">Notes par UE & Session</span>
            </button>

            <button
              onClick={() => { setAcademicTab('pv'); openSubView('bulletins'); }}
              className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-left hover:border-emerald-300 transition"
            >
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 w-fit mb-2">
                <FileText className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-800 text-xs block">PV Définitif & Bulletins</span>
              <span className="text-[10px] text-slate-500">Semestres 1 & 2 (PDF)</span>
            </button>
          </div>
        </div>
      );
    }

    if (activeTab === 'store') {
      const categories = ['Tous', 'Diagnostic', 'Tenues', 'Instruments'];
      const filteredProducts = products.filter(p =>
        (storeCategory === 'Tous' || p.category === storeCategory) &&
        p.name.toLowerCase().includes(storeSearch.toLowerCase())
      );

      return (
        <div className="space-y-4 pb-6">
          <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
            <button
              onClick={() => setStoreTab('catalogue')}
              className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${storeTab === 'catalogue' ? 'text-white shadow' : 'text-slate-600'}`}
              style={storeTab === 'catalogue' ? { backgroundColor: activeTheme.primary } : {}}
            >
              <ShoppingBag className="w-4 h-4" /> Matériel Médical
            </button>
            <button
              onClick={() => setStoreTab('commandes')}
              className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${storeTab === 'commandes' ? 'text-white shadow' : 'text-slate-600'}`}
              style={storeTab === 'commandes' ? { backgroundColor: activeTheme.primary } : {}}
            >
              <Package className="w-4 h-4" /> Mes Commandes ({orders.length})
            </button>
          </div>

          {storeTab === 'catalogue' ? (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Rechercher stéthoscope, blouse, tensiomètre..."
                  value={storeSearch}
                  onChange={(e) => setStoreSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-slate-200 text-xs shadow-sm focus:outline-none"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setStoreCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${storeCategory === cat ? 'text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}
                    style={storeCategory === cat ? { backgroundColor: activeTheme.primary } : {}}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredProducts.map(prod => (
                  <div key={prod.id} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 space-y-3">
                    <div className="flex gap-3">
                      <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${prod.color} flex items-center justify-center text-white shrink-0 shadow-inner`}>
                        <Stethoscope className="w-9 h-9" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-slate-400">{prod.category}</span>
                          <span className="text-[11px] font-bold text-amber-500">★ {prod.rating}</span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm leading-snug mt-0.5">{prod.name}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">{prod.seller}</p>
                        <div className="flex items-baseline gap-2 mt-1.5">
                          <span className="font-extrabold text-sm" style={{ color: activeTheme.primary }}>
                            {prod.price.toLocaleString('fr-FR')} FCFA
                          </span>
                          <span className="text-[11px] text-slate-400 line-through">
                            {prod.oldPrice.toLocaleString('fr-FR')} FCFA
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{prod.description}</p>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => handleBuyProduct(prod)}
                        className="py-2.5 px-3 rounded-xl text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 active:scale-98 transition"
                        style={{ backgroundColor: activeTheme.primary }}
                      >
                        <Wallet className="w-3.5 h-3.5" /> Acheter
                      </button>

                      <a
                        href={`https://wa.me/${prod.whatsapp}?text=${encodeURIComponent(`Bonjour ${prod.seller}, je suis étudiant sur NOBLESS (UFR Sciences Médicales d'Abidjan). Je suis intéressé par : ${prod.name} (${prod.price} FCFA).`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition"
                      >
                        <Phone className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {orders.map(ord => {
                const stepsLabels = ['Confirmée', 'Préparation', 'Livraison CHU', 'Livrée'];
                return (
                  <div key={ord.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800">{ord.id}</span>
                      <span className="text-[11px] text-slate-400">{ord.date}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{ord.productName}</h3>
                      <p className="text-xs font-bold mt-0.5" style={{ color: activeTheme.primary }}>
                        {ord.price.toLocaleString('fr-FR')} FCFA • {ord.seller}
                      </p>
                    </div>

                    <div className="pt-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5">
                        {stepsLabels.map((lbl, idx) => (
                          <span key={idx} className={idx <= ord.step ? 'text-emerald-700' : ''}>{lbl}</span>
                        ))}
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {[0, 1, 2, 3].map(idx => (
                          <div
                            key={idx}
                            className={`h-2 rounded-full ${idx <= ord.step ? 'bg-emerald-500' : 'bg-slate-200'}`}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-semibold text-emerald-700 mt-2 flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5" /> Statut : {ord.statusLabel}
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/${ord.whatsapp}?text=${encodeURIComponent(`Bonjour, je souhaite suivre ma commande ${ord.id} (${ord.productName}) sur NOBLESS.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" /> Contacter le vendeur sur WhatsApp
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (activeTab === 'portefeuille') {
      return (
        <div className="space-y-4 pb-6">
          <div
            className="rounded-3xl p-5 text-white shadow-lg relative overflow-hidden"
            style={{ backgroundImage: `linear-gradient(135deg, ${activeTheme.secondary}, ${activeTheme.primary})` }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src={studentPhoto} alt="Profil" className="w-11 h-11 rounded-full object-cover border-2 border-white/80" />
                <div>
                  <p className="font-extrabold text-sm">{currentAccount?.fullName || 'Broffoue Nathan'}</p>
                  <p className="text-[11px] opacity-80">Matricule : {currentAccount?.matricule || 'UFR3675'}</p>
                </div>
              </div>
              <div className="p-2 bg-white rounded-xl text-slate-900">
                <QrCode className="w-7 h-7" />
              </div>
            </div>

            <div className="mt-5">
              <span className="text-[11px] uppercase tracking-wider opacity-80">Solde Actif Disponible</span>
              <p className="text-2xl font-black tracking-tight mt-0.5">
                {balance.toLocaleString('fr-FR')} <span className="text-sm font-bold">FCFA</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              onClick={() => setWalletModal('reload')}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-1.5 hover:border-emerald-300 transition"
            >
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">Recharger</span>
            </button>

            <button
              onClick={() => navigateToTab('store')}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-1.5 hover:border-sky-300 transition"
            >
              <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">Payement</span>
            </button>

            <button
              onClick={() => setWalletModal('transfer')}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-1.5 hover:border-amber-300 transition"
            >
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                <Send className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-800">Transfert</span>
            </button>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Historique des Transactions</h3>
            <div className="space-y-2.5">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {tx.avatar ? (
                      <img src={tx.avatar} alt="" className="w-9 h-9 rounded-full object-cover border border-white shadow-sm shrink-0" />
                    ) : (
                      <div className={`p-2 rounded-xl shrink-0 ${tx.amount > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {tx.amount > 0 ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 text-xs truncate">{tx.title}</p>
                      <p className="text-[10px] text-slate-400">{tx.date}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-extrabold shrink-0 ${tx.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const roleConfig = {
    student: {
      label: 'Étudiant',
      sub: 'Étudiant UFR SMA',
      sampleLogin: 'UFR3675',
      sampleId: 'NOB-STU-2026-01',
      loginPlaceholder: 'Identifiant permanent (ex: UFR3675) ou Téléphone'
    },
    teacher: {
      label: 'Encadreur',
      sub: 'Encadreur',
      sampleLogin: 'SEN-KOUAME',
      sampleId: 'NOB-TCH-2026-01',
      loginPlaceholder: 'Identifiant Encadreur ou Téléphone'
    },
    vendor: {
      label: 'Commerçant',
      sub: 'Commerçant',
      sampleLogin: 'VND-ABJ-01',
      sampleId: 'NOB-VND-2026-01',
      loginPlaceholder: 'Identifiant Commerçant ou Téléphone'
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex justify-center items-start sm:py-4 font-sans antialiased">
      <div
        className="w-full max-w-[430px] min-h-screen sm:min-h-[840px] sm:max-h-[880px] sm:rounded-[38px] sm:border-[6px] sm:border-slate-800 shadow-2xl flex flex-col relative overflow-hidden transition-colors duration-500"
        style={{ backgroundColor: activeTheme.bgSoft }}
      >
        <ThemeDecorativeLayer theme={activeTheme} />

        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] animate-bounce">
            <div
              className={`px-4 py-3 rounded-2xl shadow-xl text-white text-xs font-bold flex items-center gap-2 ${
                toast.type === 'error' ? 'bg-rose-600' : toast.type === 'info' ? 'bg-slate-800' : 'bg-emerald-600'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {!isAuthenticated ? (
          <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-center relative z-10 bg-gradient-to-b from-slate-900 via-sky-950 to-slate-900 text-white">
            <div className="space-y-4">
              <div className="text-center pt-1">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 shadow-lg">
                  <Stethoscope className="w-7 h-7" />
                </div>
                <h1 className="font-black text-xl tracking-tight mt-2">NOBLESS</h1>
                <p className="text-[11px] text-sky-200/80">UFR SMA Abidjan</p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-white/10">
                {[
                  { id: 'login', label: 'Connexion' },
                  { id: 'activate', label: 'Activer ID' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAuthScreen(tab.id)}
                    className={`py-2 rounded-lg text-xs font-extrabold transition ${
                      authScreen === tab.id ? 'bg-sky-500 text-white shadow' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block mb-1.5">
                  Profil
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {['student', 'teacher', 'vendor'].map(rKey => {
                    const cfg = roleConfig[rKey];
                    const active = selectedRole === rKey;
                    return (
                      <button
                        type="button"
                        key={rKey}
                        onClick={() => {
                          setSelectedRole(rKey);
                          setLoginIdOrPhone(cfg.sampleLogin);
                          setActivationCode(cfg.sampleId);
                        }}
                        className={`p-2 rounded-xl border text-center transition ${
                          active
                            ? 'bg-white text-slate-900 border-white shadow-md'
                            : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        <span className="block text-xs font-extrabold">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {authScreen === 'login' && (
                <form onSubmit={handleDailyLogin} className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-4 space-y-3">
                  <div>
                    <span className="text-xs font-extrabold text-white">Connexion</span>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-sky-200 block mb-1">
                      {selectedRole === 'student'
                        ? 'Identifiant permanent ou Téléphone étudiant'
                        : 'Identifiant ou Téléphone'}
                    </label>
                    <input
                      type="text"
                      placeholder={roleConfig[selectedRole].loginPlaceholder}
                      value={loginIdOrPhone}
                      onChange={(e) => setLoginIdOrPhone(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-sky-200 block mb-1">Mot de passe</label>
                    <input
                      type="password"
                      placeholder="••••"
                      value={loginSecret}
                      onChange={(e) => setLoginSecret(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-black shadow-lg flex items-center justify-center gap-2 transition"
                  >
                    <Lock className="w-4 h-4" />
                    Se connecter
                  </button>

                  <div className="flex items-center justify-center pt-1 text-[11px] text-sky-200/80">
                    <button type="button" onClick={() => setAuthScreen('activate')} className="underline font-bold">
                      Activer un ID reçu
                    </button>
                  </div>
                </form>
              )}

              {authScreen === 'activate' && (
                <form onSubmit={handleActivateWithId} className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-4 space-y-2.5">
                  <div>
                    <span className="text-xs font-extrabold text-white">Activation</span>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-sky-200 block mb-1">ID d’accès</label>
                    <input
                      type="text"
                      value={activationCode}
                      onChange={(e) => setActivationCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-mono font-bold text-white uppercase focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {selectedRole === 'student' && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-sky-200 block mb-1">Identifiant permanent</label>
                        <input
                          type="text"
                          placeholder="Ex: UFR202601"
                          value={stuMatricule}
                          onChange={(e) => setStuMatricule(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-bold text-white uppercase"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-sky-200 block mb-1">Niveau</label>
                        <select
                          value={stuLevel}
                          onChange={(e) => setStuLevel(e.target.value)}
                          className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-white/20 text-xs font-bold text-white"
                        >
                          {['L1', 'L2', 'L3', 'M1', 'M2'].map(lvl => (
                            <option key={lvl} value={lvl}>{lvl}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {selectedRole === 'teacher' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-sky-200 block mb-1">Nom</label>
                        <input
                          type="text"
                          placeholder="Ex: Prof. Konan"
                          value={tchNameTitle}
                          onChange={(e) => setTchNameTitle(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-sky-200 block mb-1">Identifiant</label>
                        <input
                          type="text"
                          placeholder="Ex: DR-KONAN-02"
                          value={tchCustomId}
                          onChange={(e) => setTchCustomId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-bold text-white uppercase"
                        />
                      </div>
                    </div>
                  )}

                  {selectedRole === 'vendor' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-sky-200 block mb-1">Boutique</label>
                        <input
                          type="text"
                          placeholder="Ex: MedEquip CHU"
                          value={vndShopOrResp}
                          onChange={(e) => setVndShopOrResp(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-sky-200 block mb-1">Contact WhatsApp</label>
                        <input
                          type="text"
                          placeholder="+225 07..."
                          value={vndContact}
                          onChange={(e) => setVndContact(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs text-white"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold text-sky-200 block mb-1">Mot de passe</label>
                      <input
                        type="password"
                        placeholder="4+ caractères"
                        value={newSecret}
                        onChange={(e) => setNewSecret(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-bold text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-sky-200 block mb-1">Confirmer mot de passe</label>
                      <input
                        type="password"
                        placeholder="Répéter"
                        value={confirmSecret}
                        onChange={(e) => setConfirmSecret(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950/60 border border-white/20 text-xs font-bold text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-lg flex items-center justify-center gap-1.5 transition"
                  >
                    <KeyRound className="w-4 h-4" />
                    Activer mon compte
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-3.5 py-2.5 flex items-center justify-between">
              {appRole === 'etudiant' ? (
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
                  aria-label="Menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              ) : appRole === 'enseignant' ? (
                <div className="p-2 rounded-xl bg-teal-600 text-white shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              ) : (
                <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 text-white shadow-sm">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              )}

              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5">
                  <span style={{ color: appRole === 'enseignant' ? '#0d9488' : appRole === 'vendeur' ? '#ea580c' : activeTheme.primary }}>
                    <ThemeBadgeIcon motifType={activeTheme.motifType} className="w-4 h-4" />
                  </span>
                  <span className="font-black text-slate-900 text-sm tracking-tight">NOBLESS</span>
                </div>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5"
                  style={
                    appRole === 'enseignant'
                      ? { backgroundColor: '#ccfbf1', color: '#0f766e' }
                      : appRole === 'vendeur'
                      ? { backgroundColor: '#ffedd5', color: '#c2410c' }
                      : { backgroundColor: activeTheme.bgSoft, color: activeTheme.primary }
                  }
                >
                  {appRole === 'enseignant'
                    ? 'Espace Encadreur'
                    : appRole === 'vendeur'
                    ? 'Espace Commerçant'
                    : `Espace Étudiant (${currentAccount?.level || 'M2'})`}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {appRole === 'etudiant' && (
                  <button
                    onClick={() => openSubView('notifications')}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 relative transition"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-600 ring-2 ring-white" />
                    )}
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 transition"
                  title="Se déconnecter"
                  aria-label="Déconnexion"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </header>

            <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 relative z-10">
              {appRole === 'etudiant' ? (
                subView ? renderSubView() : renderMainTab()
              ) : appRole === 'enseignant' ? (
                (() => {
                  const l3M1Students = [
                    { id: 'l3_1', name: 'Koffi Aya Grâce', level: 'L3', matricule: 'UFR-23104', avatar: friends[2]?.avatar || studentPhoto, rate: '97%' },
                    { id: 'm1_1', name: 'N’Guessan Cédric', level: 'M1', matricule: 'UFR-22077', avatar: FRIEND_REQUESTS_INIT[1].avatar, rate: '95%' },
                    { id: 'l3_2', name: 'Koné Ibrahim', level: 'L3', matricule: 'UFR-23164', avatar: friends[3]?.avatar || studentPhoto, rate: '93%' }
                  ];
                  const m2Students = [
                    { id: 'self', name: 'Broffoue Nathan Ezéchiel', level: 'M2', matricule: 'UFR3675', avatar: studentPhoto, rate: '98%' },
                    { id: 'f1', name: 'Kouassi Jean-Marc', level: 'M2', matricule: 'UFR-21048', avatar: friends[0]?.avatar || studentPhoto, rate: '94%' },
                    { id: 'f2', name: 'Aka Aude Marie-Claire', level: 'M2', matricule: 'UFR-21092', avatar: friends[1]?.avatar || studentPhoto, rate: '96%' }
                  ];
                  const activeGroupStudents = teacherPromoGroup === 'L3_M1' ? l3M1Students : m2Students;
                  const activeGroupLabel = teacherPromoGroup === 'L3_M1' ? 'Licence 3 & Master 1 (Groupe simultané)' : 'Master 2 (5ème Année)';

                  return (
                <div className="space-y-4 pb-6">
                  <div className="bg-white rounded-3xl p-4 shadow-sm border border-teal-200/80 relative overflow-hidden">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white flex items-center justify-center font-black text-base shadow-sm shrink-0">
                          DR
                        </div>
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                            Encadreur • ID {currentAccount?.identifier || 'SEN-KOUAME'}
                          </span>
                          <h1 className="font-black text-slate-900 text-sm mt-0.5">{currentAccount?.fullName || 'Dr. Kouamé Yao Arsène'}</h1>
                          <p className="text-[11px] text-slate-500">{currentAccount?.specialty || 'Gynéco-Obstétrique • CHU Treichville'}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1.5">
                        Sélectionner la classe en stage dans le service :
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherPromoGroup('L3_M1');
                            setSeniorScanTargetId('l3_1');
                            setBulkSelectedStudents(['l3_1', 'm1_1', 'l3_2']);
                          }}
                          className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border transition ${
                            teacherPromoGroup === 'L3_M1'
                              ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          Groupe L3 & M1 ({l3M1Students.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherPromoGroup('M2');
                            setSeniorScanTargetId('self');
                            setBulkSelectedStudents(['self', 'f1', 'f2']);
                          }}
                          className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border transition ${
                            teacherPromoGroup === 'M2'
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          Classe M2 à part ({m2Students.length})
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                      <div className="bg-teal-50/70 rounded-2xl py-2 px-1">
                        <span className="text-sm font-black text-teal-800 block">{activeGroupStudents.length}</span>
                        <span className="text-[10px] font-semibold text-teal-700">Stagiaires</span>
                      </div>
                      <div className="bg-emerald-50/70 rounded-2xl py-2 px-1">
                        <span className="text-sm font-black text-emerald-800 block">{attendanceLog.length}</span>
                        <span className="text-[10px] font-semibold text-emerald-700">Validés</span>
                      </div>
                      <div className="bg-amber-50/80 rounded-2xl py-2 px-1">
                        <span className="text-sm font-black text-amber-800 block">
                          {seniorSwapApprovals.filter(s => s.status === 'En attente Senior').length}
                        </span>
                        <span className="text-[10px] font-semibold text-amber-700">Échanges</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200/70">
                    {[
                      { id: 'scanner', label: 'Pointage' },
                      { id: 'stagiaires', label: 'Notes' },
                      { id: 'gardes_senior', label: 'Gardes' },
                      { id: 'pedagogie', label: 'Annonces' }
                    ].map(t => (
                      <button
                        key={t.id}
                        onClick={() => setTeacherTab(t.id)}
                        className={`py-2 rounded-xl text-[11px] font-extrabold transition ${
                          teacherTab === t.id
                            ? 'bg-teal-600 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {teacherTab === 'scanner' && (
                    <div className="space-y-4">
                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-teal-200 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-teal-600" /> Heure d’enregistrement du Scan
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const now = new Date();
                              const hh = String(now.getHours()).padStart(2, '0');
                              const mm = String(now.getMinutes()).padStart(2, '0');
                              setSeniorScanTime(`${hh}:${mm}`);
                              showToast(`Heure synchronisée sur ${hh}:${mm}`);
                            }}
                            className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"
                          >
                            Heure actuelle
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="time"
                            value={seniorScanTime}
                            onChange={(e) => setSeniorScanTime(e.target.value)}
                            className="flex-1 p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-black text-slate-900 focus:outline-none focus:border-teal-500"
                          />
                          <div className="flex gap-1">
                            {['07:30', '12:00', '14:00'].map(preset => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setSeniorScanTime(preset)}
                                className={`px-2.5 py-2 rounded-xl text-[11px] font-extrabold border ${
                                  seniorScanTime === preset
                                    ? 'bg-teal-600 text-white border-teal-600'
                                    : 'bg-white text-slate-600 border-slate-200'
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                            <QrCode className="w-4 h-4 text-teal-600" /> Scan QR Individuel
                          </h2>
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700">
                            Heure : {seniorScanTime}
                          </span>
                        </div>

                        <div className="rounded-2xl bg-gradient-to-b from-teal-50 to-slate-50 p-4 text-center border border-teal-200/80">
                          <div className="w-32 h-32 mx-auto relative flex items-center justify-center bg-white rounded-2xl shadow-xs">
                            <div className="absolute top-2 left-2 w-5 h-5 border-t-3 border-l-3 border-teal-600 rounded-tl-md" />
                            <div className="absolute top-2 right-2 w-5 h-5 border-t-3 border-r-3 border-teal-600 rounded-tr-md" />
                            <div className="absolute bottom-2 left-2 w-5 h-5 border-b-3 border-l-3 border-teal-600 rounded-bl-md" />
                            <div className="absolute bottom-2 right-2 w-5 h-5 border-b-3 border-r-3 border-teal-600 rounded-br-md" />
                            <QrCode className={`w-20 h-20 ${seniorIsScanning ? 'text-teal-600 animate-pulse' : 'text-slate-700'}`} />
                          </div>
                          <p className="text-[11px] font-medium text-slate-600 mt-2">
                            {seniorIsScanning
                              ? `Validation du jeton UFR à ${seniorScanTime}...`
                              : 'Scannez le QR dynamique de l’étudiant'}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <select
                            value={seniorScanTargetId}
                            onChange={(e) => setSeniorScanTargetId(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800"
                          >
                            {activeGroupStudents.map(st => (
                              <option key={st.id} value={st.id}>
                                {st.name} ({st.level} • {st.matricule})
                              </option>
                            ))}
                          </select>

                          <div className="grid grid-cols-3 gap-1.5">
                            {['Arrivée Stage (07h30)', 'Départ Stage (12h00)', 'Garde (14h00 – 08h00)'].map(t => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setSeniorScanType(t)}
                                className={`p-2 rounded-xl text-[10px] font-extrabold border transition ${
                                  seniorScanType === t
                                    ? 'bg-teal-600 text-white border-teal-600'
                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSeniorIsScanning(true);
                            setTimeout(() => {
                              setSeniorIsScanning(false);
                              const foundSt = activeGroupStudents.find(s => s.id === seniorScanTargetId) || activeGroupStudents[0];
                              const studentName = `${foundSt.name} (${foundSt.level})`;
                              setAttendanceLog(prev => [
                                {
                                  id: 'scan-' + Date.now(),
                                  label: `${seniorScanType} — ${studentName}`,
                                  time: `Aujourd’hui, ${seniorScanTime}`,
                                  status: `Certifié Senior (${activeGroupLabel})`
                                },
                                ...prev
                              ]);
                              if (foundSt.id === 'self') {
                                setGombos(g => g + 5);
                              }
                              showToast(`QR validé à ${seniorScanTime} pour ${studentName} !`);
                            }, 650);
                          }}
                          className="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-2 transition"
                        >
                          <QrCode className="w-4 h-4" /> Valider le scan à {seniorScanTime}
                        </button>
                      </div>

                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              Validation Groupée — {teacherPromoGroup === 'L3_M1' ? 'L3 & M1' : 'M2'}
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Cochez les présents ({activeGroupLabel}) à <strong>{seniorScanTime}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const allIds = activeGroupStudents.map(s => s.id);
                              setBulkSelectedStudents(prev => (prev.length === allIds.length ? [] : allIds));
                            }}
                            className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition shrink-0"
                          >
                            {bulkSelectedStudents.length === activeGroupStudents.length ? 'Tout décocher' : 'Tout cocher'}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          {['Arrivée Stage (07h30)', 'Départ Stage (12h00)', 'Garde (14h00 – 08h00)'].map(slot => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setBulkValidationType(slot)}
                              className={`p-2 rounded-xl text-[10px] font-extrabold border transition ${
                                bulkValidationType === slot
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                          {activeGroupStudents.map(st => {
                            const checked = bulkSelectedStudents.includes(st.id);
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() =>
                                  setBulkSelectedStudents(prev =>
                                    prev.includes(st.id) ? prev.filter(x => x !== st.id) : [...prev, st.id]
                                  )
                                }
                                className={`w-full flex items-center justify-between gap-2.5 p-2 rounded-xl border text-left transition ${
                                  checked ? 'bg-emerald-50/70 border-emerald-400' : 'bg-slate-50 border-slate-200/70'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img src={st.avatar} alt={st.name} className="w-8 h-8 rounded-full object-cover border border-white shadow-xs shrink-0" />
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-900 text-xs truncate">
                                      {st.name}{' '}
                                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700">
                                        {st.level}
                                      </span>
                                    </p>
                                    <p className="text-[10px] text-slate-500">{st.matricule}</p>
                                  </div>
                                </div>
                                <span
                                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                                    checked ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (bulkSelectedStudents.length === 0) {
                              showToast('Sélectionnez au moins un étudiant à valider.', 'error');
                              return;
                            }
                            const newEntries = bulkSelectedStudents.map((sid, index) => {
                              const found = activeGroupStudents.find(r => r.id === sid);
                              return {
                                id: `bulk-${Date.now()}-${index}`,
                                label: `${bulkValidationType} — ${found?.name || 'Étudiant'} (${found?.level || ''})`,
                                time: `Aujourd’hui, ${seniorScanTime}`,
                                status: `Validation groupée (${activeGroupLabel})`
                              };
                            });
                            setAttendanceLog(prev => [...newEntries, ...prev]);
                            if (bulkSelectedStudents.includes('self')) {
                              setGombos(g => g + 5);
                            }
                            showToast(`${bulkSelectedStudents.length} étudiant(s) validé(s) à ${seniorScanTime} !`);
                          }}
                          className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-2 transition"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Valider les {bulkSelectedStudents.length} étudiant(s) à {seniorScanTime}
                        </button>
                      </div>

                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 space-y-2.5">
                        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                          Dérogation Manuelle (Téléphone déchargé)
                        </h3>
                        <input
                          type="text"
                          placeholder="Motif obligatoire (ex: Batterie vide en salle d'accouchement)..."
                          value={seniorManualReason}
                          onChange={(e) => setSeniorManualReason(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        />
                        <button
                          onClick={() => {
                            if (!seniorManualReason.trim()) {
                              showToast('Veuillez saisir un motif pour la dérogation manuelle.', 'error');
                              return;
                            }
                            setAttendanceLog(prev => [
                              {
                                id: 'man-' + Date.now(),
                                label: `Dérogation : ${seniorScanType} (Broffoue Nathan)`,
                                time: `Aujourd’hui, ${seniorScanTime}`,
                                status: `Validé manuellement (${seniorManualReason})`
                              },
                              ...prev
                            ]);
                            setSeniorManualReason('');
                            showToast(`Présence enregistrée à ${seniorScanTime} par dérogation Senior.`);
                          }}
                          className="w-full py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold"
                        >
                          Valider l’émargement manuel à {seniorScanTime}
                        </button>
                      </div>

                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 space-y-2">
                        <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                          Registre du Service ({attendanceLog.length})
                        </h3>
                        {attendanceLog.map(log => (
                          <div key={log.id} className="p-2.5 rounded-xl bg-teal-50/40 border border-teal-100 text-xs">
                            <div className="flex justify-between font-bold text-slate-800">
                              <span>{log.label}</span>
                              <span className="text-teal-700">{log.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">{log.status}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {teacherTab === 'stagiaires' && (
                    <div className="space-y-3">
                      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="font-extrabold text-slate-900 text-sm">Stagiaires — {activeGroupLabel}</h2>
                        <p className="text-xs text-slate-500">Évaluez l’assiduité et validez les stages par promotion séparée.</p>
                      </div>

                      {activeGroupStudents.map(st => {
                        const ev = internEvaluations[st.id] || {
                          note: '15.5',
                          comment: 'Bon comportement clinique en stage.',
                          validated: false
                        };
                        return (
                          <div key={st.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <img src={st.avatar} alt={st.name} className="w-12 h-12 rounded-full object-cover border border-slate-200" />
                                <div>
                                  <h3 className="font-bold text-slate-900 text-xs">
                                    {st.name}{' '}
                                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800">
                                      {st.level}
                                    </span>
                                  </h3>
                                  <p className="text-[11px] text-slate-500">{st.matricule} • Assiduité QR : {st.rate}</p>
                                </div>
                              </div>
                              <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${ev.validated ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {ev.validated ? 'Stage Validé ✓' : 'En cours'}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 items-center">
                              <div>
                                <label className="text-[10px] font-bold text-slate-400 block">Note / 20</label>
                                <input
                                  type="text"
                                  value={ev.note}
                                  onChange={(e) =>
                                    setInternEvaluations(prev => ({
                                      ...prev,
                                      [st.id]: { ...ev, note: e.target.value }
                                    }))
                                  }
                                  className="w-full p-2 rounded-xl border border-slate-200 text-xs font-extrabold text-slate-900"
                                />
                              </div>
                              <div className="col-span-2">
                                <label className="text-[10px] font-bold text-slate-400 block">Appréciation clinique</label>
                                <input
                                  type="text"
                                  value={ev.comment}
                                  onChange={(e) =>
                                    setInternEvaluations(prev => ({
                                      ...prev,
                                      [st.id]: { ...ev, comment: e.target.value }
                                    }))
                                  }
                                  className="w-full p-2 rounded-xl border border-slate-200 text-xs text-slate-700"
                                />
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                setInternEvaluations(prev => ({
                                  ...prev,
                                  [st.id]: { ...ev, validated: true }
                                }));
                                showToast(`Évaluation de ${st.name} (${st.level} — ${ev.note}/20) transmise au Doyenné UFR !`);
                              }}
                              className="w-full py-2 rounded-xl bg-teal-600 text-white text-xs font-bold"
                            >
                              Signer & Valider la fiche ({st.level})
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {teacherTab === 'gardes_senior' && (
                    <div className="space-y-4">
                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="font-extrabold text-slate-900 text-sm">Permutations de Gardes à Approuver</h2>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                            14h00 – 08h00
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Conformément au règlement de l’UFR SMA Abidjan, toute permutation entre étudiants nécessite votre visa final.
                        </p>

                        {seniorSwapApprovals.map(item => (
                          <div key={item.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-extrabold uppercase text-sky-700">{item.service}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.status === 'Approuvé Senior' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {item.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-800">
                              <strong>{item.studentA}</strong> ({item.dateA}) ↔ <strong>{item.studentB}</strong> ({item.dateB})
                            </p>
                            {item.status === 'En attente Senior' && (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => {
                                    setSeniorSwapApprovals(prev =>
                                      prev.map(s => (s.id === item.id ? { ...s, status: 'Approuvé Senior' } : s))
                                    );
                                    showToast('Permutation homologuée sur le tableau officiel des gardes !');
                                  }}
                                  className="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                                >
                                  Homologuer ✓
                                </button>
                                <button
                                  onClick={() => {
                                    setSeniorSwapApprovals(prev => prev.filter(s => s.id !== item.id));
                                    showToast('Permutation rejetée par le Senior.', 'info');
                                  }}
                                  className="py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
                                >
                                  Rejeter ✕
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {teacherTab === 'pedagogie' && (
                    <div className="space-y-4">
                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                        <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                          <Bell className="w-4 h-4 text-rose-500" /> Publier une Note (Barre de Notification Étudiant)
                        </h2>

                        <div className="grid grid-cols-3 gap-1.5">
                          {['Stages', 'Résultats', 'Examens'].map(cat => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setNewNotifCategory(cat)}
                              className={`py-1.5 rounded-xl text-xs font-bold border ${
                                newNotifCategory === cat ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>

                        <input
                          type="text"
                          placeholder="Titre de l’annonce (ex: PV Compo Gynéco disponible)..."
                          value={newNotifTitle}
                          onChange={(e) => setNewNotifTitle(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
                        />
                        <textarea
                          rows={3}
                          placeholder="Contenu détaillé de la note pour la promotion..."
                          value={newNotifBody}
                          onChange={(e) => setNewNotifBody(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                        <button
                          onClick={() => {
                            if (!newNotifTitle.trim() || !newNotifBody.trim()) {
                              showToast('Veuillez remplir le titre et le message.', 'error');
                              return;
                            }
                            setNotifications(prev => [
                              {
                                id: 'n-' + Date.now(),
                                category: newNotifCategory,
                                title: newNotifTitle,
                                time: 'À l’instant (Professeur)',
                                unread: true,
                                body: newNotifBody
                              },
                              ...prev
                            ]);
                            setNewNotifTitle('');
                            setNewNotifBody('');
                            showToast('Annonce diffusée dans la Barre de Notification des étudiants !');
                          }}
                          className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
                        >
                          Diffuser à la promotion
                        </button>
                      </div>

                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-2.5">
                        <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-amber-500" /> Ajouter un Cas Clinique / Quiz (+25 Gombos)
                        </h2>
                        <input
                          type="text"
                          placeholder="Matière (ex: Gynécologie-Obstétrique)"
                          value={newQuizSubject}
                          onChange={(e) => setNewQuizSubject(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Titre du cas clinique..."
                          value={newQuizTitle}
                          onChange={(e) => setNewQuizTitle(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Question posée aux étudiants..."
                          value={newQuizQuestion}
                          onChange={(e) => setNewQuizQuestion(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Bonne réponse..."
                          value={newQuizCorrectOpt}
                          onChange={(e) => setNewQuizCorrectOpt(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Réponse distractrice (fausse)..."
                          value={newQuizWrongOpt}
                          onChange={(e) => setNewQuizWrongOpt(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                        />
                        <button
                          onClick={() => {
                            if (!newQuizTitle.trim() || !newQuizQuestion.trim() || !newQuizCorrectOpt.trim()) {
                              showToast('Complétez les champs du cas clinique.', 'error');
                              return;
                            }
                            setQuizBank(prev => [
                              {
                                id: 'q-' + Date.now(),
                                year: 'Master 2 (5ème Année)',
                                subject: newQuizSubject,
                                type: 'Cas Clinique Senior',
                                reward: 25,
                                title: newQuizTitle,
                                vignette: `Cas clinique proposé par l’encadreur (${newQuizSubject} — CHU Treichville).`,
                                question: newQuizQuestion,
                                options: [newQuizCorrectOpt, newQuizWrongOpt || 'Surveillance simple sans traitement'],
                                correctIndex: 0,
                                explanation: 'Validé par l’équipe pédagogique de l’UFR des Sciences Médicales d’Abidjan.'
                              },
                              ...prev
                            ]);
                            setNewQuizTitle('');
                            setNewQuizQuestion('');
                            setNewQuizCorrectOpt('');
                            setNewQuizWrongOpt('');
                            showToast('Cas clinique publié dans l’espace révision des étudiants !');
                          }}
                          className="w-full py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold"
                        >
                          Publier le Cas Clinique
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                  );
                })()
              ) : (
                <div className="space-y-4 pb-6">
                  <div className="rounded-3xl p-4 bg-gradient-to-br from-blue-800 via-blue-700 to-cyan-700 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider bg-orange-500 text-white px-2.5 py-0.5 rounded-full">
                        Commerçant Agréé • {currentAccount?.identifier || 'VND-ABJ-01'}
                      </span>
                      <span className="text-[11px] font-semibold text-blue-100 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-orange-300" /> Abidjan • CHU
                      </span>
                    </div>

                    <h1 className="font-black text-base mt-2">{currentAccount?.shopName || 'NOBLESS Market — Abidjan'}</h1>
                    <p className="text-xs text-blue-100/90">Vente de matériel médical aux étudiants UFR SMA</p>

                    <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                      <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-2">
                        <span className="text-base font-black text-orange-300 block">
                          {orders.filter(o => o.step < 3).length}
                        </span>
                        <span className="text-[10px] font-semibold text-blue-50">À livrer</span>
                      </div>
                      <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-2">
                        <span className="text-base font-black text-emerald-300 block">
                          {orders.filter(o => o.step === 3).length}
                        </span>
                        <span className="text-[10px] font-semibold text-blue-50">Livrées</span>
                      </div>
                      <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-2">
                        <span className="text-base font-black text-white block">{products.length}</span>
                        <span className="text-[10px] font-semibold text-blue-50">Articles</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-blue-200 block">Total des ventes</span>
                        <span className="text-lg font-black text-white">
                          {orders.reduce((sum, o) => sum + o.price, 0).toLocaleString('fr-FR')} FCFA
                        </span>
                      </div>
                      <button
                        onClick={() => setVendorPayoutModal(true)}
                        className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold shadow-sm transition"
                      >
                        Encaisser (Wave / OM)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200/80">
                    <button
                      onClick={() => setVendorTab('commandes')}
                      className={`py-2 rounded-xl text-[11px] font-extrabold transition ${
                        vendorTab === 'commandes' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      1. Commandes ({orders.length})
                    </button>
                    <button
                      onClick={() => setVendorTab('catalogue')}
                      className={`py-2 rounded-xl text-[11px] font-extrabold transition ${
                        vendorTab === 'catalogue' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      2. Mes Articles
                    </button>
                    <button
                      onClick={() => setVendorTab('ajouter')}
                      className={`py-2 rounded-xl text-[11px] font-extrabold transition ${
                        vendorTab === 'ajouter' ? 'bg-orange-500 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      + Publier
                    </button>
                  </div>

                  {vendorTab === 'commandes' && (
                    <div className="space-y-3">
                      {orders.map(ord => {
                        const nextStep = Math.min(3, ord.step + 1);
                        const stepInfos = [
                          {
                            badge: 'Nouvelle commande',
                            badgeBg: 'bg-orange-100 text-orange-800',
                            actionBtn: 'Valider & Préparer le colis →'
                          },
                          {
                            badge: 'En préparation',
                            badgeBg: 'bg-blue-100 text-blue-800',
                            actionBtn: 'Envoyer le livreur au CHU →'
                          },
                          {
                            badge: 'En route vers le CHU',
                            badgeBg: 'bg-cyan-100 text-cyan-800',
                            actionBtn: 'Confirmer la remise à l’étudiant ✓'
                          },
                          {
                            badge: 'Commande terminée',
                            badgeBg: 'bg-emerald-100 text-emerald-800',
                            actionBtn: null
                          }
                        ];
                        const currentInfo = stepInfos[ord.step] || stepInfos[0];

                        return (
                          <div key={ord.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                              <span className="text-xs font-black text-slate-900">Commande #{ord.id}</span>
                              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${currentInfo.badgeBg}`}>
                                {currentInfo.badge}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <h3 className="font-extrabold text-slate-900 text-sm">{ord.productName}</h3>
                              <div className="flex items-center justify-between text-xs text-slate-600">
                                <span>Client : <strong>Broffoue Nathan</strong> (M2)</span>
                                <span className="font-black text-blue-700 text-sm">{ord.price.toLocaleString('fr-FR')} F</span>
                              </div>
                              <p className="text-[11px] text-slate-500">Lieu de remise : Entrée UFR / CHU Treichville • {ord.date}</p>
                            </div>

                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                              <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                                <span className={ord.step >= 1 ? 'text-blue-700' : ''}>Préparation</span>
                                <span className={ord.step >= 2 ? 'text-blue-700' : ''}>Livraison CHU</span>
                                <span className={ord.step >= 3 ? 'text-emerald-700' : ''}>Livrée</span>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                <div className={`h-2 rounded-full ${ord.step >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`} />
                                <div className={`h-2 rounded-full ${ord.step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`} />
                                <div className={`h-2 rounded-full ${ord.step >= 3 ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                              </div>
                            </div>

                            {currentInfo.actionBtn ? (
                              <button
                                onClick={() => {
                                  const newLabels = [
                                    'Commande confirmée',
                                    'En préparation chez le vendeur',
                                    'En cours de livraison (Entrée UFR)',
                                    'Livrée au CHU de Treichville'
                                  ];
                                  setOrders(prev =>
                                    prev.map(o =>
                                      o.id === ord.id
                                        ? { ...o, step: nextStep, statusLabel: newLabels[nextStep] }
                                        : o
                                    )
                                  );
                                  showToast(`Statut mis à jour : ${newLabels[nextStep]}`);
                                }}
                                className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-extrabold shadow-xs transition"
                              >
                                {currentInfo.actionBtn}
                              </button>
                            ) : (
                              <div className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-extrabold text-center border border-emerald-200">
                                ✓ Article remis à l’étudiant
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {vendorTab === 'catalogue' && (
                    <div className="space-y-3">
                      {products.map(prod => {
                        const inStock = prod.stock.toLowerCase().includes('stock') || prod.stock.toLowerCase().includes('disponible');
                        return (
                          <div key={prod.id} className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-200/80 space-y-3">
                            <div className="flex items-start gap-3">
                              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${prod.color} flex items-center justify-center text-white shrink-0`}>
                                <Stethoscope className="w-7 h-7" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] font-bold uppercase text-slate-500">{prod.category}</span>
                                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                    {inStock ? 'Disponible' : 'Stock faible'}
                                  </span>
                                </div>
                                <h3 className="font-extrabold text-slate-900 text-xs mt-0.5 truncate">{prod.name}</h3>
                                <p className="text-sm font-black text-blue-700 mt-1">
                                  {prod.price.toLocaleString('fr-FR')} FCFA
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                              <div className="flex items-center justify-between bg-slate-50 rounded-xl px-2 py-1.5 border border-slate-200">
                                <button
                                  onClick={() => {
                                    if (prod.price <= 1000) return;
                                    setProducts(prev => prev.map(p => (p.id === prod.id ? { ...p, price: p.price - 500 } : p)));
                                    showToast(`Prix réduit de 500 FCFA`);
                                  }}
                                  className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-black text-slate-700 text-xs"
                                >
                                  -
                                </button>
                                <span className="text-[10px] font-bold text-slate-600">Tarif</span>
                                <button
                                  onClick={() => {
                                    setProducts(prev => prev.map(p => (p.id === prod.id ? { ...p, price: p.price + 500 } : p)));
                                    showToast(`Prix augmenté de 500 FCFA`);
                                  }}
                                  className="w-7 h-7 rounded-lg bg-white border border-slate-200 font-black text-slate-700 text-xs"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                onClick={() => {
                                  const nextStock = inStock ? 'Derniers exemplaires' : 'En stock (CHU Treichville / Cocody)';
                                  setProducts(prev => prev.map(p => (p.id === prod.id ? { ...p, stock: nextStock } : p)));
                                  showToast(`Disponibilité mise à jour : ${nextStock}`);
                                }}
                                className="py-2 px-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-[11px] font-extrabold transition"
                              >
                                Changer état stock
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {vendorTab === 'ajouter' && (
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 space-y-3">
                      <h2 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">
                        Mettre un nouvel article en vente
                      </h2>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">1. Nom de l’article médical</label>
                        <input
                          type="text"
                          placeholder="Ex: Stéthoscope Littmann ou Blouse UFR..."
                          value={newProdName}
                          onChange={(e) => setNewProdName(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">2. Catégorie</label>
                          <select
                            value={newProdCategory}
                            onChange={(e) => setNewProdCategory(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50"
                          >
                            <option value="Diagnostic">Diagnostic</option>
                            <option value="Tenues">Tenues</option>
                            <option value="Instruments">Instruments</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">3. Prix de vente (FCFA)</label>
                          <input
                            type="number"
                            min="500"
                            step="500"
                            value={newProdPrice}
                            onChange={(e) => setNewProdPrice(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-extrabold bg-slate-50"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">4. Description & Lieu de retrait</label>
                        <textarea
                          rows={2}
                          placeholder="Ex: Livraison gratuite devant l’amphi ou au CHU de Treichville..."
                          value={newProdDesc}
                          onChange={(e) => setNewProdDesc(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                        />
                      </div>

                      <button
                        onClick={() => {
                          const priceNum = parseInt(newProdPrice, 10);
                          if (!newProdName.trim() || isNaN(priceNum) || priceNum <= 0) {
                            showToast('Indiquez le nom et le prix de l’article.', 'error');
                            return;
                          }
                          const categoryColors = {
                            Diagnostic: 'from-blue-600 to-cyan-700',
                            Tenues: 'from-emerald-600 to-teal-700',
                            Instruments: 'from-orange-500 to-amber-600'
                          };
                          const createdProd = {
                            id: 'prod-' + Date.now(),
                            name: newProdName.trim(),
                            category: newProdCategory,
                            price: priceNum,
                            oldPrice: Math.round(priceNum * 1.15),
                            rating: 5.0,
                            seller: currentAccount?.shopName || 'NOBLESS Market Abidjan',
                            whatsapp: '2250700000001',
                            stock: 'En stock (CHU Treichville / Cocody)',
                            iconType: 'stethoscope',
                            color: categoryColors[newProdCategory] || 'from-blue-600 to-cyan-700',
                            description: newProdDesc.trim() || 'Matériel médical disponible pour les étudiants de l’UFR SMA Abidjan.'
                          };
                          setProducts(prev => [createdProd, ...prev]);
                          if (db) {
                            setDoc(doc(db, 'products', createdProd.id), {
                              ...createdProd,
                              createdAt: serverTimestamp()
                            }).catch(() => {});
                          }
                          setNewProdName('');
                          setNewProdDesc('');
                          setVendorTab('catalogue');
                          showToast('Article publié ! Il est maintenant visible par les étudiants dans le Store.');
                        }}
                        className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold shadow-sm transition"
                      >
                        Publier l’article maintenant
                      </button>
                    </div>
                  )}
                </div>
              )}
            </main>

            {appRole === 'etudiant' ? (
              <nav className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-2 grid grid-cols-4 gap-1">
                {[
                  { id: 'accueil', label: 'Accueil', icon: Home },
                  { id: 'profil', label: 'Profil', icon: User },
                  { id: 'store', label: 'Store', icon: ShoppingBag },
                  { id: 'portefeuille', label: 'Portefeuille', icon: Wallet }
                ].map(item => {
                  const IconComponent = item.icon;
                  const isActive = activeTab === item.id && !subView;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateToTab(item.id)}
                      className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                        isActive ? 'font-extrabold' : 'text-slate-400 font-semibold hover:text-slate-600'
                      }`}
                      style={isActive ? { color: activeTheme.primary, backgroundColor: activeTheme.bgSoft } : {}}
                    >
                      <IconComponent className="w-5 h-5 mb-0.5" />
                      <span className="text-[10px]">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            ) : appRole === 'enseignant' ? (
              <nav className="sticky bottom-0 z-20 bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-4 gap-1">
                {[
                  { id: 'scanner', label: 'Pointage', icon: QrCode },
                  { id: 'stagiaires', label: 'Stagiaires', icon: User },
                  { id: 'gardes_senior', label: 'Gardes', icon: Clock },
                  { id: 'pedagogie', label: 'Fac / Quiz', icon: BookOpen }
                ].map(item => {
                  const IconComponent = item.icon;
                  const isActive = teacherTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTeacherTab(item.id)}
                      className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                        isActive ? 'bg-teal-50 text-teal-700 font-extrabold' : 'text-slate-400 font-semibold hover:text-slate-600'
                      }`}
                    >
                      <IconComponent className="w-5 h-5 mb-0.5" />
                      <span className="text-[10px]">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            ) : (
              <nav className="sticky bottom-0 z-20 bg-slate-900 border-t border-slate-800 px-2 py-2 grid grid-cols-3 gap-1">
                {[
                  { id: 'commandes', label: 'Commandes', icon: Package },
                  { id: 'catalogue', label: 'Mes Articles', icon: ShoppingBag },
                  { id: 'ajouter', label: 'Publier', icon: Plus }
                ].map(item => {
                  const IconComponent = item.icon;
                  const isActive = vendorTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setVendorTab(item.id)}
                      className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                        isActive ? 'bg-orange-500/20 text-orange-400 font-extrabold' : 'text-slate-400 font-semibold hover:text-white'
                      }`}
                    >
                      <IconComponent className="w-5 h-5 mb-0.5" />
                      <span className="text-[10px]">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}
          </>
        )}

        {vendorPayoutModal && (
          <div className="absolute inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 w-full max-w-[360px] space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-base">Encaisser mes ventes</h3>
                <button type="button" onClick={() => setVendorPayoutModal(false)} className="p-1.5 rounded-full bg-slate-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                <span className="text-[11px] font-bold text-blue-700 block">Montant à transférer</span>
                <span className="text-xl font-black text-blue-950">
                  {orders.reduce((sum, o) => sum + o.price, 0).toLocaleString('fr-FR')} FCFA
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['Wave CI', 'Orange Money', 'MTN MoMo'].map(net => (
                  <button
                    key={net}
                    type="button"
                    onClick={() => setVendorPayoutNetwork(net)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border ${
                      vendorPayoutNetwork === net
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {net}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setVendorPayoutModal(false);
                  showToast(`Virement ${vendorPayoutNetwork} lancé vers votre numéro marchand !`);
                }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold shadow-md"
              >
                Confirmer le virement {vendorPayoutNetwork}
              </button>
            </div>
          </div>
        )}

        {drawerOpen && (
          <div className="absolute inset-0 z-40 flex">
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
            <div className="relative w-[84%] max-w-[330px] bg-white h-full shadow-2xl p-4 flex flex-col justify-between z-50 overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl text-white" style={{ backgroundColor: activeTheme.primary }}>
                      <ThemeBadgeIcon motifType={activeTheme.motifType} className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-black text-slate-900 text-sm">Menu Pédagogique</h2>
                      <p className="text-[10px] text-slate-500">NOBLESS • UFR SM Abidjan</p>
                    </div>
                  </div>
                  <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-xl bg-slate-100 text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div
                  onClick={() => openSubView('themes')}
                  className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white flex items-center justify-between cursor-pointer shadow-sm"
                >
                  <div>
                    <span className="text-[10px] uppercase font-bold opacity-90">Vos Points Gombo</span>
                    <p className="text-lg font-black">{gombos.toLocaleString('fr-FR')} Gombos</p>
                  </div>
                  <Award className="w-8 h-8 opacity-90" />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => openSubView('observation')}
                    className="p-3 rounded-2xl bg-sky-50 border border-sky-100 text-left hover:border-sky-300 transition"
                  >
                    <BookOpen className="w-5 h-5 text-sky-600 mb-1.5" />
                    <span className="font-bold text-slate-800 text-xs block">Observation Médicale</span>
                    <span className="text-[10px] text-slate-500">Guide & Simulateur</span>
                  </button>

                  <button
                    onClick={() => { setAuscultTab('pulmonaire'); openSubView('auscultation'); }}
                    className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-left hover:border-emerald-300 transition"
                  >
                    <Volume2 className="w-5 h-5 text-emerald-600 mb-1.5" />
                    <span className="font-bold text-slate-800 text-xs block">Bruits Pulmonaires</span>
                    <span className="text-[10px] text-slate-500">Audio & Pathologies</span>
                  </button>

                  <button
                    onClick={() => { setAuscultTab('cardiaque'); openSubView('auscultation'); }}
                    className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-left hover:border-rose-300 transition"
                  >
                    <Heart className="w-5 h-5 text-rose-600 mb-1.5" />
                    <span className="font-bold text-slate-800 text-xs block">Bruits Cardiaques</span>
                    <span className="text-[10px] text-slate-500">Souffles & Galops</span>
                  </button>

                  <button
                    onClick={() => showToast('Section Quiz & Cas Cliniques temporairement verrouillée (ouverture prochaine).', 'info')}
                    className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-left opacity-70 relative cursor-not-allowed"
                  >
                    <span className="absolute top-2 right-2 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 flex items-center gap-0.5">
                      <Lock className="w-2.5 h-2.5" /> Bloqué
                    </span>
                    <Award className="w-5 h-5 text-slate-400 mb-1.5" />
                    <span className="font-bold text-slate-600 text-xs block">Quiz & Cas Cliniques</span>
                    <span className="text-[10px] text-slate-400">Verrouillé pour le moment</span>
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => showToast('Section Documents de Cochage temporairement verrouillée (ouverture prochaine).', 'info')}
                    className="w-full p-3 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-between opacity-70 cursor-not-allowed"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-slate-400" />
                      <div className="text-left">
                        <span className="font-bold text-slate-600 text-xs block">Documents de Cochage</span>
                        <span className="text-[10px] text-slate-400">Verrouillé pour le moment</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-200 text-slate-600 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Bloqué
                    </span>
                  </button>

                  <button
                    onClick={() => openSubView('themes')}
                    className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between hover:bg-slate-100 transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <Palette className="w-5 h-5" style={{ color: activeTheme.primary }} />
                      <div className="text-left">
                        <span className="font-bold text-slate-800 text-xs block">Thèmes & Spécialités</span>
                        <span className="text-[10px] text-slate-500">16 spécialités à débloquer</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <LogOut className="w-4 h-4" /> Se déconnecter
                </button>
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>NOBLESS v1.8 (Firestore)</span>
                  <span>Abidjan, CI</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {qrModal && (
          <div className="absolute inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-5 w-full max-w-[360px] text-center space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Géolocalisation CHU Vérifiée
                </span>
                <button onClick={() => setQrModal(null)} className="p-1.5 rounded-full bg-slate-100 text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="font-extrabold text-slate-900 text-base">{qrModal.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Présentez ce code au Professeur / Encadreur</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 inline-block mx-auto">
                <svg className="w-44 h-44 mx-auto" viewBox="0 0 100 100">
                  <rect width="100" height="100" fill="#ffffff" />
                  <rect x="8" y="8" width="24" height="24" fill="none" stroke="#0f172a" strokeWidth="4" />
                  <rect x="14" y="14" width="12" height="12" fill="#0f172a" />
                  <rect x="68" y="8" width="24" height="24" fill="none" stroke="#0f172a" strokeWidth="4" />
                  <rect x="74" y="14" width="12" height="12" fill="#0f172a" />
                  <rect x="8" y="68" width="24" height="24" fill="none" stroke="#0f172a" strokeWidth="4" />
                  <rect x="14" y="74" width="12" height="12" fill="#0f172a" />
                  {Array.from({ length: 24 }, (_, idx) => {
                    const x = 38 + (idx % 5) * 6;
                    const y = 38 + Math.floor(idx / 5) * 6;
                    const active = (qrToken.charCodeAt(idx % qrToken.length) + idx) % 2 === 0;
                    return active ? <rect key={idx} x={x} y={y} width="4.5" height="4.5" fill={activeTheme.primary} /> : null;
                  })}
                  <rect x="40" y="12" width="18" height="6" fill="#0f172a" />
                  <rect x="12" y="42" width="16" height="6" fill="#0f172a" />
                  <rect x="72" y="46" width="18" height="8" fill="#0f172a" />
                  <rect x="44" y="74" width="22" height="14" fill="#0f172a" />
                </svg>
                <p className="text-[11px] font-mono font-bold text-slate-700 mt-2">TOKEN : {qrToken}</p>
              </div>

              <div className="text-xs font-semibold text-amber-700 bg-amber-50 py-2 px-3 rounded-xl">
                Sécurité anti-fraude : renouvellement dans <strong>{qrTimer}s</strong>
              </div>

              <button
                onClick={handleSimulateSeniorScan}
                className="w-full py-3 rounded-2xl text-white font-bold text-xs shadow-md"
                style={{ backgroundColor: activeTheme.primary }}
              >
                Simuler le scan par le Professeur (+5 Gombos)
              </button>
            </div>
          </div>
        )}

        {walletModal === 'reload' && (
          <div className="absolute inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <form onSubmit={handleReloadWallet} className="bg-white rounded-3xl p-5 w-full max-w-[360px] space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-base">Recharger le Portefeuille</h3>
                <button type="button" onClick={() => setWalletModal(null)} className="p-1.5 rounded-full bg-slate-100">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">Opérateur Mobile Money</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Wave CI', 'Orange Money', 'MTN MoMo', 'Moov Money'].map(op => (
                    <button
                      type="button"
                      key={op}
                      onClick={() => setReloadProvider(op)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border ${reloadProvider === op ? 'border-sky-600 bg-sky-50 text-sky-900' : 'border-slate-200 text-slate-600'}`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Montant (FCFA)</label>
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={reloadAmount}
                  onChange={(e) => setReloadAmount(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 font-extrabold text-sm text-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl text-white font-bold text-xs shadow"
                style={{ backgroundColor: activeTheme.primary }}
              >
                Confirmer le rechargement
              </button>
            </form>
          </div>
        )}

        {walletModal === 'transfer' && (
          <div className="absolute inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <form onSubmit={handleTransferMoney} className="bg-white rounded-3xl p-5 w-full max-w-[360px] space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-base">Transfert P2P Étudiant</h3>
                <button type="button" onClick={() => setWalletModal(null)} className="p-1.5 rounded-full bg-slate-100">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">
                  Sélectionnez le destinataire (vérifiez sa photo) :
                </label>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {friends.map(f => {
                    const selected = transferRecipientId === f.id;
                    return (
                      <button
                        type="button"
                        key={f.id}
                        onClick={() => setTransferRecipientId(f.id)}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border text-left transition ${
                          selected ? 'border-2 border-sky-600 bg-sky-50' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <img
                          src={f.avatar}
                          alt={f.name}
                          className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900 text-xs truncate">{f.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">{f.matricule} • {f.year}</p>
                        </div>
                        {selected && <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Montant à envoyer (FCFA)</label>
                <input
                  type="number"
                  min="100"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 font-extrabold text-sm text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Motif (optionnel)</label>
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl text-white font-bold text-xs shadow"
                style={{ backgroundColor: activeTheme.primary }}
              >
                Envoyer l’argent maintenant
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}