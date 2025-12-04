// ============================================================================
// NeuroMetric - Paramètres
// Configuration de l'application
// ============================================================================

import React, { useState } from 'react';
import { Save, Key, User, Bell, Shield } from 'lucide-react';
import { Card, CardHeader, Button, Input } from '../../components/ui';

const Settings: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [practitionerName, setPractitionerName] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    // En production, sauvegarder dans localStorage ou une API
    localStorage.setItem('neurometric_api_key', apiKey);
    localStorage.setItem('neurometric_practitioner', practitionerName);
    localStorage.setItem('neurometric_clinic', clinicName);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Paramètres</h1>
        <p className="text-slate-500 mt-1">
          Configurez votre application NeuroMetric
        </p>
      </div>

      <div className="space-y-6">
        {/* Informations praticien */}
        <Card>
          <CardHeader
            title="Informations Praticien"
            subtitle="Ces informations apparaîtront sur les rapports"
          />
          <div className="space-y-4">
            <Input
              label="Nom du praticien"
              value={practitionerName}
              onChange={(e) => setPractitionerName(e.target.value)}
              placeholder="Dr. Dupont"
              leftIcon={<User size={18} />}
            />
            <Input
              label="Nom du cabinet / Structure"
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              placeholder="Cabinet de Neuropsychologie de Paris"
            />
          </div>
        </Card>

        {/* Configuration API */}
        <Card>
          <CardHeader
            title="Clé API Google Gemini"
            subtitle="Nécessaire pour la génération de rapports par IA"
          />
          <div className="space-y-4">
            <Input
              label="Clé API"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              leftIcon={<Key size={18} />}
              hint="Obtenez votre clé sur console.cloud.google.com"
            />
            <p className="text-sm text-slate-500">
              Cette clé est stockée localement sur votre appareil et n'est jamais partagée.
            </p>
          </div>
        </Card>

        {/* Notifications (placeholder) */}
        <Card>
          <CardHeader
            title="Notifications"
            subtitle="Gérez vos préférences de notifications"
          />
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell size={20} className="text-slate-400" />
                <div>
                  <p className="font-medium text-slate-900">Rappels de session</p>
                  <p className="text-sm text-slate-500">
                    Recevoir un rappel avant les rendez-vous programmés
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                defaultChecked
              />
            </label>
          </div>
        </Card>

        {/* Sécurité (placeholder) */}
        <Card>
          <CardHeader
            title="Sécurité & Confidentialité"
            subtitle="Paramètres de protection des données"
          />
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield size={20} className="text-slate-400" />
                <div>
                  <p className="font-medium text-slate-900">Verrouillage automatique</p>
                  <p className="text-sm text-slate-500">
                    Verrouiller l'application après 5 minutes d'inactivité
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                defaultChecked
              />
            </label>
          </div>
        </Card>

        {/* Bouton Sauvegarder */}
        <div className="flex items-center justify-between">
          <div>
            {isSaved && (
              <span className="text-emerald-600 font-medium">
                ✓ Paramètres sauvegardés
              </span>
            )}
          </div>
          <Button onClick={handleSave} leftIcon={<Save size={18} />}>
            Sauvegarder les modifications
          </Button>
        </div>

        {/* Version */}
        <div className="text-center text-sm text-slate-400 pt-8 border-t border-slate-100">
          <p>NeuroMetric v1.0.0</p>
          <p className="mt-1">
            Application de passation de tests neuropsychologiques
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
