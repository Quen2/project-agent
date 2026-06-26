import { search } from '../rag/search.js';
import { generateAnswer } from '../rag/answer.js';
import { askDataQuestion } from '../sql/pipeline.js';

/**
 * Outil 1 — RAG : recherche documentaire + réponse contextualisée
 */
export async function toolRag(question) {
  const hits = await search(question);
  const context = hits.map((h) => h.text).join('\n\n---\n\n');
  const answer = await generateAnswer(question, context);

  return {
    tool: 'rag',
    answer,
    sources: hits.map((h) => ({ text: h.text.slice(0, 60), score: h.score })),
  };
}

/**
 * Outil 2 — Text-to-SQL : chiffres temps réel
 */
export async function toolSql(question) {
  const { answer, sql, rowCount, rows } = await askDataQuestion(question);

  return {
    tool: 'sql',
    answer,
    sql,
    rowCount,
    rows,
  };
}

/** Descriptions exposées au router */
export const TOOL_CATALOG = [
  {
    id: 'rag',
    description:
      'Documentation métier, définitions, tendances indexées, contexte NovaRetail. Pas de chiffres temps réel.',
    examples: [
      "C'est quoi le churn 90j ?",
      'Résume les ventes par canal',
    ],
  },
  {
    id: 'sql',
    description:
      'Requêtes analytiques sur Databricks en temps réel : CA, marge, segments, agrégats précis.',
    examples: [
      'Quel canal génère le plus de CA aujourd\'hui ?',
      'Top 5 magasins par marge',
    ],
  },
];