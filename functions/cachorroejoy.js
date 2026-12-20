// Links do Cachorro na Moto e da Joy ligados aos CRMs (13/12/2026, Marcus mandou as fotos e os
// nomes: "São 3 links: cachorro na moto, Joy e cachorro e Joy"). Cada link é um recrutador nos dois
// CRMs (LIVE no CRM Unike, Ganhos 50%; TikTok Shop no CRM Unike Shop, 15%). Sem @: "eles são só
// recrutadores".
//
// Mesmo jeito das outras páginas (juninho.js, ted.js, adriana.js): a página é a de sempre do
// faca-parte-unike; aqui ela ganha o nome e a foto do recrutador no topo (o mesmo bloco que as
// páginas dos recrutadores de lá usam) e o envio passa por /api/inscricao-crm?link=<link> — o
// contato segue para o mesmo lugar de antes e também entra nos CRMs. Se a página não puder ser
// lida, a pessoa vai para a página de sempre, para o link nunca ficar fora do ar.
// As fotos ficam neste site, na pasta /recrutadores.
import { LINKS_DOS_RECRUTADORES } from './_recrutadores.js';
import { AVISO_DO_ARROBA } from './_arroba.js';

const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const PAGINA = ORIGEM + '/';
const ENVIO_ORIGINAL = "fetch('/api/inscricao'";
const SEM_RECRUTADOR = 'const R=null;';

// `chamada`: como a página fala do recrutador ("aguarde o contato do <chamada>"). A página de lá
// usa só a primeira palavra do nome, o que daria "do Cachorro" até no link dos dois.
const recrutador = (nome, genero, foto, chamada) => ({ slug: '', nome, arroba: '', insta: '', genero, frente: 'lives', foto, capa: '', chamada });
const PRIMEIRO_NOME = 'first=R.nome.trim().split(/\\s+/)[0];';

export const RECRUTADORES = {
  cachorronamoto: recrutador('Cachorro na Moto', 'm', '/recrutadores/cachorronamoto.jpg', 'Cachorro na Moto'),
  joy: recrutador('Joy', 'f', '/recrutadores/joy.jpg', 'Joy'),
  cachorroejoy: recrutador('Cachorro e Joy', 'm', '/recrutadores/cachorroejoy.jpg', 'Cachorro e da Joy'),
  // 17/12/2026 (Marcus mandou a foto): link do Caio (/caio), com foto, recrutador nos dois CRMs.
  caio: recrutador('Caio', 'm', '/recrutadores/caio.jpg', 'Caio'),
  // 17/12/2026 (Marcus): /foragido (Luan) passa a entrar nos dois CRMs. Sem foto, só o nome.
  foragido: recrutador('Foragido', 'm', '', 'Foragido'),
  // 14/12/2026 (Marcus): link da Andressa Carreta (/andressa), sem foto: só o nome no topo.
  andressa: recrutador('Andressa Carreta', 'f', '', 'Andressa'),
  // 14/12/2026 (Marcus): link /unike1. Na página aparece só "Unike", sem foto; por dentro a ficha
  // entra no nome de um recrutador que o Marcus vai dizer (ver api/inscricao-crm.js).
  unike1: recrutador('Unike', 'f', '', 'Unike'),
  // 20/12/2026 (Marcus): link único dos parceiros (/parceiros): a pessoa escolhe Foragido, Chapolin
  // ou CL7 (ver parceiros.js). No topo aparece só "Unike".
  parceiros: recrutador('Unike', 'f', '', 'Unike'),
  // 17/12/2026: os links de todos os recrutadores do CRM (ver _recrutadores.js). Sem foto.
  ...Object.fromEntries(Object.entries(LINKS_DOS_RECRUTADORES).map(([link, r]) => [link, recrutador(r.nome, r.genero, '', r.chamada)])),
};

// 16/12/2026 (Marcus: "nome, sobrenome e idade... não sejam obrigatórias para envio... Obrigatório é
// o arroba e o número"): a página de sempre não deixa enviar sem nome e sobrenome e sem idade. Aqui
// essas duas conferências saem (o @ e o WhatsApp continuam obrigatórios), os campos ganham
// "(opcional)" e o "Obrigado, <nome>" funciona sem nome. Se a página mudar e algum trecho não for
// achado, ela continua funcionando como antes.
// 17/12/2026 (Marcus): quem digitava o +55 na frente ficava com o número cortado. A máscara de lá
// só tira o 55 quando já passou de 11 dígitos, mas antes disso ela trava em 11 e mostra
// "(55) 11959-0802" como se estivesse completo — várias pessoas mandaram assim (o celular
// perdeu os 2 últimos dígitos). Agora o 55 sai na hora em que dá para saber que é o código do
// país: "55" seguido de algo que não é 9 (o DDD 55 sempre vem com o 9 do celular depois) ou o
// número passando de 11 dígitos.
const FONE_ORIGINAL = /const foneBR=s=>\{[^\n]*?return d\.slice\(0,11\);\};/;
const FONE_CERTO = "const foneBR=s=>{let d=s.replace(/\\D/g,'').replace(/^0+/,'');if(d.length>2&&d.startsWith('55')&&(d[2]!=='9'||d.length>11))d=d.slice(2);return d.slice(0,11);};";
export function telefoneComCodigoDoPais(html) {
  return String(html).replace(FONE_ORIGINAL, () => FONE_CERTO);
}

// 19/12/2026 (Marcus): o envio volta 422 quando o @ não existe no TikTok — aí a página mostra o
// aviso embaixo do campo do @ (em vez de "não conseguimos enviar") e a pessoa corrige.
const SEM_OK = 'if(!r.ok)throw 0;';
export function avisoDeArroba(html) {
  return String(html).replace(SEM_OK, () => `if(r.status===422){setErr('at',${JSON.stringify(AVISO_DO_ARROBA)});$('f_at').focus();$('btn').disabled=false;$('btnTxt').textContent='Quero fazer parte';return;}` + SEM_OK);
}

export function camposOpcionais(html) {
  return avisoDeArroba(telefoneComCodigoDoPais(html))
    .replace("ok=setErr('nome',nome.split(' ').length<2?'Coloque nome e sobrenome.':'')&&ok;", '')
    .replace("ok=setErr('idade',!idade||idade<10?'Coloque sua idade.':'')&&ok;", '')
    .replace("'Obrigado, '+nome.split(' ')[0]+'. Fique de olho no seu WhatsApp.'", "(nome?'Obrigado, '+nome.split(' ')[0]+'. ':'Obrigado! ')+'Fique de olho no seu WhatsApp.'")
    .replace(/(<label for="f_nome">)([^<]*?)(<\/label>)/, '$1$2 (opcional)$3')
    .replace(/(<label for="f_idade">)([^<]*?)(<\/label>)/, '$1$2 (opcional)$3');
}

export function paginaDoLink(original, link) {
  const dadosDoRecrutador = RECRUTADORES[link];
  if (!dadosDoRecrutador) return null;
  if (!original.includes(ENVIO_ORIGINAL) || !original.includes(SEM_RECRUTADOR)) return null;
  // `<` vira < para o JSON nunca fechar o <script> da página.
  const dados = JSON.stringify(dadosDoRecrutador).replace(/</g, '\\u003c');
  return original
    .replace(SEM_RECRUTADOR, `const R=${dados};`)
    .replace(PRIMEIRO_NOME, 'first=R.chamada||R.nome.trim().split(/\\s+/)[0];')
    .replace(ENVIO_ORIGINAL, `fetch('/api/inscricao-crm?link=${link}'`)
    .replaceAll('"/logo.svg', `"${ORIGEM}/logo.svg`)
    .replaceAll('(/logo.svg', `(${ORIGEM}/logo.svg`)
    .replaceAll('"/capa/', `"${ORIGEM}/capa/`);
}

export async function responderComAPagina(link) {
  try {
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const html = paginaDoLink(await resposta.text(), link);
    if (!html) throw new Error('o formulario mudou');
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    console.error(link + ':', erro && erro.message);
    return Response.redirect(PAGINA, 302);
  }
}

export const onRequestGet = () => responderComAPagina('cachorroejoy');
