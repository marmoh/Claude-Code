// ============================================================================
// NeuroMetric - Profil Patient
// Dossier complet avec constructeur de batterie et génération de rapport
// ============================================================================

import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Play,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Sparkles,
  Save,
  GripVertical,
  Settings,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Button, Card, CardHeader, Badge, Modal, ModalFooter } from '../../components/ui';
import {
  TestType,
  TestConfig,
  TestCategory,
  TEST_INFO,
  TEST_CATEGORIES,
  EDUCATION_LABELS,
  GENDER_LABELS,
  COGNITIVE_DOMAIN_LABELS,
  PlannedTest,
} from '../../types';
import { generateDemoReport } from '../../services/geminiService';

// ============================================================================
// Types locaux
// ============================================================================

interface BatteryTest {
  id: string;
  type: TestType;
  config: TestConfig;
}

// ============================================================================
// Composant Principal
// ============================================================================

const PatientProfile: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const {
    patients,
    sessions,
    getPatient,
    getPatientSessions,
    createSessionBattery,
    setCurrentPatient,
    setCurrentSession,
    updateSessionReport,
  } = useApp();

  // État local
  const [battery, setBattery] = useState<BatteryTest[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [configTest, setConfigTest] = useState<BatteryTest | null>(null);

  // Récupérer le patient
  const patient = useMemo(() => {
    return patientId ? getPatient(patientId) : undefined;
  }, [patientId, getPatient, patients]);

  // Récupérer les sessions du patient
  const patientSessions = useMemo(() => {
    return patientId ? getPatientSessions(patientId) : [];
  }, [patientId, getPatientSessions, sessions]);

  // Mettre à jour le patient courant
  useEffect(() => {
    if (patient) {
      setCurrentPatient(patient);
    }
  }, [patient, setCurrentPatient]);

  // Calculer l'âge
  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Calculer les scores par domaine cognitif (pour le graphique radar)
  const cognitiveScores = useMemo(() => {
    const domains = {
      attention: { total: 0, count: 0 },
      memory: { total: 0, count: 0 },
      executive: { total: 0, count: 0 },
      language: { total: 0, count: 0 },
      visuospatial: { total: 0, count: 0 },
      processing_speed: { total: 0, count: 0 },
    };

    patientSessions.forEach((session) => {
      session.tests.forEach((test) => {
        if (test.status === 'COMPLETED' && test.metrics?.score) {
          const category = TEST_CATEGORIES[test.type];
          switch (category) {
            case TestCategory.ATTENTION:
              domains.attention.total += test.metrics.score;
              domains.attention.count++;
              domains.processing_speed.total += test.metrics.score;
              domains.processing_speed.count++;
              break;
            case TestCategory.MEMORY:
              domains.memory.total += test.metrics.score;
              domains.memory.count++;
              break;
            case TestCategory.EXECUTIVE:
              domains.executive.total += test.metrics.score;
              domains.executive.count++;
              break;
            case TestCategory.SCREENING:
              // Les tests de dépistage contribuent à plusieurs domaines
              Object.keys(domains).forEach((key) => {
                const domainKey = key as keyof typeof domains;
                domains[domainKey].total += test.metrics!.score! * 0.5;
                domains[domainKey].count += 0.5;
              });
              break;
          }
        }
      });
    });

    return Object.entries(domains).map(([key, value]) => ({
      domain: COGNITIVE_DOMAIN_LABELS[key as keyof typeof COGNITIVE_DOMAIN_LABELS],
      score: value.count > 0 ? Math.round(value.total / value.count) : 50,
      fullMark: 100,
    }));
  }, [patientSessions]);

  // Bibliothèque de tests par catégorie
  const testLibrary = useMemo(() => {
    const categories: Record<string, { label: string; tests: TestType[] }> = {
      [TestCategory.ATTENTION]: {
        label: 'Attention',
        tests: [TestType.TMT_A, TestType.D2_R],
      },
      [TestCategory.MEMORY]: {
        label: 'Mémoire',
        tests: [TestType.DIGIT_SPAN_FORWARD, TestType.DIGIT_SPAN_BACKWARD, TestType.RL_RI_16],
      },
      [TestCategory.EXECUTIVE]: {
        label: 'Fonctions Exécutives',
        tests: [TestType.STROOP, TestType.TMT_B],
      },
      [TestCategory.SCREENING]: {
        label: 'Dépistage',
        tests: [TestType.MOCA, TestType.MMSE],
      },
    };
    return categories;
  }, []);

  // Ajouter un test à la batterie
  const addTestToBattery = (type: TestType) => {
    const newTest: BatteryTest = {
      id: `battery-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      config: {
        iterations: TEST_INFO[type].category === TestCategory.SCREENING ? 1 : 20,
      },
    };
    setBattery([...battery, newTest]);
  };

  // Supprimer un test de la batterie
  const removeTestFromBattery = (id: string) => {
    setBattery(battery.filter((t) => t.id !== id));
  };

  // Configurer un test
  const openConfigModal = (test: BatteryTest) => {
    setConfigTest(test);
    setConfigModalOpen(true);
  };

  const saveTestConfig = (config: TestConfig) => {
    if (configTest) {
      setBattery(
        battery.map((t) =>
          t.id === configTest.id ? { ...t, config } : t
        )
      );
    }
    setConfigModalOpen(false);
    setConfigTest(null);
  };

  // Lancer la séance
  const handleStartSession = () => {
    if (!patient || battery.length === 0) return;

    const session = createSessionBattery(
      patient.id,
      battery.map((t) => ({ type: t.type, config: t.config }))
    );

    setCurrentSession(session);
    navigate('/kiosk');
  };

  // Générer le rapport
  const handleGenerateReport = async () => {
    if (!patient) return;

    setIsGenerating(true);
    try {
      // Utiliser la génération de démo (sans API)
      const generatedReport = generateDemoReport(patient, patientSessions);
      setReport(generatedReport);

      // Sauvegarder dans la session sélectionnée
      if (selectedSession) {
        updateSessionReport(selectedSession, generatedReport);
      }
    } catch (error) {
      console.error('Erreur lors de la génération:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Sauvegarder le rapport
  const handleSaveReport = () => {
    if (selectedSession && report) {
      updateSessionReport(selectedSession, report);
    }
  };

  // Afficher le statut d'un test
  const getTestStatusIcon = (test: PlannedTest) => {
    switch (test.status) {
      case 'COMPLETED':
        return <CheckCircle size={16} className="text-emerald-500" />;
      case 'SKIPPED':
        return <XCircle size={16} className="text-slate-400" />;
      default:
        return <Clock size={16} className="text-slate-400" />;
    }
  };

  // Patient non trouvé
  if (!patient) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-16">
          <p className="text-slate-500">Patient non trouvé</p>
          <Button className="mt-4" onClick={() => navigate('/')}>
            Retour au tableau de bord
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          leftIcon={<ArrowLeft size={18} />}
          className="mb-4"
        >
          Retour
        </Button>

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-indigo-100 flex items-center justify-center">
              <span className="text-indigo-600 text-2xl font-bold">
                {patient.firstName[0]}
                {patient.lastName[0]}
              </span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {patient.lastName} {patient.firstName}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-slate-500">
                  {calculateAge(patient.dob)} ans • {GENDER_LABELS[patient.gender]}
                </span>
                {patient.diagnosis && (
                  <Badge variant="primary">{patient.diagnosis}</Badge>
                )}
              </div>
              <p className="text-sm text-slate-400 mt-1">
                {EDUCATION_LABELS[patient.educationLevel]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Colonne gauche */}
        <div className="space-y-6">
          {/* Graphique Radar */}
          <Card>
            <CardHeader
              title="Profil Cognitif"
              subtitle="Synthèse des performances par domaine"
            />
            {patientSessions.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={cognitiveScores}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis
                      dataKey="domain"
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                    />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#4f46e5"
                      fill="#4f46e5"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-400">
                Aucune donnée disponible
              </div>
            )}
          </Card>

          {/* Historique des sessions */}
          <Card>
            <CardHeader
              title="Historique des Bilans"
              subtitle={`${patientSessions.length} session${patientSessions.length > 1 ? 's' : ''}`}
            />
            {patientSessions.length > 0 ? (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {patientSessions.map((session) => (
                  <div
                    key={session.id}
                    className={`p-4 rounded-lg border-2 transition-colors cursor-pointer ${
                      selectedSession === session.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                    onClick={() => setSelectedSession(session.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900">
                        {new Date(session.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                      <Badge
                        variant={session.status === 'CLOSED' ? 'success' : 'warning'}
                      >
                        {session.status === 'CLOSED' ? 'Terminé' : 'En cours'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {session.tests.map((test) => (
                        <div
                          key={test.id}
                          className="flex items-center gap-1 text-xs text-slate-500"
                        >
                          {getTestStatusIcon(test)}
                          <span>{TEST_INFO[test.type].name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400">
                Aucun bilan réalisé
              </div>
            )}
          </Card>

          {/* Générateur de rapport */}
          <Card>
            <CardHeader
              title="Rapport Clinique"
              subtitle="Génération automatique via IA"
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleGenerateReport}
                  isLoading={isGenerating}
                  leftIcon={<Sparkles size={16} />}
                  disabled={patientSessions.length === 0}
                >
                  Générer via IA
                </Button>
              }
            />
            <textarea
              value={report}
              onChange={(e) => setReport(e.target.value)}
              placeholder="Le rapport généré apparaîtra ici. Vous pourrez le modifier manuellement."
              className="w-full h-64 p-4 border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono"
            />
            {report && (
              <div className="mt-4 flex justify-end">
                <Button
                  variant="secondary"
                  onClick={handleSaveReport}
                  leftIcon={<Save size={16} />}
                >
                  Sauvegarder
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Colonne droite - Constructeur de Batterie */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Constructeur de Batterie"
              subtitle="Préparez la séance de tests"
            />

            {/* Bibliothèque de tests */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">
                Bibliothèque de tests
              </h4>
              <div className="space-y-4">
                {Object.entries(testLibrary).map(([category, { label, tests }]) => (
                  <div key={category}>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                      {label}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {tests.map((type) => {
                        const info = TEST_INFO[type];
                        const isInBattery = battery.some((t) => t.type === type);
                        return (
                          <button
                            key={type}
                            onClick={() => addTestToBattery(type)}
                            disabled={isInBattery}
                            className={`
                              flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                              transition-all duration-200
                              ${
                                isInBattery
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50'
                              }
                            `}
                          >
                            <Plus size={14} />
                            {info.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Séance en préparation */}
            <div className="border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-slate-700">
                  Séance en préparation
                </h4>
                {battery.length > 0 && (
                  <span className="text-xs text-slate-500">
                    {battery.length} test{battery.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {battery.length > 0 ? (
                <div className="space-y-2 mb-6">
                  {battery.map((test, index) => {
                    const info = TEST_INFO[test.type];
                    return (
                      <div
                        key={test.id}
                        className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"
                      >
                        <GripVertical size={16} className="text-slate-400" />
                        <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">
                            {info.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {info.duration}
                            {test.config.iterations &&
                              ` • ${test.config.iterations} essais`}
                          </p>
                        </div>
                        <button
                          onClick={() => openConfigModal(test)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Settings size={16} />
                        </button>
                        <button
                          onClick={() => removeTestFromBattery(test.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 bg-slate-50 rounded-lg mb-6">
                  <FileText size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">
                    Ajoutez des tests depuis la bibliothèque
                  </p>
                </div>
              )}

              {/* Bouton Lancer */}
              <Button
                fullWidth
                size="lg"
                onClick={handleStartSession}
                disabled={battery.length === 0}
                leftIcon={<Play size={20} />}
              >
                Lancer la Séance
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Modal de configuration */}
      <Modal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        title={`Configurer ${configTest ? TEST_INFO[configTest.type].name : ''}`}
        size="sm"
      >
        {configTest && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Nombre d'essais
              </label>
              <input
                type="number"
                min="5"
                max="50"
                value={configTest.config.iterations || 20}
                onChange={(e) =>
                  setConfigTest({
                    ...configTest,
                    config: {
                      ...configTest.config,
                      iterations: parseInt(e.target.value) || 20,
                    },
                  })
                }
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}
        <ModalFooter>
          <Button variant="secondary" onClick={() => setConfigModalOpen(false)}>
            Annuler
          </Button>
          <Button
            onClick={() => configTest && saveTestConfig(configTest.config)}
          >
            Enregistrer
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default PatientProfile;
