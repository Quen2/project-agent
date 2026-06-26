import fs from 'fs/promises';
import path from 'path';
import { config } from '../src/config.js';
import { withDatabricksSession, runQuery } from '../src/databricks/client.js';

async function describeTable(session, fullName) {
  const rows = await runQuery(session, `DESCRIBE TABLE ${fullName}`);
  return {
    name: fullName,
    columns: rows.map((r) => ({
      name: r.col_name,
      type: r.data_type,
      comment: r.comment || '',
    })),
  };
}

async function main() {
  await fs.mkdir(path.dirname(config.schemaPath), { recursive: true });

  const tables = await withDatabricksSession(async (session) => {
    const result = [];
    for (const table of config.databricks.allowedTables) {
      try {
        result.push(await describeTable(session, table));
        console.log(`OK  ${table}`);
      } catch (err) {
        console.warn(`SKIP ${table} — ${err.message}`);
      }
    }
    return result;
  });

  await fs.writeFile(config.schemaPath, JSON.stringify(tables, null, 2), 'utf8');
  console.log(`\nSchéma sauvegardé : ${config.schemaPath} (${tables.length} tables)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});