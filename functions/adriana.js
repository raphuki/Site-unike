// Página da Adriana Campos ligada aos CRMs (11/12/2026, Marcus: "cria um link para ela também
// desse"). Mesmo jeito do /raphael e do /ted: a página é a de inscrição de sempre do faca-parte-unike; aqui só muda o endereço do
// envio, que passa por /api/inscricao-crm?link=adriana — o contato segue para o mesmo lugar de
// antes e também entra no CRM (LIVE: CRM Unike, recrutadora Adriana Campos, pela Análise e o
// atendimento de sempre; TikTok Shop: CRM Unike Shop, recrutadora Adriana Campos). Se a página não puder
// ser lida, a pessoa vai para ela direto, para o link nunca ficar fora do ar.
import { camposOpcionais } from './cachorroejoy.js';
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";

export async function onRequestGet() {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const original = await resposta.text();
    if (!original.includes(ENVIO_ORIGINAL)) throw new Error('o formulario mudou');
    const html = original
      .replace(ENVIO_ORIGINAL, "fetch('/api/inscricao-crm?link=adriana'")
      .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
      .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
      .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error('adriana:', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}
