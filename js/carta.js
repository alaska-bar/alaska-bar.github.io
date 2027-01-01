// Mesas y carta de Alaska.
// Para cambiar un precio, editá solo el número (en pesos, sin puntos ni decimales).
// Cada producto tiene un "id" que no hay que cambiar una vez que se usa en el bar.
// "cocina: true" en una categoría = sus productos salen en la comanda para cocina.
// Las categorías sin "cocina" (las bebidas) las sirven los mozos desde la barra.
// "detalle" = ingredientes según la carta (no se muestra en los botones).
// "cambios" = opciones de un toque en "✎ Cambios" (si no está, en los platos de cocina
//             se arman solas desde "detalle": "Sin cheddar", "Sin bacon"...).
// "extras" = agregados que se cobran aparte en una unidad (ej.: medallón extra).
//            "textos" = cómo se anota según la cantidad (1 = doble, 2 = triple).
// "elegir" = algo que hay que elegir sí o sí al cargar el producto (aderezo, gusto).
//            Al tocarlo se abre la hoja para elegir; "cantidad" = cuántas opciones.
// "prefijo" = se antepone al nombre en la cuenta y la comanda ("Pizza Alaska"),
//             para no confundir platos con nombres parecidos.

// Mesas por zona. "id" no se cambia una vez en uso; "numero" es lo que se ve.
// "titulo" = encabezado en la pantalla de mesas (vacío = sin encabezado).
// "nombre" = cómo se llama la mesa en la cuenta, la comanda y la caja ("Afuera 1").
window.ZONAS = [
  {
    titulo: "",
    nombre: "Mesa",
    mesas: [
      { id: "1", numero: "1" },
      { id: "2", numero: "2" },
      { id: "3", numero: "3" },
      { id: "4", numero: "4" },
      { id: "5", numero: "5" },
      { id: "6", numero: "6" },
    ],
  },
  {
    titulo: "Afuera",
    nombre: "Afuera",
    mesas: [
      { id: "A1", numero: "1" },
      { id: "A2", numero: "2" },
    ],
  },
];

const GUSTOS_HELADO = ["Vainilla", "Frutilla", "Chocolate", "Dulce de leche", "Americana"];

window.CARTA = [
  // ---------- Bebidas: carta real (foto nueva, 2027-01-01) ----------
  {
    categoria: "Sin alcohol",
    productos: [
      { id: "gaseosa", nombre: "Gaseosa 500 ml", precio: 4000, detalle: "línea Coca-Cola" },
      { id: "agua", nombre: "Agua 500 ml", precio: 3000 },
      { id: "agua-saborizada", nombre: "Agua saborizada 500 ml", precio: 4000 },
    ],
  },
  {
    categoria: "Cervezas",
    productos: [
      { id: "brahma-litro", nombre: "Brahma 1L", precio: 10000 },
      { id: "stella-litro", nombre: "Stella 1L", precio: 15000 },
      { id: "artesanal", nombre: "Artesanal", precio: 8000 },
    ],
  },
  {
    categoria: "Vinos",
    productos: [
      { id: "vino-cordero", nombre: "Cordero con Piel de Lobo", precio: 12000 },
      { id: "vino-santa-julia-dulce", nombre: "Santa Julia Blanco Dulce", precio: 18000 },
    ],
  },
  {
    categoria: "Tragos",
    cambios: ["Sin hielo", "Poco hielo"],
    productos: [
      { id: "fernet", nombre: "Fernet", precio: 12000, detalle: "fernet Branca, Coca-Cola" },
      { id: "negroni", nombre: "Negroni", precio: 10000, detalle: "gin, Campari, vermouth, naranja" },
      { id: "campari", nombre: "Campari", precio: 10000, detalle: "Campari, jugo de naranja" },
      { id: "vermouth", nombre: "Vermouth", precio: 12000, detalle: "vermouth, soda, rodajas de naranja o limón" },
      { id: "vodka", nombre: "Vodka", precio: 12000, detalle: "vodka con jugo, gaseosa o energizante" },
      { id: "cuba-libre", nombre: "Cuba libre", precio: 10000, detalle: "ron, Coca-Cola, limón" },
      { id: "mojito", nombre: "Mojito", precio: 13000, detalle: "ron, menta, limón, azúcar, soda" },
      { id: "caipiroska", nombre: "Caipiroska", precio: 12000, detalle: "vodka, limón, azúcar" },
      { id: "gancia", nombre: "Gancia", precio: 10000, detalle: "Gancia, Sprite o soda, limón" },
      { id: "gin-tonic", nombre: "Gin tonic", precio: 12000, detalle: "gin, tónica; limón y menta / frutos rojos / pepino" },
    ],
  },

  // ---------- Comidas: carta real (foto nueva, 2027-01-01) ----------
  {
    categoria: "Entradas",
    cocina: true,
    productos: [
      { id: "papas-fritas", nombre: "Papas fritas", precio: 10000 },
      { id: "papas-cheddar", nombre: "Papas cheddar", precio: 14000,
        detalle: "Cheddar, bacon." },
      { id: "papas-alaska", nombre: "Papas Alaska", precio: 14000,
        detalle: "Miel picante, parmesano." },
      { id: "tabla-fritos", nombre: "Tabla de fritos", precio: 25000,
        detalle: "Aros de cebolla, bastones de muzza, rabas, papas." },
    ],
  },
  {
    categoria: "Hamburguesas",
    cocina: true,
    prefijo: "Hamb.",
    extras: [
      {
        id: "medallon",
        nombre: "Medallón extra",
        precio: 2000,
        textos: { 1: "Doble (+1 medallón)", 2: "Triple (+2 medallones)" },
      },
    ],
    // Todas salen con fritas
    productos: [
      { id: "burger-cheese", nombre: "Cheese", precio: 12000,
        detalle: "Medallón de carne, cheddar, bacon. Con fritas.",
        elegir: {
          titulo: "aderezo",
          opciones: ["Ketchup", "Mostaza", "Mayonesa", "Mayonesa de ajo", "Barbacoa"],
          cantidad: 1,
        } },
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
      { id: "pizza-napo", nombre: "Napo", precio: 15000,
        detalle: "Salsa, muzza, tomate, ajo, orégano." },
      { id: "pizza-ruculona", nombre: "La Ruculona", precio: 16000,
        detalle: "Salsa, muzza, jamón cocido, rúcula, parmesano." },
      { id: "pizza-alaska", nombre: "Alaska", precio: 15000,
        detalle: "Salsa, muzza, panceta crocante, miel picante." },
      { id: "pizza-longaniza", nombre: "Longaniza", precio: 15000,
        detalle: "Salsa, muzza, longaniza española." },
      { id: "pizza-fungi", nombre: "Fungi", precio: 16000,
        detalle: "Salsa, muzza, cebolla morada, roquefort, hongos." },
    ],
  },
  {
    categoria: "Sandwiches",
    cocina: true,
    prefijo: "Sándwich",
    productos: [
      { id: "lomito-americano", nombre: "Americano", precio: 15000,
        detalle: "Carne, cheddar, bacon, barbacoa, huevo." },
      { id: "lomito-criollo", nombre: "Criollo", precio: 15000,
        detalle: "Carne, jamón, queso, lechuga, tomate, huevo, mayo casera." },
      { id: "sandwich-milanesa", nombre: "Milanesa", precio: 15000,
        detalle: "Milanesa de carne, jamón, queso, lechuga, tomate, huevo, mayonesa." },
    ],
  },
  {
    categoria: "Helados",
    cocina: true,
    prefijo: "Helado",
    productos: [
      { id: "helado-1", nombre: "1 bocha", precio: 5000,
        elegir: { titulo: "gusto", opciones: GUSTOS_HELADO, cantidad: 1 } },
      { id: "helado-2", nombre: "2 bochas", precio: 8000,
        elegir: { titulo: "gustos", opciones: GUSTOS_HELADO, cantidad: 2 } },
    ],
  },
];
