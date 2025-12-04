// ============================================================================
// NeuroMetric - Context Provider
// Gestion de l'état global de l'application
// ============================================================================

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import {
  AppState,
  AppContextType,
  Patient,
  TestSession,
  PlannedTest,
  TestMetrics,
  TestType,
  TestConfig,
  EducationLevel,
} from '../types';

// ============================================================================
// Données initiales de démonstration
// ============================================================================

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const MOCK_PATIENTS: Patient[] = [
  {
    id: 'patient-1',
    firstName: 'Marie',
    lastName: 'Dupont',
    dob: '1955-03-15',
    gender: 'F',
    educationLevel: EducationLevel.BACHELOR,
    diagnosis: 'Plainte mnésique',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'patient-2',
    firstName: 'Jean',
    lastName: 'Martin',
    dob: '1962-07-22',
    gender: 'M',
    educationLevel: EducationLevel.HIGH_SCHOOL,
    diagnosis: 'Suivi post-AVC',
    createdAt: '2024-02-20T14:30:00Z',
  },
  {
    id: 'patient-3',
    firstName: 'Françoise',
    lastName: 'Bernard',
    dob: '1948-11-08',
    gender: 'F',
    educationLevel: EducationLevel.SECONDARY,
    diagnosis: 'Bilan cognitif préventif',
    createdAt: '2024-03-10T09:15:00Z',
  },
];

const MOCK_SESSIONS: TestSession[] = [
  {
    id: 'session-1',
    patientId: 'patient-1',
    date: '2024-06-15',
    status: 'CLOSED',
    tests: [
      {
        id: 'test-1-1',
        type: TestType.STROOP,
        config: { iterations: 20 },
        status: 'COMPLETED',
        metrics: {
          completionTimeMs: 45000,
          errors: 3,
          correctResponses: 17,
          totalResponses: 20,
          reactionTimes: [1200, 980, 1100, 850, 920, 1050, 1300, 900, 1150, 1000],
          score: 85,
        },
        completedAt: '2024-06-15T10:15:00Z',
      },
      {
        id: 'test-1-2',
        type: TestType.TMT_A,
        config: {},
        status: 'COMPLETED',
        metrics: {
          completionTimeMs: 32000,
          errors: 1,
          correctResponses: 8,
          totalResponses: 8,
          reactionTimes: [2500, 3200, 2800, 3500, 4000, 4200, 5100, 6700],
          score: 78,
        },
        completedAt: '2024-06-15T10:20:00Z',
      },
      {
        id: 'test-1-3',
        type: TestType.DIGIT_SPAN_FORWARD,
        config: {},
        status: 'COMPLETED',
        metrics: {
          completionTimeMs: 180000,
          errors: 2,
          correctResponses: 6,
          totalResponses: 8,
          reactionTimes: [],
          score: 75,
        },
        completedAt: '2024-06-15T10:25:00Z',
      },
    ],
    currentTestIndex: 3,
    createdAt: '2024-06-15T10:00:00Z',
    closedAt: '2024-06-15T10:30:00Z',
  },
  {
    id: 'session-2',
    patientId: 'patient-2',
    date: '2024-07-20',
    status: 'CLOSED',
    tests: [
      {
        id: 'test-2-1',
        type: TestType.TMT_A,
        config: {},
        status: 'COMPLETED',
        metrics: {
          completionTimeMs: 55000,
          errors: 3,
          correctResponses: 8,
          totalResponses: 8,
          reactionTimes: [4500, 5200, 4800, 6500, 7000, 8200, 9100, 9700],
          score: 62,
        },
        completedAt: '2024-07-20T14:45:00Z',
      },
    ],
    currentTestIndex: 1,
    createdAt: '2024-07-20T14:30:00Z',
    closedAt: '2024-07-20T15:00:00Z',
  },
];

// ============================================================================
// État initial
// ============================================================================

const initialState: AppState = {
  patients: MOCK_PATIENTS,
  sessions: MOCK_SESSIONS,
  currentSession: null,
  currentPatient: null,
  isLoading: false,
  error: null,
};

// ============================================================================
// Actions du Reducer
// ============================================================================

type AppAction =
  | { type: 'ADD_PATIENT'; payload: Patient }
  | { type: 'UPDATE_PATIENT'; payload: { id: string; updates: Partial<Patient> } }
  | { type: 'DELETE_PATIENT'; payload: string }
  | { type: 'ADD_SESSION'; payload: TestSession }
  | { type: 'UPDATE_SESSION'; payload: { id: string; updates: Partial<TestSession> } }
  | { type: 'SET_CURRENT_SESSION'; payload: TestSession | null }
  | { type: 'SET_CURRENT_PATIENT'; payload: Patient | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_PATIENT':
      return {
        ...state,
        patients: [...state.patients, action.payload],
      };

    case 'UPDATE_PATIENT':
      return {
        ...state,
        patients: state.patients.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload.updates } : p
        ),
        currentPatient:
          state.currentPatient?.id === action.payload.id
            ? { ...state.currentPatient, ...action.payload.updates }
            : state.currentPatient,
      };

    case 'DELETE_PATIENT':
      return {
        ...state,
        patients: state.patients.filter((p) => p.id !== action.payload),
        sessions: state.sessions.filter((s) => s.patientId !== action.payload),
        currentPatient:
          state.currentPatient?.id === action.payload ? null : state.currentPatient,
      };

    case 'ADD_SESSION':
      return {
        ...state,
        sessions: [...state.sessions, action.payload],
      };

    case 'UPDATE_SESSION':
      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === action.payload.id ? { ...s, ...action.payload.updates } : s
        ),
        currentSession:
          state.currentSession?.id === action.payload.id
            ? { ...state.currentSession, ...action.payload.updates }
            : state.currentSession,
      };

    case 'SET_CURRENT_SESSION':
      return {
        ...state,
        currentSession: action.payload,
      };

    case 'SET_CURRENT_PATIENT':
      return {
        ...state,
        currentPatient: action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}

// ============================================================================
// Context
// ============================================================================

const AppContext = createContext<AppContextType | undefined>(undefined);

// ============================================================================
// Provider
// ============================================================================

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Ajouter un nouveau patient
  const addPatient = useCallback(
    (patientData: Omit<Patient, 'id' | 'createdAt'>): Patient => {
      const newPatient: Patient = {
        ...patientData,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_PATIENT', payload: newPatient });
      return newPatient;
    },
    []
  );

  // Mettre à jour un patient
  const updatePatient = useCallback((id: string, updates: Partial<Patient>) => {
    dispatch({ type: 'UPDATE_PATIENT', payload: { id, updates } });
  }, []);

  // Supprimer un patient
  const deletePatient = useCallback((id: string) => {
    dispatch({ type: 'DELETE_PATIENT', payload: id });
  }, []);

  // Récupérer un patient par ID
  const getPatient = useCallback(
    (id: string): Patient | undefined => {
      return state.patients.find((p) => p.id === id);
    },
    [state.patients]
  );

  // Créer une nouvelle session avec une batterie de tests
  const createSessionBattery = useCallback(
    (
      patientId: string,
      tests: Array<{ type: TestType; config: TestConfig }>
    ): TestSession => {
      const plannedTests: PlannedTest[] = tests.map((test, index) => ({
        id: `${generateId()}-${index}`,
        type: test.type,
        config: test.config,
        status: 'PENDING',
      }));

      const newSession: TestSession = {
        id: generateId(),
        patientId,
        date: new Date().toISOString().split('T')[0],
        status: 'OPEN',
        tests: plannedTests,
        currentTestIndex: 0,
        createdAt: new Date().toISOString(),
      };

      dispatch({ type: 'ADD_SESSION', payload: newSession });
      dispatch({ type: 'SET_CURRENT_SESSION', payload: newSession });

      return newSession;
    },
    []
  );

  // Avancer dans la session après avoir complété un test
  const advanceSession = useCallback(
    (metrics: TestMetrics) => {
      if (!state.currentSession) return;

      const session = state.currentSession;
      const currentIndex = session.currentTestIndex;
      const updatedTests = [...session.tests];

      // Mettre à jour le test actuel avec les métriques
      updatedTests[currentIndex] = {
        ...updatedTests[currentIndex],
        status: 'COMPLETED',
        metrics,
        completedAt: new Date().toISOString(),
      };

      const nextIndex = currentIndex + 1;
      const isLastTest = nextIndex >= session.tests.length;

      const updatedSession: Partial<TestSession> = {
        tests: updatedTests,
        currentTestIndex: nextIndex,
        status: isLastTest ? 'CLOSED' : 'IN_PROGRESS',
        closedAt: isLastTest ? new Date().toISOString() : undefined,
      };

      dispatch({
        type: 'UPDATE_SESSION',
        payload: { id: session.id, updates: updatedSession },
      });

      // Mettre à jour la session courante
      dispatch({
        type: 'SET_CURRENT_SESSION',
        payload: { ...session, ...updatedSession },
      });
    },
    [state.currentSession]
  );

  // Passer le test actuel
  const skipCurrentTest = useCallback(() => {
    if (!state.currentSession) return;

    const session = state.currentSession;
    const currentIndex = session.currentTestIndex;
    const updatedTests = [...session.tests];

    updatedTests[currentIndex] = {
      ...updatedTests[currentIndex],
      status: 'SKIPPED',
    };

    const nextIndex = currentIndex + 1;
    const isLastTest = nextIndex >= session.tests.length;

    const updatedSession: Partial<TestSession> = {
      tests: updatedTests,
      currentTestIndex: nextIndex,
      status: isLastTest ? 'CLOSED' : 'IN_PROGRESS',
      closedAt: isLastTest ? new Date().toISOString() : undefined,
    };

    dispatch({
      type: 'UPDATE_SESSION',
      payload: { id: session.id, updates: updatedSession },
    });

    dispatch({
      type: 'SET_CURRENT_SESSION',
      payload: { ...session, ...updatedSession },
    });
  }, [state.currentSession]);

  // Fermer la session actuelle
  const closeSession = useCallback(() => {
    if (!state.currentSession) return;

    const updatedSession: Partial<TestSession> = {
      status: 'CLOSED',
      closedAt: new Date().toISOString(),
    };

    dispatch({
      type: 'UPDATE_SESSION',
      payload: { id: state.currentSession.id, updates: updatedSession },
    });

    dispatch({ type: 'SET_CURRENT_SESSION', payload: null });
  }, [state.currentSession]);

  // Définir la session courante
  const setCurrentSession = useCallback((session: TestSession | null) => {
    dispatch({ type: 'SET_CURRENT_SESSION', payload: session });
  }, []);

  // Définir le patient courant
  const setCurrentPatient = useCallback((patient: Patient | null) => {
    dispatch({ type: 'SET_CURRENT_PATIENT', payload: patient });
  }, []);

  // Récupérer les sessions d'un patient
  const getPatientSessions = useCallback(
    (patientId: string): TestSession[] => {
      return state.sessions
        .filter((s) => s.patientId === patientId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    [state.sessions]
  );

  // Mettre à jour le rapport d'une session
  const updateSessionReport = useCallback((sessionId: string, report: string) => {
    dispatch({
      type: 'UPDATE_SESSION',
      payload: { id: sessionId, updates: { report } },
    });
  }, []);

  // Effacer les erreurs
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const contextValue: AppContextType = {
    ...state,
    addPatient,
    updatePatient,
    deletePatient,
    getPatient,
    createSessionBattery,
    advanceSession,
    skipCurrentTest,
    closeSession,
    setCurrentSession,
    setCurrentPatient,
    getPatientSessions,
    updateSessionReport,
    clearError,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

// ============================================================================
// Hook personnalisé
// ============================================================================

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp doit être utilisé à l\'intérieur d\'un AppProvider');
  }
  return context;
}

export default AppContext;
