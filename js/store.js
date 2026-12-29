// Dónde se guardan los pedidos.
//
// - Si js/firebase-config.js tiene los datos de Firebase → se guardan en internet
//   y todos los teléfonos ven las mismas mesas en vivo.
// - Si no → se guardan solo en este teléfono (modo local).
//
// Las dos versiones ofrecen las mismas funciones:
//   store.mode                 → "firebase" o "local"
//   store.subscribe(fn)        → llama fn(estado) cada vez que algo cambia
//   store.add(mesa, id, delta) → suma o resta unidades de un producto (+1 / -1)
//   store.closeTable(mesa)     → vacía la mesa
//
// Estado: { "1": { items: { "pizza": 2, "agua": 1 } }, ... }
// Solo se guardan cantidades; los precios salen siempre de carta.js.

(function () {
  const cfg = window.FIREBASE_CONFIG;
  const hasFirebase = cfg && cfg.projectId && window.firebase;
  window.store = hasFirebase ? firebaseStore(cfg) : localStore();
  // Había datos de Firebase pero no se pudo descargar (sin internet al abrir)
  if (cfg && !hasFirebase) window.store.mode = "local-fallback";

  // ---------- Firebase (compartido) ----------

  function firebaseStore(config) {
    firebase.initializeApp(config);
    const db = firebase.firestore();
    // Guarda una copia en el teléfono: sigue andando si se corta el wifi
    db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

    const col = db.collection("mesas");
    const FV = firebase.firestore.FieldValue;

    return {
      mode: "firebase",

      subscribe(fn) {
        col.onSnapshot(
          (snap) => {
            const state = {};
            snap.forEach((doc) => {
              const items = {};
              const raw = (doc.data() && doc.data().items) || {};
              Object.keys(raw).forEach((id) => {
                if (raw[id] > 0) items[id] = raw[id];
              });
              if (Object.keys(items).length) state[doc.id] = { items };
            });
            fn(state);
          },
          (err) => console.error("Firebase:", err)
        );
      },

      // Sumar: incremento atómico. Si dos mozos tocan a la vez, se suman los dos.
      // Funciona sin conexión y se sincroniza al volver.
      add(table, productId, delta) {
        const ref = col.doc(table);
        if (delta > 0) {
          ref.set({ items: { [productId]: FV.increment(delta) } }, { merge: true });
          return;
        }
        // Restar: se lee el valor real para no dejar cantidades negativas
        db.runTransaction(async (tx) => {
          const doc = await tx.get(ref);
          const qty = (doc.exists && doc.data().items && doc.data().items[productId]) || 0;
          if (qty <= 1) {
            tx.set(ref, { items: { [productId]: FV.delete() } }, { merge: true });
          } else {
            tx.set(ref, { items: { [productId]: qty - 1 } }, { merge: true });
          }
        }).catch(() => {
          // Sin conexión: se resta igual; se ve como 0 si llegara a quedar negativo
          ref.set({ items: { [productId]: FV.increment(delta) } }, { merge: true });
        });
      },

      closeTable(table) {
        col.doc(table).delete();
      },
    };
  }

  // ---------- Local (solo este teléfono) ----------

  function localStore() {
    const KEY = "alaska.mesas.v1";
    const listeners = [];

    function read() {
      try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
      } catch {
        return {};
      }
    }

    function write(state) {
      localStorage.setItem(KEY, JSON.stringify(state));
      emit(state);
    }

    function emit(state) {
      listeners.forEach((fn) => fn(state));
    }

    // Otra pestaña del mismo navegador cambió algo
    window.addEventListener("storage", (e) => {
      if (e.key === KEY) emit(read());
    });

    return {
      mode: "local",

      subscribe(fn) {
        listeners.push(fn);
        fn(read());
      },

      add(table, productId, delta) {
        const state = read();
        const t = state[table] || { items: {} };
        const qty = (t.items[productId] || 0) + delta;
        if (qty > 0) t.items[productId] = qty;
        else delete t.items[productId];

        if (Object.keys(t.items).length) state[table] = t;
        else delete state[table];
        write(state);
      },

      closeTable(table) {
        const state = read();
        delete state[table];
        write(state);
      },
    };
  }
})();
