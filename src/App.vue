<script setup>
import { useCopy } from "./useCopy.js";
const copy = useCopy();
import {
  computed,
  defineAsyncComponent,
  ref,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watchEffect,
} from "vue";
import { onClickOutside, useStorage } from "@vueuse/core";
import {
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  Plus,
  Download,
  PanelLeftClose,
  Menu,
  Sun,
  Moon,
  ExternalLink,
  Settings2,
  Store,
  Package,
  ArrowUpRight,
  Check,
  X,
  Truck,
  CircleHelp,
  Palette,
  BookOpen,
} from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import SidebarNavigation from "./components/SidebarNavigation.vue";
import CommandPalette from "./components/CommandPalette.vue";
const SettingsView = defineAsyncComponent(
  () => import("./views/SettingsView.vue"),
);
const ApiKeysView = defineAsyncComponent(
  () => import("./views/ApiKeysView.vue"),
);
const MembersView = defineAsyncComponent(
  () => import("./members/MembersView.vue"),
);
const HelpCenterView = defineAsyncComponent(
  () => import("./views/HelpCenterView.vue"),
);
const AppearanceView = defineAsyncComponent(
  () => import("./views/AppearanceView.vue"),
);
const AuthenticationView = defineAsyncComponent(
  () => import("./views/AuthenticationView.vue"),
);
const SearchResultsView = defineAsyncComponent(
  () => import("./views/SearchResultsView.vue"),
);
const CommerceDashboard = defineAsyncComponent(
  () => import("./commerce/CommerceDashboard.vue"),
);
const OrderList = defineAsyncComponent(
  () => import("./commerce/OrderList.vue"),
);
import OrderDetail from "./commerce/OrderDetail.vue";
import OrderEditor from "./commerce/OrderEditor.vue";
const CatalogView = defineAsyncComponent(
  () => import("./commerce/CatalogView.vue"),
);
const CustomerView = defineAsyncComponent(
  () => import("./commerce/CustomerView.vue"),
);
const DiscountView = defineAsyncComponent(
  () => import("./commerce/DiscountView.vue"),
);
const FinanceView = defineAsyncComponent(
  () => import("./commerce/FinanceView.vue"),
);
import { createCommerce } from "./commerce/store.js";
import { navigationPages, pageGroups } from "./data/navigation.js";
import { memberPages } from "./data/memberPages.js";
import { useMembers } from "./members/store.js";
import { pathForPage, pageForPath } from "./routes.js";
import { dateLabel, demoDate } from "./commerce/data.js";
const commerce = createCommerce();
const { state: membersState } = useMembers();
const { locale, t, te } = useI18n();
const docsUrl = import.meta.env.DEV ? "http://localhost:5176/" : "https://docs.hlquery.com/";
const localeOptions = [
  { code: "en", flag: "🇺🇸", name: "English" },
  { code: "es", flag: "🇪🇸", name: "Español" },
  { code: "fr", flag: "🇫🇷", name: "Français" },
];
const currentLocale = computed(() => localeOptions.find((item) => item.code === locale.value) || localeOptions[0]);
function setLocale(code) {
  locale.value = code;
  localStorage.setItem("hlquery-locale", code);
}
const { state, lowStock, unfulfilled } = commerce;
const aliases = {
  Projects: "Orders",
  Board: "Fulfillment",
  Clients: "Customers",
  Billing: "Invoices",
  Reports: "Analytics",
  Charts: "Analytics",
  Team: "Customers",
  Calendar: "Orders",
  Milestones: "Fulfillment",
  Workload: "Fulfillment",
  Tasks: "Orders",
  Goals: "Analytics",
  Notes: "Activity",
  Files: "Invoices",
  "Vista general": "Overview",
  Proyectos: "Orders",
  Configuración: "Settings",
  Ayuda: "Help",
};
const valid = new Set(navigationPages.map((p) => p.page));
function pageFromLocation() {
  // Upgrade saved hash links while keeping in-page anchors such as #main.
  if (location.pathname === "/" && location.hash) {
    try {
      const legacy = decodeURIComponent(location.hash.slice(1));
      const destination = aliases[legacy] || legacy;
      if (valid.has(destination)) return destination;
    } catch {
      // Malformed legacy links fall back to the pathname.
    }
  }
  return pageForPath(location.pathname) || "Overview";
}
const page = ref(pageFromLocation());
function canonicalizeLocation() {
  const path = pathForPage(page.value);
  if (location.pathname !== path || (location.pathname === "/" && location.hash !== "#main" && location.hash)) {
    history.replaceState(null, "", path + location.search);
  }
}
const isAuthPage = computed(() => ["Login 01", "Login 02", "Sign up 01", "Sign up 02"].includes(page.value));
const compact = useStorage("hlquery-compact-navigation", false),
  dense = useStorage("hlquery-compact-tables", false),
  dark = useStorage("leopemtn-dark", false);
const contentWidth = useStorage("hlquery-content-width", 1540),
  cardRadius = useStorage("hlquery-card-radius", 16);
const savedName = useStorage("hlquery-store-name", "Everyday Supply");
const storeName = ref(savedName.value),
  menuOpen = ref(false),
  commandOpen = ref(false),
  notifications = ref(false),
  profileOpen = ref(false);
const profileAnchor = ref(null),
  profileTrigger = ref(null);
onClickOutside(profileAnchor, () => (profileOpen.value = false));
async function openProfileFromKeyboard() {
  profileOpen.value = true;
  notifications.value = false;
  await nextTick();
  profileAnchor.value?.querySelector("nav button")?.focus();
}
const selectedOrder = ref(null),
  viewRef = ref(null),
  period = ref("7");
const toast = ref("");
let timer;
function notify(message) {
  toast.value = copy(message);
  clearTimeout(timer);
  timer = setTimeout(() => (toast.value = ""), 3500);
}
function navigate(value, event) {
  if (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
  }
  if (!valid.has(value)) return;
  page.value = value;
  const path = pathForPage(value);
  if (location.pathname !== path || location.hash) history.pushState(null, "", path);
  menuOpen.value = false;
  notifications.value = false;
  profileOpen.value = false;
  nextTick(() => document.querySelector("#main")?.focus());
}
function syncLocation() {
  const value = pageFromLocation();
  page.value = valid.has(value) ? value : "Overview";
  canonicalizeLocation();
  menuOpen.value = false;
  notifications.value = false;
  profileOpen.value = false;
}
function keydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    commandOpen.value = !commandOpen.value;
  }
  if (event.key === "Escape") {
    if (profileOpen.value) profileTrigger.value?.focus();
    menuOpen.value = false;
    notifications.value = false;
    profileOpen.value = false;
  }
}
const pageTitle = computed(() => t(`pages.${page.value}`));
const pageDescription = computed(() => {
  const key = `intro.${page.value}`;
  return te(key) ? t(key) : t(`summary.${page.value}`);
});
watchEffect(() => {
  const title = page.value === "Help" ? t("toolbar.helpTitle") : pageTitle.value;
  const section = page.value === "Overview" ? "" : `${title} · `;
  document.title = `${section}${t("toolbar.title")} · HLQuery`;
});
onMounted(() => {
  window.addEventListener("popstate", syncLocation);
  window.addEventListener("hashchange", syncLocation);
  document.addEventListener("keydown", keydown);
  canonicalizeLocation();
});
onBeforeUnmount(() => {
  window.removeEventListener("popstate", syncLocation);
  window.removeEventListener("hashchange", syncLocation);
  document.removeEventListener("keydown", keydown);
  clearTimeout(timer);
});
const primaryLabel = computed(() => {
  if (["Overview", "Orders", "Fulfillment"].includes(page.value)) return t("pages.Create order");
  if (["Products", "Inventory"].includes(page.value)) return t("toolbar.addProduct");
  if (page.value === "Customers") return t("toolbar.addCustomer");
  if (page.value === "Discounts") return t("toolbar.createDiscount");
  if (page.value === "API keys") return t("toolbar.createKey");
  return null;
});
function primaryAction() {
  if (["Overview", "Orders", "Fulfillment"].includes(page.value))
    navigate("Create order");
  else viewRef.value?.create();
}
const searchOrders = computed(() =>
  state.orders.map((o) => ({
    ...o,
    customerName: commerce.customer(o.customerId)?.name || "",
  })),
);
const delivered = computed(
  () => state.orders.filter((o) => o.status === "Delivered").length,
);
function orderCreated(order) {
  navigate("Orders");
  notify(`Order #${order.id.replace("ORD-", "")} created and inventory updated`);
}
function saveSettings() {
  const name = storeName.value.trim();
  if (!name) return;
  savedName.value = name;
  notify("Store settings saved");
}

</script>
<template>
  <v-app
    class="workspace commerce"
    :theme="dark ? 'workspaceDark' : 'workspaceLight'"
    :class="{ dark, compact, dense }"
    :style="{
      '--workspace-content-width': contentWidth + 'px',
      '--workspace-card-radius': cardRadius + 'px',
    }"
  >
    <a class="skip-link" href="#main">{{ t('nav.skip') }}</a>
    <main v-if="isAuthPage" id="main" tabindex="-1">
      <AuthenticationView :key="page" :page="page" @navigate="navigate" />
    </main>
    <template v-else>
    <button
      v-if="menuOpen"
      class="backdrop"
      :aria-label="t('nav.close')"
      @click="menuOpen = false"
    ></button>
    <aside class="sidebar" :class="{ open: menuOpen }">
      <a href="/" class="brand" @click="navigate('Overview', $event)"
        ><img class="brand-mark" src="/logo.png" alt="" /><span
          class="brand-word"
          >HLQuery<span class="brand-dot">.</span></span
        ></a
      >
      <SidebarNavigation
        :page="page"
        :compact="compact && !menuOpen"
        :order-count="state.orders.length"
        :delivered-count="delivered"
        @search="commandOpen = true"
        @navigate="navigate"
        @expand="compact = false"
      />
      <div class="sidebar-bottom">
        <button
          v-if="!compact || menuOpen"
          class="sidebar-create"
          @click="navigate('Create order')"
        >
          <Plus :size="17" /><span>{{ t("pages.Create order") }}</span></button
        ><a class="back-site docs-site" :href="docsUrl" target="_blank" rel="noopener noreferrer"
          ><BookOpen :size="16" /><span>{{ t("documentation") }}</span><ExternalLink :size="12" class="docs-site-external" /></a
        ><a class="back-site" href="https://www.hlquery.com/" target="_blank" rel="noopener noreferrer"
          ><ExternalLink :size="16" /><span>{{ t("website") }}</span></a
        >
        <div class="sidebar-footer">
          <span class="status-dot"></span><span>{{ t('nav.demo') }}</span
          ><button :aria-label="t('nav.collapse')" @click="compact = !compact">
            <PanelLeftClose :size="17" />
          </button>
        </div>
      </div>
    </aside>
    <div class="main-shell">
      <header class="topbar">
        <div class="topbar-start">
          <div class="breadcrumb">
            <button
              class="mobile-menu icon-button"
              :aria-label="t('nav.open')"
              @click="menuOpen = true"
            >
              <Menu :size="21" /></button
            ><button
              class="desktop-collapse icon-button"
              :aria-label="t('nav.compact')"
              @click="compact = !compact"
            >
              <Menu :size="19" /></button
            ><span>{{ t(pageGroups[page]) }}</span
            ><ChevronRight :size="13" /><strong>{{ pageTitle }}</strong>
          </div>
          <button
            class="global-search command-trigger"
            :aria-label="t('toolbar.searchStore')"
            @click="commandOpen = true"
          >
            <Search :size="16" /><span>{{ t('search') }}</span
            ><kbd>⌘ K</kbd>
          </button>
          <button
            class="icon-button mobile-search"
            :aria-label="t('toolbar.searchStore')"
            @click="commandOpen = true"
          >
            <Search :size="19" />
          </button>
        </div>
        <div class="topbar-tools">
          <span class="workspace-status" aria-label="Workspace status">
            <i aria-hidden="true"></i><span>Live workspace</span><small>Synced now</small>
          </span>
          <label class="locale-switch" :aria-label="t('language')">
            <span class="locale-flag" aria-hidden="true">{{ currentLocale.flag }}</span>
            <span class="locale-name" aria-hidden="true">{{ currentLocale.name }}</span>
            <select :value="locale" :aria-label="t('language')" @change="setLocale($event.target.value)">
              <option v-for="option in localeOptions" :key="option.code" :value="option.code">{{ option.flag }} {{ option.name }}</option>
            </select>
            <ChevronDown :size="13" aria-hidden="true" />
          </label>
          <button
            class="icon-button"
            :aria-label="
              t(dark ? 'toolbar.light' : 'toolbar.dark')
            "
            @click="dark = !dark"
          >
            <Sun v-if="dark" :size="19" /><Moon v-else :size="18" />
          </button>
          <div class="popover-anchor">
            <button
              class="icon-button notification-button"
              :aria-label="t('toolbar.notifications')"
              :aria-expanded="notifications"
              @click="
                notifications = !notifications;
                profileOpen = false;
              "
            >
              <Bell :size="19" /><i
                v-if="lowStock.length || unfulfilled.length"
              ></i>
            </button>
            <div v-if="notifications" class="popover commerce-notifications">
              <strong>{{ t('toolbar.attention') }}</strong
              ><button @click="navigate('Fulfillment')">
                <Truck :size="18" /><span
                  >{{ t('toolbar.pending', { count: unfulfilled.length }) }}<small
                    >{{ t('toolbar.queue') }}</small
                  ></span
                ><ChevronRight :size="14" /></button
              ><button @click="navigate('Inventory')">
                <Package :size="18" /><span
                  >{{ t('toolbar.lowStock', { count: lowStock.length }) }}<small
                    >{{ t('toolbar.stock') }}</small
                  ></span
                ><ChevronRight :size="14" />
              </button>
            </div>
          </div>
          <span class="toolbar-divider"></span>
          <div ref="profileAnchor" class="popover-anchor account-anchor"
            @focusout="(event) => { if (!event.currentTarget.contains(event.relatedTarget)) profileOpen = false; }"
          >
            <button
              ref="profileTrigger"
              class="profile"
              :aria-label="t('toolbar.account')"
              :aria-expanded="profileOpen"
              aria-controls="store-account-navigation"
              @keydown.down.prevent="openProfileFromKeyboard"
              @click="
                profileOpen = !profileOpen;
                notifications = false;
              "
            >
              <span class="avatar profile-avatar" aria-hidden="true">JW</span
              ><span class="profile-copy"
                ><strong>James Wilson</strong><small>{{ t('toolbar.owner') }}</small></span
              ><ChevronDown :size="14" aria-hidden="true" />
            </button>
            <Transition name="account-popover">
              <nav v-if="profileOpen" id="store-account-navigation"
                class="popover profile-popover" :aria-label="t('toolbar.accountMenu')">
                <div class="profile-popover-user">
                  <span class="avatar profile-avatar" aria-hidden="true">JW</span>
                  <div><strong>James Wilson</strong><small>{{ t('toolbar.owner') }}</small></div>
                </div>
                <div class="profile-popover-links">
                  <button :aria-current="page === 'Settings' ? 'page' : undefined" @click="navigate('Settings')">
                    <Settings2 :size="17" aria-hidden="true" /><span>{{ t('toolbar.settings') }}</span><ChevronRight :size="14" aria-hidden="true" />
                  </button>
                  <button :aria-current="page === 'Appearance' ? 'page' : undefined" @click="navigate('Appearance')">
                    <Palette :size="17" aria-hidden="true" /><span>{{ t("pages.Appearance") }}</span><ChevronRight :size="14" aria-hidden="true" />
                  </button>
                  <button :aria-current="page === 'Help' ? 'page' : undefined" @click="navigate('Help')">
                    <CircleHelp :size="17" aria-hidden="true" /><span>{{ t("pages.Help") }}</span><ChevronRight :size="14" aria-hidden="true" />
                  </button>
                </div>
                <div class="profile-popover-store">
                  <Store :size="15" aria-hidden="true" /><span :title="savedName">{{ savedName }}</span><span class="profile-demo-label">Demo</span>
                </div>
              </nav>
            </Transition>
          </div>
        </div>
      </header>
      <main id="main" tabindex="-1">
        <div class="page-heading">
          <div>
            <div class="eyebrow">
              {{ savedName.toUpperCase() }} /
              {{ (page === "Overview" ? t('toolbar.commerce') : pageTitle).toUpperCase()
              }}<span class="demo-badge">{{ t("demoStore") }}</span>
            </div>
            <h1>
              {{ page === "Overview" ? t('toolbar.dashboard') : pageTitle
              }}<span
                v-if="page === 'Overview'"
                class="commerce-heading-dot"
              ></span>
            </h1>
            <p>{{ pageDescription }}</p>
          </div>
          <div class="heading-actions">
            <select
              v-if="['Overview', 'Analytics'].includes(page)"
              v-model="period"
              class="c-select"
              :aria-label="t('toolbar.period')"
            >
              <option value="7">{{ t('toolbar.week') }}</option>
              <option value="30">{{ t('toolbar.month') }}</option></select
            ><button
              v-if="
                ['Overview', 'Orders', 'Analytics', 'Fulfillment'].includes(
                  page,
                )
              "
              class="button"
              @click="
                commerce.exportOrders();
                notify(copy('Orders exported in USD'));
              "
            >
              <Download :size="15" />{{ t('toolbar.export') }}</button
            ><button
              v-else-if="['Invoices', 'Payments'].includes(page)"
              class="button"
              @click="viewRef?.exportReport()"
            >
              <Download :size="15" />{{ t('toolbar.export') }}</button
            ><button
              v-if="primaryLabel"
              class="button primary"
              @click="primaryAction"
            >
              <Plus :size="16" />{{ primaryLabel }}
            </button>
          </div>
        </div>
        <CommerceDashboard
          v-if="['Overview', 'Analytics'].includes(page)"
          :analytics="page === 'Analytics'"
          :period="Number(period)"
          :dark="dark"
          @navigate="navigate"
          @order="selectedOrder = $event"
        />
        <OrderList
          v-else-if="['Orders', 'Fulfillment'].includes(page)"
          :key="page"
          :fulfillment="page === 'Fulfillment'"
          @order="selectedOrder = $event"
          @create="navigate('Create order')"
        />
        <OrderEditor
          v-else-if="page === 'Create order'"
          @cancel="navigate('Orders')"
          @created="orderCreated"
        />
        <CatalogView
          v-else-if="['Products', 'Inventory'].includes(page)"
          ref="viewRef"
          :key="page"
          :inventory="page === 'Inventory'"
          @notify="notify"
        />
        <CustomerView
          v-else-if="page === 'Customers'"
          ref="viewRef"
          @order="selectedOrder = $event"
          @notify="notify"
        />
        <DiscountView
          v-else-if="page === 'Discounts'"
          ref="viewRef"
          @notify="notify"
        />
        <FinanceView
          v-else-if="['Invoices', 'Payments'].includes(page)"
          ref="viewRef"
          :key="page"
          :page="page"
          @order="selectedOrder = $event"
          @notify="notify"
        />
        <SearchResultsView
          @navigate="navigate"
          v-else-if="['Search grid', 'Search list'].includes(page)"
          :page="page"
        />
        <MembersView
          v-else-if="memberPages.some((item) => item.page === page)"
          :key="page"
          :page="page"
          :state="membersState"
          @navigate="navigate"
          @notify="notify"
        />
        <ApiKeysView
          v-else-if="page === 'API keys'"
          ref="viewRef"
          @notify="notify"
        />
        <SettingsView
          v-else-if="page === 'Settings'"
          v-model:name="storeName"
          :dark="dark"
          :compact="compact"
          :dense="dense"
          :content-width="contentWidth"
          :card-radius="cardRadius"
          :order-count="state.orders.length"
          :delivered-count="delivered"
          @save="saveSettings"
          @theme="dark = $event"
          @navigation="compact = $event"
          @density="dense = $event"
          @width="contentWidth = $event"
          @radius="cardRadius = $event"
          @appearance="navigate('Appearance')"
        />
        <AppearanceView
          v-else-if="page === 'Appearance'"
          :dark="dark"
          :compact="compact"
          :dense="dense"
          @theme="dark = $event"
          @navigation="compact = $event"
          @density="dense = $event"
        />
        <section v-else-if="page === 'Activity'" class="card c-activity">
          <div class="c-panel-heading">
            <div>
              <span class="panel-kicker">{{ copy("STORE TIMELINE") }}</span>
              <h2>{{ copy("Every little update, together.") }}</h2>
            </div>
            <span class="c-badge">{{ state.activity.length }} {{ copy("updates") }}</span>
          </div>
          <article v-for="entry in state.activity" :key="entry.id">
            <span class="c-activity-icon"><Check :size="16" /></span>
            <div>
              <h3>{{ copy(entry.title) }}</h3>
              <p>{{ copy(entry.detail).split(" · ").map((part) => copy(part)).join(" · ") }}</p>
            </div>
            <time :datetime="entry.date">{{ dateLabel(entry.date, locale) }}</time>
          </article>
        </section>
        <HelpCenterView v-else @navigate="navigate" />
        <footer class="c-footer">
          <span
            >© 2026 HLQuery <span class="c-footer-divider">/</span>
            {{ savedName }}</span
          ><span>{{ t('toolbar.sample') }} {{ dateLabel(demoDate, locale) }}</span
          ><button @click="navigate('Help')">
            {{ t("pages.Help") }} <ArrowUpRight :size="12" />
          </button>
        </footer>
      </main>
    </div>
    <CommandPalette
      v-model="commandOpen"
      :orders="searchOrders"
      @navigate="navigate"
      @order="selectedOrder = state.orders.find((o) => o.id === $event.id)"
    />
    <OrderDetail
      :order="selectedOrder"
      @close="selectedOrder = null"
      @notify="notify"
    />
    <v-snackbar
      :model-value="!!toast"
      :timeout="3500"
      color="primary"
      @update:model-value="!$event && (toast = '')"
      >{{ toast
      }}<template #actions
        ><v-btn
          variant="text"
          :aria-label="copy(&quot;Dismiss notification&quot;)"
          @click="toast = ''"
          >{{ copy("Close") }}</v-btn
        ></template
      ></v-snackbar
    >
    </template>
  </v-app>
</template>
