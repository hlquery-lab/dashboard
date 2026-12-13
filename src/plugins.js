import { createVuetify } from "vuetify";
import {
  VApp,
  VBtn,
  VCard,
  VCardText,
  VCardTitle,
  VDialog,
  VTextField,
  VSelect,
  VChip,
  VSnackbar,
  VSwitch,
  VDataTable,
  VDivider,
} from "vuetify/components";
import { es, fr } from "vuetify/locale";
import { Ripple } from "vuetify/directives";
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";
import "vuetify/styles";

export default createVuetify({
  components: {
    VApp,
    VBtn,
    VCard,
    VCardText,
    VCardTitle,
    VDialog,
    VTextField,
    VSelect,
    VChip,
    VSnackbar,
    VSwitch,
    VDataTable,
    VDivider,
  },
  directives: { Ripple },
  locale: { messages: { es, fr } },
  icons: { defaultSet: "mdi", aliases, sets: { mdi } },
  theme: {
    defaultTheme: "workspaceLight",
    themes: {
      workspaceLight: {
        dark: false,
        colors: {
          primary: "#1976d3",
          background: "#f6f8fc",
          surface: "#ffffff",
          "on-surface": "#182230",
          success: "#089977",
        },
      },
      workspaceDark: {
        dark: true,
        colors: {
          primary: "#8cc4f8",
          background: "#111827",
          surface: "#1b2435",
          "on-surface": "#edf2fc",
          success: "#52d9b0",
        },
      },
    },
  },
  defaults: {
    VBtn: {
      rounded: "lg",
      elevation: 0,
      style: "text-transform: none; letter-spacing: 0; font-weight: 600;",
    },
    VTextField: {
      variant: "outlined",
      density: "comfortable",
      color: "primary",
    },
    VSelect: { variant: "outlined", density: "comfortable", color: "primary" },
    VCard: { rounded: "xl", elevation: 0 },
  },
});
