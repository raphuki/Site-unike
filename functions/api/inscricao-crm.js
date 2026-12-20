// Envio das páginas do Juninho & Chapolin e do Juninho (06–07/12/2026, pedidos do Marcus).
//
// 1. O contato segue para o mesmo lugar de antes (o /api/inscricao do faca-parte-unike).
// 2. E entra no CRM Unike como ficha nova na Análise, com o recrutador "Juninho & Chapolin".
//    O time "JUNINHO & CHAPOLIN" do CRM distribui sozinho: depois que a Análise confere a
//    disponibilidade e manda para a Fila de Espera, a ficha vai direto para a Neurian.
//
// A ficha entra pela mesma fila pública que o site do recrutador usa (crm_public_events), com a
// chave pública do CRM — a mesma que já vai no navegador de quem abre o CRM.
//
// Link /inscricao (07/12/2026, Marcus: "uma para mim e uma para Andressa Carreta... A parte do
// shopping... vai direto para o CRM do shopping... tudo com o nome como Unike"):
// - LIVE: o CRM diz de quem é a vez (inscricao_do_site_proxima_vez) e a ficha vai alternando
//   entre o recrutador "Unike" (do Marcus, passa pela Análise) e "Unike (Andressa Carreta)", que
//   o CRM manda direto para a Andressa, sem Análise.
// - SHOP (quem escolhe "vender no TikTok Shop"): vai para o CRM Unike Shop como indicação do
//   recrutador "Unike", e não para o CRM Unike.
import { LINKS_DOS_RECRUTADORES } from '../_recrutadores.js';
import { arrobaExisteNoTikTok } from '../_arroba.js';

const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const SUPABASE = 'https://bvfgfchdqxnjhvuqalhu.supabase.co';
const CHAVE_PUBLICA = 'sb_publishable_o59FhmXzXEuFLwtvbDRQhQ_Hf9RRrc7';
const SHOP = 'https://pfbysmazjjlehrhudzlr.supabase.co';
const CHAVE_PUBLICA_SHOP = 'sb_publishable_aG6yc1_9mgcVwEp9ZznlwA_1MOGXKhY';
const RECRUTADOR_UNIKE_NO_SHOP = '2fb3268e-e70e-4e62-acbc-f4840062e33e';
const RECRUTADOR_TED_NO_SHOP = 'f0a83fa0-4169-4425-ac71-de028afa935f';
// 10/12/2026: o recrutador "Raphael" do CRM Unike Shop (raphael@unikemkt.com).
const RECRUTADOR_RAPHAEL_NO_SHOP = 'c95612b3-6044-4648-90d6-a0d5f7355560';
// 11/12/2026: a recrutadora "Adriana Campos" do CRM Unike Shop.
const RECRUTADOR_ADRIANA_NO_SHOP = '86a9937f-510f-44c5-8bff-b5ff1dea7b9e';
// 13/12/2026: os recrutadores "Cachorro na Moto", "Joy" e "Cachorro e Joy" do CRM Unike Shop (15%).
const RECRUTADOR_CACHORRO_NO_SHOP = '7ee89de3-34d3-46e2-a347-eb87de6e8e45';
const RECRUTADOR_JOY_NO_SHOP = '8dae916c-11ec-4982-87ab-cabdafe7fcf7';
const RECRUTADOR_LUCAS_DENTINHO_NO_SHOP = '16732c4b-997c-4976-80a0-39573936ffd8';
const RECRUTADOR_CACHORRO_E_JOY_NO_SHOP = '3d332221-b8dc-4435-bbb0-e57bd22ea98a';
// 17/12/2026: o recrutador "Caio" do CRM Unike Shop (15%).
const RECRUTADOR_CAIO_NO_SHOP = 'b864f480-c49f-45a9-b9b6-06b0694e6388';
// 17/12/2026: o recrutador "Foragido" (Luan) do CRM Unike Shop (15%).
const RECRUTADOR_FORAGIDO_NO_SHOP = '3e9bb47d-a583-4612-9dec-2d5a2ad6da30';
const HISTORICO_PADRAO = 'Cadastro enviado pelo site exclusivo do recrutador.';
// Cada link tem o seu recrutador no CRM; os dois estão no time "JUNINHO & CHAPOLIN", que entrega
// para a Neurian. 07/12/2026: os links só do Juninho (/juninho) e só do Chapolin (/chapolin)
// também passaram a entrar no CRM.
const LINKS = {
  'juninho-chapolin': { recrutador: 'rec-juninho-chapolin', nome: 'Juninho & Chapolin' },
  juninho: { recrutador: 'rec-juninho', nome: 'Juninho' },
  chapolin: { recrutador: 'rec-chapolin', nome: 'Chapolin' },
  inscricao: { recrutador: 'rec-raphael-nogueira', nome: 'Raphael Nogueira', distribui: true },
  // 10/12/2026 (Marcus): link do TED (/ted). LIVE entra no CRM Unike com o recrutador "TED" (time
  // STARS): passa pela Análise e segue o atendimento de sempre. TikTok Shop vai para o CRM Unike
  // Shop como indicação do recrutador "TED".
  ted: { recrutador: 'rec-ted', nome: 'TED', origem: 'site-ted', shop: RECRUTADOR_TED_NO_SHOP },
  // 10/12/2026 (Marcus): link do Raphael Nogueira (/raphael), com os dois vínculos: LIVE entra no
  // CRM Unike com o recrutador "Raphael Nogueira" (pela Análise e o atendimento de sempre);
  // TikTok Shop vai para o CRM Unike Shop como indicação do recrutador "Raphael".
  raphael: { recrutador: 'rec-raphael-nogueira', nome: 'Raphael Nogueira', origem: 'site-raphael', shop: RECRUTADOR_RAPHAEL_NO_SHOP },
  // 11/12/2026 (Marcus): link da Adriana Campos (/adriana), igual ao do Raphael: LIVE no CRM Unike
  // com a recrutadora "Adriana Campos" (Análise e atendimento de sempre); TikTok Shop no CRM Unike
  // Shop como indicação da recrutadora "Adriana Campos".
  adriana: { recrutador: 'rec-adriana-campos', nome: 'Adriana Campos', origem: 'site-adriana', shop: RECRUTADOR_ADRIANA_NO_SHOP },
  // 13/12/2026 (Marcus): 3 links, cada um é um recrutador nos dois CRMs: /cachorronamoto, /joy e
  // /cachorroejoy. LIVE no CRM Unike (Análise e atendimento de sempre); TikTok Shop no CRM Unike
  // Shop como indicação do mesmo recrutador.
  cachorronamoto: { recrutador: 'rec-cachorro-na-moto', nome: 'Cachorro na Moto', origem: 'site-cachorro-na-moto', shop: RECRUTADOR_CACHORRO_NO_SHOP },
  joy: { recrutador: 'rec-joy', nome: 'Joy', origem: 'site-joy', shop: RECRUTADOR_JOY_NO_SHOP },
  cachorroejoy: { recrutador: 'rec-cachorro-e-joy', nome: 'Cachorro e Joy', origem: 'site-cachorro-e-joy', shop: RECRUTADOR_CACHORRO_E_JOY_NO_SHOP },
  // 17/12/2026 (Marcus): link do Caio (/caio), com foto, nos dois CRMs: LIVE no CRM Unike
  // (Análise e atendimento de sempre); TikTok Shop no CRM Unike Shop como indicação do Caio.
  caio: { recrutador: 'rec-caio', nome: 'Caio', origem: 'site-caio', shop: RECRUTADOR_CAIO_NO_SHOP },
  // 17/12/2026 (Marcus): /foragido (Luan, grupo Raphael (Stars)): antes só redirecionava para a página
  // antiga, sem entrar no CRM. LIVE no CRM Unike (Análise e atendimento de sempre); Shop no CRM Unike Shop.
  foragido: { recrutador: 'rec-foragido', nome: 'Foragido', origem: 'site-foragido', shop: RECRUTADOR_FORAGIDO_NO_SHOP },
  // 14/12/2026 (Marcus: "faça um para a Andressa Carreta... vai direto para... a atendente dela"):
  // /andressa. LIVE no CRM Unike com o recrutador "Andressa Carreta" (rec-unike-andressa): a ficha
  // entra no grupo dela (Advance), passa pela Análise dela e vai direto para ela, a atendente. Igual
  // à metade dela do /inscricao. TikTok Shop: CRM Unike Shop como "Unike", como no /inscricao.
  andressa: { recrutador: 'rec-unike-andressa', nome: 'Andressa Carreta', origem: 'site-andressa-carreta' },
  // 14/12/2026 (Marcus): /unike1 — a página mostra só "Unike" (sem foto), mas por dentro o
  // recrutador é o Lucas Dentinho, nos dois CRMs: LIVE no CRM Unike (Análise e atendimento de
  // sempre) e TikTok Shop no CRM Unike Shop como indicação dele. O nome dele não aparece no link.
  unike1: { recrutador: 'rec-lucas-dentinho', nome: 'Lucas Dentinho', origem: 'site-unike1', shop: RECRUTADOR_LUCAS_DENTINHO_NO_SHOP },
  // 17/12/2026: os links de todos os recrutadores do CRM (ver ../_recrutadores.js).
  ...Object.fromEntries(Object.entries(LINKS_DOS_RECRUTADORES).map(([link, r]) => [link, { recrutador: r.recrutador, nome: r.nome, origem: `site-${link}`, shop: r.shop }])),
};
// 20/12/2026 (Marcus): link único dos parceiros (/parceiros). A pessoa escolhe quem a indicou e a
// ficha entra no recrutador escolhido (o mesmo do link individual dele). Sem escolha válida, não entra.
const HISTORICO_DOS_PARCEIROS = 'Cadastro enviado pelo link único dos parceiros (unike-facaparte.com.br/parceiros).';
export const PARCEIROS = {
  foragido: { ...LINKS.foragido, historico: HISTORICO_DOS_PARCEIROS, origem: 'site-parceiros' },
  chapolin: { ...LINKS.chapolin, historico: HISTORICO_DOS_PARCEIROS, origem: 'site-parceiros' },
  // CL7 é a equipe do Caio: a ficha entra no recrutador Caio (o mesmo do link /caio).
  cl7: { ...LINKS.caio, historico: HISTORICO_DOS_PARCEIROS, origem: 'site-parceiros' },
};
export function linkDosParceiros(url) {
  const quem = new URL(url).searchParams.get('quem') || '';
  return Object.prototype.hasOwnProperty.call(PARCEIROS, quem) ? PARCEIROS[quem] : null;
}
const HISTORICO_DA_INSCRICAO = 'Cadastro enviado pelo link de inscrição do site (unike-facaparte.com.br/inscricao).';
export const VEZ = {
  // 08/12/2026 (Marcus): a metade dele cai no recrutador de sempre, Raphael Nogueira.
  marcus: { recrutador: 'rec-raphael-nogueira', nome: 'Raphael Nogueira', historico: HISTORICO_DA_INSCRICAO },
  andressa: { recrutador: 'rec-unike-andressa', nome: 'Andressa Carreta', historico: HISTORICO_DA_INSCRICAO },
};
const linkDoEnvio = (url) => (new URL(url).searchParams.get('link') === 'parceiros' ? linkDosParceiros(url) : (LINKS[new URL(url).searchParams.get('link') || ''] ?? LINKS['juninho-chapolin']));

const resposta = (corpo, status = 200) => new Response(JSON.stringify(corpo), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
});
const texto = (valor, max) => String(valor ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// 17/12/2026 (Marcus): o +55 na frente cortava o número. Aqui o 55 do país sai quando sobra
// (12 ou 13 dígitos) e o número que chegou cortado ("55" + DDD + só 7 dígitos) ganha um aviso.
export function telefoneSem55(valor) {
  let d = String(valor ?? '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);
  return d.slice(0, 13);
}
export const telefoneCortado = (d) => d.length === 11 && d.startsWith('55') && d[2] !== '9';

export function fichaDoEnvio(envio, agora = new Date().toISOString(), id = crypto.randomUUID(), link = LINKS['juninho-chapolin']) {
  const arroba = texto(envio.at, 60).replace(/\s+/g, '').replace(/^@+/, '');
  const telefone = telefoneSem55(envio.tel);
  if (arroba.length < 2 || telefone.length < 10) return null;
  const nome = texto(envio.nome, 80);
  const idade = Math.trunc(Number(envio.idade)) || 0;
  const notas = [
    nome && `Nome: ${nome}`,
    idade && `Idade: ${idade}${idade < 18 ? ' (menor de idade)' : ''}`,
    envio.frente === 'shop' && 'Quer vender no TikTok Shop',
    telefoneCortado(telefone) && 'Telefone incompleto (veio com o 55 e cortado): chamar pelo TikTok',
    `Veio pelo link ${link.nome}`,
  ].filter(Boolean).join(' · ');
  return {
    id,
    handle: arroba,
    phone: telefone,
    recruiterId: link.recrutador,
    socialNetwork: 'TikTok',
    contentType: 'Live',
    calls: 0,
    notes: notas,
    createdAt: agora,
    updatedAt: agora,
    movedAt: agora,
    stage: 'analise',
    history: [`${link.historico || HISTORICO_PADRAO} Link ${link.nome}.`],
  };
}

async function gravarNoCrm(ficha, origem = 'site-juninho-chapolin') {
  for (let tentativa = 0; tentativa < 2; tentativa += 1) {
    try {
      const r = await fetch(`${SUPABASE}/rest/v1/crm_public_events`, {
        method: 'POST',
        headers: {
          apikey: CHAVE_PUBLICA,
          authorization: `Bearer ${CHAVE_PUBLICA}`,
          'content-type': 'application/json',
          prefer: 'return=minimal',
        },
        body: JSON.stringify({ kind: 'recruit', payload: ficha, source: origem }),
      });
      if (r.ok) return true;
      console.error('inscricao-crm: CRM respondeu', r.status, (await r.text()).slice(0, 300));
    } catch (erro) {
      console.error('inscricao-crm: CRM fora do ar', erro && erro.message);
    }
  }
  return false;
}

// De quem é a vez no link /inscricao (1 Marcus, 1 Andressa...). Se o CRM não responder, sorteia,
// para o contato nunca se perder.
export async function vezDaInscricao() {
  try {
    const r = await fetch(`${SUPABASE}/rest/v1/rpc/inscricao_do_site_proxima_vez`, {
      method: 'POST',
      headers: { apikey: CHAVE_PUBLICA, authorization: `Bearer ${CHAVE_PUBLICA}`, 'content-type': 'application/json' },
      body: '{}',
    });
    if (r.ok) {
      const vez = await r.json();
      if (VEZ[vez]) return VEZ[vez];
    }
    console.error('inscricao-crm: vez sem resposta do CRM', r.status);
  } catch (erro) {
    console.error('inscricao-crm: vez com o CRM fora do ar', erro && erro.message);
  }
  return Math.random() < 0.5 ? VEZ.marcus : VEZ.andressa;
}

// O CRM Unike Shop só aceita o @ do TikTok com letras minúsculas, números, ponto e _.
export function indicacaoDoShop(envio) {
  const arroba = String(envio.at ?? '').trim().toLowerCase()
    .replace(/^.*tiktok\.com\/@/, '')
    .replace(/^@+/, '')
    .replace(/[\s/?].*$/, '')
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 40);
  const telefone = telefoneSem55(envio.tel);
  if (arroba.length < 2 || telefone.length < 10) return null;
  return { tiktok: arroba, telefone, negociou: false };
}

async function gravarNoShop(pessoa, recrutador = RECRUTADOR_UNIKE_NO_SHOP) {
  for (let tentativa = 0; tentativa < 2; tentativa += 1) {
    try {
      const r = await fetch(`${SHOP}/rest/v1/rpc/enviar_indicacao`, {
        method: 'POST',
        headers: {
          apikey: CHAVE_PUBLICA_SHOP,
          authorization: `Bearer ${CHAVE_PUBLICA_SHOP}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ p_recrutador: recrutador, p_pessoas: [pessoa] }),
      });
      if (r.ok) return true;
      const erro = (await r.text()).slice(0, 300);
      console.error('inscricao-crm: CRM Shop respondeu', r.status, erro);
      if (r.status === 400) return false; // dado recusado: tentar de novo não muda nada
    } catch (erro) {
      console.error('inscricao-crm: CRM Shop fora do ar', erro && erro.message);
    }
  }
  return false;
}

// Para onde vai o contato: CRM Unike (ficha) ou CRM Unike Shop (indicação).
async function gravarContato(envio, link) {
  if ((link.distribui || link.shop) && envio.frente === 'shop') {
    const pessoa = indicacaoDoShop(envio);
    const noShop = pessoa ? await gravarNoShop(pessoa, link.shop || RECRUTADOR_UNIKE_NO_SHOP) : false;
    if (pessoa && !noShop) console.error('inscricao-crm: contato NAO entrou no CRM Shop', pessoa.tiktok, pessoa.telefone);
    return noShop;
  }
  // Dado inválido não vira ficha (e não gasta a vez de ninguém).
  if (!fichaDoEnvio(envio, undefined, undefined, link)) return false;
  const ficha = fichaDoEnvio(envio, undefined, undefined, link.distribui ? await vezDaInscricao() : link);
  const noCrm = await gravarNoCrm(ficha, link.distribui ? 'site-inscricao' : link.origem);
  if (!noCrm) console.error('inscricao-crm: contato NAO entrou no CRM', ficha.handle, ficha.phone);
  return noCrm;
}

export async function onRequestPost({ request }) {
  let envio;
  try { envio = await request.json(); } catch { return resposta({ ok: false }, 400); }
  if (!envio || typeof envio !== 'object' || Array.isArray(envio)) return resposta({ ok: false }, 400);

  // 19/12/2026 (Marcus): @ que não existe no TikTok não entra em lugar nenhum — a página mostra o
  // aviso embaixo do campo e a pessoa corrige. Se o TikTok não responder, segue (null).
  if (request.headers.get('x-unike-teste') !== 'sem-verificar' && await arrobaExisteNoTikTok(envio.at) === false) {
    return resposta({ ok: false, erro: 'arroba' }, 422);
  }

  // Link dos parceiros sem uma escolha válida: não entra (a ficha ficaria sem dono).
  const link = linkDoEnvio(request.url);
  if (!link) return resposta({ ok: false, erro: 'quem' }, 400);

  // O que a página já fazia continua igual. (Teste interno com o cabeçalho x-unike-teste não
  // vai para a página antiga, para não deixar contato de teste lá — no CRM ele entra e é apagado.)
  const teste = request.headers.get('x-unike-teste') === 'sem-repasse';
  const repasse = teste ? Promise.resolve(false) : fetch(`${ORIGEM}/api/inscricao`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': request.headers.get('user-agent') || '' },
    body: JSON.stringify(envio),
  }).then((r) => r.ok).catch(() => false);

  // O campo escondido da página só é preenchido por robô: não entra em CRM nenhum.
  const robo = Boolean(texto(envio.site, 200));
  const [noCrm, naPagina] = await Promise.all([robo ? Promise.resolve(false) : gravarContato(envio, link), repasse]);
  return noCrm || naPagina ? resposta({ ok: true }) : resposta({ ok: false }, 502);
}
