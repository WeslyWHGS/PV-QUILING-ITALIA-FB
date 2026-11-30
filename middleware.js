/* =====================================================================
   TESTE A/B NO SERVIDOR (Vercel Routing Middleware): PV x QUIZ
   Roda no servidor do Vercel ANTES de a página ser entregue.
   O visitante sorteado para o quiz já recebe o quiz na primeira resposta,
   sem passar pela PV: nenhum pixel da PV chega a carregar.

   ATIVO  false = desliga o teste (todo mundo recebe a PV)
   QUIZ   % do público que recebe o quiz (50 = metade)
   MODO   "rewrite"  = entrega o quiz no próprio endereço "/" (mais rápido, zero espera)
          "redirect" = manda para /quiz.html (endereço muda; custa uma ida e volta curta)
   COOKIE trocar (ex.: "uq_ab_v2") para sortear todo mundo de novo
          -> se trocar, troque também em index.html e quiz.html
   Forçar uma versão para conferir: ?ab=pv ou ?ab=quiz no fim da URL
   ===================================================================== */
const ATIVO = true;
const QUIZ = 50;
const MODO = "redirect";
const COOKIE = "uq_ab_v1";
const DIAS = 90;

export const config = { matcher: ["/", "/index.html"] };

const BOTS = /bot|crawl|spider|facebookexternalhit|facebookcatalog|whatsapp|telegram|slurp|preview|lighthouse/i;

export default function middleware(request) {
  const url = new URL(request.url);

  // Robôs (prévia de link do Facebook/WhatsApp etc.) sempre recebem a PV
  if (BOTS.test(request.headers.get("user-agent") || "")) return seguir({});

  // Teste desligado: marca "off" para o script da página não sortear por conta própria
  if (!ATIVO) return seguir({ "set-cookie": cookie("off", 3600), "x-uq-ab": "off" });

  const forcado = url.searchParams.get("ab");
  const salvo = (request.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + COOKIE + "=(pv|quiz)(?:;|$)"));
  let v = (forcado === "pv" || forcado === "quiz") ? forcado : (salvo ? salvo[1] : null);
  if (!v) v = Math.random() * 100 < QUIZ ? "quiz" : "pv";

  const headers = { "set-cookie": cookie(v, DIAS * 86400), "x-uq-ab": v, "cache-control": "private, no-store" };

  if (v === "pv") return seguir(headers);

  const destino = new URL("/quiz.html" + url.search, url);
  if (MODO === "redirect") {
    return new Response(null, { status: 302, headers: { ...headers, location: destino.toString() } });
  }
  // rewrite: o servidor entrega o conteúdo do quiz.html no endereço atual
  return new Response(null, { headers: { ...headers, "x-middleware-rewrite": destino.toString() } });
}

function seguir(headers) {
  return new Response(null, { headers: { ...headers, "x-middleware-next": "1" } });
}

function cookie(valor, maxAge) {
  return COOKIE + "=" + valor + "; Path=/; Max-Age=" + maxAge + "; SameSite=Lax; Secure";
}
