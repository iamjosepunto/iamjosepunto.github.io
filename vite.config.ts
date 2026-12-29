import { build, defineConfig } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { sitemapConFechas } from "./sitemap-fechas.ts";

// Tiene que coincidir con DOMINIO de src/rutas.ts.
const DOMINIO = "https://iamjosepunto.dev";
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
    meta: { title: string; titleSection: string };
    nav: Record<string, string>;
  };
  const alterno: Idioma = idioma === "es" ? "en" : "es";
  const url = urlDe(idioma, fila);
  const descripcion = fila.descripcion[idioma];
  const titulo =
    fila.id === "home" ? textos.meta.title : `${textos.nav[fila.id]} | ${textos.meta.titleSection}`;

  let html = cambiar(plantilla, /<html lang="[^"]*"/i, `<html lang="${idioma}"`);
  html = cambiar(html, /<title>[^<]*<\/title>/i, `<title>${escapar(titulo)}</title>`);
  html = ponerMeta(html, "name", "description", descripcion);
  html = ponerMeta(html, "property", "og:url", url);
  html = ponerMeta(html, "property", "og:title", titulo);
  html = ponerMeta(html, "property", "og:description", descripcion);
  html = ponerMeta(html, "property", "og:image", `${DOMINIO}/og-${idioma}.png`);
  html = ponerMeta(html, "property", "og:locale", OG_LOCALES[idioma]);
  html = ponerMeta(html, "property", "og:locale:alternate", OG_LOCALES[alterno]);
  html = ponerMeta(html, "name", "twitter:title", titulo);
  html = ponerMeta(html, "name", "twitter:description", descripcion);
  html = ponerMeta(html, "name", "twitter:image", `${DOMINIO}/og-${idioma}.png`);
  html = ponerCanonica(html, url);

  // hreflang: le dice al buscador que son la misma pagina en dos idiomas.
  const alternas = [
    `<link rel="alternate" hreflang="${idioma}" href="${url}" />`,
    `<link rel="alternate" hreflang="${alterno}" href="${urlDe(alterno, fila)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${urlDe("en", fila)}" />`,
  ].join("\n    ");

  return cambiar(html, /<\/head>/i, `  ${alternas}\n  </head>`);
};

// Cada pagina, con la fecha del ultimo dia que cambio su contenido (sitemap-fechas.ts).
const sitemapDe = (salida: string) => {
  const paginas = IDIOMAS.flatMap((idioma) =>
    TABLA.map((fila) => ({
      url: urlDe(idioma, fila),
      html: readFileSync(join(salida, idioma, fila[idioma], "index.html"), "utf8"),
    }))
  );
  return sitemapConFechas(RAIZ, salida, paginas);
};

type Pintar = (ruta: { idioma: Idioma; id: string | null }) => Promise<string>;

// Compila src/servidor.tsx para Node y devuelve la funcion que convierte una pagina en su
// HTML. Va aparte de la web: se compila en node_modules y se borra al acabar.
const prepararPintor = async () => {
  const carpeta = join(RAIZ, "node_modules", ".portfolio-servidor");
  await build({
    configFile: false,
    root: RAIZ,
    logLevel: "warn",
    plugins: [react()],
    build: {
      ssr: join(RAIZ, "src", "servidor.tsx"),
      outDir: carpeta,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: { output: { entryFileNames: "servidor.mjs" } },
    },
  });
  const modulo = (await import(pathToFileURL(join(carpeta, "servidor.mjs")).href)) as {
    pintar: Pintar;
  };
  return {
    pintar: modulo.pintar,
    limpiar: () => rmSync(carpeta, { recursive: true, force: true }),
  };
};

// Mete el contenido en #root. Falla si no hay hueco o si la pagina ha salido vacia: mejor
// no publicar que publicar paginas vacias.
const conContenido = (html: string, contenido: string) => {
  if (!contenido.includes("<a ")) throw new Error("Una pagina ha salido sin contenido");
  return cambiar(html, /<div id="root"><\/div>/, `<div id="root">${contenido}</div>`);
};

// Tras compilar, crea una carpeta con su index.html por cada seccion e idioma y el sitemap
// con esas mismas direcciones: pagina y sitemap salen de src/rutas.json y siempre coinciden.
const prerenderizar = (): Plugin => ({
  name: "portfolio-prerender",
  apply: "build",
  async closeBundle() {
    const salida = join(RAIZ, "dist");
    const raiz = join(salida, "index.html");
    const plantilla = readFileSync(raiz, "utf8");
    const { pintar, limpiar } = await prepararPintor();
    const paginaEntera = async (idioma: Idioma, fila: Fila) =>
      conContenido(
        paginaDe(plantilla, idioma, fila),
        await pintar({ idioma, id: fila.id === "home" ? null : fila.id })
      );

    for (const idioma of IDIOMAS) {
      for (const fila of TABLA) {
        const carpeta = join(salida, idioma, fila[idioma]);
        mkdirSync(carpeta, { recursive: true });
        writeFileSync(join(carpeta, "index.html"), await paginaEntera(idioma, fila), "utf8");
      }
    }

    // La raiz muestra lo mismo que la pagina de inicio en ingles: es una copia suya, con su
    // misma direccion canonica.
    writeFileSync(raiz, await paginaEntera("en", TABLA[0]), "utf8");
    limpiar();

    // Cualquier direccion que no exista carga la web igualmente. Va sin contenido: no es una
    // pagina de verdad y no hay que ensenarsela a Google.
    writeFileSync(
      join(salida, "404.html"),
      ponerCanonica(plantilla, urlDe("en", TABLA[0])),
      "utf8"
    );

    // sitemap.xml se mantiene porque ya estaba enviado a Google.
    const sitemap = sitemapDe(salida);
    writeFileSync(join(salida, "sitemap-portfolio.xml"), sitemap, "utf8");
    writeFileSync(join(salida, "sitemap.xml"), sitemap, "utf8");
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
