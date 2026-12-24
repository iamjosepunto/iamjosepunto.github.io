import { defineConfig } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DOMINIO = "https://iamjosepunto.github.io";
const IDIOMAS = ["en", "es"] as const;
const OG_LOCALES = { en: "en_US", es: "es_ES" } as const;

type Idioma = (typeof IDIOMAS)[number];
type Fila = { id: string; descripcion: Record<Idioma, string> } & Record<Idioma, string>;

const RAIZ = process.cwd();
const leerJson = (...camino: string[]) =>
  JSON.parse(readFileSync(join(RAIZ, "src", ...camino), "utf8").replace(/^\uFEFF/, ""));

const TABLA = leerJson("rutas.json") as Fila[];

const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const urlDe = (idioma: Idioma, fila: Fila) => `${DOMINIO}/${idioma}/${fila[idioma]}/`;

// Cambia una etiqueta y falla si no la encuentra: mejor no publicar que publicar 24
// paginas con el titulo equivocado.
const cambiar = (html: string, patron: RegExp, valor: string) => {
  if (!patron.test(html)) throw new Error(`index.html: no se encuentra ${patron}`);
  return html.replace(patron, () => valor);
};

const ponerMeta = (html: string, atributo: string, clave: string, valor: string) =>
  cambiar(
    html,
    new RegExp(`<meta\\s+${atributo}="${clave}"[^>]*>`, "i"),
    `<meta ${atributo}="${clave}" content="${escapar(valor)}" />`
  );

const ponerCanonica = (html: string, url: string) =>
  cambiar(html, /<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`);

const paginaDe = (plantilla: string, idioma: Idioma, fila: Fila) => {
  const textos = leerJson("i18n", "locales", `${idioma}.json`) as {
    meta: { title: string };
    nav: Record<string, string>;
  };
  const alterno: Idioma = idioma === "es" ? "en" : "es";
  const url = urlDe(idioma, fila);
  const descripcion = fila.descripcion[idioma];
  const titulo =
    fila.id === "home" ? textos.meta.title : `${textos.nav[fila.id]} | ${textos.meta.title}`;

  let html = cambiar(plantilla, /<html lang="[^"]*"/i, `<html lang="${idioma}"`);
  html = cambiar(html, /<title>[^<]*<\/title>/i, `<title>${escapar(titulo)}</title>`);
  html = ponerMeta(html, "name", "description", descripcion);
  html = ponerMeta(html, "property", "og:url", url);
  html = ponerMeta(html, "property", "og:title", titulo);
  html = ponerMeta(html, "property", "og:description", descripcion);
  html = ponerMeta(html, "property", "og:locale", OG_LOCALES[idioma]);
  html = ponerMeta(html, "property", "og:locale:alternate", OG_LOCALES[alterno]);
  html = ponerMeta(html, "name", "twitter:title", titulo);
  html = ponerMeta(html, "name", "twitter:description", descripcion);
  html = ponerCanonica(html, url);

  // hreflang: le dice al buscador que son la misma pagina en dos idiomas.
  const alternas = [
    `<link rel="alternate" hreflang="${idioma}" href="${url}" />`,
    `<link rel="alternate" hreflang="${alterno}" href="${urlDe(alterno, fila)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${urlDe("en", fila)}" />`,
  ].join("\n    ");

  return cambiar(html, /<\/head>/i, `  ${alternas}\n  </head>`);
};

const sitemap = () => {
  const urls = IDIOMAS.flatMap((idioma) =>
    TABLA.map((fila) => `  <url><loc>${urlDe(idioma, fila)}</loc></url>`)
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
};

// Tras compilar, crea una carpeta con su index.html por cada seccion e idioma y el sitemap
// con esas mismas direcciones: pagina y sitemap salen de src/rutas.json y siempre coinciden.
const prerenderizar = (): Plugin => ({
  name: "portfolio-prerender",
  apply: "build",
  closeBundle() {
    const salida = join(RAIZ, "dist");
    const raiz = join(salida, "index.html");
    const plantilla = readFileSync(raiz, "utf8");

    for (const idioma of IDIOMAS) {
      for (const fila of TABLA) {
        const carpeta = join(salida, idioma, fila[idioma]);
        mkdirSync(carpeta, { recursive: true });
        writeFileSync(join(carpeta, "index.html"), paginaDe(plantilla, idioma, fila), "utf8");
      }
    }

    // La raiz muestra lo mismo que la pagina de inicio en ingles: se declara como copia suya.
    writeFileSync(raiz, ponerCanonica(plantilla, urlDe("en", TABLA[0])), "utf8");

    // Cualquier direccion que no exista carga la web igualmente.
    copyFileSync(raiz, join(salida, "404.html"));

    // sitemap.xml se mantiene porque ya estaba enviado a Google.
    writeFileSync(join(salida, "sitemap-portfolio.xml"), sitemap(), "utf8");
    writeFileSync(join(salida, "sitemap.xml"), sitemap(), "utf8");
  },
});

export default defineConfig({
  base: "/",

  plugins: [
    react(),
    tailwindcss(),
    prerenderizar(),
  ],
});
