// ============================================================================
// NeuroMetric - Test d'Empan de Chiffres (Digit Span)
// Évalue la mémoire de travail
// ============================================================================

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TestComponentProps, TestMetrics } from '../../types';
import { Delete, RotateCcw } from 'lucide-react';

type TestPhase = 'READY' | 'SHOWING' | 'INPUT' | 'FEEDBACK' | 'COMPLETE';

const DigitSpanTest: React.FC<TestComponentProps> = ({ config, onComplete }) => {
  const [phase, setPhase] = useState<TestPhase>('READY');
  const [currentSequence, setCurrentSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [currentDigitIndex, setCurrentDigitIndex] = useState(0);
  const [spanLength, setSpanLength] = useState(3); // Commence à 3 chiffres
  const [trial, setTrial] = useState(1);
  const [consecutiveErrors, setConsecutiveErrors] = useState(0);
  const [maxSpan, setMaxSpan] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalTrials, setTotalTrials] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [inputStartTime, setInputStartTime] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const maxSpanLength = config.iterations || 9;
  const maxTrialsPerSpan = 2;

  // Générer une nouvelle séquence
  const generateSequence = useCallback((length: number): number[] => {
    const sequence: number[] = [];
    for (let i = 0; i < length; i++) {
      let digit: number;
      do {
        digit = Math.floor(Math.random() * 9) + 1; // 1-9
      } while (sequence.length > 0 && sequence[sequence.length - 1] === digit);
      sequence.push(digit);
    }
    return sequence;
  }, []);

  // Démarrer un nouvel essai
  const startTrial = useCallback(() => {
    const newSequence = generateSequence(spanLength);
    setCurrentSequence(newSequence);
    setUserInput([]);
    setCurrentDigitIndex(0);
    setPhase('SHOWING');
  }, [generateSequence, spanLength]);

  // Afficher les chiffres un par un
  useEffect(() => {
    if (phase !== 'SHOWING') return;

    const interval = setInterval(() => {
      setCurrentDigitIndex((prev) => {
        if (prev >= currentSequence.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setPhase('INPUT');
            setInputStartTime(Date.now());
          }, 500);
          return prev;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, currentSequence.length]);

  // Vérifier la réponse
  const checkAnswer = useCallback(() => {
    const isCorrect =
      userInput.length === currentSequence.length &&
      userInput.every((digit, index) => digit === currentSequence[index]);

    const reactionTime = Date.now() - inputStartTime;
    setReactionTimes((prev) => [...prev, reactionTime]);
    setTotalTrials((prev) => prev + 1);

    if (isCorrect) {
      setTotalCorrect((prev) => prev + 1);
      setConsecutiveErrors(0);
      setFeedback('correct');

      if (spanLength > maxSpan) {
        setMaxSpan(spanLength);
      }

      // Passer au span suivant après 2 réussites ou 1 réussite
      if (trial >= maxTrialsPerSpan || spanLength >= maxSpanLength) {
        if (spanLength >= maxSpanLength) {
          // Test terminé - span max atteint
          setTimeout(() => finishTest(), 1500);
        } else {
          setSpanLength((prev) => prev + 1);
          setTrial(1);
        }
      } else {
        setTrial((prev) => prev + 1);
      }
    } else {
      setConsecutiveErrors((prev) => prev + 1);
      setFeedback('incorrect');

      if (consecutiveErrors + 1 >= 2) {
        // Fin du test après 2 erreurs consécutives
        setTimeout(() => finishTest(), 1500);
        return;
      }

      setTrial((prev) => prev + 1);
    }

    setPhase('FEEDBACK');
    setTimeout(() => {
      if (phase !== 'COMPLETE') {
        setFeedback(null);
        startTrial();
      }
    }, 1500);
  }, [
    userInput,
    currentSequence,
    inputStartTime,
    trial,
    spanLength,
    maxSpan,
    maxSpanLength,
    consecutiveErrors,
    startTrial,
    phase,
  ]);

  // Terminer le test
  const finishTest = useCallback(() => {
    setPhase('COMPLETE');
    const metrics: TestMetrics = {
      completionTimeMs: Date.now() - startTimeRef.current,
      errors: totalTrials - totalCorrect,
      correctResponses: totalCorrect,
      totalResponses: totalTrials,
      reactionTimes,
      score: maxSpan * 10 + totalCorrect * 5,
      rawData: {
        maxSpan,
        finalSpanLength: spanLength,
      },
    };
    onComplete(metrics);
  }, [totalTrials, totalCorrect, reactionTimes, maxSpan, spanLength, onComplete]);

  // Gérer l'entrée clavier virtuel
  const handleDigitPress = (digit: number) => {
    if (phase !== 'INPUT') return;
    if (userInput.length < currentSequence.length) {
      setUserInput((prev) => [...prev, digit]);
    }
  };

  const handleDelete = () => {
    if (phase !== 'INPUT') return;
    setUserInput((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (phase !== 'INPUT') return;
    setUserInput([]);
  };

  // Phase initiale
  if (phase === 'READY') {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Test d'Empan de Chiffres
          </h2>
          <p className="text-lg text-slate-600 mb-6">
            Des chiffres vont s'afficher un par un.
            <br />
            Mémorisez-les et reproduisez la séquence dans l'ordre.
          </p>
          <button
            onClick={startTrial}
            className="px-8 py-4 bg-indigo-600 text-white text-xl font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg"
          >
            Commencer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
      {/* Progression */}
      <div className="absolute top-4 left-4 right-4">
        <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
          <span>Empan : {spanLength} chiffres</span>
          <span>Essai : {trial}/{maxTrialsPerSpan}</span>
          <span>Max atteint : {maxSpan}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(spanLength / maxSpanLength) * 100}%` }}
          />
        </div>
      </div>

      {/* Zone d'affichage principale */}
      <div className="flex-1 flex flex-col items-center justify-center mt-16">
        {/* Phase d'affichage */}
        {phase === 'SHOWING' && (
          <div className="text-center">
            <p className="text-lg text-slate-500 mb-8">Mémorisez ces chiffres</p>
            <div className="text-9xl font-bold text-indigo-600 animate-pulse-soft">
              {currentSequence[currentDigitIndex]}
            </div>
            <div className="flex justify-center gap-2 mt-8">
              {currentSequence.map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full ${
                    index <= currentDigitIndex ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Phase de saisie */}
        {phase === 'INPUT' && (
          <div className="text-center w-full max-w-md">
            <p className="text-lg text-slate-500 mb-4">
              Reproduisez la séquence ({currentSequence.length} chiffres)
            </p>

            {/* Affichage de la saisie */}
            <div className="flex justify-center gap-3 mb-8">
              {Array.from({ length: currentSequence.length }).map((_, index) => (
                <div
                  key={index}
                  className={`
                    w-14 h-16 rounded-xl border-2 flex items-center justify-center text-3xl font-bold
                    ${
                      userInput[index]
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                        : 'border-slate-300 bg-white text-slate-400'
                    }
                  `}
                >
                  {userInput[index] || '?'}
                </div>
              ))}
            </div>

            {/* Clavier numérique */}
            <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button
                  key={digit}
                  onClick={() => handleDigitPress(digit)}
                  disabled={userInput.length >= currentSequence.length}
                  className="w-16 h-16 rounded-xl bg-white border-2 border-slate-200 text-2xl font-bold text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 transition-all disabled:opacity-50 shadow-sm"
                >
                  {digit}
                </button>
              ))}
              <button
                onClick={handleClear}
                className="w-16 h-16 rounded-xl bg-slate-100 border-2 border-slate-200 text-slate-600 hover:bg-slate-200 transition-all flex items-center justify-center"
              >
                <RotateCcw size={24} />
              </button>
              <button
                onClick={() => handleDigitPress(0)}
                disabled={userInput.length >= currentSequence.length}
                className="w-16 h-16 rounded-xl bg-white border-2 border-slate-200 text-2xl font-bold text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 transition-all disabled:opacity-50 shadow-sm"
              >
                0
              </button>
              <button
                onClick={handleDelete}
                className="w-16 h-16 rounded-xl bg-slate-100 border-2 border-slate-200 text-slate-600 hover:bg-slate-200 transition-all flex items-center justify-center"
              >
                <Delete size={24} />
              </button>
            </div>

            {/* Bouton Valider */}
            <button
              onClick={checkAnswer}
              disabled={userInput.length !== currentSequence.length}
              className="mt-6 px-8 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              Valider
            </button>
          </div>
        )}

        {/* Phase de feedback */}
        {phase === 'FEEDBACK' && (
          <div className="text-center">
            <div
              className={`text-6xl mb-4 ${
                feedback === 'correct' ? 'text-emerald-500' : 'text-red-500'
              }`}
            >
              {feedback === 'correct' ? '✓' : '✗'}
            </div>
            <p className={`text-2xl font-bold ${
              feedback === 'correct' ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {feedback === 'correct' ? 'Correct !' : 'Incorrect'}
            </p>
            {feedback === 'incorrect' && (
              <p className="text-slate-500 mt-2">
                La bonne réponse était : {currentSequence.join(' - ')}
              </p>
            )}
          </div>
        )}

        {/* Phase terminée */}
        {phase === 'COMPLETE' && (
          <div className="text-center">
            <div className="text-6xl mb-4 text-indigo-500">🎉</div>
            <p className="text-2xl font-bold text-slate-900">Test terminé !</p>
            <p className="text-lg text-slate-600 mt-2">
              Empan maximum atteint : <span className="font-bold">{maxSpan}</span> chiffres
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DigitSpanTest;
