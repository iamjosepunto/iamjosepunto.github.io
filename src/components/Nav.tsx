import { useTranslation } from "react-i18next";
import { useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useAccordion } from "./AccordionContext";
import { esClicNormal, rutaDe } from "../rutas";
import type { Idioma } from "../rutas";

const Nav = () => {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openId, idioma, toggle, cambiarIdioma } = useAccordion();

  // Enlace a la misma seccion en el otro idioma.
  const enlaceIdioma = (destino: Idioma) => ({
    href: rutaDe(destino, openId),
    hrefLang: destino,
    onClick: (e: React.MouseEvent) => {
      if (!esClicNormal(e)) return;
      e.preventDefault();
      cambiarIdioma(destino);
      setMobileMenuOpen(false);
    },
  });

  // Portada: cierra la seccion que este abierta y sube arriba del todo.
  const irAPortada = () => {
    if (openId) toggle(openId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Alterna la seccion: si esta cerrada la abre y la centra en pantalla; si esta
  // abierta la cierra. Al abrir, espera a que la animacion de expansion termine antes
  // de centrar, para que el scroll se calcule con la seccion ya desplegada.
  const goToSection = (id: string) => {
    const willOpen = openId !== id;
    toggle(id);
    setMobileMenuOpen(false);

    if (!willOpen) return;

    const el = document.getElementById(id);
    if (!el) return;

    const centrar = () =>
      el.scrollIntoView({ behavior: "smooth", block: "center" });

    // El contenido colapsable anima su altura ~300ms; esperamos a que termine.
    const inner = el.querySelector("[data-collapsible-content]");
    let hecho = false;
    const ejecutar = () => {
      if (hecho) return;
      hecho = true;
      centrar();
    };

    if (inner) {
      const onEnd = () => {
        inner.removeEventListener("transitionend", onEnd);
        ejecutar();
      };
      inner.addEventListener("transitionend", onEnd);
      // Respaldo por si el evento no dispara.
      window.setTimeout(ejecutar, 400);
    } else {
      window.setTimeout(ejecutar, 400);
    }
  };

  const NavLink = ({ id, label }: { id: string; label: string }) => (
    <a
      href={rutaDe(idioma, id)}
      onClick={(e) => {
        if (!esClicNormal(e)) return;
        e.preventDefault();
        goToSection(id);
      }}
      className="block uppercase font-bold hover:text-yellow-300 transition cursor-pointer"
    >
      {label}
    </a>
  );

  const links: { id: string; label: string }[] = [
    { id: "about", label: t("nav.about") },
    { id: "availability", label: t("nav.availability") },
    { id: "experience", label: t("nav.experience") },
    { id: "projects", label: t("nav.projects") },
    { id: "education", label: t("nav.education") },
    { id: "languages", label: t("nav.languages") },
    { id: "skills", label: t("nav.skills") },
    { id: "lab", label: t("nav.lab") },
    { id: "downloads", label: t("nav.downloads") },
    { id: "location", label: t("nav.location") },
    { id: "social", label: t("nav.social") },
    { id: "contact", label: t("nav.contact") },
  ];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur border-b border-slate-800"
      style={{ backgroundColor: "var(--color-barra)" }}
    >
      <nav className="max-w-full mx-auto px-6 h-16 flex items-center justify-between min-[1316px]:justify-center gap-5">
        {/* El nombre lleva a la portada */}
        <a
          href={rutaDe(idioma, null)}
          onClick={(e) => {
            if (!esClicNormal(e)) return;
            e.preventDefault();
            irAPortada();
          }}
          className="font-bold text-2xl tracking-wide whitespace-nowrap shrink-0 cursor-pointer min-[1316px]:-mr-3"
        >
          <span className="text-yellow-400">Jose .</span>
        </a>

        {/* Ordenador: una tabla de dos filas de seis, con las lineas en un tono apenas mas oscuro
            que la barra. Por debajo de 1316px (tabletas y ventanas estrechas), el boton ☰ */}
        <ul className="hidden min-[1316px]:grid grid-cols-[repeat(6,auto)] gap-px rounded-lg overflow-hidden border border-slate-700 bg-slate-700 text-xl leading-7 text-cream text-center whitespace-nowrap">
          {links.map((l) => (
            <li key={l.id} className="px-2.5 min-[1400px]:px-3 bg-celda">
              <NavLink id={l.id} label={l.label} />
            </li>
          ))}
        </ul>

        {/* Idiomas: siempre a la vista menos en el movil, que los lleva dentro del menu */}
        <div className="hidden md:flex ml-auto min-[1316px]:ml-0 shrink-0 items-center gap-4">
          <LanguageSwitcher actual={idioma} enlace={enlaceIdioma} />
        </div>

        {/* Movil y tabletas */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="min-[1316px]:hidden text-ivory text-3xl cursor-pointer"
          aria-label="Menu"
        >
          ☰
        </button>
      </nav>

      {/* Menu del boton ☰ */}
      {mobileMenuOpen && (
        <div className="min-[1316px]:hidden bg-slate-900 border-t border-slate-800">
          <div className="flex flex-col p-6 gap-6 text-cream">
            {links.map((l) => (
              <NavLink key={l.id} id={l.id} label={l.label} />
            ))}

            <div className="pt-4 border-t border-slate-800 flex items-center md:hidden">
              <LanguageSwitcher actual={idioma} enlace={enlaceIdioma} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Nav;
