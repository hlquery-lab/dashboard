<script setup>
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { watch } from "vue";
import { useStorage } from "@vueuse/core";
import { useI18n } from "vue-i18n";
import { vAutoAnimate } from "@formkit/auto-animate/vue";
import {
  ChevronRight,
  Search,
  ArrowUpRight,
  ChartNoAxesCombined,
} from "lucide-vue-next";
import { navigation } from "../data/navigation.js";
import { pathForPage } from "../routes.js";
const props = defineProps({
  page: String,
  compact: Boolean,
  orderCount: Number,
  deliveredCount: Number,
});
const emit = defineEmits(["navigate", "expand", "search"]);
const { t, locale } = useI18n();
const translateLabel = (label) => {
  const keys = { STORE: "store", SHOWCASE: "showcase", PREFERENCES: "preferences", Overview: "home", Orders: "orders", "All orders": "orders", Fulfillment: "fulfillment", Products: "products", Inventory: "inventory", Customers: "customers", Analytics: "analytics", Settings: "settings", Appearance: "appearance", Activity: "activity", Authentication: "authentication", "Search results": "searchResults", "Search grid": "searchResults", "Search list": "searchResults", "Login 01": "login1", "Login 02": "login2", "Sign up 01": "signup1", "Sign up 02": "signup2", "Create order": "createOrder", "Quick search": "quickSearch", "Help center": "help" };
  return locale.value === "es" ? copy(label) : keys[label] ? t(keys[label]) : label;
};
const expanded = useStorage("hlquery-commerce-navigation-groups", [
  "orders",
  "catalog",
]);
const active = (item) =>
  item.page === props.page ||
  item.children?.some((child) => child.page === props.page);
watch(
  () => props.page,
  () => {
    const parent = navigation
      .flatMap((s) => s.items)
      .find((item) =>
        item.children?.some((child) => child.page === props.page),
      );
    if (parent && !expanded.value.includes(parent.id))
      expanded.value = [...expanded.value, parent.id];
  },
  { immediate: true },
);
function toggle(item) {
  if (props.compact) {
    emit("expand");
    if (!expanded.value.includes(item.id))
      expanded.value = [...expanded.value, item.id];
    return;
  }
  expanded.value = expanded.value.includes(item.id)
    ? expanded.value.filter((id) => id !== item.id)
    : [...expanded.value, item.id];
}
</script>
<template>
  <nav class="sidebar-navigation" :aria-label="copy(&quot;Main navigation&quot;)">
    <button
      class="rail-search"
      :class="{ 'is-compact': compact }"
      :aria-label="copy(&quot;Search navigation&quot;)"
      :title="compact ? copy('Search navigation') : undefined"
      @click="emit('search')"
    >
      <Search :size="16" /><template v-if="!compact"
        ><span>{{ t('quickSearch') }}</span><kbd>⌘ K</kbd></template
      >
    </button>
    <section
      v-for="section in navigation"
      :key="section.section"
      class="navigation-section"
      :data-section="section.section"
    >
      <div v-if="!compact" class="navigation-caption">
        {{ translateLabel(section.section) }}
      </div>
      <div
        v-for="item in section.items"
        :key="item.id || item.page"
        v-auto-animate="{ duration: 180 }"
        class="navigation-item"
      >
        <template v-if="item.children">
          <button
            class="nav-group-trigger"
            :class="{
              'group-active': active(item),
              'group-expanded': expanded.includes(item.id) && !compact,
            }"
            :aria-label="translateLabel(item.label)"
            :aria-expanded="!compact && expanded.includes(item.id)"
            :aria-controls="`submenu-${item.id}`"
            :title="compact ? translateLabel(item.label) : undefined"
            @click="toggle(item)"
          >
            <span class="nav-icon"
              ><component :is="item.icon" :size="18" /></span
            ><span class="nav-item-label">{{ translateLabel(item.label) }}</span
            ><small
              v-if="item.id === 'orders' && !compact"
              class="nav-project-count"
              >{{ orderCount }}</small
            ><ChevronRight
              v-if="!compact"
              class="group-chevron"
              :size="14"
              aria-hidden="true"
            />
          </button>
          <div
            v-if="!compact && expanded.includes(item.id)"
            :id="`submenu-${item.id}`"
            class="nav-submenu"
            role="group"
            :aria-label="translateLabel(item.label)"
          >
            <a
              v-for="child in item.children"
              :key="child.page"
              :href="pathForPage(child.page)"
              :aria-label="translateLabel(child.label)"
              :class="{ 'submenu-active': page === child.page }"
              :aria-current="page === child.page ? 'page' : undefined"
              @click="emit('navigate', child.page, $event)"
              ><span class="nav-child-bullet" aria-hidden="true"></span
              ><span class="nav-item-label">{{ translateLabel(child.label) }}</span
              ><span v-if="child.page === 'Board'" class="nav-child-tag"
                >{{ copy("NEW") }}</span
              ><ChevronRight
                class="nav-selection-chevron"
                :size="13"
                aria-hidden="true"
            /></a>
          </div>
        </template>
        <a
          v-else
          class="nav-direct-link"
          :href="pathForPage(item.page)"
          :class="{ 'direct-active': active(item) }"
          :aria-current="active(item) ? 'page' : undefined"
          :aria-label="locale === 'es' ? copy(item.label) : item.label"
          :title="compact ? copy(item.label) : undefined"
          @click="emit('navigate', item.page, $event)"
          ><span class="nav-icon"><component :is="item.icon" :size="18" /></span
          ><span class="nav-item-label">{{ copy(item.label) }}</span
          ><span
            v-if="item.badge && !compact"
            class="nav-badge"
            :class="{ 'badge-new': item.badge === 'NEW' }"
            >{{ copy(item.badge) }}</span
          ><ChevronRight
            v-if="!compact"
            class="nav-selection-chevron"
            :size="14"
            aria-hidden="true"
        /></a>
      </div>
    </section>
    <a
      v-if="!compact"
      href="/analytics"
      class="rail-pulse"
      @click="emit('navigate', 'Analytics', $event)"
    >
      <div class="rail-pulse-heading">
        <ChartNoAxesCombined :size="15" /><span>{{ copy("Order fulfillment") }}</span
        ><ArrowUpRight :size="14" />
      </div>
      <div class="rail-pulse-value">
        <strong
          >{{ orderCount ? Math.round((deliveredCount / orderCount) * 100) : 0
          }}<small>%</small></strong
        ><span>{{ copy("orders delivered") }}</span>
      </div>
      <div class="rail-pulse-track">
        <i
          :style="{
            width: (orderCount ? (deliveredCount / orderCount) * 100 : 0) + '%',
          }"
        ></i>
      </div>
      <p>{{ deliveredCount }} {{ copy("of") }} {{ orderCount }} {{ copy("orders delivered") }}</p>
    </a>
  </nav>
</template>
<style scoped>
.sidebar-navigation {
  display: block !important;
}
.navigation-section + .navigation-section {
  margin-top: 22px;
}
.navigation-caption {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.5625rem;
  letter-spacing: 0.12em;
  font-weight: 700;
  color: #7790ad;
  margin: 0 10px 9px;
}
.navigation-caption::after {
  content: "";
  height: 1px;
  flex: 1;
  background: #ffffff0c;
}
.navigation-item {
  margin-bottom: 3px;
}
.sidebar-navigation .nav-group-trigger,
.sidebar-navigation .nav-direct-link {
  display: flex;
  width: 100%;
  gap: 11px;
  align-items: center;
  height: 41px;
  padding: 0 11px;
  border: 0;
  background: transparent;
  color: #9aabc0;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 8px;
  text-align: left;
  text-decoration: none;
  line-height: 1.4;
  box-shadow: none;
  cursor: pointer;
}
.sidebar-navigation .nav-group-trigger:hover,
.sidebar-navigation .nav-direct-link:hover {
  color: #f0f6ff;
  background: #ffffff0a;
}
.sidebar-navigation .nav-group-trigger.group-active {
  color: #e6f3ff;
  background: #ffffff08;
}
.sidebar-navigation .nav-direct-link.direct-active {
  color: #f4f9ff;
  background: #173959;
  box-shadow: inset 0 0 0 1px #58aaff12;
}
.sidebar-navigation .nav-direct-link.direct-active > svg {
  color: #75bdff;
  filter: drop-shadow(0 0 5px #1976d344);
}
.nav-item-label {
  flex: 1;
}
.sidebar-navigation svg {
  flex-shrink: 0;
  stroke-width: 1.7;
}
.sidebar-navigation .group-chevron {
  margin-left: auto;
  opacity: 0.5;
  transition: transform 0.2s;
}
.group-expanded .group-chevron {
  transform: rotate(90deg);
}
.sidebar-navigation .nav-project-count {
  display: inline-grid;
  place-items: center;
  min-width: 21px;
  height: 19px;
  border-radius: 5px;
  color: #8da4c2;
  background: #ffffff07;
  font-size: 0.5625rem;
  padding: 0 5px;
  margin-left: 0;
}
.nav-submenu {
  position: relative;
  padding: 5px 0 4px 24px;
  margin: 2px 0 3px 18px;
}
.nav-submenu::before {
  content: "";
  position: absolute;
  top: 9px;
  bottom: 10px;
  left: 0;
  width: 2px;
  border-radius: 3px;
  background: linear-gradient(#ffffff10, #ffffff08);
}
.nav-submenu a {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  color: #879ab2;
  font-size: 0.6875rem;
  padding: 7px 9px;
  margin-left: -5px;
  border-radius: 6px;
  text-decoration: none;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}
.nav-submenu a:hover {
  color: #e8f4ff;
  background: #ffffff08;
}
.nav-submenu .submenu-active {
  color: #a6d6ff;
  font-weight: 550;
  background: #1976d31b;
}
.nav-child-tag {
  margin-left: auto;
  color: #6899c8;
  border: 1px solid #2a4761;
  font-size: 0.4375rem;
  border-radius: 4px;
  padding: 2px 4px;
  letter-spacing: 0.06em;
}
.sidebar-navigation a:focus-visible,
.sidebar-navigation button:focus-visible {
  outline: 2px solid #65b4ff;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .sidebar-navigation .group-chevron {
    transition: none;
  }
}
</style>
