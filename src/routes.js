import { memberPages, memberPath } from "./data/memberPages.js";

export const pagePaths = {
  ...Object.fromEntries(memberPages.map((item) => [item.page, memberPath(item)])),
  Overview: "/",
  Orders: "/orders",
  "Create order": "/orders/new",
  Fulfillment: "/fulfillment",
  Products: "/products",
  Inventory: "/inventory",
  Customers: "/customers",
  Analytics: "/analytics",
  Discounts: "/discounts",
  Invoices: "/invoices",
  Payments: "/payments",
  Activity: "/activity",
  Settings: "/settings",
  "API keys": "/account/api-keys",
  Appearance: "/appearance",
  Help: "/help",
  "Search grid": "/search/grid",
  "Search list": "/search/list",
  "Login 01": "/login/01",
  "Login 02": "/login/02",
  "Sign up 01": "/signup/01",
  "Sign up 02": "/signup/02",
};

const pathPages = Object.fromEntries(
  Object.entries(pagePaths).map(([page, path]) => [path, page]),
);
export const pathForPage = (page) => pagePaths[page] || "/";
export const pageForPath = (path) => pathPages[path.replace(/\/+$/, "") || "/"];
