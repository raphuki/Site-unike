// Envio das páginas do Juninho & Chapolin e do Juninho (06–07/12/2026, pedidos do Marcus).
//
// 1. O contato segue para o mesmo lugar de antes (o /api/inscricao do faca-parte-unike).
// 2. E entra no CRM Unike como ficha nova na Análise, com o recrutador "Juninho & Chapolin".
//    O time "JUNINHO & CHAPOLIN" do CRM distribui sozinho: depois que a Análise confere a
//    disponibilidade e manda para a Fila de Espera, a ficha vai direto para a Neurian.
//
// A ficha entra pela mesma fila pública que o site do recrutador usa (crm_public_events), com a
// chave pública do CRM — a mesma que já vai no navegador de quem abre o CRM.
const ORIGEM = 'https://faca-parte-unike.unikeshop.workers.dev';
const SUPABASE = 'https://bvfgfchdqxnjhvuqalhu.supabase.co';
const CHAVE_PUBLICA = 'sb_publishable_o59FhmXzXEuFLwtvbDRQhQ_Hf9RRrc7';
// Cada link tem o seu recrutador no CRM; os dois estão no time "JUNINHO & CHAPOLIN", que entrega
// para a Neurian. 07/12/2026: os links só do Juninho (/juninho) e só do Chapolin (/chapolin)
// também passaram a entrar no CRM.
const LINKS = {
  'juninho-chapolin': { recrutador: 'rec-juninho-chapolin', nome: 'Juninho & Chapolin' },
  juninho: { recrutador: 'rec-juninho', nome: 'Juninho' },
  chapolin: { recrutador: 'rec-chapolin', nome: 'Chapolin' },
};
const linkDoEnvio = (url) => LINKS[new URL(url).searchParams.get('link') || ''] ?? LINKS['juninho-chapolin'];

const resposta = (corpo, status = 200) => new Response(JSON.stringify(corpo), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
});
const texto = (valor, max) => String(valor ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export function fichaDoEnvio(envio, agora = new Date().toISOString(), id = crypto.randomUUID(), link = LINKS['juninho-chapolin']) {
  const arroba = texto(envio.at, 60).replace(/\s+/g, '').replace(/^@+/, '');
  const telefone = String(envio.tel ?? '').replace(/\D/g, '').slice(0, 13);
  if (arroba.length < 2 || telefone.length < 10) return null;
  const nome = texto(envio.nome, 80);
  const idade = Math.trunc(Number(envio.idade)) || 0;
  const notas = [
    nome && `Nome: ${nome}`,
    idade && `Idade: ${idade}${idade < 18 ? ' (menor de idade)' : ''}`,
    envio.frente === 'shop' && 'Quer vender no TikTok Shop',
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
    history: [`Cadastro enviado pelo site exclusivo do recrutador. Link ${link.nome}.`],
  };
}

async function gravarNoCrm(ficha) {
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
        body: JSON.stringify({ kind: 'recruit', payload: ficha, source: 'site-juninho-chapolin' }),
      });
      if (r.ok) return true;
      console.error('inscricao-crm: CRM respondeu', r.status, (await r.text()).slice(0, 300));
    } catch (erro) {
      console.error('inscricao-crm: CRM fora do ar', erro && erro.message);
    }
  }
  return false;
}

export async function onRequestPost({ request }) {
  let envio;
  try { envio = await request.json(); } catch { return resposta({ ok: false }, 400); }
  if (!envio || typeof envio !== 'object' || Array.isArray(envio)) return resposta({ ok: false }, 400);

  // O que a página já fazia continua igual.
  const repasse = fetch(`${ORIGEM}/api/inscricao`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': request.headers.get('user-agent') || '' },
    body: JSON.stringify(envio),
  }).then((r) => r.ok).catch(() => false);

  // O campo escondido da página só é preenchido por robô: não vira ficha no CRM.
  const ficha = texto(envio.site, 200) ? null : fichaDoEnvio(envio, undefined, undefined, linkDoEnvio(request.url));
  const [noCrm, naPagina] = await Promise.all([ficha ? gravarNoCrm(ficha) : Promise.resolve(false), repasse]);
  if (ficha && !noCrm) console.error('inscricao-crm: contato NAO entrou no CRM', ficha.handle, ficha.phone);
  return noCrm || naPagina ? resposta({ ok: true }) : resposta({ ok: false }, 502);
}
