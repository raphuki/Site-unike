// Página só do Chapolin ligada ao CRM (07/12/2026, Marcus: "esse também deve ser colocado"). Mesmo
// jeito das páginas do Juninho e do Juninho & Chapolin; aqui o recrutador no CRM é "Chapolin".
//
// A página continua sendo a de sempre (a do faca-parte-unike): ela é buscada aqui e só muda o
// endereço do envio, que passa por /api/inscricao-crm — ali o contato segue para o mesmo lugar de
// antes e também entra no CRM. Se a página não puder ser lida, a pessoa vai para ela direto
// (do jeito de antes), para o link nunca ficar fora do ar.
import { camposOpcionais } from './cachorroejoy.js';
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/chapolin';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";

export async function onRequestGet() {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const original = await resposta.text();
    if (!original.includes(ENVIO_ORIGINAL)) throw new Error('o formulario mudou');
    const html = original
      .replace(ENVIO_ORIGINAL, "fetch('/api/inscricao-crm?link=chapolin'")
      .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
      .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
      .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error('chapolin:', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}
