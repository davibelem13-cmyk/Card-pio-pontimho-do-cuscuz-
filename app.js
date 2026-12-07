(() => {
  const S = window.SITE, C = window.CARDAPIO;

  /* ---------- Identidade ---------- */
  document.querySelectorAll("[data-nome]").forEach(el => el.textContent = S.nome);
  document.querySelectorAll("[data-slogan]").forEach(el => el.textContent = S.slogan);
  document.title = `${S.nome} · Cardápio`;
  if (S.logo) {
    const m = document.querySelector(".marca");
    m.innerHTML = `<img src="${S.logo}" alt="${S.nome}">`;
  }
  document.getElementById("ano").textContent = new Date().getFullYear();
  const info = [];
  if (S.endereco) info.push(S.endereco);
  if (S.horario) info.push(S.horario);
  if (S.instagram) info.push(`<a href="${S.instagram}" target="_blank" rel="noopener">Instagram</a>`);
  document.getElementById("rodape-info").innerHTML = info.join(" · ");
  if (S.whatsapp) {
    const w = document.getElementById("whats");
    w.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(S.mensagemWhatsapp)}`;
    w.hidden = false;
  }

  /* ---------- Vídeo na rolagem ---------- */
  const canvas = document.getElementById("filme");
  const ctx = canvas.getContext("2d");
  const secao = document.querySelector(".abertura");
  const barra = document.getElementById("progresso");
  const momentos = [...document.querySelectorAll("[data-momento]")].map(el => {
    const [a, b] = el.dataset.momento.split(",").map(Number);
    return { el, a, b };
  });
  const total = S.frames.total;
  const movel = () => innerWidth <= 820;
  const pasta = () => `${S.frames.pasta}/${movel() ? "mobile" : "desktop"}`;
  let imgs = [], modo = "", atual = -1, alvo = 0;

  function carregar() {
    const m = movel() ? "m" : "d";
    if (m === modo) return;
    modo = m; imgs = new Array(total);
    const ordem = [];
    // carrega primeiro alguns quadros espaçados, depois o resto
    for (let passo = 16; passo >= 1; passo = Math.floor(passo / 2)) {
      for (let i = 0; i < total; i += passo) if (!ordem.includes(i)) ordem.push(i);
      if (passo === 1) break;
    }
    ordem.forEach(i => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => { imgs[i] = im; if (Math.abs(i - alvo) < 3 || atual < 0) desenhar(alvo, true); };
      im.src = `${pasta()}/${String(i + 1).padStart(3, "0")}.${S.frames.ext}`;
    });
  }
  function maisProximo(i) {
    for (let d = 0; d < total; d++) {
      if (imgs[i - d]) return imgs[i - d];
      if (imgs[i + d]) return imgs[i + d];
    }
    return null;
  }
  function ajustar() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    carregar();
    desenhar(alvo, true);
  }
  function desenhar(i, forcar) {
    if (i === atual && !forcar) return;
    const im = maisProximo(i);
    if (!im) return;
    atual = i;
    const W = canvas.width, H = canvas.height, iw = im.naturalWidth, ih = im.naturalHeight;
    ctx.fillStyle = "#0a0605"; ctx.fillRect(0, 0, W, H);
    let s, x, y;
    if (W / H >= 1) {               // tela larga: cobre tudo
      s = Math.max(W / iw, H / ih);
      x = (W - iw * s) / 2; y = (H - ih * s) / 2;
    } else {                        // celular: foca no espeto, que fica no centro do quadro
      s = Math.max(W / (iw * 0.56), H * 0.62 / ih);
      x = (W - iw * s) / 2; y = H * 0.40 - (ih * s) / 2;
    }
    ctx.drawImage(im, x, y, iw * s, ih * s);
    if (W / H < 1) {                // funde as bordas do quadro no fundo
      const top = Math.max(y, 0), bot = Math.min(y + ih * s, H), f = H * 0.12;
      let g = ctx.createLinearGradient(0, top, 0, top + f);
      g.addColorStop(0, "#0a0605"); g.addColorStop(1, "rgba(10,6,5,0)");
      ctx.fillStyle = g; ctx.fillRect(0, top, W, f);
      g = ctx.createLinearGradient(0, bot - f, 0, bot);
      g.addColorStop(0, "rgba(10,6,5,0)"); g.addColorStop(1, "#0a0605");
      ctx.fillStyle = g; ctx.fillRect(0, bot - f, W, f);
    }
  }
  function progresso() {
    const r = secao.getBoundingClientRect();
    const curso = secao.offsetHeight - innerHeight;
    return Math.min(Math.max(-r.top / curso, 0), 1);
  }
  let pedido = false;
  function rolar() {
    if (pedido) return; pedido = true;
    requestAnimationFrame(() => {
      pedido = false;
      const p = progresso();
      alvo = Math.min(total - 1, Math.round(p * (total - 1)));
      desenhar(alvo);
      barra.style.width = (p * 100).toFixed(2) + "%";
      momentos.forEach(m => m.el.classList.toggle("visivel", p >= m.a && p < m.b));
    });
  }
  addEventListener("scroll", rolar, { passive: true });
  addEventListener("resize", () => { ajustar(); rolar(); });
  ajustar(); rolar();

  /* ---------- Cardápio: nome de um lado, foto do outro ---------- */
  const lista = document.getElementById("lista");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function card(it) {
    const tam = it.tamanhos
      ? `<div class="tams">${it.tamanhos.map(([n, p]) => `<span><em>${esc(n)}</em>${esc(p)}</span>`).join("")}</div>`
      : `<span class="preco">${esc(it.preco)}</span>`;
    const foto = it.imagem
      ? `<img src="${esc(it.imagem)}" alt="${esc(it.nome)}" loading="lazy">`
      : `<span class="sem-foto">${esc(it.nome.charAt(0))}</span>`;
    return `<button type="button" class="prato" aria-expanded="false">
      <span class="prato-txt">
        <span class="prato-nome">${esc(it.nome)}${it.selo ? ` <i class="selo">${esc(it.selo)}</i>` : ""}</span>
        ${it.descricao ? `<span class="prato-desc">${esc(it.descricao)}</span>` : ""}
        ${tam}
      </span>
      <span class="prato-foto">${foto}</span>
    </button>`;
  }
  function montar(aba) {
    lista.innerHTML = (C[aba] || []).map(g =>
      `<section class="grupo"><h3>${esc(g.grupo)}</h3><div class="pratos">${g.itens.map(card).join("")}</div></section>`
    ).join("");
    lista.querySelectorAll(".prato").forEach(b => b.addEventListener("click", () => {
      const abrir = b.getAttribute("aria-expanded") !== "true";
      lista.querySelectorAll(".prato[aria-expanded=true]").forEach(x => x.setAttribute("aria-expanded", "false"));
      b.setAttribute("aria-expanded", String(abrir));
    }));
  }
  document.querySelectorAll(".aba").forEach(a => a.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach(x => { x.classList.toggle("ativa", x === a); x.setAttribute("aria-selected", x === a); });
    montar(a.dataset.aba);
  }));
  montar("comidas");
})();
