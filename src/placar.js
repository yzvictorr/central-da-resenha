/* ==== conta e placar da resenha ====
   O login (Discord ou Google) fica no servidor de contas, no Worker do Prancheta. Aqui guardamos só o login deste aparelho.
   Quem abre um jogo logado leva um passe que vale uma vez, por 5 minutos: o login nunca vai no link. */
const CONTAS = "https://reconstroi-fc-salas.victor-rodrigues38.workers.dev", LOGIN_G = "https://pranchetafc-jogo.vercel.app"; // o Google só aceita voltar pelo endereço do Prancheta
const CT = { d: null, per: LS.get("ct_per") || "mes", jogo: "", erro: "", volta: "", msg: "" }, tk = () => LS.get("ct_tok") || "", sai = k => { try { localStorage.removeItem(k); } catch (e) { } };
const conta = async (rota, d) => (await fetch(CONTAS + "/conta/" + rota, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(d), signal: AbortSignal.timeout(7000) })).json();
const comConta = JOGOS.filter(j => j.conta), jogoDe = k => comConta.find(j => j.k === k);
const eu = () => { try { return JSON.parse(LS.get("ct_eu")) || {}; } catch (e) { return {}; } };
const foto = x => /^(https:|data:image\/)/.test(x.pic || "") ? `<img src="${esc(x.pic)}" alt="" referrerpolicy="no-referrer" loading="lazy">` : `<i class="ini" aria-hidden="true">${esc((x.nome || "?")[0].toUpperCase())}</i>`;
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"], nomeMes = m => MESES[+m.slice(5) - 1], mesAntes = m => { let [a, x] = m.split("-").map(Number); if (!--x) { x = 12; a--; } return a + "-" + String(x).padStart(2, "0"); };
const botoes = v => `<div class="logins"><a class="bt dc" href="${CONTAS}/auth/discord?to=central${v ? "&v=" + v : ""}">Entrar com Discord</a><a class="bt gg" href="${LOGIN_G}/auth/google?to=central${v ? "&v=" + v : ""}">Entrar com Google</a></div>`;

// soma de uma pessoa: [pontos, partidas, vitórias] de um jogo ou de todos, no mês ou no total
function soma(p, jogo, mes) { const r = [0, 0, 0]; (jogo ? [jogo] : Object.keys(p.j)).forEach(k => { const x = p.j[k], a = x && (mes ? (x.m || {})[mes] : x.t); if (a) a.forEach((v, i) => { r[i] += v; }); }); return r; }
function tabela(jogo, mes) { return CT.d.L.map(p => ({ p, r: soma(p, jogo, mes) })).filter(x => x.r[1]).sort((a, b) => b.r[0] - a.r[0] || b.r[2] - a.r[2] || a.r[1] - b.r[1]); }
// Sintonia em grupo: a melhor marca de cada turma. Quem jogou junto divide o mesmo recorde
function recordes() {
  const M = new Map(); CT.d.L.forEach(p => { const r = (p.j.sintonia || {}).r; if (r && r.n && !M.has(r.t)) M.set(r.t, { r, q: [p.nome].concat(r.com || []) }); });
  const L = [...M.values()].sort((a, b) => b.r.n - a.r.n || a.r.de - b.r.de).slice(0, 5); if (!L.length) return "";
  return `<div class="recs"><h3>Recordes em grupo</h3><ol>${L.map(({ r, q }) => `<li><b>${r.n} de ${r.de}</b><span>rodadas perfeitas, com ${q.map(esc).join(", ").replace(/, ([^,]*)$/, " e $1")}</span></li>`).join("")}</ol></div>`;
}
const nu = (n, a, b) => n + " " + (n === 1 ? a : b);

function pintaConta() {
  const e = eu(); $("#conta").innerHTML = tk() ? `<button class="cta" data-a="conta">${foto({ nome: e.n, pic: e.p })}<span>${esc(e.n || "Minha conta")}</span></button>` : `<button class="cta" data-a="conta"><span>Entrar</span></button>`;
}
function pintaPlacar() {
  const E = $("#placar"), D = CT.d;
  if (!tk()) { E.innerHTML = `<h2>Placar da resenha</h2><div class="folha vazio"><p><b>Quem manda na turma?</b> Entre uma vez aqui e jogue logado em todos os jogos. Cada partida vale ponto.</p>${botoes("")}</div>`; return; }
  if (!D) { E.innerHTML = `<h2>Placar da resenha</h2><div class="folha vazio"><p role="status">${CT.erro ? "Não consegui buscar o placar. " : "Buscando o placar…"}</p>${CT.erro ? `<button class="bt" data-a="recarrega">Tentar de novo</button>` : ""}</div>`; return; }
  const mes = CT.per === "mes" ? D.mes : "", T = tabela(CT.jogo, mes), ant = mesAntes(D.mes), A = tabela(CT.jogo, ant), nJ = CT.jogo ? jogoDe(CT.jogo).n : "todos os jogos";
  let pos = 0; const li = ({ p, r }, i) => { if (!i || T[i - 1].r[0] !== r[0]) pos = i + 1;
    return `<li class="${pos === 1 ? "lider" : ""} ${p.eu ? "eu" : ""}"><b class="pos">${pos}</b>${foto(p)}<span class="qm"><b>${esc(p.nome)}</b><small>${nu(r[1], "partida", "partidas")}, ${nu(r[2], "vitória", "vitórias")}, ${Math.round(r[2] / r[1] * 100)}% de aproveitamento</small></span><span class="pt"><b>${r[0]}</b><small>pontos</small></span></li>`; };
  E.innerHTML = `<h2>Placar da resenha</h2>
  <div class="per" role="group" aria-label="Período"><button data-a="per" data-v="mes" aria-pressed="${!!mes}">${nomeMes(D.mes)}</button><button data-a="per" data-v="tudo" aria-pressed="${!mes}">Desde o começo</button></div>
  <div class="qj" role="group" aria-label="Jogo"><button data-a="qj" data-k="" aria-pressed="${!CT.jogo}">Geral</button>${comConta.map(j => `<button data-a="qj" data-k="${j.k}" aria-pressed="${CT.jogo === j.k}">${ICONES[j.k]}<span>${esc(j.n)}</span></button>`).join("")}</div>
  <div class="folha">${T.length ? `<ol class="tab">${T.map(li).join("")}</ol>` : `<p class="zero">${mes ? `Ninguém pontuou em ${nomeMes(D.mes).toLowerCase()} ${CT.jogo ? "no " + esc(nJ) : "ainda"}. Chame a turma e abra o placar.` : `Ainda não tem partida valendo ${CT.jogo ? "no " + esc(nJ) : ""}. Jogue logado com mais alguém para começar.`}</p>`}
  ${mes && A.length ? `<p class="camp">Campeão de ${nomeMes(ant).toLowerCase()}: <b>${A.filter(x => x.r[0] === A[0].r[0]).map(x => esc(x.p.nome)).join(" e ")}</b>, com ${A[0].r[0]} pontos</p>` : ""}${CT.jogo === "sintonia" ? recordes() : ""}</div>
  <div class="extra"><details ${CT.msg ? "open" : ""}><summary>Amigos no placar</summary><div><p>Quem joga logado na mesma sala entra sozinho. Para adicionar alguém antes disso, troquem os códigos.</p><p>Seu código: <b class="cd">${esc(D.code || "")}</b> <button class="lk" data-a="copia">Copiar</button></p>
    <form id="fam"><label for="am">Código do amigo</label><input id="am" type="text" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="bt">Adicionar</button></form><p role="status">${esc(CT.msg)}</p>
    ${D.L.length > 1 ? `<ul class="ams">${D.L.filter(p => !p.eu).map(p => `<li>${foto(p)}<span>${esc(p.nome)}</span><button class="lk" data-a="tira" data-k="${esc(p.id)}">Tirar</button></li>`).join("")}</ul>` : ""}</div></details>
  <details><summary>Como os pontos funcionam</summary><div><ul><li>Terminou a partida: 5 pontos.</li><li>Cada pessoa que ficou atrás de você: 10 pontos. Ganhar de dez vale mais que ganhar de um.</li><li>Venceu: mais 10.</li><li>Em jogo de time, quem vence ganha 10 pontos por metade da sala.</li><li>Partida média vale o dobro e partida longa vale o triplo.</li><li>No Sintonia em grupo todo mundo joga junto: em vez de ponto, fica guardado o recorde de rodadas perfeitas.</li><li>No Kings, cada campeonato que termina vale uma partida.</li></ul><p>Não conta: bot, partida de uma pessoa só e partida com menos de 2 minutos. O placar do mês zera no dia 1º, e o campeão fica marcado.</p></div></details></div>`;
}
async function carrega(op) {
  if (!tk()) return pintaPlacar(); CT.erro = "";
  try { const j = await conta("ranking", Object.assign({ t: tk() }, op)); if (j.err === "login") { esquece(); return; } if (!j.ok) throw 0; CT.d = j; const m = j.L.find(p => p.eu); if (m) { LS.set("ct_eu", JSON.stringify({ n: m.nome, p: m.pic })); pintaConta(); } if (op) CT.msg = { nf: "Não achei esse código.", self: "Esse é o seu código.", ok: "Adicionado ao placar." }[j.msg] || ""; } catch (e) { CT.erro = 1; if (op) CT.msg = "Não deu certo agora. Tente de novo."; }
  pintaPlacar();
}
function esquece() { sai("ct_tok"); sai("ct_eu"); CT.d = null; CT.msg = ""; pintaConta(); pintaPlacar(); }
function janelaConta(v) {
  const d = $("#dlg"), e = eu(), [k, sala] = (v || "").split("."), j = jogoDe(k);
  d.innerHTML = tk() ? `<div class="cx"><h2>Sua conta</h2><p class="qe">${foto({ nome: e.n, pic: e.p })}<b>${esc(e.n || "")}</b></p><p>Abra os jogos por aqui e já chegue logado.</p><a class="bt v" href="#placar" data-a="fecha">Ver o placar</a><button class="lk" data-a="sair">Sair da conta neste aparelho</button></div>`
    : `<div class="cx"><h2>${j ? "Entre para pontuar" : "Entrar na conta"}</h2><p>${j ? `Depois você volta direto para ${sala ? "a sala " + sala + " do " : "o "}${esc(j.n)}.` : "Um login só para todos os jogos. Suas partidas contam no placar da resenha."}</p>${botoes(v || "")}<p class="pq">Usamos só o seu nome e a sua foto. <a href="${LOGIN_G}/privacidade.html">Privacidade</a></p><button class="lk" data-a="fecha">Agora não</button></div>`;
  d.setAttribute("aria-label", "Conta"); if (!d.open) d.showModal();
}
// abre um jogo levando o login; se o servidor não responder, abre do mesmo jeito, sem ele
async function vaiLogado(url) { let q = ""; try { const j = await conta("passe", { t: tk() }); if (j.ok) q = "#passe=" + encodeURIComponent(j.p); else if (j.err === "login") esquece(); } catch (e) { } location.href = url + q; }
function voltaPara(v) { const [k, sala] = v.split("."), j = jogoDe(k); if (j) vaiLogado(j.url + "/" + (sala ? "?sala=" + sala : "")); return !!j; }
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]"); if (!a || !tk() || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  const j = comConta.find(x => a.href.startsWith(x.url)); if (!j || a.href.includes("/auth/") || a.href.includes("privacidade")) return; e.preventDefault(); vaiLogado(a.href.replace(/#.*/, ""));
});
document.addEventListener("submit", e => { if (e.target.id !== "fam") return; e.preventDefault(); const c = $("#am").value.trim(); if (c) carrega({ op: "add", code: c }); });
const ACOES = {
  conta() { janelaConta(CT.volta); }, sair() { $("#dlg").close(); esquece(); }, recarrega() { CT.erro = ""; pintaPlacar(); carrega(); },
  per(b) { CT.per = b.dataset.v; LS.set("ct_per", CT.per); pintaPlacar(); }, qj(b) { CT.jogo = b.dataset.k; const x = $(".qj").scrollLeft; pintaPlacar(); $(".qj").scrollLeft = x; $(`.qj [data-k="${CT.jogo}"]`).focus({ preventScroll: true }); },
  tira(b) { if (b.dataset.ok) return carrega({ op: "tira", id: b.dataset.k }).then(() => { CT.msg = "Tirado do seu placar."; pintaPlacar(); }); b.dataset.ok = 1; b.textContent = "Tirar mesmo?"; },
  async copia(b) { try { await navigator.clipboard.writeText(CT.d.code); b.textContent = "Copiado"; } catch (e) { } }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && ACOES[b.dataset.a]) ACOES[b.dataset.a](b); });
// chegada: volta do login (#passe), aviso de erro (#loginerro) ou pedido de um jogo (?entrar=guerra.ABCD)
(async () => {
  const h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search), p = h.get("passe"), pede = (q.get("entrar") || h.get("v") || "").match(/^[a-z]{2,12}(\.[A-Z]{4})?$/);
  if (p || h.get("loginerro") || q.get("entrar")) history.replaceState(null, "", location.pathname);
  if (p) try { const j = await conta("troca", { p }); if (j.ok) { LS.set("ct_tok", j.tok); LS.set("ct_eu", JSON.stringify({ n: j.name, p: j.pic })); } } catch (e) { }
  pintaConta(); if (tk() && pede && voltaPara(pede[0])) return; pintaPlacar(); carrega();
  if (pede && !tk() && jogoDe(pede[0].split(".")[0])) { CT.volta = pede[0]; janelaConta(CT.volta); } else if (h.get("loginerro") && h.get("loginerro") !== "cancelado") { janelaConta(""); $("#dlg .cx p").textContent = "Não deu para entrar agora. Tente de novo."; }
  if (location.hash === "#placar") $("#placar").scrollIntoView();
})();
