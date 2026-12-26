import { Client } from "pg";

// Abre uma conexão, executa a consulta e sempre fecha a conexão no final.
export async function query(consulta) {
  const client = new Client({
    ...credenciais(),
    connectionTimeoutMillis: 5_000,
  });

  try {
    await client.connect();
    return await client.query(consulta);
  } finally {
    await client.end();
  }
}

// Prefere a DATABASE_URL, usada nos bancos hospedados, às credenciais separadas.
function credenciais() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      // Exige SSL e valida o certificado. Um `sslmode` na URL tem prioridade.
      ssl: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}
