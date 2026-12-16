// Página do TED ligada aos CRMs (10/12/2026, Marcus: "coloca também para as pessoas desse link a
// gente receber no nosso CRM... já cria também o do TikTok Shop... como recrutador TED... coloca
// no fluxo nosso de atendimento os que vier do TED"). Mesmo jeito da página do Juninho
// (juninho.js): a página continua sendo a do faca-parte-unike; aqui só muda o endereço do envio,
// que passa por /api/inscricao-crm?link=ted — o contato segue para o mesmo lugar de antes e também
// entra no CRM (LIVE: CRM Unike, recrutador TED, pela Análise e o atendimento de sempre; TikTok
// Shop: CRM Unike Shop, recrutador TED). Se a página não puder ser lida, a pessoa vai para ela
// direto (do jeito de antes), para o link nunca ficar fora do ar.
import { camposOpcionais } from './cachorroejoy.js';
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/ted';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";

export async function onRequestGet() {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const original = await resposta.text();
    if (!original.includes(ENVIO_ORIGINAL)) throw new Error('o formulario mudou');
    const html = original
      .replace(ENVIO_ORIGINAL, "fetch('/api/inscricao-crm?link=ted'")
      .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
      .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
      .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error('ted:', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}
