window.PINTA_NOVO=function(D){
  var t=D.querySelector(".topo");if(t&&!D.querySelector(".varal")){var h="",c=["#ffe08a","#ff8a6b","#9fd0ff","#ffe08a","#a5f0b4"];for(var i=0;i<14;i++){var x=40+i*86,p=(x%400)/400,y=8+4*p*(1-p)*30;h+='<path d="M'+x+" "+y+'v9" stroke="#0b0e20" stroke-width="4"/><circle cx="'+x+'" cy="'+(y+19)+'" r="20" fill="'+c[i%5]+'" opacity=".2"/><ellipse cx="'+x+'" cy="'+(y+18)+'" rx="7.500" ry="9.500" fill="'+c[i%5]+'"/>'}
    t.insertAdjacentHTML("afterbegin",'<svg class="varal" viewBox="0 0 1200 74" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 8Q200 68 400 8T800 8T1200 8" fill="none" stroke="#0b0e20" stroke-width="0"/><path d="M0 8Q200 66 400 8Q600 66 800 8Q1000 66 1200 8" fill="none" stroke="#0b0e20" stroke-width="3"/>'+h+"</svg>")}
  function luz(li){if(!li||li.classList.contains("luz"))return;D.querySelectorAll("li.luz").forEach(function(x){x.classList.remove("luz");var p=x.querySelector(".poste");if(p)p.remove()});li.classList.add("luz");li.insertAdjacentHTML("beforeend",'<svg class="poste" viewBox="0 0 150 60" aria-hidden="true"><path d="M75 0V20" stroke="#0b0e20" stroke-width="8"/><path d="M52 20H98L122 46H28Z" fill="#2c6b57" stroke="#0b0e20" stroke-width="5" stroke-linejoin="round"/><ellipse cx="75" cy="47" rx="40" ry="8" fill="#fff3c4" stroke="#0b0e20" stroke-width="4"/></svg>')}
  if(!D.querySelector("li.luz"))luz([].find.call(D.querySelectorAll("#jogos li"),function(l){return !l.classList.contains("fora")}));
  if(!window._luz){window._luz=1;D.addEventListener("mouseover",function(e){var l=e.target.closest&&e.target.closest("#jogos li");if(l)luz(l)});D.addEventListener("focusin",function(e){var l=e.target.closest("#jogos li");if(l)luz(l)})}
};
// pele: o visual novo do jogo. Vale no modo em que ela foi desenhada (PELE_BASE); no outro modo de luz fica o visual antigo.
(function () {
  const H = document.documentElement, B = window.PELE_BASE;
  const liga = () => H.classList.toggle("nova", !B || H.classList.contains("light") === (B === "light"));
  liga(); new MutationObserver(() => { const a = H.classList.contains("nova"), b = !B || H.classList.contains("light") === (B === "light"); if (a !== b) liga(); }).observe(H, { attributes: true, attributeFilter: ["class"] });
  let oc = 0; const pinta = () => { oc = 0; if (H.classList.contains("nova") && window.PINTA_NOVO) try { PINTA_NOVO(document); } catch (e) { console.error("pele", e); } };
  new MutationObserver(() => { if (!oc) { oc = 1; (document.hidden ? setTimeout : requestAnimationFrame)(pinta, 16); } }).observe(document.body, { childList: true, subtree: true }); pinta();
})();
