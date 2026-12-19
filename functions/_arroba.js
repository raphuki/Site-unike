// Verificador de @ (19/12/2026, pedido do Marcus: "se você não encontrar o arroba dentro do TikTok,
// você não vai deixar a pessoa cadastrar"). Pergunta ao próprio TikTok (oEmbed público do perfil):
// 200 = o perfil existe; 400/404 = não existe. Qualquer outra resposta (TikTok fora do ar, limite,
// bloqueio) é "não deu para conferir" e o cadastro segue — o contato nunca se perde por falha nossa.
export function arrobaLimpo(valor) {
  return String(valor ?? '').trim().toLowerCase()
    .replace(/^.*tiktok\.com\/@/, '')
    .replace(/^@+/, '')
    .replace(/[\s/?#].*$/, '');
}

/** true = existe · false = não existe · null = não deu para conferir agora. */
export async function arrobaExisteNoTikTok(valor, buscar = fetch) {
  const u = arrobaLimpo(valor);
  if (!/^[a-z0-9._]{2,24}$/.test(u)) return false;
  try {
    const r = await buscar(`https://www.tiktok.com/oembed?url=${encodeURIComponent(`https://www.tiktok.com/@${u}`)}`, {
      headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (UnikeSite; verificador de @)' },
      signal: AbortSignal.timeout(6000),
    });
    if (r.status === 200) {
      const dados = await r.json().catch(() => null);
      return Boolean(dados && dados.author_url);
    }
    if (r.status === 400 || r.status === 404) return false;
    return null;
  } catch {
    return null;
  }
}

/** Mensagem que aparece embaixo do campo do @ quando o perfil não existe. */
export const AVISO_DO_ARROBA = 'Não encontramos esse @ no TikTok. Confira se está escrito certinho (do jeito que aparece no seu perfil) e tente de novo.';
