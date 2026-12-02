/* =====================================================================
   TESTE A/B ENCERRADO em 02/12/2026: todo mundo recebe a PV (index.html).
   O quiz continua em /quiz.html como reserva, sem receber tráfego do sorteio.
   Este arquivo não faz mais nada: existe só para substituir o sorteio antigo
   no GitHub/Vercel. Se preferir, pode apagar o middleware.js de lá.
   ===================================================================== */
export const config = { matcher: ["/__ab-encerrado"] };

export default function middleware() {
  return new Response(null, { headers: { "x-middleware-next": "1" } });
}
