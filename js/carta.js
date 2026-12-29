// Mesas y carta de Alaska.
// Para cambiar un precio, editá solo el número (en pesos, sin puntos ni decimales).
// Cada producto tiene un "id" que no hay que cambiar una vez que se usa en el bar.
// "cocina: true" en una categoría = sus productos salen en la comanda para cocina.
// Las categorías sin "cocina" (ej.: bebidas) las sirven los mozos desde la barra.
// "detalle" = ingredientes según la carta (no se muestra en los botones).
// "prefijo" = se antepone al nombre en la cuenta y la comanda ("Pizza Alaska"),
//             para no confundir platos con nombres parecidos.

// [PENDIENTE] Confirmar cuántas mesas son y cómo se llaman (ver croquis).
window.MESAS = ["1", "2", "3", "4", "5"];

window.CARTA = [
  {
    // [PENDIENTE] BEBIDAS DE EJEMPLO: nombres y precios inventados.
    // Reemplazar cuando esté la foto de la carta de bebidas.
    categoria: "Bebidas",
    productos: [
      { id: "agua", nombre: "Agua", precio: 1500 },
      { id: "gaseosa", nombre: "Gaseosa", precio: 2000 },
      { id: "cerveza-pinta", nombre: "Pinta", precio: 3500 },
      { id: "cerveza-litro", nombre: "Cerveza 1L", precio: 5000 },
      { id: "vino-copa", nombre: "Copa de vino", precio: 3000 },
      { id: "fernet", nombre: "Fernet", precio: 4500 },
    ],
  },

  // ---------- Comidas: carta real (foto "Carta Comida", 2026-12-29) ----------
  {
    categoria: "Entradas",
    cocina: true,
    productos: [
      { id: "papas-fritas", nombre: "Papas fritas", precio: 10000 },
      { id: "papas-cheddar", nombre: "Papas c/ cheddar", precio: 14000 },
      { id: "nachos", nombre: "Nachos", precio: 8000 },
      { id: "nachos-guacamole", nombre: "Nachos c/ guacamole", precio: 12000 },
      { id: "nachos-cheddar-bacon", nombre: "Nachos c/ cheddar, bacon y verdeo", precio: 12000 },
    ],
  },
  {
    categoria: "Hamburguesas",
    cocina: true,
    prefijo: "Hamb.",
    // Todas salen con fritas
    productos: [
      { id: "burger-cheese", nombre: "Cheese", precio: 12000,
        detalle: "Medallón de carne, cheddar, bacon. Con fritas." },
      { id: "burger-dulce-pecado", nombre: "Dulce Pecado", precio: 13000,
        detalle: "Medallón de carne, cheddar, panceta caramelizada con miel y reducción de malbec, pepinillos agridulces. Con fritas." },
      { id: "burger-serrana", nombre: "La Serrana", precio: 14000,
        detalle: "Medallón de carne, queso blanco, bacon, portobello, rúcula. Con fritas." },
      { id: "burger-alaska-chicken", nombre: "Alaska Chicken", precio: 13000,
        detalle: "Pollo frito, cebolla crispy, bacon, lechuga, tomate, salsa de la casa. Con fritas." },
      { id: "burger-ranchera", nombre: "Ranchera", precio: 13000,
        detalle: "Medallón de carne, cheddar, huevo, bacon, lechuga, tomate, salsa de la casa. Con fritas." },
    ],
  },
  {
    categoria: "Pizzas",
    cocina: true,
    prefijo: "Pizza",
    // Estilo napolitano
    productos: [
      { id: "pizza-muzza", nombre: "Muzza", precio: 13000,
        detalle: "Salsa, muzza, orégano, aceitunas." },
      { id: "pizza-napo", nombre: "Napo", precio: 14000,
        detalle: "Salsa, muzza, tomate, ajo, orégano." },
      { id: "pizza-ruculona", nombre: "La Ruculona", precio: 16000,
        detalle: "Salsa, muzza, jamón cocido, rúcula, parmesano." },
      { id: "pizza-alaska", nombre: "Alaska", precio: 15000,
        detalle: "Salsa, muzza, panceta crocante, miel picante." },
    ],
  },
  {
    categoria: "Lomitos",
    cocina: true,
    prefijo: "Lomito",
    productos: [
      { id: "lomito-americano", nombre: "Americano", precio: 13500,
        detalle: "Carne, cheddar, bacon, barbacoa, huevo." },
      { id: "lomito-criollo", nombre: "Criollo", precio: 13500,
        detalle: "Carne, jamón, queso, lechuga, tomate, huevo, mayo casera." },
    ],
  },
];
