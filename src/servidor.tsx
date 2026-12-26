import { renderToStaticMarkup } from "react-dom/server";
import i18n from "./i18n";
import App from "./App";
import { fijarRutaAlCompilar } from "./rutas";
import type { Ruta } from "./rutas";

// Solo se usa al compilar: vite.config.ts lo llama una vez por pagina y mete el resultado
// dentro de #root. No llega nunca al navegador.
export const pintar = async (ruta: Ruta) => {
  fijarRutaAlCompilar(ruta);
  await i18n.changeLanguage(ruta.idioma);
  // React pone delante unos avisos de precarga de imagenes que aqui sobran.
  return renderToStaticMarkup(<App />).replace(/<link rel="preload"[^>]*>/g, "");
};
