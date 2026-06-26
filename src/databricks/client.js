import { DBSQLClient } from '@databricks/sql';

export async function withDatabricksSession(fn) {
  const host = process.env.DATABRICKS_HOST;
  const path = process.env.DATABRICKS_HTTP_PATH;
  const token = process.env.DATABRICKS_TOKEN;

  if (!host || !path || !token) {
    throw new Error(
      'Variables Databricks manquantes. Copiez .env.example vers .env.'
    );
  }

  const client = new DBSQLClient();
  await client.connect({ host, path, token });

  const session = await client.openSession();
  try {
    return await fn(session);
  } finally {
    await session.close();
    await client.close();
  }
}

export async function runQuery(session, sql) {
  const operation = await session.executeStatement(sql, { runAsync: true });
  const rows = await operation.fetchAll();
  await operation.close();
  return rows;
}