(function () {
  const $ = (id) => document.getElementById(id);

  // Índice de productos por id
  const PRODUCTS = {};
  CARTA.forEach((cat) => cat.productos.forEach((p) => (PRODUCTS[p.id] = p)));

  const money = (n) => "$ " + Math.round(n).toLocaleString("es-AR");

  let state = {};
  let current = null; // mesa abierta en pantalla

  function itemsOf(table) {
    return (state[table] && state[table].items) || {};
  }

  function totalOf(table) {
    const items = itemsOf(table);
    return Object.keys(items).reduce((sum, id) => {
      const p = PRODUCTS[id];
      return sum + (p ? p.precio * items[id] : 0);
    }, 0);
  }

  function countOf(table) {
    const items = itemsOf(table);
    return Object.values(items).reduce((a, b) => a + b, 0);
  }

  // ---------- Pantalla de mesas ----------

  function renderTables() {
    const grid = $("tables-grid");
    grid.innerHTML = "";
    let busy = 0;
    MESAS.forEach((m) => {
      const total = totalOf(m);
      if (countOf(m)) busy++;
      const b = document.createElement("button");
      b.className = "table-btn" + (countOf(m) ? " busy" : "");
      b.innerHTML =
        `<span class="label">Mesa</span>` +
        `<span class="num">${m}</span>` +
        `<span class="state">${countOf(m) ? money(total) : "Libre"}</span>`;
      b.setAttribute("aria-label", `Mesa ${m}, ${countOf(m) ? money(total) : "libre"}`);
      b.onclick = () => openTable(m);
      grid.appendChild(b);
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
            store.add(current, p.id, -1);
          } else {
            store.add(current, p.id, +1);
            b.classList.remove("flash");
            void b.offsetWidth; // reinicia la animación
            b.classList.add("flash");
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

    $("table-title").textContent = "Mesa " + current;
    $("table-total").textContent = money(total);
    $("bill-total").textContent = money(total);
    $("bill-count").textContent = count
      ? `Ver cuenta · ${count} ${count === 1 ? "producto" : "productos"}`
      : "Sin productos";

    document.querySelectorAll(".prod").forEach((b) => {
      const q = items[b.dataset.id] || 0;
      b.classList.toggle("has", q > 0);
      b.querySelector(".qty").hidden = !q;
      b.querySelector(".qty").textContent = q;
      b.querySelector(".minus").hidden = !q;
    });

    if (!$("sheet").hidden) renderBill();
  }

  function renderBill() {
    const items = itemsOf(current);
    const list = $("bill-list");
    list.innerHTML = "";
    const ids = Object.keys(items);
    if (!ids.length) {
      list.innerHTML = `<li class="bill-empty">La mesa no tiene productos.</li>`;
    }
    // Mismo orden que la carta
    CARTA.forEach((cat) =>
      cat.productos.forEach((p) => {
        const q = items[p.id];
        if (!q) return;
        const li = document.createElement("li");
        li.className = "bill-item";
        li.innerHTML =
          `<span class="line">${p.nombre}</span>` +
          `<span class="ctrls">` +
          `<button aria-label="Quitar uno de ${p.nombre}">−</button>` +
          `<span class="n">${q}</span>` +
          `<button aria-label="Agregar uno de ${p.nombre}">+</button>` +
          `</span>` +
          `<span class="sub">${q} × ${money(p.precio)} = ${money(q * p.precio)}</span>`;
        const [minus, plus] = li.querySelectorAll("button");
        minus.onclick = () => store.add(current, p.id, -1);
        plus.onclick = () => store.add(current, p.id, +1);
        list.appendChild(li);
      })
    );
    $("sheet-title").textContent = "Cuenta · Mesa " + current;
    $("sheet-total").textContent = money(totalOf(current));
    $("btn-close-table").disabled = !ids.length;
  }

  // ---------- Navegación ----------

  function openTable(m, fromHistory) {
    current = m;
    $("screen-tables").hidden = true;
    $("screen-table").hidden = false;
    window.scrollTo(0, 0);
    renderTable();
    if (!fromHistory) history.pushState({ table: m }, "");
  }

  function showTables() {
    current = null;
    $("sheet").hidden = true;
    $("screen-table").hidden = true;
    $("screen-tables").hidden = false;
    renderTables();
  }

  $("btn-back").onclick = () => history.back();
  window.addEventListener("popstate", showTables);

  $("btn-bill").onclick = () => {
    renderBill();
    $("sheet").hidden = false;
  };
  $("btn-sheet-close").onclick = () => ($("sheet").hidden = true);
  $("sheet").onclick = (e) => {
    if (e.target === $("sheet")) $("sheet").hidden = true;
  };

  $("btn-close-table").onclick = () => {
    $("confirm-text").textContent =
      `¿Cerrar la mesa ${current}? Total: ${money(totalOf(current))}. Se borra el pedido.`;
    $("confirm").hidden = false;
  };
  $("btn-confirm-no").onclick = () => ($("confirm").hidden = true);
  $("btn-confirm-yes").onclick = () => {
    store.closeTable(current);
    $("confirm").hidden = true;
    history.back();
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

  // Si se recargó la página estando dentro de una mesa, seguir en esa mesa
  const saved = history.state && history.state.table;
  if (saved && MESAS.includes(saved)) current = saved;

  store.subscribe((s) => {
    state = s;
    if (current) renderTable();
    else renderTables();
  });
  if (current) openTable(current, true);
})();
