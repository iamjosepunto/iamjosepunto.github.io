import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import es from "./locales/es.json";
import en from "./locales/en.json";

import { leerRuta } from "../rutas";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      es: {
        translation: es,
      },
      en: {
        translation: en,
      },
    },

    // El idioma lo manda la direccion: /es/... o /en/...
    lng: leerRuta().idioma,

    fallbackLng: "en",

    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
