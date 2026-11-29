// Amigo Secreto Unike — servidor do jogo (Cloudflare Pages Function + D1, binding "DB").
// Não mexe em nada do site: usa tabelas próprias (amigo_*) e só responde em /amigosecreto/api/*.
// Motor do jogo: mesma lógica roda no servidor (Cloudflare) e na prévia (navegador).
const Engine = (() => {
  const EMOJIS = ['🦊','🐼','🦁','🐸','🐙','🦄','🐯','🐨','🐵','🦉','🐧','🐶','🐱','🦖','🐝','🦋','🐢','🦩','🐳','🦥','🐰','🐻','🦜','🐺','🦝','🐷','🐮','🦈','🦒','🐲','🦔','🐞'];
  const GUESS_PTS = [1000, 800, 600, 400];
  const QUIZ_MS = 20000;
  const PHRASE_MAX = 90;

  const DEFAULTS = {
    "warm": [
      "abriu uma live e ficou mais de 1 hora e 5 minutos",
      "respondeu creator depois da meia-noite",
      "entrou numa live \"só 5 minutinhos\" e perdeu a hora",
      "mandou presente em live com o próprio dinheiro",
      "falou numa reunião com o microfone mutado",
      "ficou acordado de madrugada por causa de uma batalha",
      "assistiu live no banheiro",
      "sonhou com o trabalho ou com um creator",
      "chorou assistindo uma live",
      "ficou com preguiça ou raiva de um creator",
      "pensou em virar creator"
    ],
    "micos": [
      "Mímica: descreva seu amigo secreto sem falar nada",
      "Imite o jeito de falar do seu amigo secreto",
      "Venda seu amigo secreto como se fosse um produto numa live",
      "imite uma batalha contra seu amigo secreto como se fosse numa live",
      "recrute seu amigo secreto como se ele fosse um creator novo, qual tipo de creator ele seria?",
      "Abra uma live e agradeça os presentes como se o gifter fosse seu amigo secreto",
      "Dê o feedback de creator manager para o seu amigo secreto, sem falar o nome",
      "Cante um trecho de música que lembra seu amigo secreto",
      "Descreva em tom de novela mexicana, só com elogios exagerados",
      "Descreva seu amigo secreto como narrador de futebol",
      "Duas verdades e uma mentira sobre seu amigo secreto",
      "Faça a dancinha que mais combina com seu amigo secreto",
      "Apresente seu amigo secreto como documentário de vida selvagem",
      "Descreva o presente sussurrando, estilo ASMR",
      "Faça um discurso de premiação entregando o presente pro seu amigo secreto",
      "A plateia faz 5 perguntas e você só responde \"sim\" ou \"não\""
    ],
    "micos2": [
      "Venda numa live o presente que você comprou, sem dizer para quem é",
      "Descreva a pessoa só pelo que você está vendo agora",
      "Dê 3 pistas: área onde trabalha, primeira letra do nome e cor da roupa hoje",
      "Invente a biografia do seu amigo secreto em 20 segundos. Pode chutar tudo",
      "Chute 3 coisas sobre seu amigo secreto. Depois da revelação ele conta o que você acertou",
      "Soletre o nome do seu amigo secreto usando o corpo",
      "Conte como foi escolher o presente, em tom de novela mexicana",
      "Relatório de detetive: conte o que você descobriu pesquisando para comprar o presente",
      "Mímica: mostre onde a pessoa trabalha e a primeira letra do nome, sem falar",
      "Dê as boas-vindas como se fosse o primeiro dia do seu amigo secreto na Unike, sem dizer o nome",
      "A plateia faz 5 perguntas e você só responde \"sim\" ou \"não\"",
      "Descreva o presente sussurrando, estilo ASMR",
      "Ande em câmera lenta até perto do seu amigo secreto, cantarolando uma musica infantil"
    ],
    "quiz": [
      {
        "q": "Qual é o presente mais barato do TikTok LIVE?",
        "opts": [
          "Rosa",
          "Leão",
          "Galáxia",
          "Universo TikTok"
        ],
        "a": 0
      },
      {
        "q": "O que o creator recebe quando ganha presentes na live?",
        "opts": [
          "Diamantes",
          "Moedas",
          "Estrelas",
          "Pontos"
        ],
        "a": 0
      },
      {
        "q": "Com o que o espectador compra presentes para mandar na live?",
        "opts": [
          "Moedas",
          "Diamantes",
          "Curtidas",
          "Rosas"
        ],
        "a": 0
      },
      {
        "q": "Quantas moedas custa uma Rosa?",
        "opts": [
          "1",
          "5",
          "10",
          "100"
        ],
        "a": 0
      },
      {
        "q": "Qual a idade mínima para abrir uma live no TikTok?",
        "opts": [
          "18 anos",
          "16 anos",
          "13 anos",
          "21 anos"
        ],
        "a": 0
      },
      {
        "q": "Qual destes presentes custa mais moedas?",
        "opts": [
          "Universo TikTok",
          "Leão",
          "Galáxia",
          "Rosa"
        ],
        "a": 0
      },
      {
        "q": "Qual empresa é dona do TikTok?",
        "opts": [
          "ByteDance",
          "Meta",
          "Tencent",
          "Google"
        ],
        "a": 0
      },
      {
        "q": "Quantas moedas custa uma Galáxia?",
        "opts": [
          "1.000",
          "500",
          "5.000",
          "10.000"
        ],
        "a": 0
      },
      {
        "q": "Qual app se juntou ao TikTok em 2018?",
        "opts": [
          "Musical.ly",
          "Vine",
          "Kwai",
          "Snapchat"
        ],
        "a": 0
      },
      {
        "q": "Como se chama a versão chinesa do TikTok?",
        "opts": [
          "Douyin",
          "WeChat",
          "Weibo",
          "Kwai"
        ],
        "a": 0
      },
      {
        "q": "Quantas moedas custa um Leão?",
        "opts": [
          "29.999",
          "19.999",
          "25.999",
          "34.999"
        ],
        "a": 0
      },
      {
        "q": "Quantas moedas custa o Universo TikTok?",
        "opts": [
          "44.999",
          "34.999",
          "39.999",
          "49.999"
        ],
        "a": 0
      },
      {
        "q": "Em que ano a ByteDance, dona do TikTok, foi fundada?",
        "opts": [
          "2012",
          "2010",
          "2014",
          "2016"
        ],
        "a": 0
      },
      {
        "q": "Em que mês de 2018 o Musical.ly virou TikTok?",
        "opts": [
          "Agosto",
          "Março",
          "Junho",
          "Novembro"
        ],
        "a": 0
      },
      {
        "q": "Em que ano o Douyin, o TikTok chinês, foi lançado?",
        "opts": [
          "2016",
          "2014",
          "2015",
          "2017"
        ],
        "a": 0
      }
    ],
    "hard": [
      {
        "q": "Em que ano o Musical.ly foi lançado?",
        "opts": [
          "2014",
          "2012",
          "2016"
        ],
        "a": 0
      },
      {
        "q": "Em que cidade o Musical.ly foi criado?",
        "opts": [
          "Xangai",
          "Pequim",
          "São Francisco"
        ],
        "a": 0
      },
      {
        "q": "Quanto a ByteDance pagou pelo Musical.ly, aproximadamente?",
        "opts": [
          "US$ 1 bilhão",
          "US$ 100 milhões",
          "US$ 5 bilhões"
        ],
        "a": 0
      },
      {
        "q": "Quem fundou a ByteDance?",
        "opts": [
          "Zhang Yiming",
          "Lei Jun",
          "Robin Li"
        ],
        "a": 0
      },
      {
        "q": "Quantos segundos tinha, no máximo, um vídeo do TikTok no começo?",
        "opts": [
          "15",
          "30",
          "60"
        ],
        "a": 0
      }
    ],
    "fr": [
      "Que o seu Natal tenha tudo de bom que você espalha por aí.",
      "Que 2027 te traga motivos novos para sorrir todo dia.",
      "Você faz parte do que torna a Unike especial. Feliz Natal!",
      "Que não te falte saúde, paz e gente boa por perto.",
      "Escolhi esse presente pensando em te ver sorrir.",
      "Foi um prazer te tirar. Que venha um ano lindo para você."
    ],
    "frk": [
      "Trabalhar com você deixa os dias mais leves. Obrigado por isso.",
      "Você merece cada conquista que vem por aí.",
      "Obrigado por ser quem você é, dentro e fora do trabalho."
    ],
    "frn": [
      "Ainda não te conheço bem, mas já torço muito por você.",
      "Que 2027 seja o ano da gente se conhecer melhor.",
      "Mesmo de longe, dá para ver a pessoa incrível que você é."
    ]
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clean = (t, n) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim().slice(0, n);

  function init(content) {
    return { phase: 'lobby', sub: '', players: {}, order: [], content: content || clone(DEFAULTS), warm: null, quiz: null, reveal: null, history: [], nextId: null, usedMicos: [], spin: 0, qi: 0, hi: 0, sd: null, back: null, winners: [] };
  }

  function uniqueName(s, name, selfId) {
    const taken = new Set(s.order.filter((id) => id !== selfId).map((id) => s.players[id].name.toLowerCase()));
    if (!taken.has(name.toLowerCase())) return name;
    for (let i = 2; i < 99; i++) if (!taken.has((name + ' ' + i).toLowerCase())) return name + ' ' + i;
    return name;
  }

  function addPlayer(s, id, name, emoji, phone) {
    name = clean(name, 18);
    if (!name) return;
    const used = new Set(s.order.map((i) => s.players[i].emoji));
    const free = EMOJIS.filter((e) => !used.has(e));
    if (!emoji || EMOJIS.indexOf(emoji) < 0) emoji = free[0] || EMOJIS[s.order.length % EMOJIS.length];
    s.players[id] = { id, name: uniqueName(s, name, id), emoji, score: 0, tq: 0, gain: 0, drew: null, knows: null, phrase: '', photo: 0, clues: [], ready: false, revealed: false, received: false, phone: !!phone };
    s.order.push(id);
  }

  function removePlayer(s, id) {
    if (!s.players[id]) return;
    delete s.players[id];
    s.order = s.order.filter((i) => i !== id);
    for (const pid of s.order) { const p = s.players[pid]; if (p.drew === id) { p.drew = null; p.ready = false; } }
    if (s.nextId === id) s.nextId = null;
    if (s.reveal && s.reveal.cur === id) { s.reveal = null; s.sub = 'intro'; }
  }

  const clearGain = (s) => { for (const id of s.order) s.players[id].gain = 0; };
  const give = (s, id, pts) => { const p = s.players[id]; if (p) { p.score += pts; p.gain = pts; } };

  // ---------- fases ----------
  function startWarm(s) {
    if (!s.content.warm.length) return startReveal(s);
    s.phase = 'warm'; s.sub = 'vote'; s.warm = { i: 0, votes: {}, result: null }; clearGain(s);
  }
  function closeWarm(s) {
    const yes = [], no = [];
    for (const [pid, v] of Object.entries(s.warm.votes)) if (s.players[pid]) (v ? yes : no).push(pid);
    s.warm.result = { yes, no: no.length }; s.sub = 'result';
  }
  const qList = (s) => (s.quiz.kind === 'sd' ? (s.content.hard || []) : s.content.quiz);
  function startQ(s, ctx, kind, i, elig) {
    s.quiz = { kind, i, answers: {}, elig: elig || null, ok: [] };
    const q = qList(s)[i];
    const map = q.opts.map((_, k) => k);
    for (let k = map.length - 1; k > 0; k--) { const j = Math.floor(ctx.rnd() * (k + 1)); [map[k], map[j]] = [map[j], map[k]]; }
    s.quiz.map = map; s.quiz.start = ctx.now; s.quiz.deadline = ctx.now + QUIZ_MS; s.phase = 'quiz'; s.sub = 'q'; clearGain(s);
  }
  function ask(s, ctx) {
    if (s.qi >= s.content.quiz.length || s.phase === 'quiz') return;
    s.back = { phase: s.phase, sub: s.sub };
    startQ(s, ctx, 'n', s.qi++);
  }
  function closeQ(s) {
    const q = qList(s)[s.quiz.i], right = s.quiz.map.indexOf(q.a), ok = [];
    clearGain(s);
    for (const [pid, a] of Object.entries(s.quiz.answers)) if (a.c === right && s.players[pid]) ok.push(pid);
    s.quiz.ok = ok; s.quiz.times = {};
    for (const pid of ok) s.quiz.times[pid] = s.quiz.answers[pid].t - s.quiz.start;
    if (s.quiz.kind === 'n') for (const pid of ok) { const p = s.players[pid]; p.score++; p.gain = 1; p.tq = (p.tq || 0) + s.quiz.times[pid]; }
    else {
      const d = s.sd, C = d.cont.filter((id) => ok.indexOf(id) >= 0);
      if (C.length > d.slots) d.cont = C;
      else if (C.length) { d.won.push(...C); d.slots -= C.length; d.cont = d.cont.filter((id) => C.indexOf(id) < 0); }
      if (d.slots > 0 && d.cont.length <= d.slots) { d.won.push(...d.cont); d.slots -= d.cont.length; d.cont = []; }
      if (d.slots <= 0) d.cont = [];
    }
    s.sub = 'answer';
  }
  const byScore = (s) => s.order.slice().sort((a, b) => s.players[b].score - s.players[a].score || (s.players[a].tq || 0) - (s.players[b].tq || 0));
  function tieInfo(s) {
    const r = byScore(s);
    if (r.length <= 2) return { won: r, cont: [], slots: 0 };
    const s2 = s.players[r[1]].score;
    const A = r.filter((id) => s.players[id].score > s2), T = r.filter((id) => s.players[id].score === s2);
    if (A.length + T.length === 2) return { won: A.concat(T), cont: [], slots: 0 };
    return { won: A, cont: T, slots: 2 - A.length };
  }
  function goFinal(s) {
    if (!s.qi) { s.phase = 'podium'; s.sub = ''; s.winners = []; return; }
    s.phase = 'final'; s.sub = 'rank'; clearGain(s);
  }
  function finish(s) {
    const d = s.sd;
    if (d && d.slots > 0 && d.cont.length) { const t = (s.quiz && s.quiz.times) || {}; const c = d.cont.slice().sort((a, b) => (t[a] == null ? 1e9 : t[a]) - (t[b] == null ? 1e9 : t[b])); d.won.push(...c.slice(0, d.slots)); }
    s.winners = d ? d.won.slice(0, 2) : tieInfo(s).won.concat(byScore(s)).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 2);
    s.phase = 'podium'; s.sub = '';
  }
  function startReveal(s) { s.phase = 'reveal'; s.sub = 'intro'; s.reveal = null; clearGain(s); }

  function pickMico(s, ctx, kind) {
    const a2 = s.content.micos2 || [];
    const all = kind === 'n' && a2.length ? a2 : (s.content.micos.length ? s.content.micos : a2);
    const prev = s.reveal && s.reveal.mico;
    if (!all.length) return '';
    let pool = all.filter((m) => s.usedMicos.indexOf(m) < 0);
    if (!pool.length) { s.usedMicos = []; pool = all.slice(); }
    if (pool.length > 1) pool = pool.filter((m) => m !== prev);
    const m = pool[Math.floor(ctx.rnd() * pool.length)];
    s.usedMicos.push(m);
    return m;
  }
  function pickTurn(s, ctx, id) {
    const left = s.order.filter((i) => !s.players[i].revealed);
    if (!left.length) return goFinal(s);
    let cur = id && left.indexOf(id) >= 0 ? id : null;
    if (!cur && s.nextId && left.indexOf(s.nextId) >= 0) cur = s.nextId;
    if (!cur) cur = left[Math.floor(ctx.rnd() * left.length)];
    s.spin++;
    const kind = s.players[cur].knows === false ? 'n' : 'k';
    s.reveal = null;
    s.reveal = { cur, kind, mico: pickMico(s, ctx, kind), shown: 0, votes: {}, target: null, right: [] };
    s.sub = 'turn'; clearGain(s);
  }
  function doReveal(s) {
    const r = s.reveal, cur = s.players[r.cur];
    const target = (r.target && s.players[r.target]) ? r.target : cur.drew;
    if (!target || !s.players[target]) { r.need = true; return; }
    r.need = false; r.target = target; r.right = [];
    clearGain(s);
    for (const [pid, v] of Object.entries(r.votes)) if (v.target === target && s.players[pid]) { give(s, pid, GUESS_PTS[v.shown] || 400); r.right.push(pid); }
    cur.revealed = true; s.players[target].received = true;
    s.history.push({ from: r.cur, to: target });
    s.nextId = target; s.sub = 'revealed';
  }

  function next(s, ctx) {
    if (s.phase === 'lobby') startWarm(s);
    else if (s.phase === 'clues') startWarm(s);
    else if (s.phase === 'warm') {
      if (s.sub === 'vote') closeWarm(s);
      else if (s.warm.i + 1 >= s.content.warm.length) startReveal(s);
      else { s.warm = { i: s.warm.i + 1, votes: {}, result: null }; s.sub = 'vote'; clearGain(s); }
    } else if (s.phase === 'quiz') {
      if (s.sub === 'q') closeQ(s);
      else if (s.quiz.kind === 'n') { const b = s.back || { phase: 'reveal', sub: 'intro' }; s.back = null; s.phase = b.phase; s.sub = b.sub; clearGain(s); if (s.phase === 'reveal') { if (s.sub === 'intro' || s.sub === 'revealed') pickTurn(s, ctx); } else if (s.phase === 'warm' && s.sub === 'result') next(s, ctx); }
      else if (!s.sd.cont.length || s.hi >= (s.content.hard || []).length) finish(s);
      else startQ(s, ctx, 'sd', s.hi++, s.sd.cont.slice());
    } else if (s.phase === 'final') {
      const t = tieInfo(s);
      s.sd = { won: t.won.slice(), cont: t.cont.slice(), slots: t.slots };
      if (!t.cont.length || !(s.content.hard || []).length || s.hi >= s.content.hard.length) finish(s);
      else startQ(s, ctx, 'sd', s.hi++, s.sd.cont.slice());
    } else if (s.phase === 'reveal') {
      if (s.sub === 'intro' || s.sub === 'revealed') pickTurn(s, ctx);

    }
  }

  function apply(s, a, ctx) {
    if (!a || typeof a.type !== 'string') return s;
    const me = ctx.pid && s.players[ctx.pid];
    switch (a.type) {
      case 'join':
        if (!ctx.pid) break;
        if (me) { const n = clean(a.name, 18); if (n) me.name = uniqueName(s, n, me.id); if (EMOJIS.indexOf(a.emoji) >= 0) me.emoji = a.emoji; me.phone = true; }
        else addPlayer(s, ctx.pid, a.name, a.emoji, true);
        break;
      case 'clues': {
        if (!me || me.revealed) break;
        if (a.drew && a.drew !== me.id && s.players[a.drew]) me.drew = a.drew;
        me.clues = (Array.isArray(a.clues) ? a.clues : []).slice(0, 3).map((c) => clean(c, 90)).filter(Boolean);
        me.ready = !!me.drew;
        break;
      }
      case 'wvote':
        if (me && s.phase === 'warm' && s.sub === 'vote') s.warm.votes[me.id] = !!a.v;
        break;
      case 'qans':
        if (me && s.phase === 'quiz' && s.sub === 'q' && ctx.now <= s.quiz.deadline + 800 && !s.quiz.answers[me.id] && a.c >= 0 && a.c < s.quiz.map.length && (!s.quiz.elig || s.quiz.elig.indexOf(me.id) >= 0)) {
          s.quiz.answers[me.id] = { c: a.c | 0, t: ctx.now };
          const phones = s.order.filter((i) => s.players[i].phone && (!s.quiz.elig || s.quiz.elig.indexOf(i) >= 0));
          if (phones.length && phones.every((i) => s.quiz.answers[i])) closeQ(s);
        }
        break;
      case 'guess':
        if (me && s.phase === 'reveal' && s.sub === 'guess' && me.id !== s.reveal.cur && s.players[a.target] && a.target !== s.reveal.cur)
          s.reveal.votes[me.id] = { target: a.target, shown: s.reveal.shown };
        break;
      case 'drew':
        if (me && !me.revealed && s.players[a.id] && a.id !== me.id) { me.drew = a.id; me.ready = true; }
        break;
      case 'phrase':
        if (me && !me.revealed) me.phrase = clean(a.text, PHRASE_MAX);
        break;
      case 'knows':
        if (!me) break;
        me.knows = !!a.v;
        break;
      case 'mytarget':
        if (me && s.phase === 'reveal' && s.sub === 'guess' && me.id === s.reveal.cur && s.players[a.id] && a.id !== me.id) { s.reveal.target = a.id; doReveal(s); }
        break;
      case 'tick':
        if (s.phase === 'quiz' && s.sub === 'q' && ctx.now >= s.quiz.deadline) closeQ(s);
        break;
      default:
        if (!ctx.host) break;
        hostAction(s, a, ctx);
    }
    return s;
  }

  function hostAction(s, a, ctx) {
    switch (a.type) {
      case 'next': next(s, ctx); break;
      case 'reveal': if (s.phase === 'reveal' && s.sub === 'turn') doReveal(s); break;
      case 'ask': if ((s.phase === 'reveal' && (s.sub === 'intro' || s.sub === 'revealed')) || (s.phase === 'warm' && s.sub === 'result')) ask(s, ctx); break;
      case 'add': { const nid = typeof a.id === 'string' && /^x[a-z0-9]{6,20}$/.test(a.id) && !s.players[a.id] ? a.id : 'x' + Math.floor(ctx.rnd() * 1e9).toString(36) + 'q'; addPlayer(s, nid, a.name, null, false); break; }
      case 'addmany': { const have = new Set(s.order.map((i) => s.players[i].name.toLowerCase())); for (const raw of (Array.isArray(a.names) ? a.names : []).slice(0, 80)) { const n = clean(raw, 18); if (!n || have.has(n.toLowerCase()) || s.order.length >= 120) continue; have.add(n.toLowerCase()); addPlayer(s, 'x' + Math.floor(ctx.rnd() * 1e9).toString(36) + 'm' + s.order.length, n, null, false); } break; }
      case 'unjoin': { const p = s.players[a.id]; if (p && !p.revealed) { p.phone = false; p.drew = null; p.knows = null; p.phrase = ''; p.ready = false; p.clues = []; } break; }
      case 'music': s.music = s.music === false; break;
      case 'remove': removePlayer(s, a.id); break;
      case 'photo': if (s.players[a.id]) s.players[a.id].photo = (s.players[a.id].photo || 0) + 1; break;
      case 'pts': if (s.players[a.id]) s.players[a.id].score = Math.max(0, s.players[a.id].score + (a.d | 0)); break;
      case 'clue': if (s.phase === 'reveal' && s.sub === 'guess') { const n = s.players[s.reveal.cur].clues.length; if (s.reveal.shown < Math.min(3, n)) s.reveal.shown++; } break;
      case 'spin': if (s.phase === 'reveal' && (s.sub === 'turn' || s.sub === 'guess')) s.reveal.mico = pickMico(s, ctx, s.reveal.kind); break;
      case 'kind': if (s.phase === 'reveal' && (s.sub === 'turn' || s.sub === 'guess')) { s.reveal.kind = s.reveal.kind === 'n' ? 'k' : 'n'; s.reveal.mico = pickMico(s, ctx, s.reveal.kind); } break;
      case 'pick': if (s.phase === 'reveal' && s.sub !== 'guess') pickTurn(s, ctx, a.id); break;
      case 'target': if (s.phase === 'reveal' && s.reveal && s.players[a.id] && a.id !== s.reveal.cur) { s.reveal.target = a.id; if (s.sub === 'guess' || s.sub === 'turn') doReveal(s); } break;
      case 'goto':
        if (a.phase === 'lobby') { s.phase = 'lobby'; s.sub = ''; }
        else if (a.phase === 'clues') { s.phase = 'clues'; s.sub = ''; }
        else if (a.phase === 'warm') startWarm(s);
        else if (a.phase === 'reveal') startReveal(s);
        else if (a.phase === 'final') goFinal(s);
        break;
      case 'content': {
        const c = a.content || {};
        if (Array.isArray(c.warm)) s.content.warm = c.warm.map((x) => clean(x, 120)).filter(Boolean).slice(0, 30);
        for (const k of ['fr', 'frk', 'frn']) if (Array.isArray(c[k])) s.content[k] = c[k].map((x) => clean(x, PHRASE_MAX)).filter(Boolean).slice(0, 20);
        if (Array.isArray(c.micos2)) s.content.micos2 = c.micos2.map((x) => clean(x, 140)).filter(Boolean).slice(0, 60);
        if (Array.isArray(c.micos)) s.content.micos = c.micos.map((x) => clean(x, 140)).filter(Boolean).slice(0, 60);
        if (Array.isArray(c.hard)) s.content.hard = c.hard.map((q) => ({ q: clean(q.q, 160), opts: (q.opts || []).slice(0, 4).map((o) => clean(o, 50)).filter((o, i) => o || i === 0), a: 0 })).filter((q) => q.q && q.opts.length >= 2 && q.opts.every(Boolean)).slice(0, 30);
        if (Array.isArray(c.quiz)) s.content.quiz = c.quiz.map((q) => ({ q: clean(q.q, 160), opts: (q.opts || []).slice(0, 4).map((o) => clean(o, 50)).filter((o, i) => o || i === 0), a: 0 })).filter((q) => q.q && q.opts.length >= 2 && q.opts.every(Boolean)).slice(0, 30);
        break;
      }
      case 'reset': {
        const keep = a.keepPlayers;
        const fresh = init(s.content); fresh.music = s.music;
        if (keep) for (const id of s.order) { const p = s.players[id]; fresh.players[id] = { id, name: p.name, emoji: p.emoji, score: 0, tq: 0, gain: 0, drew: p.drew, knows: p.knows, phrase: p.phrase || '', photo: p.photo || 0, clues: p.clues, ready: p.ready, revealed: false, received: false, phone: p.phone }; fresh.order.push(id); }
        for (const k of Object.keys(s)) delete s[k];
        Object.assign(s, fresh);
        break;
      }
    }
  }

  const fr = (s, k) => (Array.isArray(s.content[k]) ? s.content[k] : DEFAULTS[k]);
  // ---------- o que cada tela enxerga (segredos nunca saem daqui) ----------
  function view(s, who, online) {
    const on = online || {};
    const P = s.order.map((id) => { const p = s.players[id]; return { id, name: p.name, emoji: p.emoji, photo: p.photo || 0, score: p.score, ready: p.ready, revealed: p.revealed, received: p.received, phone: p.phone, on: !!on[id] }; });
    const v = { phase: s.phase, sub: s.sub, players: P, history: s.history, left: s.order.filter((i) => !s.players[i].revealed).length, counts: { warm: s.content.warm.length, quiz: s.content.quiz.length, micos: s.content.micos.length }, qi: s.qi, winners: s.winners || [], music: s.music !== false, phr: { all: fr(s, 'fr'), k: fr(s, 'frk'), n: fr(s, 'frn'), max: PHRASE_MAX } };
    if (s.phase === 'final') { const t = tieInfo(s); v.final = { cont: t.cont, slots: t.slots, won: t.won, hard: (s.content.hard || []).length - s.hi }; }
    if (s.phase === 'warm' && s.warm) {
      v.warm = { i: s.warm.i, n: s.content.warm.length, q: s.content.warm[s.warm.i], count: Object.keys(s.warm.votes).length };
      if (s.sub === 'result') v.warm.result = s.warm.result;
    }
    if (s.phase === 'quiz' && s.quiz) {
      const q = qList(s)[s.quiz.i];
      v.quiz = { i: s.quiz.i, n: s.content.quiz.length, kind: s.quiz.kind, elig: s.quiz.elig };
      if (s.quiz.kind === 'sd') v.quiz.sd = { cont: s.sd.cont, won: s.sd.won, slots: s.sd.slots, more: s.hi < (s.content.hard || []).length };
      if (q) {
        Object.assign(v.quiz, { q: q.q, opts: s.quiz.map.map((k) => q.opts[k]), start: s.quiz.start, deadline: s.quiz.deadline, count: Object.keys(s.quiz.answers).length });
        if (s.sub !== 'q') { v.quiz.a = s.quiz.map.indexOf(q.a); const d = [0, 0, 0, 0]; for (const x of Object.values(s.quiz.answers)) d[x.c]++; v.quiz.dist = d; v.quiz.ok = s.quiz.ok; }
      }
    }
    if (s.phase === 'reveal' && s.reveal) {
      const r = s.reveal, cur = s.players[r.cur];
      v.reveal = { cur: r.cur, mico: r.mico, spin: s.spin, shown: r.shown, clues: cur.clues.slice(0, r.shown), nclues: Math.min(3, cur.clues.length), count: Object.keys(r.votes).length, worth: GUESS_PTS[r.shown], need: !!r.need, known: !!(cur.drew && s.players[cur.drew]), kind: r.kind, pool: (r.kind === 'n' && (s.content.micos2 || []).length ? s.content.micos2 : s.content.micos).slice(0, 20) };
      const tl = {}; for (const x of Object.values(r.votes)) tl[x.target] = (tl[x.target] || 0) + 1;
      v.reveal.tally = Object.entries(tl).map(([id, c]) => ({ id, c })).sort((a, b) => b.c - a.c).slice(0, 5);
      if (s.sub === 'revealed') { v.reveal.target = r.target; v.reveal.right = r.right; v.reveal.phrase = cur.phrase || ''; }
    }
    if (who.pid && s.players[who.pid]) {
      const p = s.players[who.pid];
      v.me = { id: p.id, knows: p.knows, phrase: p.phrase || '', drew: p.drew, clues: p.clues, ready: p.ready, gain: p.gain, revealed: p.revealed };
      if (s.phase === 'warm') v.me.wvote = p.id in s.warm.votes ? s.warm.votes[p.id] : null;
      if (s.phase === 'quiz') v.me.qans = s.quiz.answers[p.id] ? s.quiz.answers[p.id].c : null;
      if (s.phase === 'reveal' && s.reveal) v.me.guess = s.reveal.votes[p.id] ? s.reveal.votes[p.id].target : null;
    }
    if (who.host) { v.host = true; v.content = Object.assign({ fr: DEFAULTS.fr, frk: DEFAULTS.frk, frn: DEFAULTS.frn }, s.content); }
    return v;
  }

  return { init, apply, view, EMOJIS, DEFAULTS, QUIZ_MS, GUESS_PTS };
})();

const HASH = '29592d4c2a3a4133d01097caefb1028aeb28dd7e2baacf7cb27f876bcf021db8';
const J = (b, st = 200) => new Response(JSON.stringify(b), { status: st, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS amigo_game(id INTEGER PRIMARY KEY, ver INTEGER, deadline INTEGER, state TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS amigo_seen(pid TEXT PRIMARY KEY, ts INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS amigo_photo(pid TEXT PRIMARY KEY, data TEXT)'),
    db.prepare("INSERT OR IGNORE INTO amigo_game(id,ver,deadline,state) VALUES(1,1,0,'')"),
  ]);
  ready = true;
}
async function load(db) { const r = await db.prepare('SELECT ver,state FROM amigo_game WHERE id=1').first(); return { ver: r.ver, S: r.state ? JSON.parse(r.state) : Engine.init() }; }
async function mutate(db, fn) {
  for (let i = 0; i < 14; i++) {
    const { ver, S } = await load(db);
    const out = fn(S);
    const dl = S.phase === 'quiz' && S.sub === 'q' ? S.quiz.deadline : 0;
    const res = await db.prepare('UPDATE amigo_game SET ver=?,deadline=?,state=? WHERE id=1 AND ver=?').bind(ver + 1, dl, JSON.stringify(S), ver).run();
    if (res.meta.changes) return { ver: ver + 1, S, out };
    await sleep(20 + Math.random() * (60 + i * 40));
  }
  throw new Error('busy');
}
async function online(db) { const r = await db.prepare('SELECT pid FROM amigo_seen WHERE ts>?').bind(Date.now() - 45000).all(); const o = {}; for (const x of r.results) o[x.pid] = true; return o; }
const ctxOf = (w) => ({ pid: w.role === 'p' ? w.pid : null, host: w.host, now: Date.now(), rnd: Math.random });
const viewMsg = (ver, S, w, on) => ({ t: 'view', ver, now: Date.now(), v: Engine.view(S, { pid: w.role === 'p' ? w.pid : null, host: w.host }, on) });

export async function onRequest({ request, env, params }) {
  if (!env.DB) return J({ ok: false, err: 'sem banco' }, 503);
  const db = env.DB, url = new URL(request.url), q = url.searchParams;
  const route = Array.isArray(params.path) ? params.path.join('/') : String(params.path || '');
  try {
    await init(db);
    if (route === 'photo' && request.method === 'GET') {
      const r = await db.prepare('SELECT data FROM amigo_photo WHERE pid=?').bind(q.get('id') || '').first();
      if (!r) return new Response('', { status: 404 });
      const bin = atob(r.data.split(',')[1]), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      return new Response(buf, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
    }
    const k = q.get('k') || '';
    const w = { role: q.get('role') === 'tv' ? 'tv' : 'p', pid: (q.get('pid') || '').replace(/[^a-z0-9]/gi, '').slice(0, 24), host: !!k && (await sha(k)) === HASH };
    if (route === 'poll' && request.method === 'GET') {
      const v = Number(q.get('v')) || 0;
      if (w.role === 'p' && w.pid) await db.prepare('INSERT INTO amigo_seen(pid,ts) VALUES(?,?) ON CONFLICT(pid) DO UPDATE SET ts=excluded.ts').bind(w.pid, Date.now()).run();
      let changed = false;
      for (let i = 0; i < 30; i++) {
        const row = await db.prepare('SELECT ver,deadline FROM amigo_game WHERE id=1').first();
        if (row.deadline && Date.now() >= row.deadline) { await mutate(db, (S) => Engine.apply(S, { type: 'tick' }, { pid: null, host: false, now: Date.now(), rnd: Math.random })); changed = true; break; }
        if (row.ver !== v) { changed = true; break; }
        await sleep(700);
      }
      if (!changed) return J({ t: 'same', now: Date.now() });
      const { ver, S } = await load(db);
      return J(viewMsg(ver, S, w, await online(db)));
    }
    if (request.method !== 'POST') return J({ ok: false }, 405);
    let body; try { body = await request.json(); } catch (e) { return J({ ok: false }, 400); }
    if (route === 'act') {
      if (body.claim) {
        const id = String(body.claim);
        if (w.role !== 'p') return J({ t: 'same', now: Date.now() });
        const r = await mutate(db, (S) => { if (!S.players[id]) return false; S.players[id].phone = true; return true; });
        if (!r.out) return J({ t: 'same', now: Date.now() });
        await db.prepare('INSERT INTO amigo_seen(pid,ts) VALUES(?,?) ON CONFLICT(pid) DO UPDATE SET ts=excluded.ts').bind(id, Date.now()).run();
        return J({ t: 'you', pid: id });
      }
      const a = body.a;
      if (!a || typeof a.type !== 'string' || a.type === 'tick' || a.type === 'photo') return J({ ok: false }, 400);
      const r = await mutate(db, (S) => Engine.apply(S, a, ctxOf(w)));
      return J(viewMsg(r.ver, r.S, w, await online(db)));
    }
    if (route === 'photo') {
      const d = body.data, id = String(body.id || '');
      if (!w.host || typeof d !== 'string' || !d.startsWith('data:image/jpeg;base64,') || d.length > 400000) return J({ ok: false }, 403);
      const { S } = await load(db);
      if (!S.players[id]) return J({ ok: false }, 404);
      await db.prepare('INSERT INTO amigo_photo(pid,data) VALUES(?,?) ON CONFLICT(pid) DO UPDATE SET data=excluded.data').bind(id, d).run();
      const r = await mutate(db, (S2) => Engine.apply(S2, { type: 'photo', id }, { pid: null, host: true, now: Date.now(), rnd: Math.random }));
      return J(viewMsg(r.ver, r.S, w, await online(db)));
    }
    return J({ ok: false }, 404);
  } catch (e) {
    return J({ ok: false, err: String(e && e.message || e) }, 500);
  }
}
