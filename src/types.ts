// ============================================================================
// NeuroMetric - Types TypeScript
// Application de passation de tests neuropsychologiques
// ============================================================================

// Types de tests neuropsychologiques disponibles
export enum TestType {
  STROOP = 'STROOP',
  TMT_A = 'TMT_A',
  TMT_B = 'TMT_B',
  DIGIT_SPAN_FORWARD = 'DIGIT_SPAN_FORWARD',
  DIGIT_SPAN_BACKWARD = 'DIGIT_SPAN_BACKWARD',
  RL_RI_16 = 'RL_RI_16',
  MOCA = 'MOCA',
  MMSE = 'MMSE',
  D2_R = 'D2_R',
}

// Catégories de tests
export enum TestCategory {
  ATTENTION = 'ATTENTION',
  MEMORY = 'MEMORY',
  EXECUTIVE = 'EXECUTIVE',
  SCREENING = 'SCREENING',
}

// Mapping des tests vers leurs catégories
export const TEST_CATEGORIES: Record<TestType, TestCategory> = {
  [TestType.STROOP]: TestCategory.EXECUTIVE,
  [TestType.TMT_A]: TestCategory.ATTENTION,
  [TestType.TMT_B]: TestCategory.EXECUTIVE,
  [TestType.DIGIT_SPAN_FORWARD]: TestCategory.MEMORY,
  [TestType.DIGIT_SPAN_BACKWARD]: TestCategory.MEMORY,
  [TestType.RL_RI_16]: TestCategory.MEMORY,
  [TestType.MOCA]: TestCategory.SCREENING,
  [TestType.MMSE]: TestCategory.SCREENING,
  [TestType.D2_R]: TestCategory.ATTENTION,
};

// Informations sur les tests (noms français et descriptions)
export const TEST_INFO: Record<TestType, { name: string; description: string; category: TestCategory; duration: string }> = {
  [TestType.STROOP]: {
    name: 'Test de Stroop',
    description: 'Évalue les capacités d\'inhibition et la flexibilité cognitive',
    category: TestCategory.EXECUTIVE,
    duration: '3-5 min',
  },
  [TestType.TMT_A]: {
    name: 'Trail Making Test A',
    description: 'Mesure la vitesse de traitement et l\'attention visuelle',
    category: TestCategory.ATTENTION,
    duration: '2-3 min',
  },
  [TestType.TMT_B]: {
    name: 'Trail Making Test B',
    description: 'Évalue la flexibilité mentale et l\'alternance attentionnelle',
    category: TestCategory.EXECUTIVE,
    duration: '3-5 min',
  },
  [TestType.DIGIT_SPAN_FORWARD]: {
    name: 'Empan de chiffres (endroit)',
    description: 'Évalue la mémoire de travail auditive',
    category: TestCategory.MEMORY,
    duration: '3-5 min',
  },
  [TestType.DIGIT_SPAN_BACKWARD]: {
    name: 'Empan de chiffres (envers)',
    description: 'Évalue la mémoire de travail et la manipulation mentale',
    category: TestCategory.MEMORY,
    duration: '3-5 min',
  },
  [TestType.RL_RI_16]: {
    name: 'RL/RI-16',
    description: 'Test de mémoire épisodique verbale',
    category: TestCategory.MEMORY,
    duration: '15-20 min',
  },
  [TestType.MOCA]: {
    name: 'MoCA',
    description: 'Évaluation cognitive de Montréal - dépistage global',
    category: TestCategory.SCREENING,
    duration: '10-15 min',
  },
  [TestType.MMSE]: {
    name: 'MMSE',
    description: 'Mini-Mental State Examination - dépistage cognitif',
    category: TestCategory.SCREENING,
    duration: '5-10 min',
  },
  [TestType.D2_R]: {
    name: 'Test d2-R',
    description: 'Test d\'attention soutenue et de concentration',
    category: TestCategory.ATTENTION,
    duration: '5-8 min',
  },
};

// Niveaux d'éducation
export enum EducationLevel {
  PRIMARY = 'PRIMARY',
  SECONDARY = 'SECONDARY',
  HIGH_SCHOOL = 'HIGH_SCHOOL',
  BACHELOR = 'BACHELOR',
  MASTER = 'MASTER',
  DOCTORATE = 'DOCTORATE',
}

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  [EducationLevel.PRIMARY]: 'Primaire',
  [EducationLevel.SECONDARY]: 'Collège',
  [EducationLevel.HIGH_SCHOOL]: 'Lycée / Baccalauréat',
  [EducationLevel.BACHELOR]: 'Licence (Bac+3)',
  [EducationLevel.MASTER]: 'Master (Bac+5)',
  [EducationLevel.DOCTORATE]: 'Doctorat',
};

// Genre
export type Gender = 'M' | 'F' | 'OTHER';

export const GENDER_LABELS: Record<Gender, string> = {
  M: 'Masculin',
  F: 'Féminin',
  OTHER: 'Autre',
};

// Patient
export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dob: string; // Date de naissance (ISO string)
  gender: Gender;
  educationLevel: EducationLevel;
  diagnosis?: string;
  notes?: string;
  createdAt: string;
}

// Configuration d'un test
export interface TestConfig {
  duration?: number; // Durée max en ms
  iterations?: number; // Nombre d'itérations/essais
  difficulty?: number; // Niveau de difficulté (1-5)
}

// Métriques d'un test complété
export interface TestMetrics {
  completionTimeMs: number;
  errors: number;
  correctResponses: number;
  totalResponses: number;
  reactionTimes: number[]; // Temps de réaction en ms
  score?: number; // Score calculé (optionnel)
  rawData?: Record<string, unknown>; // Données brutes spécifiques au test
}

// Statut d'un test planifié
export type PlannedTestStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';

// Test planifié dans une session
export interface PlannedTest {
  id: string;
  type: TestType;
  config: TestConfig;
  status: PlannedTestStatus;
  metrics?: TestMetrics;
  startedAt?: string;
  completedAt?: string;
}

// Statut d'une session
export type SessionStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';

// Session de tests
export interface TestSession {
  id: string;
  patientId: string;
  date: string;
  status: SessionStatus;
  tests: PlannedTest[];
  currentTestIndex: number;
  notes?: string;
  report?: string; // Rapport généré par IA
  createdAt: string;
  closedAt?: string;
}

// Domaines cognitifs pour le graphique radar
export interface CognitiveDomainScores {
  attention: number;
  memory: number;
  executive: number;
  language: number;
  visuospatial: number;
  processing_speed: number;
}

// Labels français pour les domaines cognitifs
export const COGNITIVE_DOMAIN_LABELS: Record<keyof CognitiveDomainScores, string> = {
  attention: 'Attention',
  memory: 'Mémoire',
  executive: 'Fonctions exécutives',
  language: 'Langage',
  visuospatial: 'Visuospatial',
  processing_speed: 'Vitesse de traitement',
};

// Props communes pour les composants de test
export interface TestComponentProps {
  config: TestConfig;
  onComplete: (metrics: TestMetrics) => void;
  onCancel?: () => void;
}

// État pour le contexte de l'application
export interface AppState {
  patients: Patient[];
  sessions: TestSession[];
  currentSession: TestSession | null;
  currentPatient: Patient | null;
  isLoading: boolean;
  error: string | null;
}

// Actions du contexte
export interface AppContextActions {
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt'>) => Patient;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  deletePatient: (id: string) => void;
  getPatient: (id: string) => Patient | undefined;
  createSessionBattery: (patientId: string, tests: Array<{ type: TestType; config: TestConfig }>) => TestSession;
  advanceSession: (metrics: TestMetrics) => void;
  skipCurrentTest: () => void;
  closeSession: () => void;
  setCurrentSession: (session: TestSession | null) => void;
  setCurrentPatient: (patient: Patient | null) => void;
  getPatientSessions: (patientId: string) => TestSession[];
  updateSessionReport: (sessionId: string, report: string) => void;
  clearError: () => void;
}

// Type complet du contexte
export type AppContextType = AppState & AppContextActions;
