// ============================================================================
// NeuroMetric - Test de Stroop
// Évalue les capacités d'inhibition cognitive
// ============================================================================

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TestComponentProps, TestMetrics } from '../../types';

// Configuration des couleurs
const COLORS = [
  { name: 'ROUGE', value: '#ef4444', french: 'Rouge' },
  { name: 'BLEU', value: '#3b82f6', french: 'Bleu' },
  { name: 'VERT', value: '#22c55e', french: 'Vert' },
  { name: 'JAUNE', value: '#eab308', french: 'Jaune' },
];

interface StroopTrial {
  word: string;
  inkColor: { name: string; value: string; french: string };
  correctAnswer: string;
}

const StroopTest: React.FC<TestComponentProps> = ({ config, onComplete }) => {
  const [currentTrial, setCurrentTrial] = useState(0);
  const [trials, setTrials] = useState<StroopTrial[]>([]);
  const [errors, setErrors] = useState(0);
  const [correctResponses, setCorrectResponses] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [trialStartTime, setTrialStartTime] = useState<number>(0);
  const [isReady, setIsReady] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const startTimeRef = useRef<number>(0);

  const totalTrials = config.iterations || 20;

  // Générer les essais
  const generateTrials = useCallback(() => {
    const generatedTrials: StroopTrial[] = [];

    for (let i = 0; i < totalTrials; i++) {
      // Choisir un mot (nom de couleur)
      const wordColorIndex = Math.floor(Math.random() * COLORS.length);
      const word = COLORS[wordColorIndex].name;

      // Choisir une encre différente (condition incongruente majoritaire)
      let inkColorIndex: number;
      if (Math.random() < 0.7) {
        // 70% incongruent
        do {
          inkColorIndex = Math.floor(Math.random() * COLORS.length);
        } while (inkColorIndex === wordColorIndex);
      } else {
        // 30% congruent
        inkColorIndex = wordColorIndex;
      }

      generatedTrials.push({
        word,
        inkColor: COLORS[inkColorIndex],
        correctAnswer: COLORS[inkColorIndex].name,
      });
    }

    return generatedTrials;
  }, [totalTrials]);

  // Initialisation
  useEffect(() => {
    const newTrials = generateTrials();
    setTrials(newTrials);
    startTimeRef.current = Date.now();
    setIsReady(true);
    setTrialStartTime(Date.now());
  }, [generateTrials]);

  // Gestion de la réponse
  const handleResponse = useCallback((selectedColor: string) => {
    if (!isReady || feedback !== null) return;

    const reactionTime = Date.now() - trialStartTime;
    const isCorrect = selectedColor === trials[currentTrial].correctAnswer;

    // Mise à jour des statistiques
    setReactionTimes(prev => [...prev, reactionTime]);

    if (isCorrect) {
      setCorrectResponses(prev => prev + 1);
      setFeedback('correct');
    } else {
      setErrors(prev => prev + 1);
      setFeedback('incorrect');
    }

    // Passer à l'essai suivant après un délai
    setTimeout(() => {
      setFeedback(null);

      if (currentTrial + 1 >= totalTrials) {
        // Fin du test
        const metrics: TestMetrics = {
          completionTimeMs: Date.now() - startTimeRef.current,
          errors: errors + (isCorrect ? 0 : 1),
          correctResponses: correctResponses + (isCorrect ? 1 : 0),
          totalResponses: totalTrials,
          reactionTimes: [...reactionTimes, reactionTime],
          score: Math.round(((correctResponses + (isCorrect ? 1 : 0)) / totalTrials) * 100),
        };
        onComplete(metrics);
      } else {
        setCurrentTrial(prev => prev + 1);
        setTrialStartTime(Date.now());
      }
    }, 500);
  }, [
    isReady,
    feedback,
    trialStartTime,
    trials,
    currentTrial,
    totalTrials,
    errors,
    correctResponses,
    reactionTimes,
    onComplete,
  ]);

  if (!isReady || trials.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-xl text-slate-600">
          Préparation du test...
        </div>
      </div>
    );
  }

  const currentStimulus = trials[currentTrial];

  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
      {/* Progression */}
      <div className="absolute top-4 left-4 right-4">
        <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
          <span>Essai {currentTrial + 1} / {totalTrials}</span>
          <span>Erreurs : {errors}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentTrial + 1) / totalTrials) * 100}%` }}
          />
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center mb-8 mt-16">
        <p className="text-lg text-slate-600 font-medium">
          Cliquez sur la <span className="font-bold">couleur de l'encre</span>, pas sur le mot lu.
        </p>
      </div>

      {/* Stimulus */}
      <div
        className={`
          text-7xl font-bold mb-12 select-none transition-all duration-200
          ${feedback === 'correct' ? 'scale-110' : ''}
          ${feedback === 'incorrect' ? 'animate-shake' : ''}
        `}
        style={{ color: currentStimulus.inkColor.value }}
      >
        {currentStimulus.word}
      </div>

      {/* Feedback visuel */}
      {feedback && (
        <div
          className={`
            absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
            text-6xl font-bold pointer-events-none
            ${feedback === 'correct' ? 'text-emerald-500' : 'text-red-500'}
          `}
          style={{ opacity: 0.3 }}
        >
          {feedback === 'correct' ? '✓' : '✗'}
        </div>
      )}

      {/* Boutons de réponse */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {COLORS.map((color) => (
          <button
            key={color.name}
            onClick={() => handleResponse(color.name)}
            disabled={feedback !== null}
            className={`
              py-6 px-8 rounded-xl text-white text-xl font-bold
              transform transition-all duration-150
              hover:scale-105 active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed
              shadow-lg hover:shadow-xl
            `}
            style={{ backgroundColor: color.value }}
          >
            {color.french}
          </button>
        ))}
      </div>

      {/* Score en temps réel */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-center">
        <div className="bg-white rounded-lg shadow px-4 py-2 text-sm text-slate-600">
          Score actuel : {correctResponses} / {currentTrial} ({currentTrial > 0 ? Math.round((correctResponses / currentTrial) * 100) : 0}%)
        </div>
      </div>
    </div>
  );
};

export default StroopTest;
