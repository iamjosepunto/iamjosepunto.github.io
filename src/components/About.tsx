import { useState } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "./CollapsibleSection";
import { useAccordion } from "./AccordionContext";
import { esClicNormal, rutaDe } from "../rutas";

const About = () => {
  const { t } = useTranslation();
  const { idioma, open } = useAccordion();
  const [copied, setCopied] = useState(false);

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const data = t("about.data", { returnObjects: true }) as {
    labels: Record<string, string>;
    name: string;
    birth: string;
    nationality: string;
    resident: string;
    cv: string;
    email: string;
    contact: string;
    availability: string;
    workmode: string;
  };

  const rows: { label: string; value: string; href?: string; copy?: boolean; internal?: boolean; blink?: boolean }[] = [
    { label: data.labels.name, value: data.name },
    { label: data.labels.birth, value: data.birth },
    { label: data.labels.nationality, value: data.nationality },
    { label: data.labels.resident, value: data.resident },
    { label: data.labels.cv, value: data.cv, href: data.cv },
    { label: data.labels.summaryCv, value: data.labels.summaryCvLink, href: rutaDe(idioma, "downloads"), internal: true },
    { label: data.labels.contact, value: data.contact, blink: true },
    { label: data.labels.email, value: data.email, copy: true },
    { label: data.labels.availability, value: data.availability },
    { label: data.labels.workmode, value: data.workmode },
  ];

  return (
    <section
      id="about"
      className="max-w-5xl mx-auto px-6 py-0"
    >
      <CollapsibleSection id="about" title={t("about.title")}>

      <div
        className="
          bg-slate-900
          border
          border-slate-800
          rounded-2xl
          p-8
            transition
          "
      >
        <p className="text-lg text-ivory leading-relaxed mb-6 flex gap-3">
          <span className="text-yellow-400 shrink-0">•</span>
          <span>{t("about.paragraph1")}</span>
        </p>

        <p className="text-lg text-ivory leading-relaxed mb-6 flex gap-3">
          <span className="text-yellow-400 shrink-0">•</span>
          <span>{t("about.paragraph2")}</span>
        </p>

        <p className="text-lg text-ivory leading-relaxed mb-6 flex gap-3">
          <span className="text-yellow-400 shrink-0">•</span>
          <span>{t("about.paragraph3")}</span>
        </p>

        <p className="text-lg text-ivory leading-relaxed mb-6 flex gap-3">
          <span className="text-yellow-400 shrink-0">•</span>
          <span>{t("about.paragraph4")}</span>
        </p>

        <p className="text-lg text-ivory leading-relaxed flex gap-3">
          <span className="text-yellow-400 shrink-0">•</span>
          <span>{t("about.paragraph5")}</span>
        </p>
      </div>

      <div
        className="
          w-fit
          max-w-full
          mx-auto
          bg-slate-900
          border
          border-slate-800
          rounded-2xl
          p-8
          mt-6
          flex
          flex-col
          divide-y
          divide-slate-800
            transition
          "
      >
        {rows.map((row) => (
          <div
            key={row.label}
            className="
              flex
              flex-col
              sm:flex-row
              sm:gap-4
              py-2.5
            "
          >
            <span className="text-sm font-semibold text-sky-300 sm:w-60 sm:whitespace-nowrap shrink-0">
              {row.label}
            </span>

            {row.copy ? (
              <span className="text-ivory break-all sm:w-72 flex items-center gap-3">
                {row.value}
                <button
                  onClick={() => copyEmail(row.value)}
                  className="text-base text-yellow-400 font-semibold shrink-0 cursor-pointer"
                >
                  {copied ? t("contact.copied") : t("contact.copy")}
                </button>
              </span>
            ) : row.internal && row.href ? (
              <a
                href={row.href}
                onClick={(e) => {
                  if (!esClicNormal(e)) return;
                  e.preventDefault();
                  open("downloads");
                }}
                className="text-ivory hover:text-yellow-400 transition sm:w-72"
              >
                {row.value}
              </a>
            ) : row.href ? (
              <a
                href={row.href}
                target="_blank"
                rel="noreferrer"
                className="text-ivory hover:text-yellow-400 transition break-all sm:w-72"
              >
                {row.value}
              </a>
            ) : (
              <span className="text-ivory sm:w-72">
                {row.blink ? (
                  <span className="blink-soft">{row.value}</span>
                ) : (
                  row.value
                )}
              </span>
            )}
          </div>
        ))}
      </div>
    </CollapsibleSection>
    </section>
  );
};

export default About;
