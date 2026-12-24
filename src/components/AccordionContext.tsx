import { createContext, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { escribirRuta, leerRuta, rutaDe } from "../rutas";
import type { Idioma, Ruta } from "../rutas";

type AccordionContextType = {
  openId: string | null;
  idioma: Idioma;
  toggle: (id: string) => void;
  open: (id: string) => void;
  cambiarIdioma: (idioma: Idioma) => void;
};

const AccordionContext = createContext<AccordionContextType | null>(null);

const ALTO_CABECERA = 64;

// Coloca el titulo de la seccion justo debajo del menu superior.
const irASeccion = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - ALTO_CABECERA,
    behavior: "instant",
  });
};

// Proveedor del acordeon: la seccion abierta (solo una a la vez) y el idioma los manda la
// direccion del navegador, de modo que cada seccion tiene su propia pagina en cada idioma.
export const AccordionProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { t, i18n } = useTranslation();
  const [ruta, setRuta] = useState<Ruta>(leerRuta);
  const { idioma, id: openId } = ruta;

  const ir = (nueva: Ruta) => {
    escribirRuta(nueva);
    setRuta(nueva);
  };

  const toggle = (id: string) =>
    ir({ idioma, id: openId === id ? null : id });

  const open = (id: string) => {
    if (openId !== id) ir({ idioma, id });
  };

  const cambiarIdioma = (nuevo: Idioma) => {
    localStorage.setItem("language", nuevo);
    i18n.changeLanguage(nuevo);
    if (nuevo !== idioma) ir({ idioma: nuevo, id: openId });
  };

  // Al entrar: la raiz pasa a ser la pagina de inicio, y si se llega por la direccion de
  // una seccion se muestra directamente esa seccion.
  useEffect(() => {
    const inicial = leerRuta();
    escribirRuta(inicial, true);
    if (inicial.id) irASeccion(inicial.id);
  }, []);

  // Botones atras y adelante del navegador.
  useEffect(() => {
    const alVolver = () => {
      const nueva = leerRuta();
      i18n.changeLanguage(nueva.idioma);
      setRuta(nueva);
    };
    window.addEventListener("popstate", alVolver);
    return () => window.removeEventListener("popstate", alVolver);
  }, [i18n]);

  // Idioma, titulo y direccion canonica de la pagina en la que se esta.
  useEffect(() => {
    document.documentElement.lang = idioma;
    document.documentElement.toggleAttribute("data-inicio", !openId);
    document.title = openId
      ? `${t(`nav.${openId}`)} | ${t("meta.title")}`
      : t("meta.title");
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", "https://iamjosepunto.github.io" + rutaDe(idioma, openId));
  }, [idioma, openId, t]);

  return (
    <AccordionContext.Provider
      value={{ openId, idioma, toggle, open, cambiarIdioma }}
    >
      {children}
    </AccordionContext.Provider>
  );
};

export const useAccordion = () => {
  const ctx = useContext(AccordionContext);
  if (!ctx) {
    throw new Error("useAccordion debe usarse dentro de AccordionProvider");
  }
  return ctx;
};
