// Link de inscrição do site, versão TikTok Shop (07/12/2026, pedido do Marcus):
// unike-facaparte.com.br/inscricao/shop. Mesmo jeito do /inscricao (index.js); aqui a página já
// abre no "vender no TikTok Shop" e o contato vai para o CRM Unike Shop, recrutador "Unike".
// Se a página não puder ser lida, a pessoa vai para ela direto (do jeito de antes).
import { camposOpcionais } from '../cachorroejoy.js';
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/shop';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";
// A página decide abrir no Shop pelo endereço (/shop); aqui o endereço é /inscricao/shop.
const ABRE_NO_SHOP = "location.pathname.startsWith('/shop')";

export async function onRequestGet() {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const original = await resposta.text();
    if (!original.includes(ENVIO_ORIGINAL) || !original.includes(ABRE_NO_SHOP)) throw new Error('o formulario mudou');
    const html = original
      .replace(ENVIO_ORIGINAL, "fetch('/api/inscricao-crm?link=inscricao'")
      .replace(ABRE_NO_SHOP, 'true')
      .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
      .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
      .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error('inscricao/shop:', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}
