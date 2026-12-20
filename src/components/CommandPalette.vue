<script setup>
import { useI18n } from "vue-i18n";
import { computed, ref, watch, nextTick } from "vue";
import {
  Search,
  ArrowUpRight,
  CornerDownLeft,
  ShoppingBag,
  X,
  Command,
} from "lucide-vue-next";
import { navigationPages, navigationLabelKey } from "../data/navigation.js";
const { t } = useI18n();
const props = defineProps({ modelValue: Boolean, orders: Array });
const emit = defineEmits(["update:modelValue", "navigate", "order"]);
const query = ref(""),
  input = ref(null),
  resultsRef = ref(null);
const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const pageResults = computed(() =>
  navigationPages.map((item) => {
    const label = t(navigationLabelKey(item));
    const description = t(`summary.${item.page}`);
    const english = t(`summary.${item.page}`, {}, { locale: "en" });
    return {
      ...item,
      label,
      description,
      keywords: normalize(`${item.page} ${label} ${description} ${english}`),
    };
  }),
);
const results = computed(() => {
  const term = normalize(query.value.trim());
  const pages = pageResults.value.filter((item) => item.keywords.includes(term));
  const orders = term
    ? props.orders
        .filter((p) => `${p.id} ${p.customerName}`.toLowerCase().includes(term))
        .slice(0, 5)
        .map((p) => ({
          label: p.id,
          description: p.customerName,
          order: p,
          icon: ShoppingBag,
        }))
    : [];
  const rank = (item) => {
    const label = normalize(item.label);
    if (label === term || item.page?.toLowerCase() === term) return 0;
    if (label.startsWith(term)) return 1;
    if (label.split(/\s+/).some((word) => word.startsWith(term))) return 2;
    if (label.includes(term)) return 3;
    return 4;
  };
  return [...pages, ...orders].sort((a, b) => rank(a) - rank(b)).slice(0, 12);
});
watch(
  () => props.modelValue,
  async (value) => {
    if (value) {
      query.value = "";
      await nextTick();
      input.value?.focus();
    }
  },
);
function pick(item) {
  emit("update:modelValue", false);
  if (item.order) emit("order", item.order);
  else emit("navigate", item.page);
}
function focusFirst(event) {
  event.preventDefault();
  resultsRef.value?.querySelector("button")?.focus();
}
function moveFocus(event) {
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  const buttons = [...resultsRef.value.querySelectorAll("button")];
  const at = buttons.indexOf(document.activeElement);
  buttons[
    (at + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
      buttons.length
  ]?.focus();
}
</script>
<template>
  <v-dialog
    :aria-label="t('command.title')"
    :model-value="modelValue"
    max-width="620"
    content-class="command-dialog"
    @update:model-value="emit('update:modelValue', $event)"
    @after-enter="input?.focus()"
    ><v-card class="command-card"
      ><div class="command-search">
        <Search :size="21" /><input
          ref="input"
          v-model="query"
          :aria-label="t('command.search')"
          :placeholder="t('command.placeholder')"
          @keydown.down="focusFirst"
          @keydown.enter.prevent="results[0] && pick(results[0])"
        /><button
          :aria-label="t('command.close')"
          @click="emit('update:modelValue', false)"
        >
          <X :size="18" />
        </button>
      </div>
      <div class="command-section-label">
        {{ t(query ? 'command.heading' : 'command.jump')
        }}<span>{{ results.length }} {{ t('command.results') }}</span>
      </div>
      <div ref="resultsRef" class="command-results" @keydown="moveFocus">
        <button
          v-for="(item, i) in results"
          :key="item.order?.id || item.page"
          @click="pick(item)"
        >
          <span class="command-result-icon"
            ><component :is="item.icon" :size="18" /></span
          ><span
            ><strong>{{ item.label }}</strong
            ><small>{{ item.description }}</small></span
          ><em>{{ t(item.order ? 'command.order' : 'command.page') }}</em
          ><CornerDownLeft v-if="i === 0" :size="14" /><ArrowUpRight
            v-else
            :size="14"
          />
        </button>
        <div v-if="!results.length" class="command-empty">
          <Search :size="24" /><strong>{{ t('command.empty') }}</strong>
          <p>{{ t('command.hint') }}</p>
        </div>
      </div>
      <div class="command-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> {{ t('command.navigate') }}</span
        ><span><kbd>↵</kbd> {{ t('command.open') }}</span><span><kbd>esc</kbd> {{ t('command.dismiss') }}</span
        ><Command :size="13" /></div></v-card
  ></v-dialog>
</template>
