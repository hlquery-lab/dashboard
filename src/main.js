import { createApp, watch } from "vue";
import App from "./App.vue";
import vuetify from "./plugins.js";
import { createI18n } from "vue-i18n";
import en from "./locales/en.json";
import es from "./locales/es.json";
import fr from "./locales/fr.json";
import "./style.css";
import "./workspace.css";

import "./navigation.css";
import "./metronic.css";
import "./dashboard.css";
import "./commerce/commerce.css";
import "./profile.css";
import "../../shared/brand-typography.css";
import "./surfaces.css";

const messages = { en, es, fr };
const savedLocale = localStorage.getItem("hlquery-locale");
const i18n = createI18n({
  legacy: false,
  locale: Object.hasOwn(messages, savedLocale) ? savedLocale : "en",
  fallbackLocale: "en",
  messages,
});
watch(i18n.global.locale, (locale) => {
  document.documentElement.lang = locale;
  vuetify.locale.current.value = locale;
}, { immediate: true });
createApp(App).use(i18n).use(vuetify).mount("#app");
