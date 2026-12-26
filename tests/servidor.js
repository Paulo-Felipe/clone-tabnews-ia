import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { setTimeout as esperar } from "node:timers/promises";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const NEXT = fileURLToPath(
  new URL("../node_modules/next/dist/bin/next", import.meta.url),
);
const ARQUIVO_ENV = fileURLToPath(
  new URL("../.env.development", import.meta.url),
);
const LIMITE_PARA_SUBIR = 30_000;
const LIMITE_PARA_DESLIGAR = 5_000;

// Usa uma porta livre para não conflitar com o `npm run dev`.
async function buscarPortaLivre() {
  const servidor = createServer().listen(0, "127.0.0.1");
  await once(servidor, "listening");
  const { port } = servidor.address();
  servidor.close();
  await once(servidor, "close");
  return port;
}

function encerrou(processo) {
  return processo.exitCode !== null || processo.signalCode !== null;
}

async function esperarServidor(processo, url) {
  const prazo = Date.now() + LIMITE_PARA_SUBIR;

  while (Date.now() < prazo) {
    if (encerrou(processo)) {
      throw new Error("O servidor do Next.js encerrou antes de ficar pronto.");
    }

    try {
      // Qualquer resposta serve: o status é verificado nos testes.
      await fetch(url, { signal: AbortSignal.timeout(5_000) });
      return;
    } catch {
      await esperar(100);
    }
  }

  throw new Error("O servidor do Next.js demorou demais para ficar pronto.");
}

async function desligar(processo) {
  if (encerrou(processo)) return;

  const saida = once(processo, "exit");
  processo.kill("SIGTERM");
  const forcar = setTimeout(
    () => processo.kill("SIGKILL"),
    LIMITE_PARA_DESLIGAR,
  );
  await saida;
  clearTimeout(forcar);
}

export default async function setup(project) {
  // O `next start` não lê o .env.development. Carregado aqui, ele vale para o
  // servidor e para os testes, sem sobrescrever variáveis já definidas.
  process.loadEnvFile(ARQUIVO_ENV);

  const porta = await buscarPortaLivre();
  const url = `http://127.0.0.1:${porta}`;

  // Chama o Next.js direto pelo Node, sem npm/npx no meio, para que o sinal
  // de desligamento chegue ao próprio servidor.
  const processo = spawn(
    process.execPath,
    [NEXT, "start", "--hostname", "127.0.0.1", "--port", String(porta)],
    {
      cwd: RAIZ,
      // O Vitest define NODE_ENV como "test"; aqui o servidor é de produção.
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );

  // Garante o desligamento mesmo se o Vitest sair sem chamar o teardown.
  const desligarNaSaida = () => processo.kill("SIGKILL");
  process.once("exit", desligarNaSaida);

  try {
    await esperarServidor(processo, url);
  } catch (erro) {
    await desligar(processo);
    throw erro;
  }

  project.provide("url", url);

  return async () => {
    await desligar(processo);
    process.off("exit", desligarNaSaida);
  };
}
