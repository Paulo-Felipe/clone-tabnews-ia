import Confetti from "./confetti";

const TABNEWS_URL = "https://www.tabnews.com.br";

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?page=1&per_page=1&strategy=new`,
      {
        // Revalida no máximo a cada 60s em vez de bater na API a cada acesso,
        // permitindo que a página seja pré-renderizada (ISR).
        next: { revalidate: 60 },
        // Evita que uma API lenta segure a geração da página.
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) return null;

    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const totalContents = await getTotalContents();

  return (
    <main>
      <Confetti />
      <h1>Em Construção</h1>
      <p className="description">
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </p>
      <p className="total">
        {totalContents === null
          ? "Não foi possível carregar o total de conteúdos publicados no TabNews."
          : `${totalContents.toLocaleString("pt-BR")} conteúdos publicados no TabNews`}
      </p>
      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Acesse o TabNews oficial
      </a>
    </main>
  );
}
