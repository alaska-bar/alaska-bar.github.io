// Dónde se guardan los pedidos y las ventas.
//
// - Si js/firebase-config.js tiene los datos de Firebase → se guardan en internet
//   y todos los teléfonos ven lo mismo en vivo.
// - Si no → se guardan solo en este teléfono (modo local).
//
// Las dos versiones ofrecen las mismas funciones:
//   store.mode                          → "firebase", "local" o "local-fallback"
//   store.subscribe(fn)                 → fn(mesas) cada vez que cambian las mesas
//   store.add(mesa, id, delta)          → suma o resta unidades de un producto (+1 / -1)
//   store.addWithChanges(mesa, id, nota, extras) → pasa 1 unidad de "id" a una línea nueva
//                                       con cambios; "extras" (ej. "medallon=1") va en su id
//   store.markSent(mesa, ids)           → marca esos productos como ya pasados a cocina
//   store.closeTable(mesa, venta)       → registra la venta y deja la mesa libre
//   store.subscribeSales(jornada, fn)   → fn(ventas) de esa jornada, en vivo
//   store.reopen(ventaId, mesa, pedido) → anula un cobro y devuelve el pedido a la mesa
//
// Mesas: { "1": { items: { "pizza": 2 }, cocina: { "pizza": 1 }, notas: {} }, ... }
//   items  = lo que pidió la mesa. Una línea con cambios tiene id "producto~xxxx",
//            o "producto~xxxx~medallon=2" si lleva extras (el precio sale de la carta)
//   cocina = cuántas unidades de cada línea ya se pasaron a cocina
//   notas  = texto de los cambios de cada línea: { "burger-cheese~k3f9": "sin bacon" }
// Venta: { jornada: "2026-12-29", mesa: "1", metodo: "efectivo", total: 22000,
//          items: [{ id, nombre, precio, qty, nota }], hora: 1735430000000 }
//   anulada: true = se reabrió la mesa; no suma en la caja. Es lo único que se puede cambiar.

(function () {
  const cfg = window.FIREBASE_CONFIG;
  const hasFirebase = cfg && cfg.projectId && window.firebase;
  window.store = hasFirebase ? firebaseStore(cfg) : localStore();
  // Había datos de Firebase pero no se pudo descargar (sin internet al abrir)
  if (cfg && !hasFirebase) window.store.mode = "local-fallback";

  function clean(map) {
    const out = {};
    Object.keys(map || {}).forEach((id) => {
      if (map[id] > 0) out[id] = map[id];
    });
    return out;
  }

  // Notas solo de las líneas que siguen en el pedido o en cocina
  function cleanNotes(notas, items, cocina) {
    const out = {};
    Object.keys(notas || {}).forEach((id) => {
      if ((items[id] || cocina[id]) && typeof notas[id] === "string") out[id] = notas[id];
    });
    return out;
  }

  const newLineId = (productId, extras) =>
    productId.split("~")[0] + "~" + Date.now().toString(36) + (extras ? "~" + extras : "");

  // ---------- Firebase (compartido) ----------

  function firebaseStore(config) {
    firebase.initializeApp(config);
    const db = firebase.firestore();
    // Guarda una copia en el teléfono: sigue andando si se corta el wifi
    db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

    const mesas = db.collection("mesas");
    const ventas = db.collection("ventas");
    const FV = firebase.firestore.FieldValue;
    let last = {}; // última copia conocida de las mesas

    return {
      mode: "firebase",

      subscribe(fn) {
        mesas.onSnapshot(
          (snap) => {
            const state = {};
            snap.forEach((doc) => {
              const d = doc.data() || {};
              const items = clean(d.items);
              const cocina = clean(d.cocina);
              if (Object.keys(items).length || Object.keys(cocina).length) {
                state[doc.id] = { items, cocina, notas: cleanNotes(d.notas, items, cocina) };
              }
            });
            last = state;
            fn(state);
          },
          (err) => console.error("Firebase:", err)
        );
      },

      // Sumar: incremento atómico. Si dos mozos tocan a la vez, se suman los dos.
      // Funciona sin conexión y se sincroniza al volver.
      add(table, productId, delta) {
        const ref = mesas.doc(table);
        if (delta > 0) {
          ref.set({ items: { [productId]: FV.increment(delta) } }, { merge: true });
          return;
        }
        // Restar: se lee el valor real para no dejar cantidades negativas
        db.runTransaction(async (tx) => {
          const doc = await tx.get(ref);
          const qty = (doc.exists && doc.data().items && doc.data().items[productId]) || 0;
          const next = qty <= 1 ? FV.delete() : qty - 1;
          tx.set(ref, { items: { [productId]: next } }, { merge: true });
        }).catch(() => {
          // Sin conexión: se resta igual; se ve como 0 si llegara a quedar negativo
          ref.set({ items: { [productId]: FV.increment(delta) } }, { merge: true });
        });
      },

      // Resta 1 de la línea común y crea la línea con cambios, en un solo paso.
      // Si otro mozo ya sacó esa unidad, no hace nada.
      addWithChanges(table, productId, nota, extras) {
        const ref = mesas.doc(table);
        const lineId = newLineId(productId, extras);
        const patch = (rest) => ({
          items: { [productId]: rest, [lineId]: 1 },
          notas: { [lineId]: nota },
        });
        db.runTransaction(async (tx) => {
          const doc = await tx.get(ref);
          const qty = (doc.exists && doc.data().items && doc.data().items[productId]) || 0;
          if (qty < 1) return;
          tx.set(ref, patch(qty === 1 ? FV.delete() : qty - 1), { merge: true });
        }).catch(() => {
          // Sin conexión: se guarda igual y se sincroniza al volver
          ref.set(patch(FV.increment(-1)), { merge: true });
        });
      },

      // Lo pasado a cocina queda igual a lo pedido en ese momento
      markSent(table, ids) {
        const ref = mesas.doc(table);
        const patch = (items) => {
          const cocina = {};
          ids.forEach((id) => (cocina[id] = items[id] > 0 ? items[id] : FV.delete()));
          return { cocina };
        };
        db.runTransaction(async (tx) => {
          const doc = await tx.get(ref);
          tx.set(ref, patch((doc.exists && doc.data().items) || {}), { merge: true });
        }).catch(() => {
          const items = (last[table] && last[table].items) || {};
          ref.set(patch(items), { merge: true });
        });
      },

      // Registra la venta y libera la mesa en un solo paso.
      // Si otro mozo ya la cerró, no se registra dos veces.
      closeTable(table, venta) {
        const ref = mesas.doc(table);
        const ventaRef = ventas.doc();
        const data = Object.assign({}, venta, { mesa: table });
        return db
          .runTransaction(async (tx) => {
            const doc = await tx.get(ref);
            if (!doc.exists) throw new Error("ya-cerrada");
            tx.set(ventaRef, data);
            tx.delete(ref);
          })
          .catch((err) => {
            if (err && err.message === "ya-cerrada") return;
            // Sin conexión: se guarda igual y se sincroniza al volver
            const batch = db.batch();
            batch.set(ventaRef, data);
            batch.delete(ref);
            return batch.commit();
          });
      },

      // Un solo paso: la venta queda anulada y la mesa vuelve con su pedido.
      // Anda sin conexión (se sincroniza al volver).
      reopen(ventaId, table, pedido) {
        const batch = db.batch();
        batch.update(ventas.doc(ventaId), { anulada: true });
        batch.set(mesas.doc(table), pedido);
        return batch.commit();
      },

      subscribeSales(jornada, fn) {
        return ventas.where("jornada", "==", jornada).onSnapshot(
          (snap) => fn(snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))),
          (err) => console.error("Firebase:", err)
        );
      },
    };
  }

  // ---------- Local (solo este teléfono) ----------

  function localStore() {
    const KEY = "alaska.mesas.v1";
    const SALES = "alaska.ventas.v1";
    const listeners = [];
    const salesListeners = [];

    function read(key, empty) {
      try {
        return JSON.parse(localStorage.getItem(key)) || empty;
      } catch {
        return empty;
      }
    }

    function write(state) {
      localStorage.setItem(KEY, JSON.stringify(state));
      listeners.forEach((fn) => fn(state));
    }

    function emitSales() {
      const all = read(SALES, []);
      salesListeners.forEach((l) => l.fn(all.filter((v) => v.jornada === l.jornada)));
    }

    // Otra pestaña del mismo navegador cambió algo
    window.addEventListener("storage", (e) => {
      if (e.key === KEY) listeners.forEach((fn) => fn(read(KEY, {})));
      if (e.key === SALES) emitSales();
    });

    function update(table, fn) {
      const state = read(KEY, {});
      const t = state[table] || { items: {}, cocina: {}, notas: {} };
      t.items = t.items || {};
      t.cocina = t.cocina || {};
      t.notas = t.notas || {};
      fn(t);
      t.items = clean(t.items);
      t.cocina = clean(t.cocina);
      t.notas = cleanNotes(t.notas, t.items, t.cocina);
      if (Object.keys(t.items).length || Object.keys(t.cocina).length) state[table] = t;
      else delete state[table];
      write(state);
    }

    return {
      mode: "local",

      subscribe(fn) {
        listeners.push(fn);
        fn(read(KEY, {}));
      },

      add(table, productId, delta) {
        update(table, (t) => (t.items[productId] = (t.items[productId] || 0) + delta));
      },

      addWithChanges(table, productId, nota, extras) {
        const lineId = newLineId(productId, extras);
        update(table, (t) => {
          if (!(t.items[productId] > 0)) return;
          t.items[productId] -= 1;
          t.items[lineId] = 1;
          t.notas[lineId] = nota;
        });
      },

      markSent(table, ids) {
        update(table, (t) => ids.forEach((id) => (t.cocina[id] = t.items[id] || 0)));
      },

      closeTable(table, venta) {
        const state = read(KEY, {});
        if (!state[table]) return Promise.resolve();
        const all = read(SALES, []);
        all.push(Object.assign({ id: String(Date.now()) }, venta, { mesa: table }));
        localStorage.setItem(SALES, JSON.stringify(all));
        delete state[table];
        write(state);
        emitSales();
        return Promise.resolve();
      },

      reopen(ventaId, table, pedido) {
        const all = read(SALES, []);
        const v = all.find((x) => x.id === ventaId);
        if (!v || v.anulada) return Promise.resolve();
        v.anulada = true;
        localStorage.setItem(SALES, JSON.stringify(all));
        const state = read(KEY, {});
        state[table] = pedido;
        write(state);
        emitSales();
        return Promise.resolve();
      },

      subscribeSales(jornada, fn) {
        const l = { jornada, fn };
        salesListeners.push(l);
        emitSales();
        return () => salesListeners.splice(salesListeners.indexOf(l), 1);
      },
    };
  }
})();
