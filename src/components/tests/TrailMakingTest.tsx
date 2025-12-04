// ============================================================================
// NeuroMetric - Trail Making Test (TMT-A)
// Évalue la vitesse de traitement et l'attention visuelle
// ============================================================================

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TestComponentProps, TestMetrics } from '../../types';

interface Circle {
  id: number;
  x: number;
  y: number;
  label: string;
}

const TrailMakingTest: React.FC<TestComponentProps> = ({ config, onComplete }) => {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [currentTarget, setCurrentTarget] = useState(1);
  const [clickedCircles, setClickedCircles] = useState<number[]>([]);
  const [errors, setErrors] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [lastClickTime, setLastClickTime] = useState<number>(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const startTimeRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalCircles = config.iterations || 8;

  // Générer les positions des cercles de manière aléatoire mais espacée
  const generateCircles = useCallback(() => {
    const generatedCircles: Circle[] = [];
    const padding = 80;
    const minDistance = 100;
    const containerWidth = 700;
    const containerHeight = 500;

    for (let i = 1; i <= totalCircles; i++) {
      let attempts = 0;
      let validPosition = false;
      let x = 0, y = 0;

      while (!validPosition && attempts < 100) {
        x = padding + Math.random() * (containerWidth - padding * 2);
        y = padding + Math.random() * (containerHeight - padding * 2);

        // Vérifier la distance avec les autres cercles
        validPosition = generatedCircles.every((circle) => {
          const distance = Math.sqrt(
            Math.pow(circle.x - x, 2) + Math.pow(circle.y - y, 2)
          );
          return distance >= minDistance;
        });

        attempts++;
      }

      generatedCircles.push({
        id: i,
        x,
        y,
        label: i.toString(),
      });
    }

    return generatedCircles;
  }, [totalCircles]);

  // Initialisation
  useEffect(() => {
    const newCircles = generateCircles();
    setCircles(newCircles);
    startTimeRef.current = Date.now();
    setLastClickTime(Date.now());
  }, [generateCircles]);

  // Gestion du clic sur un cercle
  const handleCircleClick = useCallback((circleId: number) => {
    if (isComplete) return;

    const now = Date.now();
    const reactionTime = now - lastClickTime;

    if (circleId === currentTarget) {
      // Réponse correcte
      setReactionTimes((prev) => [...prev, reactionTime]);
      setClickedCircles((prev) => [...prev, circleId]);
      setLastClickTime(now);

      if (currentTarget === totalCircles) {
        // Test terminé
        setIsComplete(true);
        const metrics: TestMetrics = {
          completionTimeMs: now - startTimeRef.current,
          errors,
          correctResponses: totalCircles,
          totalResponses: totalCircles,
          reactionTimes: [...reactionTimes, reactionTime],
          score: Math.max(0, 100 - errors * 5 - Math.floor((now - startTimeRef.current) / 1000)),
        };
        onComplete(metrics);
      } else {
        setCurrentTarget((prev) => prev + 1);
      }
    } else {
      // Erreur
      setErrors((prev) => prev + 1);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  }, [currentTarget, totalCircles, isComplete, lastClickTime, errors, reactionTimes, onComplete]);

  // Dessiner les lignes entre les cercles cliqués
  const renderLines = () => {
    if (clickedCircles.length < 2) return null;

    const lines = [];
    for (let i = 1; i < clickedCircles.length; i++) {
      const fromCircle = circles.find((c) => c.id === clickedCircles[i - 1]);
      const toCircle = circles.find((c) => c.id === clickedCircles[i]);

      if (fromCircle && toCircle) {
        lines.push(
          <line
            key={`line-${i}`}
            x1={fromCircle.x}
            y1={fromCircle.y}
            x2={toCircle.x}
            y2={toCircle.y}
            stroke="#4f46e5"
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      }
    }

    return lines;
  };

  if (circles.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-xl text-slate-600">
          Préparation du test...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
      {/* Progression */}
      <div className="absolute top-4 left-4 right-4">
        <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
          <span>Prochain : {currentTarget} / {totalCircles}</span>
          <span>Erreurs : {errors}</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentTarget - 1) / totalCircles) * 100}%` }}
          />
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center mb-4 mt-12">
        <p className="text-lg text-slate-600 font-medium">
          Cliquez sur les cercles dans l'ordre croissant : <span className="font-bold">1, 2, 3...</span>
        </p>
      </div>

      {/* Zone de test */}
      <div
        ref={containerRef}
        className={`
          relative bg-white rounded-2xl shadow-lg border-2 border-slate-200
          ${isShaking ? 'animate-shake' : ''}
        `}
        style={{ width: 700, height: 500 }}
      >
        {/* SVG pour les lignes */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {renderLines()}
        </svg>

        {/* Cercles */}
        {circles.map((circle) => {
          const isClicked = clickedCircles.includes(circle.id);
          const isCurrent = circle.id === currentTarget;

          return (
            <button
              key={circle.id}
              onClick={() => handleCircleClick(circle.id)}
              disabled={isClicked || isComplete}
              className={`
                absolute w-14 h-14 rounded-full
                flex items-center justify-center
                text-xl font-bold
                transform -translate-x-1/2 -translate-y-1/2
                transition-all duration-200
                ${
                  isClicked
                    ? 'bg-indigo-600 text-white border-4 border-indigo-700'
                    : isCurrent
                    ? 'bg-white text-indigo-600 border-4 border-indigo-400 shadow-lg hover:shadow-xl hover:scale-110'
                    : 'bg-white text-slate-700 border-2 border-slate-300 hover:border-indigo-400 hover:shadow-md hover:scale-105'
                }
                ${isClicked ? 'cursor-default' : 'cursor-pointer'}
              `}
              style={{
                left: circle.x,
                top: circle.y,
              }}
            >
              {circle.label}
            </button>
          );
        })}
      </div>

      {/* Chronomètre */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-center">
        <div className="bg-white rounded-lg shadow px-4 py-2 text-sm text-slate-600">
          <Timer startTime={startTimeRef.current} isComplete={isComplete} />
        </div>
      </div>
    </div>
  );
};

// Composant Timer
const Timer: React.FC<{ startTime: number; isComplete: boolean }> = ({
  startTime,
  isComplete,
}) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (isComplete) return;

    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, isComplete]);

  const seconds = Math.floor(elapsed / 1000);
  const milliseconds = Math.floor((elapsed % 1000) / 10);

  return (
    <span className="font-mono">
      Temps : {seconds}.{milliseconds.toString().padStart(2, '0')}s
    </span>
  );
};

export default TrailMakingTest;
