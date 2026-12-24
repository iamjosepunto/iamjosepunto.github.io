import { useRef, useState } from "react";
import { useAccordion } from "./AccordionContext";
import { esClicNormal, rutaDe } from "../rutas";

type CollapsibleSectionProps = {
  id: string;
  title: string;
  children: React.ReactNode;
};

// Seccion colapsable conectada al acordeon global (solo una abierta a la vez).
// El titulo es un enlace a la pagina de la seccion. El contenido solo esta en su propia
// pagina, para que cada direccion tenga un contenido distinto; una vez abierta se conserva,
// asi se anima al cerrarse y no pierde lo que se hubiera seleccionado dentro.
const CollapsibleSection = ({ id, title, children }: CollapsibleSectionProps) => {
  const { openId, idioma, toggle } = useAccordion();
  const isOpen = openId === id;
  const [visitada, setVisitada] = useState(isOpen);
  if (isOpen && !visitada) setVisitada(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Separa el emoji inicial del resto del titulo para alinear los nombres en columna.
  const firstSpace = title.indexOf(" ");
  const emoji = firstSpace === -1 ? "" : title.slice(0, firstSpace);
  const name = firstSpace === -1 ? title : title.slice(firstSpace + 1);

  // Alterna la seccion. Si se abre, espera a que termine la animacion de expansion y
  // centra la seccion verticalmente en la pantalla (mismo efecto que el menu superior).
  const handleToggle = (e: React.MouseEvent) => {
    if (!esClicNormal(e)) return;
    e.preventDefault();

    const willOpen = openId !== id;
    toggle(id);

    if (!willOpen) return;

    const centrar = () =>
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

    const inner = contentRef.current;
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

  return (
    <div ref={rootRef}>
      <div className="w-screen relative left-1/2 -translate-x-1/2 border-t border-ivory" />

      <a
        href={rutaDe(idioma, isOpen ? null : id)}
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="flex w-fit items-center justify-start gap-3 py-1 fila-seccion cursor-pointer bg-transparent border-0"
      >
        <span className="w-10 shrink-0 text-3xl text-center">{emoji}</span>

        <h2 className="text-4xl font-bold text-yellow-400 leading-none">
          {name}
        </h2>

        <svg
          viewBox="0 0 24 24"
          className={`w-7 h-7 text-yellow-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>

      <div
        ref={contentRef}
        data-collapsible-content
        className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100 mt-6" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">{visitada && children}</div>
      </div>
    </div>
  );
};

export default CollapsibleSection;
