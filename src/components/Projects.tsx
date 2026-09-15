import { useEffect, useRef, useState } from "react";
import { PROJECT_GROUPS } from "../data/profile";
import type { ProjectGroup, TaskRef } from "../data/profile";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "./CollapsibleSection";
import { useAccordion } from "./AccordionContext";

const SUMMARY = "__summary__";

// Subseccion colapsable dentro de Portfolio (subtitulo azul + flecha). El contenido
// permanece SIEMPRE en el DOM (grid-rows) para no perder SEO. Empieza cerrada.
const CollapsibleSub = ({
  label,
  icon,
  isOpen,
  onToggle,
  children,
}: {
  label: string;
  icon: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Alterna la subseccion. Si se abre, espera a que termine la animacion y la centra
  // verticalmente en la pantalla (mismo efecto que las secciones).
  const handleClick = () => {
    const willOpen = !isOpen;
    onToggle();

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
      window.setTimeout(ejecutar, 400);
    } else {
      window.setTimeout(ejecutar, 400);
    }
  };

  return (
    <div className="mb-4" ref={rootRef}>
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={isOpen}
        className="flex w-fit items-center justify-start gap-2 mb-1 cursor-pointer bg-transparent border-0"
      >
        <span className="w-8 shrink-0 text-xl text-center">{icon}</span>
        <span className="text-2xl font-semibold text-blue-400">{label}</span>
        <svg
          viewBox="0 0 24 24"
          className={`w-6 h-6 text-blue-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div
        ref={contentRef}
        className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  );
};

// Bloque de proyectos (teclado + resumen + panel de detalle) para una lista de grupos.
// Cada instancia tiene su propio estado de seleccion, de modo que las subsecciones
// (personales / terceros) son independientes.
const ProjectsBlock = ({ groups }: { groups: ProjectGroup[] }) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<TaskRef | typeof SUMMARY>(SUMMARY);
  const panelRef = useRef<HTMLElement>(null);

  const select = (value: TaskRef | typeof SUMMARY) => {
    setSelected(value);
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isSummary = selected === SUMMARY;

  const summaryRow = (
    <div className="flex flex-col md:flex-row md:items-center gap-3 border-b border-slate-800 pb-3">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="text-base font-semibold text-ivory whitespace-nowrap">
          {t("projects.summary.label")}
        </span>
        <span
          aria-hidden="true"
          className="hidden md:block flex-1 border-t-2 border-dashed border-slate-600"
        />
        <span aria-hidden="true" className="hidden md:block text-slate-600 font-mono">
          &gt;&gt;
        </span>
      </div>
      <div className="flex md:justify-end shrink-0">
        <button
          onClick={() => select(SUMMARY)}
          className={
            "px-4 py-1.5 rounded-lg font-mono text-sm border transition cursor-pointer " +
            (isSummary
              ? "bg-yellow-400 text-slate-950 border-yellow-400 font-bold"
              : "bg-slate-900 text-ivory border-slate-700 hover:border-blue-500")
          }
        >
          {t("projects.summary.label")}
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {/* Teclado de tareas */}
      <div className="flex flex-col gap-3 mb-8">
        {summaryRow}

        {groups.map((group) => (
          <div
            key={`${group.empresa}-${group.proyecto}`}
            className="flex flex-col md:flex-row md:items-center md:justify-start gap-3 md:gap-4 border-b border-slate-800 pb-3"
          >
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs text-slate-500">{group.empresa}</span>
                <span className="text-sm text-slate-400 truncate">{group.empresaName}</span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-mono text-xs text-blue-400">{group.proyecto}</span>
                <span className="text-base font-semibold text-ivory truncate">
                  {t(`projects.proyectos.${group.proyectoKey}`)}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5 pl-8">{group.dates}</div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              {[...group.tasks].reverse().map((task) => {
                const code = task.code.split(" - ").pop();
                const isActive = !isSummary && (selected as TaskRef).code === task.code;
                return (
                  <button
                    key={task.code}
                    onClick={() => select(task)}
                    className={
                      "px-3 py-1.5 rounded-lg font-mono text-sm border transition cursor-pointer " +
                      (isActive
                        ? "bg-yellow-400 text-slate-950 border-yellow-400 font-bold"
                        : "bg-slate-900 text-ivory border-slate-700 hover:border-blue-500")
                    }
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {summaryRow}
      </div>

      {/* Panel de detalle */}
      <article
        ref={panelRef}
        className="scroll-mt-20 bg-slate-900 border border-slate-800 rounded-2xl p-8 transition"
      >
        {/* Panel Summary: visible solo en modo resumen, pero siempre en el DOM */}
        <div className={isSummary ? "text-ivory leading-relaxed" : "hidden"}>
          <div className="font-semibold mb-3">
            {"<<"}{t("projects.summary.label")}{">>"}
          </div>
          <div className="flex flex-col gap-1">
            {groups.map((group) => (
              <div key={`${group.empresa}-${group.proyecto}`}>
                <div className="mt-2">
                  • {group.empresa}-{group.proyecto}-
                  {t(`projects.proyectos.${group.proyectoKey}`)}
                </div>
                {group.tasks.map((task) => {
                  const code = task.code.split(" - ").pop();
                  return (
                    <div key={task.code} className="pl-6">
                      <button
                        onClick={() => select(task)}
                        className="text-left text-ivory hover:text-yellow-400 transition cursor-pointer"
                      >
                        {">"}{code}-{t(`projects.tareas.${task.key}.title`)}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Detalle de CADA tarea: se renderizan TODAS para SEO (Google indexa todo el
            texto). Solo la seleccionada es visible; el resto se ocultan por CSS pero
            permanecen en el DOM. */}
        {groups.map((group) =>
          group.tasks.map((task) => {
            const taskBase = `projects.tareas.${task.key}`;
            const taskAptitudes = t(`${taskBase}.aptitudes`, {
              returnObjects: true,
            }) as string[];
            const isVisible = !isSummary && (selected as TaskRef).code === task.code;

            return (
              <div key={task.code} className={isVisible ? "" : "hidden"}>
                <div className="font-mono text-sm text-blue-400 mb-2">{task.code}</div>

                <h3 className="text-2xl font-bold text-yellow-400 mb-2">
                  {t(`${taskBase}.title`)}
                </h3>

                <div className="text-sm text-slate-400 mb-6">
                  {task.dates} · {t(`${taskBase}.duration`)} · {group.empresaName}
                </div>

                {task.url && (
                  <a
                    href={task.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block mb-6 text-cream break-all pulse-soft"
                  >
                    {t("projects.labels.viewSite")} → {task.url}
                  </a>
                )}

                {/* Captura dentro de un marco de navegador. Abre el sitio en otra
                    pestana, igual que el enlace de arriba. */}
                {task.url && task.imagen && (
                  <a
                    href={task.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block mb-6 rounded-xl overflow-hidden border border-slate-700 hover:border-blue-500 transition"
                  >
                    <div className="flex items-center gap-2.5 px-3 py-2 bg-slate-800 border-b border-slate-700">
                      <span aria-hidden="true" className="flex gap-1.5 shrink-0">
                        <span className="w-2 h-2 rounded-full bg-slate-600" />
                        <span className="w-2 h-2 rounded-full bg-slate-600" />
                        <span className="w-2 h-2 rounded-full bg-slate-600" />
                      </span>
                      <span className="flex-1 min-w-0 truncate rounded-full bg-slate-900 border border-slate-700 px-3 py-0.5 font-mono text-xs text-blue-400">
                        {task.url.replace(/^https?:\/\//, "")}
                      </span>
                    </div>
                    <img
                      src={`/capturas/${task.imagen}`}
                      alt={t(`${taskBase}.imagenAlt`)}
                      loading="lazy"
                      className="block w-full h-auto"
                    />
                  </a>
                )}

                <div className="flex flex-col gap-5">
                  <Block label={t("projects.labels.resumen")} text={t(`${taskBase}.resumen`)} />
                  <Block label={t("projects.labels.objetivo")} text={t(`${taskBase}.objetivo`)} />
                  <Block
                    label={t("projects.labels.funcionalidades")}
                    text={t(`${taskBase}.funcionalidades`)}
                  />
                  <Block
                    label={t("projects.labels.responsabilidades")}
                    text={t(`${taskBase}.responsabilidades`)}
                  />
                  <Block label={t("projects.labels.tecnologias")} text={t(`${taskBase}.tecnologias`)} />
                  <Block label={t("projects.labels.resultado")} text={t(`${taskBase}.resultado`)} />
                </div>

                <div className="mt-6">
                  <div className="text-sm font-semibold text-blue-400 mb-3">
                    {t("projects.labels.aptitudes")}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {taskAptitudes.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 text-sm rounded-full bg-slate-800 border border-yellow-400"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </article>
    </div>
  );
};

const Projects = () => {
  const { t } = useTranslation();
  const { openId } = useAccordion();

  const personales = PROJECT_GROUPS.filter((g) => g.tipo === "personal");
  const terceros = PROJECT_GROUPS.filter((g) => g.tipo === "terceros");

  // Solo una subseccion abierta a la vez.
  const [openSub, setOpenSub] = useState<"personales" | "terceros" | null>(null);
  const toggleSub = (sub: "personales" | "terceros") =>
    setOpenSub((current) => (current === sub ? null : sub));

  // Al cerrar la seccion Portfolio, colapsar todas las subsecciones.
  useEffect(() => {
    if (openId !== "projects") {
      setOpenSub(null);
    }
  }, [openId]);

  return (
    <section id="projects" className="max-w-5xl mx-auto px-6 py-0">
      <CollapsibleSection id="projects" title={t("projects.title")}>
        <CollapsibleSub
          label={t("projects.subPersonales")}
          icon="🚀"
          isOpen={openSub === "personales"}
          onToggle={() => toggleSub("personales")}
        >
          <ProjectsBlock groups={personales} />
        </CollapsibleSub>

        <div className="w-screen relative left-1/2 -translate-x-1/2 border-t border-blue-400 mb-4" />

        <CollapsibleSub
          label={t("projects.subTerceros")}
          icon="🏢"
          isOpen={openSub === "terceros"}
          onToggle={() => toggleSub("terceros")}
        >
          <ProjectsBlock groups={terceros} />
        </CollapsibleSub>
      </CollapsibleSection>
    </section>
  );
};

const Block = ({ label, text }: { label: string; text: string }) => (
  <div>
    <div className="text-sm font-semibold text-blue-400 mb-1">{label}</div>
    <p className="text-ivory leading-relaxed">{text}</p>
  </div>
);

export default Projects;
