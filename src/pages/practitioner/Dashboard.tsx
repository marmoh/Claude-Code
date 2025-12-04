// ============================================================================
// NeuroMetric - Dashboard (Tableau de Bord)
// Vue principale du praticien
// ============================================================================

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  ClipboardCheck,
  TrendingUp,
  Plus,
  Search,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Card, CardHeader, Modal, ModalFooter, Input, Select } from '../../components/ui';
import {
  Patient,
  EducationLevel,
  Gender,
  EDUCATION_LABELS,
  GENDER_LABELS,
} from '../../types';

// ============================================================================
// Composant Statistique
// ============================================================================

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, color }) => (
  <Card className="flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      {trend && <p className="text-xs text-emerald-600">{trend}</p>}
    </div>
  </Card>
);

// ============================================================================
// Composant Principal
// ============================================================================

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { patients, sessions, addPatient, setCurrentPatient } = useApp();

  // État local
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newPatient, setNewPatient] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    gender: 'M' as Gender,
    educationLevel: EducationLevel.HIGH_SCHOOL,
    diagnosis: '',
  });

  // Statistiques
  const stats = useMemo(() => {
    const closedSessions = sessions.filter((s) => s.status === 'CLOSED');
    const thisMonth = new Date();
    thisMonth.setDate(1);

    const sessionsThisMonth = closedSessions.filter(
      (s) => new Date(s.date) >= thisMonth
    ).length;

    return {
      totalPatients: patients.length,
      totalSessions: closedSessions.length,
      sessionsThisMonth,
      averageTestsPerSession:
        closedSessions.length > 0
          ? (
              closedSessions.reduce((acc, s) => acc + s.tests.length, 0) /
              closedSessions.length
            ).toFixed(1)
          : '0',
    };
  }, [patients, sessions]);

  // Filtrage des patients
  const filteredPatients = useMemo(() => {
    if (!searchQuery.trim()) return patients;

    const query = searchQuery.toLowerCase();
    return patients.filter(
      (p) =>
        p.firstName.toLowerCase().includes(query) ||
        p.lastName.toLowerCase().includes(query) ||
        p.diagnosis?.toLowerCase().includes(query)
    );
  }, [patients, searchQuery]);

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

  // Récupérer la dernière session d'un patient
  const getLastSession = (patientId: string) => {
    return sessions
      .filter((s) => s.patientId === patientId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  };

  // Créer un nouveau patient
  const handleCreatePatient = () => {
    if (!newPatient.firstName || !newPatient.lastName || !newPatient.dob) {
      return;
    }

    addPatient(newPatient);
    setIsModalOpen(false);
    setNewPatient({
      firstName: '',
      lastName: '',
      dob: '',
      gender: 'M',
      educationLevel: EducationLevel.HIGH_SCHOOL,
      diagnosis: '',
    });
  };

  // Naviguer vers le profil patient
  const handlePatientClick = (patient: Patient) => {
    setCurrentPatient(patient);
    navigate(`/patient/${patient.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Tableau de Bord</h1>
        <p className="text-slate-500 mt-1">
          Vue d'ensemble de votre activité clinique
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Patients"
          value={stats.totalPatients}
          icon={<Users size={24} className="text-white" />}
          color="bg-indigo-600"
        />
        <StatCard
          title="Bilans réalisés"
          value={stats.totalSessions}
          icon={<ClipboardCheck size={24} className="text-white" />}
          color="bg-emerald-600"
        />
        <StatCard
          title="Ce mois-ci"
          value={stats.sessionsThisMonth}
          icon={<Calendar size={24} className="text-white" />}
          trend="+12% vs mois dernier"
          color="bg-amber-500"
        />
        <StatCard
          title="Tests par bilan"
          value={stats.averageTestsPerSession}
          icon={<TrendingUp size={24} className="text-white" />}
          color="bg-sky-600"
        />
      </div>

      {/* Liste des patients */}
      <Card padding="none">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <CardHeader
              title="Patients"
              subtitle={`${patients.length} patient${patients.length > 1 ? 's' : ''} enregistré${patients.length > 1 ? 's' : ''}`}
            />
            <Button
              onClick={() => setIsModalOpen(true)}
              leftIcon={<Plus size={18} />}
            >
              Nouveau Patient
            </Button>
          </div>

          {/* Barre de recherche */}
          <div className="mt-4">
            <Input
              placeholder="Rechercher un patient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={18} />}
            />
          </div>
        </div>

        {/* Tableau */}
        {filteredPatients.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Âge
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Diagnostic
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Dernier bilan
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => {
                  const lastSession = getLastSession(patient.id);
                  return (
                    <tr
                      key={patient.id}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => handlePatientClick(patient)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-semibold">
                              {patient.firstName[0]}
                              {patient.lastName[0]}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">
                              {patient.lastName} {patient.firstName}
                            </p>
                            <p className="text-sm text-slate-500">
                              {GENDER_LABELS[patient.gender]}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {calculateAge(patient.dob)} ans
                      </td>
                      <td className="px-6 py-4">
                        {patient.diagnosis ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                            {patient.diagnosis}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {lastSession ? (
                          new Date(lastSession.date).toLocaleDateString('fr-FR')
                        ) : (
                          <span className="text-slate-400">Aucun</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm">
                          <ChevronRight size={18} />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Users size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">
              {searchQuery
                ? 'Aucun patient ne correspond à votre recherche'
                : 'Aucun patient enregistré'}
            </p>
            {!searchQuery && (
              <Button
                className="mt-4"
                onClick={() => setIsModalOpen(true)}
                leftIcon={<Plus size={18} />}
              >
                Ajouter un patient
              </Button>
            )}
          </div>
        )}
      </Card>

      {/* Modal Nouveau Patient */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Nouveau Patient"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Prénom"
              value={newPatient.firstName}
              onChange={(e) =>
                setNewPatient({ ...newPatient, firstName: e.target.value })
              }
              placeholder="Prénom du patient"
            />
            <Input
              label="Nom"
              value={newPatient.lastName}
              onChange={(e) =>
                setNewPatient({ ...newPatient, lastName: e.target.value })
              }
              placeholder="Nom de famille"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date de naissance"
              type="date"
              value={newPatient.dob}
              onChange={(e) =>
                setNewPatient({ ...newPatient, dob: e.target.value })
              }
            />
            <Select
              label="Genre"
              value={newPatient.gender}
              onChange={(e) =>
                setNewPatient({ ...newPatient, gender: e.target.value as Gender })
              }
              options={Object.entries(GENDER_LABELS).map(([value, label]) => ({
                value,
                label,
              }))}
            />
          </div>

          <Select
            label="Niveau d'études"
            value={newPatient.educationLevel}
            onChange={(e) =>
              setNewPatient({
                ...newPatient,
                educationLevel: e.target.value as EducationLevel,
              })
            }
            options={Object.entries(EDUCATION_LABELS).map(([value, label]) => ({
              value,
              label,
            }))}
          />

          <Input
            label="Diagnostic / Motif de consultation"
            value={newPatient.diagnosis}
            onChange={(e) =>
              setNewPatient({ ...newPatient, diagnosis: e.target.value })
            }
            placeholder="Ex: Plainte mnésique, Suivi post-AVC..."
            hint="Optionnel"
          />
        </div>

        <ModalFooter>
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            Annuler
          </Button>
          <Button
            onClick={handleCreatePatient}
            disabled={
              !newPatient.firstName || !newPatient.lastName || !newPatient.dob
            }
          >
            Créer le patient
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default Dashboard;
