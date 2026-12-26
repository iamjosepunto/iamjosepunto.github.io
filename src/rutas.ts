import TABLA from "./rutas.json";

export type Idioma = "es" | "en";
export type Ruta = { idioma: Idioma; id: string | null };

// Direccion de la web. Tiene que coincidir con DOMINIO de vite.config.ts.
export const DOMINIO = "https://iamjosepunto.dev";

// Al compilar no hay navegador: la pagina que se esta escribiendo la dice servidor.tsx.
const EN_NAVEGADOR = typeof window !== "undefined";
let rutaAlCompilar: Ruta = { idioma: "en", id: null };
export const fijarRutaAlCompilar = (ruta: Ruta) => {
  rutaAlCompilar = ruta;
};

// Direccion de una seccion en un idioma. Sin seccion abierta, la de la pagina de inicio.
// Acaba en barra, como la carpeta que sirve GitHub Pages: sin ella habria un salto de mas.
export const rutaDe = (idioma: Idioma, id: string | null) => {
  const fila = TABLA.find((r) => r.id === (id ?? "home")) ?? TABLA[0];
  return `/${idioma}/${fila[idioma]}/`;
};

const idiomaGuardado = (): Idioma =>
  localStorage.getItem("language") === "es" ? "es" : "en";

// Idioma y seccion que corresponden a la direccion del navegador. En la raiz manda el
// idioma guardado; una direccion que no existe lleva a la pagina de inicio.
export const leerRuta = (): Ruta => {
  if (!EN_NAVEGADOR) return rutaAlCompilar;

  const [idioma, slug] = window.location.pathname.split("/").filter(Boolean);

  if (idioma !== "es" && idioma !== "en") {
    return { idioma: idiomaGuardado(), id: null };
  }

  const fila = TABLA.find((r) => r[idioma] === slug);
  return { idioma, id: fila && fila.id !== "home" ? fila.id : null };
};

export const escribirRuta = (ruta: Ruta, reemplazar = false) => {
  const camino = rutaDe(ruta.idioma, ruta.id);
  if (reemplazar) window.history.replaceState(null, "", camino);
  else window.history.pushState(null, "", camino);
};

// Clic normal: navega sin recargar. Con Ctrl, Mayus, Cmd o Alt se deja al navegador
// abrir el enlace en otra pestana, como cualquier enlace.
export const esClicNormal = (e: React.MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
