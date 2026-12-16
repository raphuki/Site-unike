// Página do Juninho & Chapolin ligada ao CRM (06/12/2026, pedido do Marcus: "quando alguém mandar
// um contato nesse link, ele manda direto para o nosso CRM e vai direto para a atendente Neurian").
//
// A página continua sendo a de sempre (a do faca-parte-unike): ela é buscada aqui e só muda o
// endereço do envio, que passa por /api/inscricao-crm — ali o contato segue para o mesmo lugar de
// antes e também entra no CRM. Se a página não puder ser lida, a pessoa vai para ela direto
// (do jeito de antes), para o link nunca ficar fora do ar.
import { camposOpcionais } from './cachorroejoy.js';
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/juninho-chapolin';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";

export async function onRequestGet() {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const original = await resposta.text();
    if (!original.includes(ENVIO_ORIGINAL)) throw new Error('o formulario mudou');
    const html = original
      .replace(ENVIO_ORIGINAL, "fetch('/api/inscricao-crm'")
      .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
      .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
      .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error('juninhoechapolin:', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}
