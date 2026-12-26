import { expect, inject, test } from "vitest";
import { query } from "../../../../infra/database.js";

const url = `${inject("url")}/api/v1/status`;

test("GET /api/v1/status retorna a data e a hora atuais", async () => {
  const antes = Date.now();
  const response = await fetch(url);
  const depois = Date.now();

  expect(response.status).toBe(200);

  const { updated_at } = await response.json();
  const horario = Date.parse(updated_at);

  expect(new Date(horario).toISOString()).toBe(updated_at);
  expect(horario).toBeGreaterThanOrEqual(antes);
  expect(horario).toBeLessThanOrEqual(depois);
});

test("GET /api/v1/status retorna a versão e o máximo de conexões do banco", async () => {
  const versao = await query("SHOW server_version");
  const maximo = await query("SHOW max_connections");

  const response = await fetch(url);
  const { database } = (await response.json()).dependencies;

  expect(database.version).toBe(versao.rows[0].server_version);
  expect(database.max_connections).toBe(Number(maximo.rows[0].max_connections));
});

test("GET /api/v1/status conta as conexões abertas no banco", async () => {
  // Mantém 3 conexões ocupadas enquanto a rota é consultada.
  const ocupadas = [1, 2, 3].map(() => query("SELECT pg_sleep(2)"));

  await expect
    .poll(async () => {
      const response = await fetch(url);
      return (await response.json()).dependencies.database.opened_connections;
    })
    // As 3 ocupadas e a da própria rota.
    .toBeGreaterThanOrEqual(4);

  await Promise.all(ocupadas);
});
