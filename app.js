{
const $ = id => document.getElementById(id), CHAVE = "diverkids-pedido-v1";
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const rs = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
const B = Object.fromEntries(BARRACAS.map(b => [b.id, b]));
const CAMPOS = ["nome", "data", "hora", "local", "criancas", "fora", "obs"];
const novo = () => ({ faixa: 50, mais: "", combos: {}, barracas: {}, extras: {}, churras: {}, junino: {}, dados: {} });
let S = novo();
try { S = { ...novo(), ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch {}
if (window.claude?.hot?.data?.faixa) S = { ...novo(), ...window.claude.hot.data };
window.claude?.hot?.snapshot?.(() => S);

const foto = id => `<img src="img/${id}.jpg" alt="">`;

const i = () => FAIXAS.indexOf(S.faixa);              // -1 = mais de 100
const val = p => i() < 0 ? null : p[i()];
const txt = v => v == null ? "Sob consulta" : rs(v);
const pessoas = () => i() < 0 ? (S.mais > 100 ? +S.mais : null) : S.faixa;
const nomeItem = x => Array.isArray(x) ? x.map(y => B[y].nome).join(" ou ") : B[x].nome;
const trocavel = c => c.itens.length >= 3 && !c.semBrinde;
const escolhidos = (c, s) => c.itens.map((x, k) => Array.isArray(x) ? s.op[k] || x[0] : x);
const presentes = () => { const r = new Set(Object.keys(S.barracas)); for (const c of COMBOS) if (S.combos[c.id]) escolhidos(c, S.combos[c.id]).forEach(x => r.add(x)); return r; };
const pecas = () => CHURRASQUINHO.reduce((t, [n]) => t + (S.churras[n] || 0), 0);

// Todas as linhas do pedido; valor null = sob consulta.
function linhas() {
  const L = [];
  for (const c of COMBOS) { const s = S.combos[c.id]; if (!s) continue;
    let v = val(c.precos), d = c.semBrinde ? "" : "Brinde: " + s.brinde;
    if (s.brinde === "Churros tradicional") { const t = val(TROCA_CHURROS); if (v != null) v += t; d = "Brinde trocado por churros tradicional" + (t ? ` (+ ${rs(t)})` : ""); }
    L.push({ g: "Combos", n: escolhidos(c, s).map(x => B[x].nome).join(" + "), d, v, t: "combos", id: c.id }); }
  for (const b of BARRACAS) if (S.barracas[b.id]) L.push({ g: "Barraquinhas individuais", n: b.nome, d: "", v: val(b.precos), t: "barracas", id: b.id });
  const tem = presentes(), n = pessoas();
  for (const b in TURBINE) if (tem.has(b)) for (const [e, p] of TURBINE[b]) if (S.extras[b + "|" + e])
    L.push({ g: "Ingredientes extras", n: `${e} (${B[b].nome})`, d: n ? `${rs(p)} x ${n} pessoas` : `${rs(p)} por pessoa`, v: n ? p * n : null, t: "extras", id: b + "|" + e });
  for (const [k, p] of CHURRASQUINHO) if (S.churras[k]) L.push({ g: "Churrasquinho", n: k, d: `${S.churras[k]} un. x ${rs(p)}`, v: S.churras[k] * p, t: "churras", id: k });
  for (const j of JUNINO) if (S.junino[j]) L.push({ g: "Cardápio junino", n: j, d: "", v: null, t: "junino", id: j });
  return L;
}
const soma = L => L.reduce((t, l) => t + (l.v || 0), 0);
const parcial = L => L.some(l => l.v == null);
const totalTxt = L => { const s = soma(L); return !s && parcial(L) ? "Sob consulta" : rs(s) + (parcial(L) ? " + itens sob consulta" : ""); };

function mensagem(L) {
  const d = S.dados, n = pessoas(), m = ["Olá, Diver Kids! Montei meu pedido pelo site:", ""];
  if (d.nome) m.push(`*Nome:* ${d.nome}`);
  m.push(`*Convidados:* ${n || "mais de 100"}`);
  if (d.criancas) m.push(`*Crianças de até 7 anos:* ${d.criancas}`);
  if (d.data) m.push(`*Data:* ${d.data.split("-").reverse().join("/")}${d.hora ? " às " + d.hora : ""}`); else if (d.hora) m.push(`*Horário:* ${d.hora}`);
  if (d.local) m.push(`*Local:* ${d.local}`);
  if (d.fora) m.push("*Fora do perímetro urbano de Pelotas*");
  let g = "";
  for (const l of L) { if (l.g !== g) { g = l.g; m.push("", `*${g}*`); } m.push(`- ${l.n}: ${l.v == null ? "sob consulta" : rs(l.v)}${l.d ? `\n   ${l.d}` : ""}`); }
  m.push("", `*Total estimado:* ${totalTxt(L)}`);
  if (d.obs) m.push("", `*Observações:* ${d.obs}`);
  return m.join("\n");
}

const antes = {};
function put(id, html) { if (antes[id] === html) return; const f = document.activeElement?.id; $(id).innerHTML = antes[id] = html; if (f && f !== document.activeElement?.id) $(f)?.focus({ preventScroll: true }); }
const chip = (id, act, on, t) => `<button type="button" id="${esc(id)}" data-a="${esc(act)}" aria-pressed="${!!on}">${esc(t)}</button>`;

const rotulo = () => i() < 0 ? "mais de 100 convidados" : `para ${S.faixa} convidados`;
const ZAP = `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.200 19.500L3 29l6.700-1.700A13 13 0 1 0 16 3zm0 2.400a10.600 10.600 0 1 1-5.600 19.600l-.5-.3-3.500.9.900-3.400-.3-.5A10.600 10.600 0 0 1 16 5.400zM11.300 9.700c-.3 0-.7.100-1 .5-.4.400-1.300 1.300-1.300 3.100s1.300 3.600 1.500 3.800c.2.300 2.600 4.100 6.400 5.600 3.200 1.200 3.800 1 4.500.9.700-.1 2.200-.9 2.500-1.800.3-.8.3-1.600.2-1.700-.1-.2-.3-.3-.7-.5l-2.500-1.200c-.3-.1-.6-.2-.8.2l-1.200 1.500c-.2.200-.4.300-.8.100-.4-.2-1.600-.6-3-1.800a11 11 0 0 1-2.100-2.600c-.2-.4 0-.6.200-.8l.6-.7.300-.6c.1-.2 0-.4 0-.6l-1.200-2.800c-.3-.6-.6-.6-.8-.6z"/></svg>`;


const mos = ids => `<span class="mos n${ids.length}">${ids.map(foto).join("")}</span>`;
const linha = (id, act, on, nome, sub, preco, ids) => `<button type="button" class="item${on ? " on" : ""}" id="${id}" data-a="${act}"><span><strong>${nome}</strong><small>${sub}</small><em>${preco}</em></span><span class="mini">${mos(ids)}<span class="mais1">${on ? "No pedido" : "+"}</span></span></button>`;
const precoCombo = (c, s) => i() < 0 ? null : val(c.precos) + (s?.brinde === "Churros tradicional" ? val(TROCA_CHURROS) : 0);
const resumoB = b => b.sabores ? Object.entries(b.sabores).map(([k, v]) => `${v.length} sabores ${k.toLowerCase()}`).join(" e ") + ". Toque para ver todos." : b.lista ? `<b>${b.titulo}:</b> ${b.lista.map((x, n) => n ? x[0].toLowerCase() + x.slice(1) : x).join(", ").replace("ovomaltine", "Ovomaltine")}` : b.info;

// Ficha do produto: F guarda as escolhas até o cliente confirmar.
let F = null;
const grupo = (k, v) => `<span class="gt">${k}</span><span class="gl">${v.map(y => `<span>${y}</span>`).join("")}</span>`;
const sabores = b => b.sabores ? Object.entries(b.sabores).map(([k, v]) => grupo("Sabores " + k.toLowerCase(), v)).join("") : b.lista ? grupo(b.titulo, b.lista) : `<span class="gi">${b.info}</span>`;
const peca = (id, extra = "") => `<span class="cab"><img src="img/${id}.jpg" alt=""><strong>${B[id].nome}</strong>${extra}</span>${sabores(B[id])}`;
const acha = f => f.t === "combos" ? COMBOS.find(c => c.id === f.id) : B[f.id];
const pecasDe = f => f.t === "combos" ? escolhidos(acha(f), f.s) : [f.id];
function abre(t, id) {
  const c = t === "combos" && COMBOS.find(x => x.id === id), s = S[t][id];
  F = { t, id, s: c ? { op: { ...s?.op }, brinde: s?.brinde ?? (c.semBrinde ? "" : "Algodão doce") } : true, ex: { ...S.extras } };
  desenha(); $("ficha").showModal(); $("fichaCorpo").querySelector(".dentro").scrollTop = 0;
}
function desenha() {
  const c = F.t === "combos" ? acha(F) : null, no = !!S[F.t][F.id], ids = c ? c.itens.flat() : [F.id];
  const nome = c ? c.itens.map(nomeItem).join(" + ") : B[F.id].nome, rol = $("fichaCorpo").querySelector(".dentro")?.scrollTop || 0;
  const pecasF = pecasDe(F);
  let oq = "", h = "";
  if (c) {
    // Todas as barraquinhas do combo, com sabores abertos. As de escolha são o próprio botão.
    c.itens.forEach((x, k) => { oq += Array.isArray(x)
      ? `<fieldset class="esc"><legend>Escolha uma: ${x.map(y => B[y].nome).join(" ou ")}</legend><div class="pecas">${x.map(y => { const on = (F.s.op[k] || x[0]) === y; return `<button type="button" class="peca" id="o-${k}-${y}" data-a="op|${k}|${y}" aria-pressed="${on}">${peca(y, `<span class="marca">${on ? "Escolhido" : "Escolher"}</span>`)}</button>`; }).join("")}</div></fieldset>`
      : `<div class="peca">${peca(x)}</div>`; });
    oq = `<div class="pecas combo">${oq}</div>`;
    if (!c.semBrinde) { const t = val(TROCA_CHURROS); h += `<div class="op"><b>Brinde</b><div class="chips">${["Algodão doce", "Pipoca", ...(trocavel(c) ? ["Churros tradicional"] : [])].map((b, k) => chip(`b-${k}`, `brinde|${b}`, F.s.brinde === b, b + (k === 2 && t ? ` + ${rs(t)}` : ""))).join("")}</div></div>`; }
  } else oq = `<div class="peca so">${sabores(B[F.id])}</div>`;
  const comEx = pecasF.filter(b => TURBINE[b]);
  const ex = comEx.length ? `<div class="op"><b>Turbine sua barraquinha (valor por pessoa)</b>${comEx.map(b => `${c ? `<h4>${B[b].nome}</h4>` : ""}<div class="chips">${TURBINE[b].map(([e, p], k) => chip(`x-${b}-${k}`, `extra|${b}|${e}`, F.ex[b + "|" + e], `${e} ${rs(p)}`)).join("")}</div>`).join("")}</div>` : "";
  const n = pessoas(), somaEx = n ? comEx.reduce((t, b) => t + TURBINE[b].reduce((u, [e, p]) => u + (F.ex[b + "|" + e] ? p * n : 0), 0), 0) : 0;
  const v = c ? precoCombo(c, F.s) : val(B[F.id].precos), tot = v == null ? "sob consulta" : rs(v + somaEx);
  delete antes.fichaCorpo;
  put("fichaCorpo", `${c ? "" : `<div class="capaf">${mos(ids)}</div>`}<button type="button" class="x" id="fx" data-a="fechar" aria-label="Fechar">×</button><div class="dentro"><h2 class="txt" id="fichaNome">${nome}</h2><div class="preco">${txt(v)}<small>${rotulo()}, 4 horas de alimentação liberada</small></div>${oq}${h}${ex}</div><div class="base duo">${no ? `<button type="button" class="bt tira" id="ftira" data-a="tirarF">Remover</button>` : ""}<button type="button" class="bt" id="fok" data-a="confirma">${no ? "Salvar" : "Adicionar"} · ${tot}</button></div>`);
  $("fichaCorpo").querySelector(".dentro").scrollTop = rol;
}
function limpaExtras() { const tem = presentes(); for (const k in S.extras) if (!tem.has(k.split("|")[0])) delete S.extras[k]; }

function render() {
  limpaExtras();
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch {}
  put("faixas", [...FAIXAS, 0].map(f => `<button type="button" id="f-${f}" data-a="faixa|${f}" aria-pressed="${S.faixa === f}"${f ? "" : ` aria-label="Mais de 100"`}>${f || "+ de 100"}</button>`).join(""));
  $("selFaixa").value = S.faixa;
  $("maisBox").hidden = i() >= 0;
  $("faixaNota").textContent = i() < 0 ? "Acima de 100 convidados, o valor é passado pelo WhatsApp." : "Outro número? Marque o mais próximo e escreva o exato nas observações.";
  put("listaCombos", COMBOS.map(c => linha("c-" + c.id, "abrir|combos|" + c.id, S.combos[c.id], c.itens.map(nomeItem).join(" + "), c.semBrinde ? "Crepes salgados e doces com batatas fritas na hora" : "Brinde: algodão doce ou pipoca", txt(precoCombo(c, S.combos[c.id])), c.itens.flat().slice(0, 4))).join(""));
  for (const cat of ["lanches", "doces"]) put("lista-" + cat, BARRACAS.filter(b => b.cat === cat).map(b => linha("i-" + b.id, "abrir|barracas|" + b.id, S.barracas[b.id], b.nome, resumoB(b), txt(val(b.precos)), [b.id])).join(""));
  put("listaJunino", JUNINO.map((j, k) => chip("j-" + k, "junino|" + j, S.junino[j], j)).join(""));
  CHURRASQUINHO.forEach(([n], k) => { const e = $("q-" + k), v = S.churras[n] || 0; if (document.activeElement !== e || +e.value !== v) e.value = v; });
  const q = pecas(), falta = q > 0 && q < CHURRASQUINHO_MINIMO;
  $("churrasNota").textContent = falta ? `${q} unidades. Faltam ${CHURRASQUINHO_MINIMO - q} para o mínimo.` : q ? `${q} unidades no pedido.` : "";
  const L = linhas(), pagas = Object.keys(S.barracas).length + COMBOS.reduce((t, c) => t + (S.combos[c.id] ? c.itens.length : 0), 0);
  const valor = soma(L) || !parcial(L) ? rs(soma(L)) : "Sob consulta";
  let av = "";
  if (L.length && S.dados.fora) av += `<p class="aviso">Fora de Pelotas há valor adicional de deslocamento${pagas < 3 ? " e contratação mínima de 3 barraquinhas pagantes. Seu pedido tem " + pagas : ""}.</p>`;
  if (falta) av += `<p class="aviso" role="alert">O churrasquinho tem mínimo de ${CHURRASQUINHO_MINIMO} unidades. Acrescente ${CHURRASQUINHO_MINIMO - q} ou remova para enviar.</p>`;
  put("itens", L.length ? `<p class="nota">${pessoas() ? pessoas() + " convidados" : "Mais de 100 convidados"}</p>` + L.map((l, k) => `<div class="it"><div><b>${esc(l.n)}</b><small>${esc(l.d || l.g)}</small></div><b>${l.v == null ? "Sob consulta" : rs(l.v)}</b><button type="button" id="r-${k}" data-a="tirar|${esc(l.t)}|${esc(l.id)}" aria-label="Remover ${esc(l.n)}">×</button></div>`).join("") + `<button type="button" class="limpa" id="limpar" data-a="limpar">Limpar pedido</button>` : `<p class="vazio">Seu pedido está vazio.</p>`);
  put("fechamento", L.length ? `${av}<div class="tot">Total estimado<span>${valor}${soma(L) && parcial(L) ? "<small>+ itens sob consulta</small>" : ""}</span></div>${falta ? `<button type="button" class="zap" id="ajustar" data-a="ajustar">Ajustar churrasquinho</button>` : `<a class="zap" id="enviar" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem(L))}">${ZAP}Confirmar no WhatsApp</a>`}<p class="nota fim">O valor final e a data são confirmados pelo WhatsApp.</p>` : `<button type="button" class="zap" id="voltar" data-a="fechar">Voltar ao cardápio</button>`);
  $("dados").hidden = !L.length;
  if (L.length) guardado = null;
  const mostra = !!(L.length || guardado); $("barra").hidden = !mostra; document.body.classList.toggle("tem", mostra);
  put("barra", L.length ? `<button type="button" class="ver" id="verPedido" data-a="carrinho"><span><b>${valor}</b>${L.length} ${L.length > 1 ? "itens" : "item"}, ${pessoas() || "mais de 100"} convidados</span><i>Ver pedido</i></button><button type="button" class="lixo" id="lixo" data-a="limpar" aria-label="Limpar carrinho" title="Limpar carrinho"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : guardado ? `<span role="status">Carrinho limpo</span><button type="button" class="desf" id="desfazer" data-a="desfazer">Desfazer</button>` : "");
}

// Pedido apagado, guardado por alguns segundos para o "Desfazer".
let guardado = null, relogio;
const alterna = (o, k, v = true) => { if (o[k]) delete o[k]; else o[k] = v; };
const fecha = () => { for (const d of document.querySelectorAll("dialog[open]")) d.close(); F = null; };
const ACOES = {
  faixa: f => { S.faixa = +f; },
  abrir: (t, id) => abre(t, id),
  op: (k, v) => { F.s.op[k] = v; desenha(); },
  brinde: b => { F.s.brinde = b; desenha(); },
  extra: (b, e) => { alterna(F.ex, b + "|" + e); desenha(); },
  confirma: () => { S[F.t][F.id] = F.s; S.extras = F.ex; fecha(); },
  tirarF: () => { delete S[F.t][F.id]; fecha(); },
  fechar: fecha,
  carrinho: () => $("pedido").showModal(),
  ajustar: () => { fecha(); $("churrasquinho").scrollIntoView(); },
  junino: j => alterna(S.junino, j),
  passo: (k, d) => { const n = CHURRASQUINHO[k][0], v = Math.max(0, (S.churras[n] || 0) + +d); if (v) S.churras[n] = v; else delete S.churras[n]; },
  tirar: (t, ...id) => { delete S[t][id.join("|")]; },
  desfazer: () => { if (guardado) S = { ...guardado, dados: S.dados }; guardado = null; },
  limpar: () => { guardado = S; clearTimeout(relogio); relogio = setTimeout(() => { guardado = null; render(); }, 8000); fecha(); S = { ...novo(), faixa: S.faixa, mais: S.mais, dados: S.dados }; },
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b) return; const [a, ...r] = b.dataset.a.split("|"); ACOES[a](...r); render(); });
document.addEventListener("input", e => { const t = e.target;
  if (t.id === "maisQtd") S.mais = t.value;
  else if (t.dataset.q) { const n = CHURRASQUINHO[t.dataset.q][0], v = Math.max(0, Math.floor(+t.value || 0)); if (v) S.churras[n] = v; else delete S.churras[n]; }
  else if (CAMPOS.includes(t.id)) S.dados[t.id] = t.type === "checkbox" ? t.checked : t.value.trim();
  else return; render(); });
$("dados").addEventListener("submit", e => e.preventDefault());

$("selFaixa").innerHTML = [...FAIXAS, 0].map(f => `<option value="${f}">${f || "Mais de 100"}</option>`).join("");
$("selFaixa").addEventListener("change", e => { S.faixa = +e.target.value; render(); });
// Toque fora da ficha fecha.
for (const d of document.querySelectorAll("dialog")) d.addEventListener("click", e => { if (e.target === d) fecha(); });
// Marca a categoria que está na tela.
const ABAS = [...$("abas").children], ALVOS = ABAS.map(a => document.querySelector(a.getAttribute("href")));
let atual = -1;
const marca = () => { let k = -1; ALVOS.forEach((s, n) => { const t = s.getBoundingClientRect().top; if (t < 180 && (k < 0 || t > ALVOS[k].getBoundingClientRect().top)) k = n; }); if (k === atual) return; atual = k;
  ABAS.forEach((a, n) => n === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); const x = ABAS[k]; $("abas").scrollTo({ left: x ? x.offsetLeft - $("abas").offsetLeft - 40 : 0 }); };
// Vídeo do topo: sem som e em laço. Vertical em tela estreita, horizontal no computador.
const vid = $("video"), estreita = matchMedia("(max-width:820px)"), parado = matchMedia("(prefers-reduced-motion:reduce)").matches;
const toca = () => { if (!parado && vid.paused) vid.play().catch(() => {}); };
const fonte = () => { const n = estreita.matches ? "festa" : "festa-larga"; vid.poster = `img/${n}.jpg`; vid.src = `img/${n}.mp4`; toca(); };
vid.muted = true; if (parado) vid.autoplay = false;
fonte(); estreita.addEventListener("change", fonte);
// Se o celular bloquear o início automático, começa no primeiro toque.
document.addEventListener("pointerdown", toca, { once: true });
addEventListener("scroll", marca, { passive: true });
// No celular, o balão sobe para cima do vídeo enquanto estiver sobre a escolha de convidados.
const desvia = () => { const r = document.querySelector(".conv").getBoundingClientRect(); $("balao").classList.toggle("sobe", estreita.matches && r.top < innerHeight && r.bottom > innerHeight - 130); };
for (const e of ["scroll", "resize"]) addEventListener(e, desvia, { passive: true });
desvia();
$("listaChurras").innerHTML = CHURRASQUINHO.map(([n, p], k) => `<div class="lin"><div><b>${n}</b><small>${rs(p)} a unidade</small></div><div class="qt"><button type="button" data-a="passo|${k}|-10" aria-label="Tirar 10 de ${n}">−</button><input id="q-${k}" data-q="${k}" type="number" inputmode="numeric" min="0" aria-label="Quantidade de ${n}"><button type="button" data-a="passo|${k}|10" aria-label="Pôr 10 de ${n}">+</button></div></div>`).join("");
$("maisQtd").value = S.mais;
for (const c of CAMPOS) if (S.dados[c]) $(c)[c === "fora" ? "checked" : "value"] = S.dados[c];
const FONE = WHATSAPP.replace(/^55(\d\d)(\d{5})(\d{4})$/, "($1) $2-$3");
$("foneRodape").textContent = "WhatsApp " + FONE; $("foneRodape").href = "https://wa.me/" + WHATSAPP;
$("balao").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá, Diver Kids! Vim pelo site e quero tirar uma dúvida.")}`;
$("balaoZap").innerHTML = ZAP;
render();
}
