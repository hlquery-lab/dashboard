<script setup>
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { computed, ref, watch, nextTick } from "vue";
import {
  Search,
  ArrowUpRight,
  CornerDownLeft,
  ShoppingBag,
  X,
  Command,
} from "lucide-vue-next";
import { navigationPages } from "../data/navigation.js";
const props = defineProps({ modelValue: Boolean, orders: Array });
const emit = defineEmits(["update:modelValue", "navigate", "order"]);
const query = ref(""),
  input = ref(null),
  resultsRef = ref(null);
const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const results = computed(() => {
  const term = normalize(query.value.trim());
  const pages = navigationPages
    .filter((p) =>
      normalize(`${p.label} ${p.page} ${p.description || ""} ${copy(p.label)} ${copy(p.description || "")}`).includes(term),
    )
    .map((p) => ({ ...p, kind: "Page" }));
  const orders = term
    ? props.orders
        .filter((p) => `${p.id} ${p.customerName}`.toLowerCase().includes(term))
        .slice(0, 5)
        .map((p) => ({
          label: p.id,
          description: p.customerName,
          order: p,
          icon: ShoppingBag,
          kind: "Order",
        }))
    : [];
  const rank = (item) => {
    const label = normalize(copy(item.label));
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
    :aria-label="copy(&quot;Store search&quot;)"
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
          :aria-label="copy(&quot;Search pages and orders&quot;)"
          :placeholder="copy(&quot;Where would you like to go?&quot;)"
          @keydown.down="focusFirst"
          @keydown.enter.prevent="results[0] && pick(results[0])"
        /><button
          :aria-label="copy(&quot;Close search&quot;)"
          @click="emit('update:modelValue', false)"
        >
          <X :size="18" />
        </button>
      </div>
      <div class="command-section-label">
        {{ copy(query ? "SEARCH RESULTS" : "JUMP TO A PAGE")
        }}<span>{{ results.length }} {{ copy("results") }}</span>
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
            ><strong>{{ item.order ? item.label : copy(item.label) }}</strong
            ><small>{{ item.order ? item.description : copy(item.description) }}</small></span
          ><em>{{ copy(item.kind) }}</em
          ><CornerDownLeft v-if="i === 0" :size="14" /><ArrowUpRight
            v-else
            :size="14"
          />
        </button>
        <div v-if="!results.length" class="command-empty">
          <Search :size="24" /><strong>{{ copy("No matches yet.") }}</strong>
          <p>{{ copy("Try a page name, order, or customer.") }}</p>
        </div>
      </div>
      <div class="command-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> {{ copy("to navigate") }}</span
        ><span><kbd>↵</kbd> {{ copy("to open") }}</span><span><kbd>esc</kbd> {{ copy("to close") }}</span
        ><Command :size="13" /></div></v-card
  ></v-dialog>
</template>
