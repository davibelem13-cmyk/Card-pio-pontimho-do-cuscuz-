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
  const borrao = document.createElement("canvas"), nitido = document.createElement("canvas");
  function desenhar(i, forcar) {
    if (i === atual && !forcar) return;
    const im = maisProximo(i);
    if (!im) return;
    atual = i;
    const W = canvas.width, H = canvas.height, iw = im.naturalWidth, ih = im.naturalHeight;
    ctx.fillStyle = "#0a0605"; ctx.fillRect(0, 0, W, H);
    if (W / H >= 1) {               // tela larga: cobre tudo
      const s = Math.max(W / iw, H / ih);
      ctx.drawImage(im, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
      return;
    }
    // celular: fundo = o próprio quadro desfocado cobrindo a tela toda (sem faixa preta),
    // e por cima o quadro nítido na largura da tela, com as bordas fundidas
    borrao.width = 36; borrao.height = Math.round(36 * H / W);
    const bctx = borrao.getContext("2d");
    bctx.drawImage(im, 0, 0, borrao.width, borrao.height);   // esticado: céu em cima, brasa embaixo
    ctx.save(); ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = 0.85; ctx.drawImage(borrao, 0, 0, W, H); ctx.restore();
    const s = W / iw, dh = ih * s;
    const y = Math.round(H * (0.45 - 0.07 * alvo / (total - 1)) - dh / 2);   // sobe devagar com a rolagem
    nitido.width = W; nitido.height = Math.round(dh);
    const n = nitido.getContext("2d");
    n.globalCompositeOperation = "source-over";
    n.drawImage(im, 0, 0, W, dh);
    n.globalCompositeOperation = "destination-in";
    const g = n.createLinearGradient(0, 0, 0, dh);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.16, "#000");
    g.addColorStop(0.84, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    n.fillStyle = g; n.fillRect(0, 0, W, dh);
    ctx.drawImage(nitido, 0, y);
    // escurece levemente o fim da tela para os textos
    const v = ctx.createLinearGradient(0, H * 0.55, 0, H);
    v.addColorStop(0, "rgba(10,6,5,0)"); v.addColorStop(1, "rgba(10,6,5,.55)");
    ctx.fillStyle = v; ctx.fillRect(0, H * 0.55, W, H * 0.45);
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
  painel.innerHTML = `<div class="pedido-lista" hidden>
      <ul class="pedido-itens"></ul>
      <div class="pedido-fim"><span>Total <b class="pedido-soma"></b></span></div>
      <form class="entrega" novalidate>
        <h4>Entrega</h4>
        <label>Seu nome<input name="nome" autocomplete="name" placeholder="Como podemos te chamar?"></label>
        <label><span>Endereço<span class="obg">*</span></span><input name="endereco" autocomplete="street-address" placeholder="Rua, número, bairro" required></label>
        <label>Ponto de referência<input name="referencia" placeholder="Ex.: perto da praça, casa azul"></label>
        <fieldset><legend>Forma de pagamento<span class="obg">*</span></legend>
          <div class="pags">
            <label class="pag"><input type="radio" name="pagamento" value="Pix" required><span>Pix</span></label>
            <label class="pag"><input type="radio" name="pagamento" value="Cartão"><span>Cartão</span></label>
            <label class="pag"><input type="radio" name="pagamento" value="Dinheiro"><span>Dinheiro</span></label>
          </div>
        </fieldset>
        <label class="troco" hidden>Troco para quanto?<input name="troco" inputmode="decimal" placeholder="Ex.: 50"></label>
        <label>Observação<input name="obs" placeholder="Ex.: sem vinagrete, carne bem passada"></label>
        <p class="aviso" hidden>Preencha o endereço e escolha a forma de pagamento.</p>
        ${S.whatsapp ? `<button type="submit" class="enviar">Enviar pedido pelo WhatsApp</button>` : `<span class="enviar off">Envio pelo WhatsApp em breve</span>`}
      </form>
    </div>
    <div class="pedido-barra"><button type="button" class="pedido-ver"><b class="pedido-qtd"></b><span>Ver pedido</span><b class="pedido-total"></b></button></div>`;
  document.body.appendChild(painel);
  const pl = painel.querySelector(".pedido-lista"), ul = painel.querySelector(".pedido-itens"), form = painel.querySelector(".entrega");
  painel.querySelector(".pedido-ver").addEventListener("click", () => { pl.hidden = !pl.hidden; painel.classList.toggle("aberto", !pl.hidden); });
  // lembra os dados de entrega no aparelho do cliente
  let dados = {};
  try { dados = JSON.parse(localStorage.getItem("entrega") || "{}"); } catch (e) {}
  [...form.elements].forEach(el => {
    if (!el.name || dados[el.name] == null) return;
    if (el.type === "radio") el.checked = el.value === dados[el.name]; else el.value = dados[el.name];
  });
  const trocoBox = form.querySelector(".troco");
  function lerForm() {
    const f = Object.fromEntries(new FormData(form).entries());
    trocoBox.hidden = f.pagamento !== "Dinheiro";
    return f;
  }
  form.addEventListener("input", () => {
    const f = lerForm();
    try { localStorage.setItem("entrega", JSON.stringify(f)); } catch (e) {}
    if ((f.endereco || "").trim()) form.querySelector("[name=endereco]").classList.remove("erro");
    if (f.pagamento) form.querySelector("fieldset").classList.remove("erro");
    if ((f.endereco || "").trim() && f.pagamento) form.querySelector(".aviso").hidden = true;
  });
  lerForm();
  form.addEventListener("submit", ev => {
    ev.preventDefault();
    const f = lerForm(), aviso = form.querySelector(".aviso");
    const falta = !(f.endereco || "").trim() || !f.pagamento;
    form.querySelector("[name=endereco]").classList.toggle("erro", !(f.endereco || "").trim());
    form.querySelector("fieldset").classList.toggle("erro", !f.pagamento);
    if (falta) { aviso.hidden = false; return; }
    const tot = pedido.reduce((a, x) => a + x.qtd * x.preco, 0);
    let pag = f.pagamento;
    if (pag === "Dinheiro" && (f.troco || "").trim()) {
      const t = reais(f.troco);
      pag += t ? ` (troco para ${fmt(t)})` : ` (troco: ${f.troco.trim()})`;
    } else if (pag === "Dinheiro") pag += " (sem troco)";
    const linhas = [
      `🔥 *NOVO PEDIDO · ${S.nome.toUpperCase()}*`,
      "",
      "🍢 *Itens*",
      ...pedido.map(x => `▪️ ${x.qtd}x ${x.nome}  ·  ${fmt(x.qtd * x.preco)}`),
      "",
      `💰 *Total: ${fmt(tot)}*`,
      "",
      "🛵 *Entrega*",
      ...(f.nome && f.nome.trim() ? [`👤 Nome: ${f.nome.trim()}`] : []),
      `📍 Endereço: ${f.endereco.trim()}`,
      ...(f.referencia && f.referencia.trim() ? [`🧭 Referência: ${f.referencia.trim()}`] : []),
      `💳 Pagamento: ${pag}`,
      ...(f.obs && f.obs.trim() ? ["", `📝 Obs.: ${f.obs.trim()}`] : []),
      "",
      "_Pedido feito pelo cardápio online_"
    ];
    window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(linhas.join("\n"))}`, "_blank", "noopener");
    // pedido enviado: limpa o carrinho (os dados de entrega ficam guardados)
    pedido = []; salvar();
    form.querySelector("[name=obs]").value = "";
    aviso.hidden = true;
    const ok = document.createElement("div");
    ok.className = "pedido-ok"; ok.setAttribute("role", "status");
    ok.innerHTML = "<b>Pedido enviado ✓</b><span>Finalize a conversa no WhatsApp. Obrigado!</span>";
    document.body.appendChild(ok);
    setTimeout(() => ok.classList.add("sai"), 3800);
    setTimeout(() => ok.remove(), 4400);
  });
  function salvar() {
    pedido = pedido.filter(x => x.qtd > 0);
    try { localStorage.setItem("pedido", JSON.stringify(pedido)); } catch (e) {}
    const q = pedido.reduce((a, x) => a + x.qtd, 0), tot = pedido.reduce((a, x) => a + x.qtd * x.preco, 0);
    painel.hidden = q === 0; document.body.classList.toggle("tem-pedido", q > 0);
    if (!q) { pl.hidden = true; painel.classList.remove("aberto"); }
    painel.querySelector(".pedido-qtd").textContent = q + (q === 1 ? " item" : " itens");
    painel.querySelector(".pedido-total").textContent = fmt(tot);
    painel.querySelector(".pedido-soma").textContent = fmt(tot);
    ul.innerHTML = pedido.map((x, i) => `<li><span class="pn">${esc(x.nome)}</span>
        <span class="pq"><button type="button" data-i="${i}" data-d="-1" aria-label="Tirar um">−</button><b>${x.qtd}</b><button type="button" data-i="${i}" data-d="1" aria-label="Pôr mais um">+</button></span>
        <span class="pp">${fmt(x.qtd * x.preco)}</span></li>`).join("");
    ul.querySelectorAll("[data-d]").forEach(b => b.addEventListener("click", () => { pedido[+b.dataset.i].qtd += +b.dataset.d; salvar(); }));
  }
  salvar();
  document.querySelectorAll(".aba").forEach(a => a.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach(x => { x.classList.toggle("ativa", x === a); x.setAttribute("aria-selected", x === a); });
    montar(a.dataset.aba);
  }));
  montar("comidas");
})();
