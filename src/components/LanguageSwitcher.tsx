import type { ReactNode } from "react";
import type { Idioma } from "../rutas";

// Banderas dibujadas, para que se vean nitidas a cualquier tamano. El ingles, a la izquierda
const IDIOMAS: { codigo: Idioma; nombre: string; bandera: ReactNode }[] = [
  {
    codigo: "en",
    nombre: "English",
    bandera: (
      <>
        <path d="M0 0h60v40H0Z" fill="#012169" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#c8102e" strokeWidth="3" />
        <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
        <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="8" />
      </>
    ),
  },
  {
    codigo: "es",
    nombre: "Español",
    bandera: (
      <>
        <path d="M0 0h60v40H0Z" fill="#c60b1e" />
        <path d="M0 10h60v20H0Z" fill="#ffc400" />
      </>
    ),
  },
];

type LanguageSwitcherProps = {
  actual: Idioma;
  // Direccion de la pagina actual en cada idioma y lo que hace al pulsarla
  enlace: (destino: Idioma) => {
    href: string;
    hrefLang: string;
    onClick: (e: React.MouseEvent) => void;
  };
};

// Selector de idioma: la bandera arriba y sus letras debajo, como en tajo.page
const LanguageSwitcher = ({ actual, enlace }: LanguageSwitcherProps) => (
  <div className="flex items-start gap-4">
    {IDIOMAS.map(({ codigo, nombre, bandera }) => {
      const activo = codigo === actual;
      return (
        <a
          key={codigo}
          {...enlace(codigo)}
          lang={codigo}
          aria-label={nombre}
          aria-current={activo ? "true" : undefined}
          className={`flex flex-col items-center gap-[5px] text-xl font-bold uppercase leading-none cursor-pointer transition ${
            activo ? "text-yellow-400" : "text-slate-500 hover:text-ivory"
          }`}
        >
          <svg
            viewBox="0 0 60 40"
            aria-hidden="true"
            className={`w-12 h-8 rounded-[6px] ring-2 ${activo ? "ring-yellow-400" : "ring-blue-500"}`}
          >
            {bandera}
          </svg>
          {codigo}
        </a>
      );
    })}
  </div>
);

export default LanguageSwitcher;
