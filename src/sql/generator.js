import { chat } from '../chat/llm.js';

const SQL_SYSTEM = `Tu es un expert SQL Databricks (Spark SQL) pour NovaRetail.
Tu génères UNIQUEMENT une requête SELECT valide, sans commentaire ni explication.
Règles strictes :
- Utilise uniquement les tables listées dans le schéma fourni.
- Pas de INSERT, UPDATE, DELETE, DROP, CREATE, ALTER, TRUNCATE, MERGE.
- Pas de point-virgule final.
- Ajoute LIMIT 100 si la requête peut retourner beaucoup de lignes.
- Noms de colonnes exacts (sensible à la casse si indiqué).
- Réponds avec le SQL seul, sans markdown ni backticks.`;

export async function generateSql(question, schemaCatalog) {
  const content = await chat([
    { role: 'system', content: SQL_SYSTEM },
    {
      role: 'user',
      content: `Schéma disponible :\n\n${schemaCatalog}\n\n---\n\nQuestion : ${question}`,
    },
  ]);

  return extractSql(content);
}

function extractSql(text) {
  const fenced = text.match(/```(?:sql)?\s*([\s\S]*?)```/i);
  const raw = (fenced ? fenced[1] : text).trim();
  return raw.replace(/;+\s*$/, '');
}