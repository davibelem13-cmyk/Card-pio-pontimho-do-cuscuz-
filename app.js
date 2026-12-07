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
    // ponto da rolagem em que o texto está no lugar dele; antes e depois ele sobe junto com o dedo
    const ancora = a <= 0 ? 0 : b > 1 ? 1 : (a + b) / 2;
    return { el, a, b, ancora };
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
  // no celular a barra de endereço some/aparece ao rolar e muda a altura da tela;
  // só redimensiona quando a LARGURA muda, para o vídeo não dar "pulo"
  let largura = 0, altura = 0;
  function ajustar() {
    if (innerWidth === largura && movel()) return;
    largura = innerWidth; altura = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round((canvas.clientWidth || innerWidth) * dpr);
    canvas.height = Math.round(altura * dpr);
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
      s = W / (iw * 0.56);          // largura fixa: o espeto não cresce nem encolhe
      x = (W - iw * s) / 2; y = H * (0.43 - 0.10 * alvo / (total - 1)) - (ih * s) / 2;  // a imagem sobe devagar com a rolagem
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
  let agendado = false;
  function rolar() {
    if (agendado) return; agendado = true;
    requestAnimationFrame(() => {
      agendado = false;
      const p = progresso();
      alvo = Math.min(total - 1, Math.round(p * (total - 1)));
      desenhar(alvo);
      barra.style.width = (p * 100).toFixed(2) + "%";
      const curso = secao.offsetHeight - innerHeight, Hh = innerHeight;
      momentos.forEach(m => {
        const off = (m.ancora - p) * curso;           // anda 1:1 com a rolagem
        const d = Math.abs(off) / Hh, op = d < 0.22 ? 1 : Math.max(0, 1 - (d - 0.22) / 0.3);
        m.el.style.translate = `0 ${off.toFixed(1)}px`;
        m.el.style.opacity = op.toFixed(3);
        m.el.classList.toggle("visivel", op > 0.5);
      });
    });
  }
  addEventListener("scroll", rolar, { passive: true });
  addEventListener("resize", () => { ajustar(); rolar(); });
  ajustar(); rolar();

  /* ---------- Cardápio: nome de um lado, foto do outro ---------- */
  const lista = document.getElementById("lista");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reais = t => parseFloat(String(t).replace(/[^\d,]/g, "").replace(",", ".")) || 0;
  const fmt = v => "R$ " + v.toFixed(2).replace(".", ",");
  let pedido = [];
  try { pedido = JSON.parse(localStorage.getItem("pedido") || "[]"); } catch (e) {}
  const itens = {};
  function card(it, gi, ii, aba) {
    const id = `${aba}-${gi}-${ii}`; itens[id] = it;
    const tam = it.tamanhos
      ? `<div class="tams" role="radiogroup" aria-label="Tamanho">${it.tamanhos.map(([n, p], k) => `<button type="button" class="tam${k === 0 ? " sel" : ""}" data-k="${k}" aria-pressed="${k === 0}"><em>${esc(n)}</em>${esc(p)}</button>`).join("")}</div>`
      : `<span class="preco">${esc(it.preco)}</span>`;
    const foto = it.imagem
      ? `<img src="${esc(it.imagem)}" alt="${esc(it.nome)}" loading="lazy">`
      : `<span class="sem-foto">${esc(it.nome.charAt(0))}</span>`;
    return `<div class="prato" data-id="${id}" aria-expanded="false">
      <span class="prato-txt">
        <span class="prato-nome">${esc(it.nome)}${it.selo ? ` <i class="selo">${esc(it.selo)}</i>` : ""}</span>
        ${it.descricao ? `<span class="prato-desc">${esc(it.descricao)}</span>` : ""}
        ${tam}
        <button type="button" class="add">Adicionar ao pedido</button>
      </span>
      <button type="button" class="prato-foto" aria-label="Ampliar foto de ${esc(it.nome)}">${foto}</button>
    </div>`;
  }
  function montar(aba) {
    lista.innerHTML = (C[aba] || []).map((g, gi) =>
      `<section class="grupo"><h3>${esc(g.grupo)}</h3><div class="pratos">${g.itens.map((it, ii) => card(it, gi, ii, aba)).join("")}</div></section>`
    ).join("");
    lista.querySelectorAll(".prato").forEach(c => {
      c.querySelector(".prato-foto").addEventListener("click", () => {
        const abrir = c.getAttribute("aria-expanded") !== "true";
        lista.querySelectorAll(".prato[aria-expanded=true]").forEach(x => x.setAttribute("aria-expanded", "false"));
        c.setAttribute("aria-expanded", String(abrir));
      });
      c.querySelectorAll(".tam").forEach(t => t.addEventListener("click", () => {
        c.querySelectorAll(".tam").forEach(x => { x.classList.toggle("sel", x === t); x.setAttribute("aria-pressed", x === t); });
      }));
      const b = c.querySelector(".add");
      b.addEventListener("click", () => {
        const it = itens[c.dataset.id];
        let nome = it.nome, preco = reais(it.preco);
        const sel = c.querySelector(".tam.sel");
        if (sel) { const [n, p] = it.tamanhos[+sel.dataset.k]; nome += ` (${n})`; preco = reais(p); }
        const ja = pedido.find(x => x.nome === nome);
        ja ? ja.qtd++ : pedido.push({ nome, preco, qtd: 1 });
        salvar();
        b.textContent = "Adicionado ✓"; b.classList.add("ok");
        clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = "Adicionar ao pedido"; b.classList.remove("ok"); }, 1200);
      });
    });
  }
  // painel do pedido
  const painel = document.createElement("div");
  painel.className = "pedido"; painel.hidden = true;
  painel.innerHTML = `<div class="pedido-lista" hidden></div>
    <div class="pedido-barra"><button type="button" class="pedido-ver"><b class="pedido-qtd"></b><span>Ver pedido</span><b class="pedido-total"></b></button></div>`;
  document.body.appendChild(painel);
  const pl = painel.querySelector(".pedido-lista");
  painel.querySelector(".pedido-ver").addEventListener("click", () => { pl.hidden = !pl.hidden; painel.classList.toggle("aberto", !pl.hidden); });
  function salvar() {
    pedido = pedido.filter(x => x.qtd > 0);
    try { localStorage.setItem("pedido", JSON.stringify(pedido)); } catch (e) {}
    const q = pedido.reduce((a, x) => a + x.qtd, 0), tot = pedido.reduce((a, x) => a + x.qtd * x.preco, 0);
    painel.hidden = q === 0; document.body.classList.toggle("tem-pedido", q > 0);
    if (!q) { pl.hidden = true; painel.classList.remove("aberto"); }
    painel.querySelector(".pedido-qtd").textContent = q + (q === 1 ? " item" : " itens");
    painel.querySelector(".pedido-total").textContent = fmt(tot);
    const msg = `Olá! Quero fazer um pedido:\n${pedido.map(x => `${x.qtd}x ${x.nome} - ${fmt(x.qtd * x.preco)}`).join("\n")}\nTotal: ${fmt(tot)}`;
    pl.innerHTML = `<ul>${pedido.map((x, i) => `<li><span class="pn">${esc(x.nome)}</span>
        <span class="pq"><button type="button" data-i="${i}" data-d="-1" aria-label="Tirar um">−</button><b>${x.qtd}</b><button type="button" data-i="${i}" data-d="1" aria-label="Pôr mais um">+</button></span>
        <span class="pp">${fmt(x.qtd * x.preco)}</span></li>`).join("")}</ul>
      <div class="pedido-fim"><span>Total <b>${fmt(tot)}</b></span>
      ${S.whatsapp ? `<a class="enviar" target="_blank" rel="noopener" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}">Enviar pelo WhatsApp</a>` : `<span class="enviar off">Envio pelo WhatsApp em breve</span>`}</div>`;
    pl.querySelectorAll("[data-d]").forEach(b => b.addEventListener("click", () => { pedido[+b.dataset.i].qtd += +b.dataset.d; salvar(); }));
  }
  salvar();
  document.querySelectorAll(".aba").forEach(a => a.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach(x => { x.classList.toggle("ativa", x === a); x.setAttribute("aria-selected", x === a); });
    montar(a.dataset.aba);
  }));
  montar("comidas");
})();
