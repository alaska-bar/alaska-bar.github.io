(function () {
  const $ = (id) => document.getElementById(id);

  // Índice de productos por id, con su categoría
  const PRODUCTS = {};
  CARTA.forEach((cat) =>
    cat.productos.forEach(
      (p) =>
        (PRODUCTS[p.id] = Object.assign(
          // largo: nombre para la cuenta, la comanda y la caja ("Pizza Alaska")
          {
            cocina: !!cat.cocina,
            largo: cat.prefijo ? cat.prefijo + " " + p.nombre : p.nombre,
            cambios: cat.cambios,
            extras: cat.extras || [],
          },
          p
        ))
    )
  );

  // Una línea del pedido es un producto ("burger-cheese") o una unidad con cambios
  // ("burger-cheese~k3f9", con su nota). Se ordenan como la carta, la común primero.
  const ORDER = {};
  Object.keys(PRODUCTS).forEach((id, i) => (ORDER[id] = i));
  const baseId = (line) => line.split("~")[0];
  const productOf = (line) => PRODUCTS[baseId(line)];

  // Extras de una línea, sacados de su id: "burger-cheese~k3f9~medallon=2" → { medallon: 2 }
  function extrasOf(line) {
    const out = {};
    line
      .split("~")
      .slice(2)
      .forEach((part) => {
        const [id, n] = part.split("=");
        if (id && Number(n) > 0) out[id] = Math.floor(Number(n));
      });
    return out;
  }

  // Precio de una unidad de la línea: el del plato más sus extras (enteros)
  function priceOf(line) {
    const p = productOf(line);
    if (!p) return 0;
    const extras = extrasOf(line);
    return p.extras.reduce((sum, x) => sum + x.precio * (extras[x.id] || 0), p.precio);
  }
  const byCarta = (a, b) =>
    ORDER[baseId(a)] - ORDER[baseId(b)] ||
    (a === baseId(a) ? -1 : b === baseId(b) ? 1 : a < b ? -1 : 1);

  // Mesas: lista de ids y nombre completo ("Mesa 3", "Afuera 1")
  const MESAS = [];
  const TABLE_NAMES = {};
  ZONAS.forEach((zona) =>
    zona.mesas.forEach((m) => {
      MESAS.push(m.id);
      TABLE_NAMES[m.id] = zona.nombre + " " + m.numero;
    })
  );
  const tableName = (id) => TABLE_NAMES[id] || "Mesa " + id;

  const money = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
  const METODOS = { efectivo: "Efectivo", transferencia: "Transferencia", tarjeta: "Tarjeta" };

  let state = {};
  let sales = [];
  let current = null; // mesa abierta en pantalla

  // ---------- Jornada: va de 7:00 a 7:00 ----------

  const DAY_START_HOUR = 7;

  function jornadaKey(now) {
    const d = new Date(now - DAY_START_HOUR * 3600 * 1000);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function jornadaLabel(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Intl.DateTimeFormat("es-AR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(y, m - 1, d));
  }

  // ---------- Cálculos de una mesa ----------

  function itemsOf(table) {
    return (state[table] && state[table].items) || {};
  }

  function cocinaOf(table) {
    return (state[table] && state[table].cocina) || {};
  }

  function notasOf(table) {
    return (state[table] && state[table].notas) || {};
  }

  function totalOf(table) {
    const items = itemsOf(table);
    return Object.keys(items).reduce((sum, id) => {
      return sum + priceOf(id) * items[id];
    }, 0);
  }

  function countOf(table) {
    return Object.values(itemsOf(table)).reduce((a, b) => a + b, 0);
  }

  // Diferencia entre lo pedido y lo pasado a cocina, solo platos de cocina.
  // > 0: hay que pasarlo · < 0: hay que avisar que se cancela
  function comandaOf(table) {
    const items = itemsOf(table);
    const sent = cocinaOf(table);
    const notas = notasOf(table);
    const nuevos = [];
    const cancelar = [];
    const enCocina = [];
    const lines = Object.keys(Object.assign({}, items, sent))
      .filter((id) => productOf(id) && productOf(id).cocina)
      .sort(byCarta);
    lines.forEach((id) => {
      const q = items[id] || 0;
      const s = sent[id] || 0;
      const line = (n) => ({ id, p: productOf(id), nota: notas[id], n });
      if (q > s) nuevos.push(line(q - s));
      if (q < s) cancelar.push(line(s - q));
      if (Math.min(q, s) > 0) enCocina.push(line(Math.min(q, s)));
    });
    const pending = nuevos.reduce((a, x) => a + x.n, 0) + cancelar.reduce((a, x) => a + x.n, 0);
    return { nuevos, cancelar, enCocina, pending };
  }

  // ---------- Pantalla de mesas ----------

  function renderTables() {
    const grid = $("tables-grid");
    grid.innerHTML = "";
    let busy = 0;
    ZONAS.forEach((zona) => {
      if (zona.titulo) {
        const t = document.createElement("h2");
        t.className = "cat-title zone-title";
        t.textContent = zona.titulo;
        grid.appendChild(t);
      }
      zona.mesas.forEach(({ id: m, numero }) => {
        const total = totalOf(m);
        const has = countOf(m) > 0;
        if (has) busy++;
        const pending = comandaOf(m).pending;
        const b = document.createElement("button");
        b.className = "table-btn" + (has ? " busy" : "");
        b.innerHTML =
          `<span class="label">${zona.nombre}</span>` +
          `<span class="num">${numero}</span>` +
          `<span class="state">${has ? money(total) : "Libre"}</span>` +
          (pending ? `<span class="table-flag">Comanda sin pasar</span>` : "");
        b.setAttribute(
          "aria-label",
          `${tableName(m)}, ${has ? money(total) : "libre"}${pending ? ", comanda sin pasar" : ""}`
        );
        b.onclick = () => openTable(m);
        grid.appendChild(b);
      });
    });
    $("tables-summary").textContent = `${busy} de ${MESAS.length} ocupadas`;
  }

  // ---------- Pantalla de pedido ----------

  function buildProducts() {
    const cats = $("cats");
    const wrap = $("products");
    CARTA.forEach((cat, i) => {
      const anchor = "cat-" + i;

      const chip = document.createElement("button");
      chip.className = "cat";
      chip.textContent = cat.categoria;
      chip.onclick = () => {
        document.getElementById(anchor).scrollIntoView({ behavior: "smooth" });
      };
      chip.dataset.anchor = anchor;
      cats.appendChild(chip);

      const title = document.createElement("h2");
      title.className = "cat-title";
      title.id = anchor;
      title.textContent = cat.categoria;
      wrap.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "prod-grid";
      cat.productos.forEach((p) => {
        const b = document.createElement("button");
        b.className = "prod";
        b.dataset.id = p.id;
        b.innerHTML =
          `<span class="name">${p.nombre}</span>` +
          `<span class="price">${money(p.precio)}</span>` +
          `<span class="qty" hidden></span>` +
          `<span class="minus" role="button" aria-label="Quitar uno" hidden>−</span>`;
        b.onclick = (e) => {
          if (e.target.classList.contains("minus")) {
            removeOne(p.id);
          } else {
            store.add(current, p.id, +1);
            b.classList.remove("flash");
            void b.offsetWidth; // reinicia la animación
            b.classList.add("flash");
            // Si hay que elegir algo (aderezo, gusto), se abre la hoja; si no, el aviso
            if (p.elegir) openChanges(p.id, true);
            else showToast(p.id);
          }
        };
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
    });

    // Resaltar la categoría visible
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          cats.querySelectorAll(".cat").forEach((c) =>
            c.classList.toggle("active", c.dataset.anchor === en.target.id)
          );
        });
      },
      { rootMargin: "-140px 0px -60% 0px" }
    );
    wrap.querySelectorAll(".cat-title").forEach((t) => io.observe(t));
  }

  function renderTable() {
    if (!current) return;
    const items = itemsOf(current);
    const total = totalOf(current);
    const count = countOf(current);

    $("table-title").textContent = tableName(current);
    $("table-total").textContent = money(total);
    $("bill-total").textContent = money(total);
    $("bill-count").textContent = count ? `Cuenta (${count})` : "Cuenta";

    const perProduct = {};
    Object.keys(items).forEach((id) => {
      perProduct[baseId(id)] = (perProduct[baseId(id)] || 0) + items[id];
    });
    document.querySelectorAll(".prod").forEach((b) => {
      const q = perProduct[b.dataset.id] || 0;
      b.classList.toggle("has", q > 0);
      b.querySelector(".qty").hidden = !q;
      b.querySelector(".qty").textContent = q;
      b.querySelector(".minus").hidden = !q;
    });

    const { pending } = comandaOf(current);
    $("comanda-badge").hidden = !pending;
    $("comanda-badge").textContent = pending;
    $("btn-comanda").classList.toggle("pending", pending > 0);

    if (!$("sheet").hidden) renderBill();
    if (!$("comanda").hidden) renderComanda();
  }

  function renderBill() {
    const items = itemsOf(current);
    const list = $("bill-list");
    list.innerHTML = "";
    const ids = Object.keys(items);
    if (!ids.length) {
      list.innerHTML = `<li class="bill-empty">La mesa no tiene productos.</li>`;
    }
    const notas = notasOf(current);
    ids
      .filter((id) => productOf(id))
      .sort(byCarta)
      .forEach((id) => {
        const q = items[id];
        const p = productOf(id);
        const nota = notas[id];
        const name = p.largo;
        const li = document.createElement("li");
        li.className = "bill-item";
        li.innerHTML =
          `<span class="line">${name}${
            nota
              ? `<span class="nota">${escapeHtml(nota)}</span>`
              : p.elegir
              ? `<span class="nota falta">⚠ Falta ${p.elegir.titulo}</span>`
              : ""
          }</span>` +
          `<span class="ctrls">` +
          `<button aria-label="Quitar uno de ${name}">−</button>` +
          `<span class="n">${q}</span>` +
          `<button aria-label="Agregar uno de ${name}">+</button>` +
          `</span>` +
          `<span class="sub">${q} × ${money(priceOf(id))} = ${money(q * priceOf(id))}</span>` +
          (nota
            ? ""
            : `<button class="bill-cambios${p.elegir ? " falta" : ""}">${
                p.elegir ? "Elegir " + p.elegir.titulo : "✎ Cambios"
              }</button>`);
        const [minus, plus] = li.querySelectorAll(".ctrls button");
        minus.onclick = () => store.add(current, id, -1);
        plus.onclick = () => store.add(current, id, +1);
        if (!nota) li.querySelector(".bill-cambios").onclick = () => openChanges(id);
        list.appendChild(li);
      });
    $("sheet-title").textContent = "Cuenta · " + tableName(current);
    $("sheet-total").textContent = money(totalOf(current));
    $("btn-close-table").disabled = !ids.length;
  }

  // El − de la carta saca primero una unidad común; si no hay, la última con cambios
  function removeOne(productId) {
    const items = itemsOf(current);
    if (items[productId] > 0) return store.add(current, productId, -1);
    const lines = Object.keys(items).filter((id) => baseId(id) === productId).sort(byCarta);
    if (lines.length) store.add(current, lines[lines.length - 1], -1);
  }

  function escapeHtml(text) {
    const d = document.createElement("div");
    d.textContent = text;
    return d.innerHTML;
  }

  // ---------- Cambios en un producto (opcional) ----------

  // Aviso que aparece unos segundos después de agregar un producto
  let toastTimer = null;
  let toastProduct = null;
  function showToast(productId) {
    toastProduct = productId;
    $("toast-text").textContent = "+1 " + PRODUCTS[productId].largo;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    $("toast").hidden = true;
  }
  $("toast-btn").onclick = () => {
    hideToast();
    openChanges(toastProduct);
  };

  // Opciones con un toque: las de la categoría (ej.: "Sin hielo") o,
  // en los platos de cocina, "Sin ..." por cada ingrediente de la carta.
  function changeOptions(p) {
    if (p.cambios) return p.cambios;
    if (!p.cocina || !p.detalle) return [];
    return p.detalle
      .split(/[,.;]/)
      .map((s) => s.trim())
      .filter((s) => s && !/^con fritas$/i.test(s))
      .map((s) => "Sin " + s.charAt(0).toLowerCase() + s.slice(1));
  }

  let changesLine = null;
  let chosen = []; // lo elegido (aderezo, gustos) en la hoja abierta

  // "justAdded": se acaba de sumar y puede que el pedido todavía no se haya actualizado
  function openChanges(lineId, justAdded) {
    const p = productOf(lineId);
    if (!p || (!justAdded && !(itemsOf(current)[lineId] > 0))) return;
    changesLine = lineId;
    $("changes-title").textContent = (p.elegir ? "" : "Cambios · ") + p.largo;
    renderChoice(p, []);
    const opts = $("changes-opts");
    opts.innerHTML = "";
    changeOptions(p).forEach((label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.setAttribute("aria-pressed", "false");
      b.onclick = () =>
        b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
      opts.appendChild(b);
    });
    opts.hidden = !opts.children.length;

    // Extras que se cobran aparte (ej.: medallón extra), con − / +
    const extrasBox = $("changes-extras");
    extrasBox.innerHTML = "";
    p.extras.forEach((x) => {
      const row = document.createElement("div");
      row.className = "extra-row";
      row.dataset.id = x.id;
      row.dataset.n = "0";
      row.innerHTML =
        `<span class="extra-name">${x.nombre}<small>+ ${money(x.precio)} c/u</small></span>` +
        `<span class="ctrls">` +
        `<button type="button" aria-label="Quitar ${x.nombre}">−</button>` +
        `<span class="n">0</span>` +
        `<button type="button" aria-label="Agregar ${x.nombre}">+</button>` +
        `</span>`;
      const [minus, plus] = row.querySelectorAll("button");
      const set = (n) => {
        row.dataset.n = String(n);
        row.querySelector(".n").textContent = n;
      };
      minus.onclick = () => set(Math.max(0, Number(row.dataset.n) - 1));
      plus.onclick = () => set(Math.min(9, Number(row.dataset.n) + 1));
      extrasBox.appendChild(row);
    });
    extrasBox.hidden = !p.extras.length;

    $("changes-text").value = "";
    $("changes").hidden = false;
  }

  // Elegir aderezo o gustos: obligatorio. Al completar la cantidad se guarda solo.
  function renderChoice(p, list) {
    chosen = list;
    const box = $("changes-choice");
    const e = p.elegir;
    box.hidden = !e;
    $("btn-changes-save").disabled = !!e && list.length < e.cantidad;
    $("btn-changes-save").textContent =
      e && list.length < e.cantidad ? "Falta elegir " + e.titulo : "Guardar cambios";
    if (!e) return;
    const quedan = e.cantidad - list.length;
    box.innerHTML =
      `<p class="choice-title">Elegí ${e.cantidad > 1 ? e.cantidad + " " : "el "}${e.titulo}` +
      (e.cantidad > 1 && list.length ? ` · falta${quedan > 1 ? "n" : ""} ${quedan}` : "") +
      `</p>` +
      (list.length
        ? `<p class="choice-picked">${list.map(escapeHtml).join(" + ")} ` +
          `<button type="button" class="choice-reset">Borrar</button></p>`
        : "") +
      `<div class="choice-opts"></div>`;
    e.opciones.forEach((label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice-btn";
      b.textContent = label;
      b.onclick = () => {
        const next = list.concat([label]);
        if (next.length >= e.cantidad) {
          chosen = next;
          $("changes-form").requestSubmit();
        } else renderChoice(p, next);
      };
      box.querySelector(".choice-opts").appendChild(b);
    });
    const reset = box.querySelector(".choice-reset");
    if (reset) reset.onclick = () => renderChoice(p, []);
  }
  function closeChanges() {
    $("changes").hidden = true;
    $("changes-text").blur();
  }
  $("btn-changes-cancel").onclick = closeChanges;
  $("changes").onclick = (e) => {
    if (e.target === $("changes")) closeChanges();
  };
  $("changes-form").onsubmit = (e) => {
    e.preventDefault();
    const picked = [...$("changes-opts").querySelectorAll('[aria-pressed="true"]')].map(
      (b) => b.textContent.charAt(0).toLowerCase() + b.textContent.slice(1)
    );
    const text = $("changes-text").value.trim();
    const p = productOf(changesLine);
    if (p.elegir && chosen.length < p.elegir.cantidad) return;
    const choice = p.elegir ? [chosen.join(" + ")] : [];
    const extraParts = [];
    const extraTexts = [];
    [...$("changes-extras").querySelectorAll(".extra-row")].forEach((row) => {
      const n = Number(row.dataset.n);
      const x = p.extras.find((e) => e.id === row.dataset.id);
      if (!n || !x) return;
      extraParts.push(x.id + "=" + n);
      extraTexts.push((x.textos && x.textos[n]) || `+${n} ${x.nombre.toLowerCase()}`);
    });
    const nota = choice.concat(extraTexts, picked, text ? [text] : []).join(", ").slice(0, 200);
    if (nota && current && itemsOf(current)[changesLine] > 0) {
      store.addWithChanges(current, changesLine, nota, extraParts.join("~"));
    }
    closeChanges();
  };

  // ---------- Comanda ----------

  function renderComanda() {
    const { nuevos, cancelar, enCocina, pending } = comandaOf(current);
    const line = (x, cls) =>
      `<li class="${cls}"><span class="c-n">${x.n} ×</span> <span>${x.p.largo}</span>` +
      (x.nota
        ? `<span class="c-nota">${escapeHtml(x.nota)}</span>`
        : x.p.elegir
        ? `<span class="c-nota falta">⚠ Falta ${x.p.elegir.titulo}</span>`
        : "") +
      `</li>`;
    let html = "";
    if (nuevos.length) {
      html += `<h3 class="c-title">Pasar a cocina</h3><ul class="c-list">${nuevos
        .map((x) => line(x, "c-new"))
        .join("")}</ul>`;
    }
    if (cancelar.length) {
      html += `<h3 class="c-title c-warn">Avisar que se cancela</h3><ul class="c-list">${cancelar
        .map((x) => line(x, "c-cancel"))
        .join("")}</ul>`;
    }
    if (!pending) {
      html += `<p class="bill-empty">${
        enCocina.length ? "Todo lo de cocina ya está pasado." : "La mesa no pidió nada de cocina."
      }</p>`;
    }
    if (enCocina.length) {
      html += `<h3 class="c-title c-muted">Ya en cocina</h3><ul class="c-list">${enCocina
        .map((x) => line(x, "c-done"))
        .join("")}</ul>`;
    }
    $("comanda-title").textContent = "Comanda · " + tableName(current);
    $("comanda-body").innerHTML = html;
    $("btn-sent").hidden = !pending;
  }

  $("btn-comanda").onclick = () => {
    renderComanda();
    $("comanda").hidden = false;
  };
  $("btn-comanda-close").onclick = () => ($("comanda").hidden = true);
  $("comanda").onclick = (e) => {
    if (e.target === $("comanda")) $("comanda").hidden = true;
  };
  $("btn-sent").onclick = () => {
    const { nuevos, cancelar } = comandaOf(current);
    store.markSent(current, nuevos.concat(cancelar).map((x) => x.id));
    $("comanda").hidden = true;
  };

  // ---------- Cobrar ----------

  $("btn-close-table").onclick = () => {
    $("confirm-text").innerHTML =
      `${tableName(current)} · <strong>${money(totalOf(current))}</strong><br>¿Cómo pagó?`;
    $("confirm").hidden = false;
  };
  $("btn-confirm-no").onclick = () => ($("confirm").hidden = true);
  document.querySelectorAll(".btn-pay").forEach((b) => {
    b.onclick = () => {
      const items = itemsOf(current);
      const notas = notasOf(current);
      const venta = {
        jornada: jornadaKey(Date.now()),
        metodo: b.dataset.metodo,
        total: totalOf(current),
        hora: Date.now(),
        items: Object.keys(items)
          .filter((id) => productOf(id))
          .sort(byCarta)
          .map((id) =>
            Object.assign(
              { id, nombre: productOf(id).largo, precio: priceOf(id), qty: items[id] },
              notas[id] ? { nota: notas[id] } : {}
            )
          ),
      };
      store.closeTable(current, venta);
      $("confirm").hidden = true;
      history.back();
    };
  });

  // ---------- Caja del día ----------

  let jornada = null;
  let unsubscribeSales = null;

  function watchJornada() {
    const key = jornadaKey(Date.now());
    if (key === jornada) return;
    jornada = key;
    if (unsubscribeSales) unsubscribeSales();
    unsubscribeSales = store.subscribeSales(jornada, (v) => {
      sales = v.sort((a, b) => (b.hora || 0) - (a.hora || 0));
      renderCaja();
    });
  }
  setInterval(watchJornada, 60 * 1000);

  let openSale = null; // cobro desplegado en la lista

  function renderCaja() {
    const valid = sales.filter((v) => !v.anulada);
    const total = valid.reduce((a, v) => a + (v.total || 0), 0);
    $("caja-btn-total").textContent = money(total);
    $("caja-day").textContent = jornada ? "Jornada del " + jornadaLabel(jornada) : "";
    $("caja-total").textContent = money(total);
    $("caja-count").textContent = valid.length
      ? `${valid.length} ${valid.length === 1 ? "mesa cobrada" : "mesas cobradas"}`
      : "Todavía no se cobró ninguna mesa";

    $("caja-methods").innerHTML = Object.keys(METODOS)
      .map((m) => {
        const vs = valid.filter((v) => v.metodo === m);
        const t = vs.reduce((a, v) => a + (v.total || 0), 0);
        return (
          `<li><span>${METODOS[m]}</span>` +
          `<span class="m-count">${vs.length}</span>` +
          `<strong>${money(t)}</strong></li>`
        );
      })
      .join("");

    const abiertas = MESAS.filter((m) => countOf(m) > 0);
    const sinCobrar = abiertas.reduce((a, m) => a + totalOf(m), 0);
    $("caja-open").hidden = !abiertas.length;
    $("caja-open").textContent = abiertas.length
      ? `Falta cobrar ${money(sinCobrar)} de ${abiertas.length} ${
          abiertas.length === 1 ? "mesa abierta" : "mesas abiertas"
        }`
      : "";

    const hora = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const list = $("caja-list");
    list.innerHTML = sales.length ? "" : `<li class="bill-empty">Sin cobros todavía.</li>`;
    sales
      .slice()
      .sort((a, b) => (b.hora || 0) - (a.hora || 0))
      .forEach((v) => {
        const li = document.createElement("li");
        li.className = "sale" + (v.anulada ? " anulada" : "");
        const isOpen = openSale === v.id;
        li.innerHTML =
          `<button class="sale-head" aria-expanded="${isOpen}">` +
          `<span class="s-time">${hora.format(v.hora || 0)}</span>` +
          `<span class="s-mesa">${tableName(v.mesa)}</span>` +
          `<span class="s-met">${v.anulada ? "Anulado" : METODOS[v.metodo] || v.metodo}</span>` +
          `<strong>${money(v.total || 0)}</strong></button>` +
          (isOpen
            ? `<div class="sale-detail"><ul>${(v.items || [])
                .map(
                  (i) =>
                    `<li>${i.qty} × ${escapeHtml(i.nombre)}` +
                    (i.nota ? `<span class="nota">${escapeHtml(i.nota)}</span>` : "") +
                    `</li>`
                )
                .join("")}</ul>` +
              (v.anulada ? "" : `<button class="btn-reopen">Reabrir mesa</button>`) +
              `</div>`
            : "");
        li.querySelector(".sale-head").onclick = () => {
          openSale = isOpen ? null : v.id;
          renderCaja();
        };
        const reopen = li.querySelector(".btn-reopen");
        if (reopen) reopen.onclick = () => askReopen(v);
        list.appendChild(li);
      });
  }

  // ---------- Reabrir una mesa cobrada por error ----------

  function pedidoOf(venta) {
    const pedido = { items: {}, notas: {}, cocina: {} };
    (venta.items || []).forEach((i) => {
      if (!i.id || !(i.qty > 0)) return;
      pedido.items[i.id] = (pedido.items[i.id] || 0) + i.qty;
      if (i.nota) pedido.notas[i.id] = i.nota;
      // Lo de cocina ya se había pasado: no se vuelve a pedir
      if (productOf(i.id) && productOf(i.id).cocina) pedido.cocina[i.id] = pedido.items[i.id];
    });
    return pedido;
  }

  function askReopen(venta) {
    const busy = countOf(venta.mesa) > 0;
    const free = MESAS.filter((m) => countOf(m) === 0);
    const name = tableName(venta.mesa);
    $("reopen-text").innerHTML = busy
      ? `${escapeHtml(name)} ya tiene otro pedido abierto.<br>¿En qué mesa libre lo reabro?`
      : `¿Reabrir ${escapeHtml(name)}?<br><small>Se anula el cobro de ${money(
          venta.total || 0
        )} y el pedido vuelve a la mesa.</small>`;
    const opts = $("reopen-tables");
    opts.innerHTML = "";
    (busy ? free : [venta.mesa]).forEach((m) => {
      const b = document.createElement("button");
      b.className = "btn-pay";
      b.textContent = busy ? tableName(m) : "Reabrir";
      b.onclick = () => doReopen(venta, m);
      opts.appendChild(b);
    });
    if (busy && !free.length) {
      opts.innerHTML = `<p class="bill-empty">No hay mesas libres ahora.</p>`;
    }
    $("reopen").hidden = false;
  }

  function doReopen(venta, table) {
    $("reopen").hidden = true;
    if (countOf(table) > 0) return;
    store.reopen(venta.id, table, pedidoOf(venta));
    openSale = null;
    openTable(table);
  }

  $("btn-reopen-no").onclick = () => ($("reopen").hidden = true);

  // ---------- Navegación ----------

  function show(screen) {
    ["screen-tables", "screen-table", "screen-caja"].forEach((id) => ($(id).hidden = id !== screen));
    hideToast();
    $("changes").hidden = true;
    $("reopen").hidden = true;
    window.scrollTo(0, 0);
  }

  function openTable(m, fromHistory) {
    current = m;
    show("screen-table");
    renderTable();
    if (!fromHistory) history.pushState({ table: m }, "");
  }

  function openCaja(fromHistory) {
    current = null;
    show("screen-caja");
    renderCaja();
    if (!fromHistory) history.pushState({ caja: true }, "");
  }

  function showTables() {
    current = null;
    $("sheet").hidden = true;
    $("comanda").hidden = true;
    $("confirm").hidden = true;
    show("screen-tables");
    renderTables();
  }

  function route() {
    const s = history.state || {};
    if (s.table && MESAS.includes(s.table)) openTable(s.table, true);
    else if (s.caja) openCaja(true);
    else showTables();
  }

  $("btn-back").onclick = () => history.back();
  $("btn-caja-back").onclick = () => history.back();
  $("btn-caja").onclick = () => openCaja();
  window.addEventListener("popstate", () => {
    $("sheet").hidden = true;
    $("comanda").hidden = true;
    $("confirm").hidden = true;
    route();
  });

  $("btn-bill").onclick = () => {
    renderBill();
    $("sheet").hidden = false;
  };
  $("btn-sheet-close").onclick = () => ($("sheet").hidden = true);
  $("sheet").onclick = (e) => {
    if (e.target === $("sheet")) $("sheet").hidden = true;
  };

  // ---------- Aviso de conexión ----------

  function renderStatus() {
    const el = $("status");
    if (store.mode === "local") {
      el.className = "status local";
      el.textContent = "Modo prueba: solo en este teléfono";
      el.hidden = false;
    } else if (store.mode === "local-fallback") {
      el.className = "status offline";
      el.textContent = "Sin conexión al abrir · recargá con internet";
      el.hidden = false;
    } else if (!navigator.onLine) {
      el.className = "status offline";
      el.textContent = "Sin conexión · se sincroniza al volver";
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }
  window.addEventListener("online", renderStatus);
  window.addEventListener("offline", renderStatus);
  renderStatus();

  // ---------- Inicio ----------

  buildProducts();
  store.subscribe((s) => {
    state = s;
    if (current) renderTable();
    else if (!$("screen-caja").hidden) renderCaja();
    else renderTables();
  });
  watchJornada();
  route();
})();
