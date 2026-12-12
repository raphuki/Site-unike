// Página do Cachorro na Moto & Joyce ligada aos CRMs (12/12/2026, Marcus: "Você vai criar um pro
// cachorro na moto e um pra Joyce... os dois eles vão recrutar, mas eles vão para o mesmo
// sistema"). Um link só para os dois, com um recrutador só nos dois CRMs.
//
// Mesmo jeito das outras páginas (juninho.js, ted.js, adriana.js): a página é a de sempre do
// faca-parte-unike; aqui ela ganha o nome e a foto dos dois no topo (o mesmo bloco que as páginas
// dos recrutadores de lá usam) e o envio passa por /api/inscricao-crm?link=cachorroejoyce — o
// contato segue para o mesmo lugar de antes e também entra nos CRMs. Se a página não puder ser
// lida, a pessoa vai para a página de sempre, para o link nunca ficar fora do ar.
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";
const SEM_RECRUTADOR = 'const R=null;';

// O que aparece no topo da página. A foto fica neste site (pasta /recrutadores); sem foto, a
// página mostra só o nome. TODO (Marcus vai mandar): nomes certinhos, @ e a foto.
export const RECRUTADOR = {
  slug: '',
  nome: 'Cachorro na Moto & Joyce',
  arroba: '',
  insta: '',
  genero: 'm',
  frente: 'lives',
  foto: '',
  capa: '',
};

export function paginaDoLink(original, recrutador = RECRUTADOR, link = 'cachorroejoyce') {
  if (!original.includes(ENVIO_ORIGINAL) || !original.includes(SEM_RECRUTADOR)) return null;
  // `<` vira < para o JSON nunca fechar o <script> da página.
  const dados = JSON.stringify(recrutador).replace(/</g, '\\u003c');
  return original
    .replace(SEM_RECRUTADOR, `const R=${dados};`)
    .replace(ENVIO_ORIGINAL, `fetch('/api/inscricao-crm?link=${link}'`)
    .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
    .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
    .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
}

export async function onRequestGet() {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const html = paginaDoLink(await resposta.text());
    if (!html) throw new Error('o formulario mudou');
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error('cachorroejoyce:', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}
