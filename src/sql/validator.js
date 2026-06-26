import { config } from '../config.js';

const FORBIDDEN = /\b(INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE|MERGE|GRANT|REVOKE|CALL|EXEC)\b/i;

export function validateSql(sql) {
  const trimmed = sql.trim();

  if (!trimmed) {
    throw new Error('Requête SQL vide.');
  }
  if (!/^\s*SELECT\b/i.test(trimmed)) {
    throw new Error('Seules les requêtes SELECT sont autorisées.');
  }
  if (FORBIDDEN.test(trimmed)) {
    throw new Error('Mot-clé SQL interdit détecté.');
  }
  if (trimmed.includes(';')) {
    throw new Error('Une seule instruction SQL sans point-virgule.');
  }

  const allowed = config.databricks.allowedTables.map((t) => t.toLowerCase());
  const referenced = [...trimmed.matchAll(/\b(?:FROM|JOIN)\s+([a-zA-Z0-9_.]+)/gi)].map(
    (m) => m[1].toLowerCase()
  );

  for (const table of referenced) {
    const ok = allowed.some((a) => a === table || a.endsWith(`.${table.split('.').pop()}`));
    if (!ok) {
      throw new Error(`Table non autorisée : ${table}`);
    }
  }

  return enforceLimit(trimmed);
}

function enforceLimit(sql) {
  if (/\bLIMIT\s+\d+/i.test(sql)) return sql;
  return `${sql}\nLIMIT ${config.sql.maxRows}`;
}