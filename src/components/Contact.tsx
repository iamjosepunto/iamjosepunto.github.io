import { useState } from "react";
import { PROFILE } from "../data/profile";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "./CollapsibleSection";

// Contacto: solo el metodo preferido y el email. Los perfiles estan en SocialNetworks.tsx
const Contact = () => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.socials.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = PROFILE.socials.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="max-w-5xl mx-auto px-6 py-0">
      <CollapsibleSection id="contact" title={t("contact.title")}>

      <div
        className="
          w-full
          max-w-2xl
          mx-auto
          bg-slate-900
          border
          border-slate-800
          rounded-2xl
          px-8
          pt-8
          pb-8
            transition
          "
      >
        <p className="text-lg text-ivory leading-relaxed mb-3 text-center">
          {t("contact.subtitle")}
        </p>

        <p className="text-lg text-ivory leading-relaxed mb-2 text-center">
          <span className="text-yellow-400 font-semibold">
            {t("about.data.labels.contact")}:
          </span>{" "}
          <span className="blink-soft">{t("about.data.contact")}</span>
        </p>

        {/* Email: cajita con borde amarillo (sin cabecera) */}
        <div className="flex flex-col items-center">
          <div className="border-2 border-yellow-400 rounded-2xl p-4 w-fit max-w-md">
            <div className="flex flex-col min-w-0">
              <span className="text-base font-semibold text-sky-300">
                {t("contact.email")}
              </span>
              {/* El email, siempre entero: si no cabe al lado, Copiar baja a la linea siguiente */}
              <span className="text-ivory flex flex-wrap items-center gap-x-3">
                <span className="whitespace-nowrap">{PROFILE.socials.email}</span>
                <button
                  onClick={copyEmail}
                  className="text-base text-yellow-400 font-semibold shrink-0 cursor-pointer"
                >
                  {copied ? t("contact.copied") : t("contact.copy")}
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>
    </section>
  );
};

export default Contact;
