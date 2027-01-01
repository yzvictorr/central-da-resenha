const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const UI = { q: +LS.get("ct_q") || 0, clima: "" }; // q = quantos vão jogar (0 = tanto faz)
const GIROS = [-1.4, .9, -.5, 1.6, 1.1, -1, .6, -1.7, -.8, .9];
const serve = j => (!UI.q || UI.q >= j.min && UI.q <= j.max) && (!UI.clima || j.clima === UI.clima);

/* papel rasgado: a mesma semente dá sempre o mesmo rasgo */
function rasgo(seed) {
  let s = seed * 7919 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, p = [], n = 22;
  for (let i = 0; i <= n; i++) p.push([i / n * 100, rnd() * .9]);
  for (let i = 1; i <= n; i++) p.push([100 - rnd() * 1.1, i / n * 100]);
  const c = 2 + rnd() * 3.5; // canto que já descolou
  for (let i = n - 1; i >= 0; i--) { const x = i / n * 100; p.push([x, 100 - rnd() * .9 - (x < c * 2 ? c - x / 2 : 0)]); }
  for (let i = n - 2; i > 0; i--) p.push([rnd() * 1.1, i / n * 100]);
  return "polygon(" + p.map(a => a[0].toFixed(2) + "% " + a[1].toFixed(2) + "%").join(",") + ")";
}
function cartaz(j, i) {
  const tag = j.breve ? "div" : "a";
  return `<${tag} class="cz c-${j.k}" ${j.breve ? "" : `href="${j.url}"`} style="--r:${GIROS[i % GIROS.length]}deg;--rasgo:${rasgo(i + 3)}"><span class="fd" aria-hidden="true"><i></i></span>
    <span class="vh">${esc(j.n)}.</span><span class="mc" aria-hidden="true">${MARCAS[j.k]}</span><span class="tx"><p>${esc(j.d)}</p><span class="fi"><b>${j.min} a ${j.max} pessoas</b><span>${DUR[j.dur]}</span></span></span>${j.breve ? `<span class="selo">Em breve</span>` : ""}</${tag}>`;
}
function monta() {
  const it = (j, i) => `<li data-k="${j.k}">${cartaz(j, i)}</li>`;
  $("#jogos").innerHTML = JOGOS.map((j, i) => j.breve ? "" : it(j, i)).join("");
  $("#breve").innerHTML = JOGOS.map((j, i) => j.breve ? it(j, i) : "").join("");
  if (!JOGOS.some(j => j.breve)) { $("#breve").previousElementSibling.hidden = $("#breve").hidden = true; }
}
function filtra() {
  $("#qt").textContent = UI.q || "Todos"; let n = 0;
  JOGOS.forEach(j => { const li = document.querySelector(`li[data-k="${j.k}"]`), ok = serve(j); li.classList.toggle("fora", !ok); if (ok && !j.breve) n++; });
  document.querySelectorAll(".op").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === UI.clima));
  $("#nada").hidden = n > 0; $("#sorte").disabled = !n;
  $("#diz").textContent = UI.q || UI.clima ? n + (n === 1 ? " jogo serve" : " jogos servem") : "";
}

/* escolhe pra gente: passa pelos cartazes que servem e para em um */
let girando = false;
function sorteia() {
  const L = JOGOS.filter(j => !j.breve && serve(j)); if (!L.length || girando) return;
  const pool = L.length > 1 ? L.filter(j => j.k !== LS.get("ct_ult")) : L, alvo = pool[Math.floor(Math.random() * pool.length)]; LS.set("ct_ult", alvo.k);
  const d = $("#dlg"); if (d.open) d.close();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || L.length === 1) return mostra(alvo);
  girando = true; $("#jogos").scrollIntoView({ behavior: "smooth", block: "start" });
  const passos = 11 + Math.floor(Math.random() * 4), ia = L.indexOf(alvo); let i = 0;
  const li = j => document.querySelector(`li[data-k="${j.k}"]`);
  (function anda() {
    document.querySelectorAll("li.gira").forEach(x => x.classList.remove("gira"));
    const j = L[(((ia - passos + i) % L.length) + L.length) % L.length]; li(j).classList.add("gira");
    if (i++ < passos) return setTimeout(anda, 70 + i * i * 1.9);
    setTimeout(() => { li(alvo).classList.remove("gira"); girando = false; mostra(alvo); }, 650);
  })();
}
function mostra(j) {
  const d = $("#dlg");
  d.innerHTML = `<div class="sai">${cartaz(Object.assign({}, j), 5).replace("<a ", '<a tabindex="-1" ')}<div class="bts"><button class="bt" data-a="outro">Outro jogo</button><a class="bt v" href="${j.url}">Jogar</a></div><button class="fx" data-a="fecha">Voltar para o muro</button></div>`;
  d.setAttribute("aria-label", "Saiu " + j.n); d.showModal(); d.querySelector(".v").focus();
}

/* código da sala: pergunta aos servidores de todos os jogos ao mesmo tempo quem tem essa sala */
let busca = 0;
function pergunta(j, code) {
  return new Promise(ok => {
    let ws, fim = false; const sai = r => { if (fim) return; fim = true; clearTimeout(t); try { ws && ws.close(); } catch (e) { } ok(r); };
    const t = setTimeout(() => sai({ j, erro: 1 }), 7000);
    try { ws = new WebSocket(j.srv.replace(/^http/, "ws") + "/room/" + code); } catch (e) { return sai({ j, erro: 1 }); }
    ws.onopen = () => ws.send(JSON.stringify({ t: "hello", pid: "central-" + Math.random().toString(36).slice(2) }));
    ws.onerror = ws.onclose = () => sai({ j, erro: 1 });
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === "nf") return sai({ j });
      if (!m.S) return;
      const P = (m.S.players || m.S.managers || []).filter(p => !p.cpu && !p.bot);
      sai({ j, sala: 1, n: P.length, on: P.filter(p => (m.S.on || {})[p.pid]).length, dono: (P.find(p => p.pid === m.S.hostPid) || P[0] || {}).name || "" });
    };
  });
}
async function procura(code) {
  const id = ++busca, R = $("#res"); R.textContent = "Procurando a sala " + code + "…";
  const r = await Promise.all(JOGOS.filter(j => j.srv).map(j => pergunta(j, code))); if (id !== busca) return;
  const L = r.filter(x => x.sala).sort((a, b) => b.on - a.on || b.n - a.n), ruins = r.filter(x => x.erro);
  if (!L.length) {
    R.textContent = ruins.length === r.length ? "Não consegui falar com os jogos. Confira a internet e tente de novo." : ruins.length ? `Não achei a sala ${code}, mas ${ruins.map(x => x.j.n).join(" e ")} não respondeu. Tente de novo.` : `Nenhum jogo tem a sala ${code}. Confira as letras com quem criou.`;
    return;
  }
  R.innerHTML = L.map(x => `<a class="achou" href="${x.j.url}/?sala=${code}">${ICONES[x.j.k]}<span><b>${esc(x.j.n)}</b>${x.dono ? "Sala de " + esc(x.dono) + ", " : ""}${x.n} ${x.n === 1 ? "pessoa" : "pessoas"}</span><em>Entrar</em></a>`).join("");
}
function codigo() {
  const el = $("#code"), v = el.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); if (el.value !== v) el.value = v;
  document.querySelectorAll(".cod i").forEach((x, i) => { x.textContent = v[i] || ""; x.classList.toggle("on", !!v[i]); });
  if (v.length === 4) procura(v); else { busca++; $("#res").textContent = ""; }
}

/* novidades: cada jogo publica o próprio novidades.json (o mais novo primeiro), então a central se atualiza sozinha */
const NOV = {}, novId = k => NOV[k][0].d + " " + NOV[k][0].t, limpo = t => esc(t).replace(/&lt;(\/?b)&gt;/g, "<$1>"), dias = d => (Date.now() - new Date(d + "T12:00:00")) / 864e5;
const novo = k => !!NOV[k] && dias(NOV[k][0].d) < 21 && LS.get("ct_nov_" + k) !== novId(k);
const dia = d => { const [, m, x] = d.split("-"); return +x + " de " + ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][m - 1]; };
function visto(k) { if (NOV[k]) { LS.set("ct_nov_" + k, novId(k)); selos(); } }
function selos() { JOGOS.forEach(j => { const a = document.querySelector(`li[data-k="${j.k}"] .cz`), s = a && a.querySelector(".atual"); if (!a) return; if (novo(j.k) && !s) a.insertAdjacentHTML("beforeend", `<span class="atual">Atualizado</span>`); else if (!novo(j.k) && s) s.remove(); }); }
async function novidades() {
  await Promise.all(JOGOS.filter(j => !j.breve).map(async j => { try { const r = await fetch(j.url + "/novidades.json", { signal: AbortSignal.timeout(8000) }), L = r.ok ? await r.json() : null; if (Array.isArray(L) && L[0] && L[0].d && Array.isArray(L[0].i)) NOV[j.k] = L; } catch (e) { } }));
  const L = JOGOS.filter(j => NOV[j.k]).sort((a, b) => NOV[b.k][0].d.localeCompare(NOV[a.k][0].d) || NOV[b.k][0].i.length - NOV[a.k][0].i.length); if (!L.length) return;
  $("#lmud").innerHTML = L.map(j => { const [n, ...v] = NOV[j.k], its = x => `<ul>${x.i.map(t => `<li>${limpo(t)}</li>`).join("")}</ul>`;
    return `<li><details data-nov="${j.k}"><summary>${ICONES[j.k]}<span><b>${esc(j.n)}</b>${esc(n.t)}</span><time datetime="${esc(n.d)}">${dia(n.d)}</time></summary><div>${its(n)}${v.slice(0, 2).map(x => `<h3>${esc(x.t)} <small>${dia(x.d)}</small></h3>${its(x)}`).join("")}<a class="bt v" href="${j.url}" data-ir="${j.k}">Jogar</a></div></details></li>`; }).join("");
  $("#mudou").hidden = false; const P = L.filter(j => novo(j.k)); selos();
  if (P.length) { const a = $("#aviso"); a.innerHTML = P.length === 1 ? `<b>${esc(P[0].n)}</b> foi atualizado` : `<b>${P.length} jogos</b> foram atualizados`; a.hidden = false; }
}
$("#lmud").addEventListener("toggle", e => { if (e.target.open) visto(e.target.dataset.nov); }, true);
$("#jogos").addEventListener("click", e => { const li = e.target.closest("li[data-k]"); if (li) visto(li.dataset.k); });

monta(); filtra(); novidades();
$("#code").addEventListener("input", codigo);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) { if (e.target === $("#dlg")) $("#dlg").close(); return; }
  const a = b.dataset.a;
  if (a === "mais" || a === "menos") { UI.q = a === "mais" ? (UI.q ? Math.min(20, UI.q + 1) : 2) : UI.q <= 1 ? 0 : UI.q - 1; LS.set("ct_q", UI.q); filtra(); }
  if (a === "clima") { UI.clima = UI.clima === b.dataset.c ? "" : b.dataset.c; filtra(); }
  if (a === "limpa") { UI.q = 0; UI.clima = ""; LS.set("ct_q", 0); filtra(); }
  if (a === "sorte" || a === "outro") sorteia();
  if (a === "fecha") $("#dlg").close();
});
{ const c = new URLSearchParams(location.search).get("sala"); if (c) { $("#code").value = c; codigo(); } }
