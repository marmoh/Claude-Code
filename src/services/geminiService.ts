// ============================================================================
// NeuroMetric - Service Gemini AI
// Génération de rapports cliniques via Google GenAI
// ============================================================================

import { GoogleGenAI } from '@google/genai';
import { Patient, TestSession, TEST_INFO, EDUCATION_LABELS, GENDER_LABELS } from '../types';

// ============================================================================
// Configuration
// ============================================================================

const GEMINI_MODEL = 'gemini-2.5-flash';

// ============================================================================
// Utilitaires
// ============================================================================

function calculateAge(dob: string): number {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function calculateAverageReactionTime(times: number[]): number {
  if (times.length === 0) return 0;
  return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
}

function calculateMedianReactionTime(times: number[]): number {
  if (times.length === 0) return 0;
  const sorted = [...times].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

// ============================================================================
// Préparation des données pour le prompt
// ============================================================================

function preparePatientData(patient: Patient): string {
  return `
## Informations Patient
- **Nom** : ${patient.lastName} ${patient.firstName}
- **Âge** : ${calculateAge(patient.dob)} ans
- **Genre** : ${GENDER_LABELS[patient.gender]}
- **Niveau d'éducation** : ${EDUCATION_LABELS[patient.educationLevel]}
- **Diagnostic/Motif de consultation** : ${patient.diagnosis || 'Non spécifié'}
`.trim();
}

function prepareSessionData(sessions: TestSession[]): string {
  if (sessions.length === 0) {
    return 'Aucune session de test disponible.';
  }

  return sessions
    .map((session) => {
      const testsResults = session.tests
        .filter((test) => test.status === 'COMPLETED' && test.metrics)
        .map((test) => {
          const info = TEST_INFO[test.type];
          const metrics = test.metrics!;
          const avgRT = calculateAverageReactionTime(metrics.reactionTimes);
          const medianRT = calculateMedianReactionTime(metrics.reactionTimes);

          return `
### ${info.name}
- **Catégorie** : ${info.category}
- **Temps total** : ${(metrics.completionTimeMs / 1000).toFixed(1)} secondes
- **Réponses correctes** : ${metrics.correctResponses}/${metrics.totalResponses}
- **Erreurs** : ${metrics.errors}
- **Score** : ${metrics.score ?? 'Non calculé'}
${metrics.reactionTimes.length > 0 ? `- **Temps de réaction moyen** : ${avgRT} ms` : ''}
${metrics.reactionTimes.length > 0 ? `- **Temps de réaction médian** : ${medianRT} ms` : ''}
`.trim();
        })
        .join('\n\n');

      return `
## Session du ${formatDate(session.date)}
Statut : ${session.status === 'CLOSED' ? 'Terminée' : 'En cours'}

${testsResults || 'Aucun test complété dans cette session.'}
`.trim();
    })
    .join('\n\n---\n\n');
}

// ============================================================================
// Prompt pour la génération du rapport
// ============================================================================

function buildPrompt(patient: Patient, sessions: TestSession[]): string {
  const patientData = preparePatientData(patient);
  const sessionData = prepareSessionData(sessions);

  return `
Tu es un neuropsychologue expérimenté rédigeant un compte-rendu clinique professionnel.

Génère un rapport d'évaluation neuropsychologique en français, structuré en Markdown, basé sur les données suivantes.

${patientData}

# Résultats des Tests

${sessionData}

---

# Instructions de rédaction

1. **Structure du rapport** :
   - Contexte de l'évaluation
   - Synthèse des résultats par domaine cognitif
   - Analyse qualitative des performances
   - Conclusion et recommandations

2. **Style** :
   - Ton professionnel et clinique
   - Utilise la terminologie neuropsychologique appropriée
   - Reste factuel et basé sur les données

3. **Analyse des temps de réaction** :
   - Commente la variabilité des temps de réaction si pertinent
   - Compare aux normes attendues pour l'âge et le niveau d'éducation
   - Note toute fluctuation attentionnelle suggérée par les données

4. **Analyse des erreurs** :
   - Type d'erreurs (omissions, commissions, persévérations)
   - Distribution des erreurs au cours du test
   - Implications cognitives

5. **IMPORTANT - Limitations** :
   - NE PAS poser de diagnostic médical formel
   - Indiquer que ces résultats doivent être interprétés dans le contexte clinique global
   - Recommander une consultation spécialisée si nécessaire

Génère maintenant le rapport clinique complet :
`.trim();
}

// ============================================================================
// Fonction principale de génération
// ============================================================================

export async function generateClinicalReport(
  patient: Patient,
  sessions: TestSession[],
  apiKey: string
): Promise<string> {
  if (!apiKey) {
    throw new Error('Clé API Gemini non configurée. Veuillez la définir dans les paramètres.');
  }

  // Filtrer uniquement les sessions complétées pour ce patient
  const completedSessions = sessions.filter(
    (s) => s.patientId === patient.id && s.status === 'CLOSED'
  );

  if (completedSessions.length === 0) {
    throw new Error(
      'Aucune session de test complétée pour ce patient. Veuillez d\'abord effectuer des tests.'
    );
  }

  try {
    const genAI = new GoogleGenAI({ apiKey });

    const prompt = buildPrompt(patient, completedSessions);

    const response = await genAI.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });

    const text = response.text;

    if (!text) {
      throw new Error('La réponse de l\'IA est vide.');
    }

    return text;
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        throw new Error('Clé API invalide. Veuillez vérifier votre configuration.');
      }
      if (error.message.includes('quota')) {
        throw new Error('Quota API dépassé. Veuillez réessayer plus tard.');
      }
      throw new Error(`Erreur lors de la génération du rapport : ${error.message}`);
    }
    throw new Error('Une erreur inattendue s\'est produite.');
  }
}

// ============================================================================
// Génération de rapport de démonstration (sans API)
// ============================================================================

export function generateDemoReport(patient: Patient, sessions: TestSession[]): string {
  const completedSessions = sessions.filter(
    (s) => s.patientId === patient.id && s.status === 'CLOSED'
  );

  if (completedSessions.length === 0) {
    return `# Rapport Non Disponible

Aucune session de test complétée n'est disponible pour ce patient.
Veuillez d'abord effectuer une batterie de tests.`;
  }

  const patientAge = calculateAge(patient.dob);
  const lastSession = completedSessions[0];
  const completedTests = lastSession.tests.filter((t) => t.status === 'COMPLETED');

  let report = `# Compte-Rendu d'Évaluation Neuropsychologique

## Informations Patient

- **Patient** : ${patient.lastName} ${patient.firstName}
- **Âge** : ${patientAge} ans
- **Genre** : ${GENDER_LABELS[patient.gender]}
- **Niveau d'études** : ${EDUCATION_LABELS[patient.educationLevel]}
- **Date d'évaluation** : ${formatDate(lastSession.date)}
- **Motif** : ${patient.diagnosis || 'Bilan cognitif'}

---

## Contexte de l'Évaluation

${patient.firstName} ${patient.lastName}, ${patientAge} ans, s'est présenté(e) pour un bilan neuropsychologique dans le cadre ${patient.diagnosis ? `d'un(e) ${patient.diagnosis.toLowerCase()}` : 'une évaluation cognitive de routine'}. L'évaluation a porté sur ${completedTests.length} épreuve(s) standardisée(s).

---

## Résultats des Tests

`;

  completedTests.forEach((test) => {
    const info = TEST_INFO[test.type];
    const metrics = test.metrics!;
    const avgRT = calculateAverageReactionTime(metrics.reactionTimes);

    report += `### ${info.name}

**Domaine évalué** : ${info.description}

| Mesure | Résultat |
|--------|----------|
| Temps de complétion | ${(metrics.completionTimeMs / 1000).toFixed(1)} s |
| Réponses correctes | ${metrics.correctResponses}/${metrics.totalResponses} |
| Erreurs | ${metrics.errors} |
${avgRT > 0 ? `| Temps de réaction moyen | ${avgRT} ms |` : ''}
${metrics.score ? `| Score standardisé | ${metrics.score}/100 |` : ''}

`;

    // Interprétation basique
    const errorRate = metrics.errors / metrics.totalResponses;
    if (errorRate < 0.1) {
      report += `**Interprétation** : Performance dans les limites de la normale avec un faible taux d'erreur.\n\n`;
    } else if (errorRate < 0.25) {
      report += `**Interprétation** : Performance légèrement en-deçà de la normale, suggérant des difficultés modérées.\n\n`;
    } else {
      report += `**Interprétation** : Performance déficitaire nécessitant une attention clinique particulière.\n\n`;
    }
  });

  report += `---

## Synthèse et Conclusions

L'évaluation neuropsychologique de ${patient.firstName} ${patient.lastName} révèle un profil cognitif ${completedTests.every((t) => (t.metrics?.errors ?? 0) / (t.metrics?.totalResponses ?? 1) < 0.15) ? 'globalement préservé' : 'présentant certaines fragilités'}.

### Points forts observés
- Collaboration et motivation durant la passation
- ${completedTests.some((t) => (t.metrics?.errors ?? 0) === 0) ? 'Performances sans erreur sur certaines épreuves' : 'Capacité à maintenir l\'effort sur la durée'}

### Points de vigilance
${completedTests.some((t) => (t.metrics?.errors ?? 0) > 2) ? '- Présence d\'erreurs suggérant des difficultés attentionnelles ou d\'inhibition\n' : ''}${completedTests.some((t) => (t.metrics?.completionTimeMs ?? 0) > 60000) ? '- Temps de réalisation allongé sur certaines épreuves\n' : ''}

---

## Recommandations

1. **Suivi** : Une réévaluation à 6-12 mois pourrait être envisagée pour objectiver l'évolution
2. **Prise en charge** : ${completedTests.some((t) => (t.metrics?.errors ?? 0) > 3) ? 'Un programme de stimulation cognitive pourrait être bénéfique' : 'Maintenir les activités cognitives habituelles'}
3. **Avis complémentaire** : À discuter avec le médecin référent selon le contexte clinique

---

*Ce rapport a été généré à titre indicatif et ne constitue pas un diagnostic médical. Les résultats doivent être interprétés par un professionnel de santé dans le contexte clinique global du patient.*

---

**Praticien** : [Nom du praticien]
**Date du rapport** : ${formatDate(new Date().toISOString())}
`;

  return report;
}

export default { generateClinicalReport, generateDemoReport };
