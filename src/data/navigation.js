import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  Users,
  ChartNoAxesCombined,
  TicketPercent,
  Receipt,
  Wallet,
  Settings2,
  Palette,
  CircleHelp,
  Truck,
  Activity,
  ShieldCheck,
  LogIn,
  UserPlus,
  Search,
  KeyRound,
} from "lucide-vue-next";
import { memberPages } from "./memberPages.js";
export const navigation = [
  {
    section: "STORE",
    items: [
      {
        page: "Overview",
        icon: LayoutDashboard,
      },
      {
        id: "orders",
        icon: ShoppingBag,
        children: [
          {
            labelKey: "nav.allOrders",
            page: "Orders",
            icon: ShoppingBag,
          },
          {
            page: "Create order",
            icon: ShoppingBag,
          },
          {
            page: "Fulfillment",
            icon: Truck,
          },
        ],
      },
      {
        id: "catalog",
        icon: Package,
        children: [
          {
            page: "Products",
            icon: Package,
          },
          {
            page: "Inventory",
            icon: Boxes,
          },
        ],
      },
      {
        page: "Customers",
        icon: Users,
      },
    ],
  },
  {
    section: "GROWTH",
    items: [
      {
        page: "Analytics",
        icon: ChartNoAxesCombined,
      },
      {
        page: "Discounts",
        icon: TicketPercent,
      },
    ],
  },
  {
    section: "FINANCES",
    items: [
      {
        page: "Invoices",
        icon: Receipt,
      },
      {
        page: "Payments",
        icon: Wallet,
      },
      {
        page: "Activity",
        icon: Activity,
      },
    ],
  },
  {
    section: "SHOWCASE",
    items: [
      { id: "search-results", icon: Search, children: [
        { page: "Search grid", icon: Search },
        { page: "Search list", icon: Search },
      ] },
      {
        id: "authentication",
        icon: ShieldCheck,
        children: [
          { page: "Login 01", icon: LogIn },
          { page: "Login 02", icon: LogIn },
          { page: "Sign up 01", icon: UserPlus },
          { page: "Sign up 02", icon: UserPlus },
        ],
      },
    ],
  },
  {
    section: "PREFERENCES",
    items: [
      {
        id: "members-roles",
        icon: Users,
        children: [
          ...memberPages.map((item) => ({ page: item.page, icon: item.family === "roles" ? ShieldCheck : item.family === "connections" ? Settings2 : Users })),
          { page: "API keys", icon: KeyRound },
        ],
      },
      {
        id: "settings",
        icon: Settings2,
        children: [
          {
            labelKey: "nav.general",
            page: "Settings",
            icon: Settings2,
          },
          {
            page: "Appearance",
            icon: Palette,
          },
        ],
      },
      {
        page: "Help",
        icon: CircleHelp,
      },
    ],
  },
];
// Page and group IDs stay stable when the user changes language.
export function navigationLabelKey(item) {
  return item.labelKey || (item.children ? `groups.${item.id}` : `pages.${item.page}`);
}

export const navigationPages = navigation.flatMap((section) =>
  section.items.flatMap((item) => item.children || [item]),
);
export const pageGroups = Object.fromEntries(
  navigation.flatMap((section) =>
    section.items.flatMap((item) =>
      (item.children || [item]).map((child) => [
        child.page,
        item.children ? navigationLabelKey(item) : `sections.${section.section}`,
      ]),
    ),
  ),
);
