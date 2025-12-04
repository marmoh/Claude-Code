// ============================================================================
// NeuroMetric - Mode Kiosk (Patient)
// Interface épurée pour la passation des tests
// ============================================================================

import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, CheckCircle, ArrowRight, Home, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui';
import { StroopTest, TrailMakingTest, DigitSpanTest } from '../../components/tests';
import { TestType, TestMetrics, TEST_INFO } from '../../types';

// ============================================================================
// Types locaux
// ============================================================================

type KioskPhase = 'WELCOME' | 'INSTRUCTIONS' | 'TEST' | 'TRANSITION' | 'COMPLETE' | 'NO_SESSION';

// ============================================================================
// Composant d'instructions
// ============================================================================

interface InstructionScreenProps {
  testType: TestType;
  testNumber: number;
  totalTests: number;
  onStart: () => void;
}

const InstructionScreen: React.FC<InstructionScreenProps> = ({
  testType,
  testNumber,
  totalTests,
  onStart,
}) => {
  const info = TEST_INFO[testType];

  const getInstructions = (type: TestType): string => {
    switch (type) {
      case TestType.STROOP:
        return `Des mots de couleur vont apparaître à l'écran.

Votre tâche : Cliquez sur le bouton correspondant à la COULEUR DE L'ENCRE du mot, pas sur le mot lui-même.

Par exemple, si le mot "ROUGE" est écrit en bleu, vous devez cliquer sur le bouton "Bleu".

Répondez le plus rapidement et le plus précisément possible.`;

      case TestType.TMT_A:
        return `Des cercles numérotés vont apparaître à l'écran.

Votre tâche : Cliquez sur les cercles dans l'ordre croissant (1, 2, 3, 4...).

Des lignes se traceront automatiquement entre vos clics.

Si vous faites une erreur, l'écran vibrera. Continuez en cliquant sur le bon numéro.`;

      case TestType.DIGIT_SPAN_FORWARD:
        return `Des chiffres vont s'afficher un par un à l'écran.

Votre tâche : Mémorisez la séquence de chiffres, puis reproduisez-la dans le même ordre en utilisant le clavier numérique.

La difficulté augmentera progressivement si vous réussissez.`;

      case TestType.DIGIT_SPAN_BACKWARD:
        return `Des chiffres vont s'afficher un par un à l'écran.

Votre tâche : Mémorisez la séquence de chiffres, puis reproduisez-la dans l'ordre INVERSE en utilisant le clavier numérique.

Par exemple, si vous voyez 3-7-2, vous devez entrer 2-7-3.`;

      default:
        return `Suivez les instructions qui s'afficheront à l'écran.

Répondez le plus précisément et le plus rapidement possible.`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex flex-col items-center justify-center p-8">
      {/* Progression */}
      <div className="absolute top-8 left-8 right-8">
        <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
          <span>Test {testNumber} sur {totalTests}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${((testNumber - 1) / totalTests) * 100}%` }}
          />
        </div>
      </div>

      <div className="max-w-2xl text-center">
        {/* Titre du test */}
        <div className="mb-8">
          <span className="inline-block px-4 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-4">
            Test {testNumber}/{totalTests}
          </span>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            {info.name}
          </h1>
          <p className="text-lg text-slate-500">
            {info.description}
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">
            Instructions
          </h2>
          <p className="text-lg text-slate-600 whitespace-pre-line text-left leading-relaxed">
            {getInstructions(testType)}
          </p>
        </div>

        {/* Durée estimée */}
        <p className="text-slate-500 mb-8">
          Durée estimée : <span className="font-medium">{info.duration}</span>
        </p>

        {/* Bouton démarrer */}
        <Button
          size="xl"
          onClick={onStart}
          leftIcon={<Play size={24} />}
          className="px-12 py-4 text-xl"
        >
          Commencer
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// Écran de transition
// ============================================================================

interface TransitionScreenProps {
  isLastTest: boolean;
  onContinue: () => void;
}

const TransitionScreen: React.FC<TransitionScreenProps> = ({
  isLastTest,
  onContinue,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-indigo-50 flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={48} className="text-emerald-600" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-4">
          Excellent travail !
        </h1>

        <p className="text-lg text-slate-600 mb-8">
          {isLastTest
            ? 'Vous avez terminé tous les tests de cette séance.'
            : 'Prenez une courte pause si nécessaire, puis passez au test suivant.'}
        </p>

        <Button
          size="xl"
          onClick={onContinue}
          rightIcon={<ArrowRight size={24} />}
          className="px-12 py-4 text-xl"
        >
          {isLastTest ? 'Terminer' : 'Test suivant'}
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// Écran de fin
// ============================================================================

interface CompleteScreenProps {
  onReturn: () => void;
}

const CompleteScreen: React.FC<CompleteScreenProps> = ({ onReturn }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex flex-col items-center justify-center p-8 text-white">
      <div className="text-center max-w-md">
        <div className="text-8xl mb-8">🎉</div>

        <h1 className="text-4xl font-bold mb-4">
          Séance Terminée
        </h1>

        <p className="text-xl opacity-90 mb-4">
          Merci pour votre participation !
        </p>

        <p className="text-lg opacity-75 mb-12">
          Veuillez appeler le praticien pour la suite.
        </p>

        <div className="bg-white/20 rounded-xl p-6 backdrop-blur-sm">
          <p className="text-sm opacity-75">
            Le praticien pourra consulter vos résultats et générer un rapport détaillé.
          </p>
        </div>

        <Button
          variant="secondary"
          size="lg"
          onClick={onReturn}
          leftIcon={<Home size={20} />}
          className="mt-8 bg-white text-indigo-600 hover:bg-indigo-50"
        >
          Retour à l'accueil praticien
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// Écran sans session
// ============================================================================

interface NoSessionScreenProps {
  onReturn: () => void;
}

const NoSessionScreen: React.FC<NoSessionScreenProps> = ({ onReturn }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={48} className="text-amber-600" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-4">
          Aucune séance active
        </h1>

        <p className="text-lg text-slate-600 mb-8">
          Veuillez demander au praticien de créer une séance de tests.
        </p>

        <Button
          size="lg"
          onClick={onReturn}
          leftIcon={<Home size={20} />}
        >
          Retour à l'accueil
        </Button>
      </div>
    </div>
  );
};

// ============================================================================
// Composant Principal
// ============================================================================

const KioskWrapper: React.FC = () => {
  const navigate = useNavigate();
  const { currentSession, advanceSession, closeSession } = useApp();

  const [phase, setPhase] = useState<KioskPhase>(
    currentSession ? 'INSTRUCTIONS' : 'NO_SESSION'
  );

  // Test actuel
  const currentTest = useMemo(() => {
    if (!currentSession) return null;
    return currentSession.tests[currentSession.currentTestIndex];
  }, [currentSession]);

  // Nombre total de tests
  const totalTests = currentSession?.tests.length || 0;
  const currentTestNumber = (currentSession?.currentTestIndex || 0) + 1;

  // Vérifier si c'est le dernier test
  const isLastTest = useMemo(() => {
    if (!currentSession) return false;
    return currentSession.currentTestIndex >= currentSession.tests.length - 1;
  }, [currentSession]);

  // Démarrer le test
  const handleStartTest = useCallback(() => {
    setPhase('TEST');
  }, []);

  // Test terminé
  const handleTestComplete = useCallback(
    (metrics: TestMetrics) => {
      advanceSession(metrics);
      setPhase('TRANSITION');
    },
    [advanceSession]
  );

  // Continuer vers le test suivant ou terminer
  const handleContinue = useCallback(() => {
    if (isLastTest) {
      closeSession();
      setPhase('COMPLETE');
    } else {
      setPhase('INSTRUCTIONS');
    }
  }, [isLastTest, closeSession]);

  // Retour à l'accueil
  const handleReturn = useCallback(() => {
    navigate('/');
  }, [navigate]);

  // Rendre le composant de test approprié
  const renderTest = () => {
    if (!currentTest) return null;

    const props = {
      config: currentTest.config,
      onComplete: handleTestComplete,
    };

    switch (currentTest.type) {
      case TestType.STROOP:
        return <StroopTest {...props} />;
      case TestType.TMT_A:
      case TestType.TMT_B:
        return <TrailMakingTest {...props} />;
      case TestType.DIGIT_SPAN_FORWARD:
      case TestType.DIGIT_SPAN_BACKWARD:
        return <DigitSpanTest {...props} />;
      default:
        return (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl text-slate-600 mb-4">
                Ce test n'est pas encore implémenté.
              </p>
              <Button onClick={() => handleTestComplete({
                completionTimeMs: 0,
                errors: 0,
                correctResponses: 0,
                totalResponses: 0,
                reactionTimes: [],
              })}>
                Passer ce test
              </Button>
            </div>
          </div>
        );
    }
  };

  // Rendu selon la phase
  switch (phase) {
    case 'NO_SESSION':
      return <NoSessionScreen onReturn={handleReturn} />;

    case 'INSTRUCTIONS':
      if (!currentTest) {
        return <NoSessionScreen onReturn={handleReturn} />;
      }
      return (
        <InstructionScreen
          testType={currentTest.type}
          testNumber={currentTestNumber}
          totalTests={totalTests}
          onStart={handleStartTest}
        />
      );

    case 'TEST':
      return (
        <div className="min-h-screen bg-white">
          {renderTest()}
        </div>
      );

    case 'TRANSITION':
      return (
        <TransitionScreen
          isLastTest={isLastTest}
          onContinue={handleContinue}
        />
      );

    case 'COMPLETE':
      return <CompleteScreen onReturn={handleReturn} />;

    default:
      return <NoSessionScreen onReturn={handleReturn} />;
  }
};

export default KioskWrapper;
