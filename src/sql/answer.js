import { chat } from '../chat/llm.js';

const ANSWER_SYSTEM = `Tu es un analyste NovaRetail.
Tu réponds TOUJOURS en français, de façon claire et concise.
Tu t'appuies UNIQUEMENT sur les résultats SQL fournis.
Si les résultats sont vides, dis-le et propose une reformulation.
Ne invente aucun chiffre. Cite les valeurs importantes.
Format : 2 à 5 phrases, ton professionnel.`;

export async function summarizeAnswer(question, sql, rows) {
  const preview = JSON.stringify(rows.slice(0, 50), null, 2);
  const truncated = rows.length > 50 ? `\n(... ${rows.length - 50} lignes supplémentaires)` : '';

  return chat([
    { role: 'system', content: ANSWER_SYSTEM },
    {
      role: 'user',
      content: [
        `Question : ${question}`,
        `SQL exécuté :\n${sql}`,
        `Résultats (${rows.length} lignes) :\n${preview}${truncated}`,
      ].join('\n\n'),
    },
  ]);
}