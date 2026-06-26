import fs from 'fs/promises';
import { config } from '../config.js';

export async function loadSchemaCatalog() {
  const raw = await fs.readFile(config.schemaPath, 'utf8');
  const tables = JSON.parse(raw);

  return tables
    .map((t) => {
      const cols = t.columns
        .filter((c) => c.name && !c.name.startsWith('#'))
        .map((c) => `  - ${c.name} (${c.type})`)
        .join('\n');
      return `TABLE ${t.name}\n${cols}`;
    })
    .join('\n\n');
}