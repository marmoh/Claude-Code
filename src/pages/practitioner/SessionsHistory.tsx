// ============================================================================
// NeuroMetric - Historique des Sessions
// Vue de toutes les sessions de tests
// ============================================================================

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, XCircle, ChevronRight, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Card, CardHeader, Badge, Input } from '../../components/ui';
import { TEST_INFO } from '../../types';

const SessionsHistory: React.FC = () => {
  const navigate = useNavigate();
  const { sessions, patients } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  // Récupérer le nom du patient
  const getPatientName = (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId);
    return patient ? `${patient.lastName} ${patient.firstName}` : 'Patient inconnu';
  };

  // Filtrer les sessions
  const filteredSessions = useMemo(() => {
    const sorted = [...sessions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    if (!searchQuery.trim()) return sorted;

    const query = searchQuery.toLowerCase();
    return sorted.filter((session) => {
      const patientName = getPatientName(session.patientId).toLowerCase();
      return patientName.includes(query);
    });
  }, [sessions, searchQuery, patients]);

  // Statistiques par test
  const getSessionStats = (session: typeof sessions[0]) => {
    const completed = session.tests.filter((t) => t.status === 'COMPLETED').length;
    const total = session.tests.length;
    return { completed, total };
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Historique des Sessions</h1>
        <p className="text-slate-500 mt-1">
          {sessions.length} session{sessions.length > 1 ? 's' : ''} enregistrée{sessions.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Recherche */}
      <Card className="mb-6">
        <Input
          placeholder="Rechercher par nom de patient..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search size={18} />}
        />
      </Card>

      {/* Liste des sessions */}
      {filteredSessions.length > 0 ? (
        <div className="space-y-4">
          {filteredSessions.map((session) => {
            const stats = getSessionStats(session);
            const patientName = getPatientName(session.patientId);

            return (
              <Card
                key={session.id}
                hover
                className="cursor-pointer"
                onClick={() => navigate(`/patient/${session.patientId}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Icône date */}
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <Calendar size={24} className="text-indigo-600" />
                    </div>

                    {/* Infos session */}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {patientName}
                        </h3>
                        <Badge
                          variant={session.status === 'CLOSED' ? 'success' : 'warning'}
                          size="sm"
                        >
                          {session.status === 'CLOSED' ? 'Terminé' : 'En cours'}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500">
                        {new Date(session.date).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {/* Tests */}
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-slate-600">
                        {session.status === 'CLOSED' ? (
                          <CheckCircle size={16} className="text-emerald-500" />
                        ) : (
                          <Clock size={16} className="text-amber-500" />
                        )}
                        <span className="text-sm">
                          {stats.completed}/{stats.total} test{stats.total > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="flex gap-1 mt-1 justify-end">
                        {session.tests.map((test) => (
                          <span
                            key={test.id}
                            className={`w-2 h-2 rounded-full ${
                              test.status === 'COMPLETED'
                                ? 'bg-emerald-500'
                                : test.status === 'SKIPPED'
                                ? 'bg-slate-300'
                                : 'bg-amber-500'
                            }`}
                            title={TEST_INFO[test.type].name}
                          />
                        ))}
                      </div>
                    </div>

                    <ChevronRight size={20} className="text-slate-400" />
                  </div>
                </div>

                {/* Liste des tests */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap gap-2">
                    {session.tests.map((test) => (
                      <div
                        key={test.id}
                        className={`
                          flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs
                          ${
                            test.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700'
                              : test.status === 'SKIPPED'
                              ? 'bg-slate-100 text-slate-500'
                              : 'bg-amber-50 text-amber-700'
                          }
                        `}
                      >
                        {test.status === 'COMPLETED' ? (
                          <CheckCircle size={12} />
                        ) : test.status === 'SKIPPED' ? (
                          <XCircle size={12} />
                        ) : (
                          <Clock size={12} />
                        )}
                        {TEST_INFO[test.type].name}
                        {test.metrics?.score && (
                          <span className="font-medium ml-1">
                            ({test.metrics.score}%)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="py-12 text-center">
            <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">
              {searchQuery
                ? 'Aucune session ne correspond à votre recherche'
                : 'Aucune session enregistrée'}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default SessionsHistory;
