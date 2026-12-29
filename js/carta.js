// Mesas y carta de Alaska.
// Para cambiar un precio, editá solo el número (en pesos, sin puntos ni decimales).
// Cada producto tiene un "id" que no hay que cambiar una vez que se usa en el bar.
// "cocina: true" en una categoría = sus productos salen en la comanda para cocina.
// Las categorías sin "cocina" (ej.: bebidas) las sirven los mozos desde la barra.

// [PENDIENTE] Confirmar cuántas mesas son y cómo se llaman.
window.MESAS = ["1", "2", "3", "4", "5"];

// [PENDIENTE] CARTA DE EJEMPLO: reemplazar con la carta real (foto).
window.CARTA = [
  {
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
  {
    categoria: "Comidas",
    cocina: true,
    productos: [
      { id: "hamburguesa", nombre: "Hamburguesa", precio: 9000 },
      { id: "pizza", nombre: "Pizza", precio: 11000 },
      { id: "milanesa", nombre: "Milanesa", precio: 10000 },
      { id: "empanada", nombre: "Empanada", precio: 1800 },
    ],
  },
  {
    categoria: "Picadas",
    cocina: true,
    productos: [
      { id: "papas", nombre: "Papas fritas", precio: 5500 },
      { id: "rabas", nombre: "Rabas", precio: 9500 },
      { id: "picada", nombre: "Picada", precio: 14000 },
    ],
  },
  {
    categoria: "Postres",
    cocina: true,
    productos: [
      { id: "flan", nombre: "Flan", precio: 4000 },
      { id: "helado", nombre: "Helado", precio: 4500 },
    ],
  },
];
