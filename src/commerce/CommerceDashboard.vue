<script setup>
import { useI18n } from "vue-i18n";
import { useCopy } from "../useCopy.js";
const copy = useCopy();
const { locale } = useI18n();
import { computed } from "vue";
import { useStorage } from "@vueuse/core";
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Minus,
  ShoppingBag,
  ShoppingCart,
  Wallet,
  Package,
  AlertTriangle,
  Truck,
  CalendarDays,
} from "lucide-vue-next";
import { useCommerce } from "./store.js";
import { demoDate, orderTotal, dateLabel } from "./data.js";
import { money } from "../utils/currency.js";
import WorkspaceChart from "../components/WorkspaceChart.vue";
import ProductArt from "./ProductArt.vue";
import OrderTable from "./OrderTable.vue";
const props = defineProps({
  analytics: Boolean,
  period: Number,
  dark: Boolean,
});
const emit = defineEmits(["navigate", "order"]);
const { state, paid, lowStock, unfulfilled, product } = useCommerce();
const salesGoal = useStorage("hlquery-sales-goal", 12000);
const goalProgress = computed(() => salesGoal.value > 0 ? Math.min(100, (total.value / salesGoal.value) * 100) : 0);
const dayMs = 86400000;
const end = new Date(demoDate + "T12:00:00").getTime();
const within = (order, offset = 0) => {
  const age = Math.round(
    (end - new Date(order.date + "T12:00:00").getTime()) / dayMs,
  );
  return age >= offset && age < offset + props.period;
};
const periodOrders = computed(() => state.orders.filter((o) => within(o)));
const current = computed(() => paid.value.filter((o) => within(o)));
const previous = computed(() =>
  paid.value.filter((o) => within(o, props.period)),
);
const sum = (orders) => orders.reduce((s, o) => s + orderTotal(o), 0);
const units = (orders) =>
  orders.reduce((s, o) => s + o.items.reduce((n, l) => n + l.quantity, 0), 0);
const total = computed(() => sum(current.value));
const stats = computed(() => [
  {
    label: "Total sales",
    value: money(total.value),
    old: sum(previous.value),
    now: total.value,
    icon: Wallet,
    tone: "blue",
    detail: "Paid orders · USD",
  },
  {
    label: "Orders",
    value: periodOrders.value.filter((o) => o.status !== "Cancelled").length,
    old: state.orders.filter(
      (o) => within(o, props.period) && o.status !== "Cancelled",
    ).length,
    now: periodOrders.value.filter((o) => o.status !== "Cancelled").length,
    icon: ShoppingBag,
    tone: "green",
    detail: "Excludes cancelled orders",
  },
  {
    label: "Average order value",
    value: money(current.value.length ? total.value / current.value.length : 0),
    old: previous.value.length
      ? sum(previous.value) / previous.value.length
      : 0,
    now: current.value.length ? total.value / current.value.length : 0,
    icon: ShoppingCart,
    tone: "amber",
    detail: "Across paid orders · USD",
  },
  {
    label: "Items sold",
    value: units(current.value),
    old: units(previous.value),
    now: units(current.value),
    icon: Package,
    tone: "violet",
    detail: "Units in paid orders",
  },
]);
const changeFormatter = computed(() =>
  new Intl.NumberFormat(locale.value, {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  }),
);
const dates = computed(() =>
  Array.from({ length: props.period }, (_, i) =>
    new Date(end - (props.period - 1 - i) * dayMs).toISOString().slice(0, 10),
  ),
);
const labels = computed(() =>
  dates.value.map((d) =>
    new Date(d + "T12:00:00").toLocaleDateString(locale.value, {
      month: "short",
      day: "numeric",
    }),
  ),
);
const datasets = computed(() => [
  {
    label: copy("Sales"),
    data: dates.value.map((d) =>
      sum(current.value.filter((o) => o.date === d)),
    ),
    borderColor: "#1976d3",
    backgroundColor: "#1976d314",
    fill: true,
  },
  {
    label: copy("Previous period"),
    data: dates.value.map((d) => {
      const prior = new Date(
        new Date(d + "T12:00:00").getTime() - props.period * dayMs,
      )
        .toISOString()
        .slice(0, 10);
      return sum(previous.value.filter((o) => o.date === prior));
    }),
    borderColor: "#b4c2d2",
    borderDash: [4, 5],
  },
]);
const bestSellers = computed(() => {
  const map = new Map();
  for (const o of current.value) {
    const subtotal = o.items.reduce((s, l) => s + l.price * l.quantity, 0);
    for (const l of o.items) {
      const entry = map.get(l.productId) || {
        ...product(l.productId),
        id: l.productId,
        name: l.name,
        units: 0,
        revenue: 0,
      };
      entry.units += l.quantity;
      entry.revenue +=
        l.price *
        l.quantity *
        (subtotal ? (subtotal - o.discount) / subtotal : 1);
      map.set(l.productId, entry);
    }
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
});
const channels = computed(() => {
  const map = new Map();
  for (const o of current.value)
    map.set(o.channel, (map.get(o.channel) || 0) + orderTotal(o));
  return [...map].sort((a, b) => b[1] - a[1]);
});
const categorySales = computed(() => {
  const map = new Map();
  for (const p of bestSellers.value)
    map.set(p.category, (map.get(p.category) || 0) + p.revenue);
  return [...map].sort((a, b) => b[1] - a[1]);
});
const startLabel = computed(() => dateLabel(dates.value[0], locale.value));
</script>
<template>
  <div class="c-dashboard-tabs">
    <div>
      <button
        :aria-current="!analytics ? 'page' : undefined"
        @click="emit('navigate', 'Overview')"
      >
        {{ copy("Overview") }}</button
      ><button
        :aria-current="analytics ? 'page' : undefined"
        @click="emit('navigate', 'Analytics')"
      >
        {{ copy("Sales analytics") }} <ArrowUpRight :size="13" />
      </button>
    </div>
    <span aria-live="polite" aria-atomic="true"
      ><CalendarDays :size="14" aria-hidden="true" />{{ startLabel }} –
      {{ dateLabel(demoDate, locale) }}</span
    >
  </div>
  <section v-if="!analytics" class="c-store-banner">
    <div>
      <span class="c-banner-kicker"
        ><span></span> {{ copy("A LITTLE EVERYDAY, A LOT TO LOVE.") }}</span
      >
      <h2>{{ copy("Good things,") }}<br />{{ copy("on their way.") }}</h2>
      <p>
        {{ copy("You have") }} <strong>{{ unfulfilled.length }} {{ copy("paid orders") }}</strong> {{ copy("to get out the door.") }}<br />{{ copy("Let’s give your customers something to look forward to.") }}
      </p>
      <button class="c-banner-button" @click="emit('navigate', 'Fulfillment')">
        {{ copy("View fulfillment queue") }} <ArrowRight :size="15" />
      </button>
    </div>
    <div class="c-banner-products" aria-hidden="true">
      <span class="c-banner-circle"></span
      ><ProductArt
        :product="
          state.products.find((p) => p.art === 'bag') || state.products[0]
        "
      /><ProductArt
        :product="
          state.products.find((p) => p.art === 'mug') || state.products[0]
        "
      /><span class="c-banner-sticker"
        ><Truck :size="17" /><span
          >{{ copy("Carefully packed.") }}<br /><strong>{{ copy("Happily delivered.") }}</strong></span
        ></span
      >
    </div>
    <span class="c-banner-label">{{ copy("CURATED ESSENTIALS / COLLECTION 2026") }}</span>
  </section>
  <section class="c-metric-grid" :aria-label="copy(&quot;Store metrics&quot;)">
    <article v-for="stat in stats" :key="stat.label" class="card c-metric">
      <div class="c-metric-heading">
        <span>{{ copy(stat.label) }}</span
        ><span class="c-metric-icon" :class="stat.tone"
          ><component :is="stat.icon" :size="17"
        /></span>
      </div>
      <strong>{{ stat.value }}</strong>
      <div class="c-metric-comparison">
        <span v-if="stat.old" :class="{ positive: stat.now > stat.old, negative: stat.now < stat.old }">
          <component
            :is="stat.now === stat.old ? Minus : stat.now > stat.old ? ArrowUpRight : ArrowDownRight"
            :size="13"
            aria-hidden="true"
          />{{ changeFormatter.format((stat.now - stat.old) / stat.old) }}
        </span>
        <span v-else>{{ copy("No previous data") }}</span>
        <small>{{ copy(stat.old ? "vs. previous period" : stat.detail) }}</small>
      </div>
    </article>
  </section>
  <section v-if="!analytics" class="card c-goal-card" :aria-label="copy(&quot;Sales goal&quot;)">
    <div class="c-goal-copy">
      <span class="panel-kicker">{{ copy("AIM A LITTLE HIGHER") }}</span>
      <h2>{{ copy("Your sales goal") }}</h2>
      <p><strong>{{ money(total) }}</strong> {{ copy("of") }} {{ money(salesGoal) }} {{ copy("earned in this period") }}</p>
    </div>
    <div class="c-goal-progress-wrap">
      <div class="c-goal-progress" role="progressbar" :aria-valuenow="Math.round(goalProgress)" aria-valuemin="0" aria-valuemax="100" :aria-label="copy('Sales goal')">
        <i :style="{ width: goalProgress + '%' }"></i>
      </div>
      <span>{{ Math.round(goalProgress) }}<small>%</small></span>
    </div>
    <label class="c-goal-target">{{ copy("Target") }} <span>$</span><input v-model.number="salesGoal" type="number" min="1" step="500" :aria-label="copy(&quot;Sales goal target in USD&quot;)" /></label>
  </section>
  <div class="c-dashboard-grid">
    <section class="card c-sales-card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("THE BIG PICTURE") }}</span>
          <h2>{{ copy("Sales overview") }}</h2>
          <p>{{ copy("Paid order revenue over the selected period.") }}</p>
        </div>
        <span class="c-currency-label">USD</span>
      </header>
      <div class="c-sales-total">
        <strong>{{ money(total) }}</strong
        ><span>{{ current.length }} {{ copy("paid orders") }}</span>
      </div>
      <WorkspaceChart
        :labels="labels"
        :datasets="datasets"
        :dark="dark"
        currency
        :height="260"
        :label="copy(&quot;Daily sales and previous period, in USD&quot;)"
      />
    </section>
    <section class="card c-channel-card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("WHERE THEY FIND YOU") }}</span>
          <h2>{{ copy("Sales by channel") }}</h2>
        </div>
        <ShoppingBag :size="18" />
      </header>
      <div class="c-channel-total">
        <strong>{{ money(total) }}</strong
        ><span>{{ copy("across") }} {{ channels.length }} {{ copy("channels") }}</span>
      </div>
      <div class="c-channel-bar" aria-hidden="true">
        <span
          v-for="([name, value], i) in channels"
          :key="name"
          :style="{
            width: (total ? (value / total) * 100 : 0) + '%',
            background: ['#1976d3', '#72afe7', '#c4ddf3'][i % 3],
          }"
        ></span>
      </div>
      <div
        v-for="([name, value], i) in channels"
        :key="name"
        class="c-channel-row"
      >
        <span
          class="c-channel-dot"
          :style="{ background: ['#1976d3', '#72afe7', '#c4ddf3'][i % 3] }"
        ></span
        ><span>{{ copy(name) }}</span
        ><strong>{{ money(value) }}</strong
        ><small>{{ total ? Math.round((value / total) * 100) : 0 }}%</small>
      </div>
      <p v-if="!channels.length" class="c-empty-note">
        {{ copy("No paid orders in this period.") }}
      </p>
      <div class="c-channel-note">
        <span>{{ copy("One store. Every opportunity.") }}</span>
        <p>{{ copy("Channel totals update as new orders are paid.") }}</p>
      </div>
    </section>
  </div>
  <div class="c-dashboard-grid c-lower-grid">
    <section class="card c-best-sellers">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("CUSTOMER FAVORITES") }}</span>
          <h2>{{ copy("Best-selling products") }}</h2>
        </div>
        <button class="c-text-button" @click="emit('navigate', 'Products')">
          {{ copy("View products") }} <ArrowUpRight :size="14" />
        </button>
      </header>
      <div class="c-table-scroll">
        <table class="c-table">
          <thead>
            <tr>
              <th>{{ copy("Product") }}</th>
              <th class="c-number">{{ copy("Sold") }}</th>
              <th class="c-number">{{ copy("Sales (USD)") }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in bestSellers.slice(0, 5)" :key="p.id">
              <td>
                <button
                  class="c-product-cell"
                  @click="emit('navigate', 'Products')"
                >
                  <ProductArt :product="p" /><span
                    ><strong>{{ p.name }}</strong
                    ><small>{{ copy(p.category) }}</small></span
                  >
                </button>
              </td>
              <td class="c-number">
                {{ p.units }} <span class="muted">{{ copy("units") }}</span>
              </td>
              <td class="c-number c-amount">{{ money(p.revenue) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!bestSellers.length" class="c-empty">
        <Package :size="26" />
        <p>{{ copy("No product sales in this period.") }}</p>
      </div>
    </section>
    <section v-if="!analytics" class="card c-stock-card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("A HEADS-UP") }}</span>
          <h2>{{ copy("Inventory alerts") }}</h2>
        </div>
        <span class="c-alert-icon"><AlertTriangle :size="18" /></span>
      </header>
      <p>{{ lowStock.length }} {{ copy("active products could use a top-up.") }}</p>
      <div v-for="p in lowStock.slice(0, 4)" :key="p.id" class="c-stock-alert">
        <ProductArt :product="p" />
        <div>
          <strong>{{ p.name }}</strong
          ><small>{{ p.sku }}</small>
        </div>
        <span
          class="c-status"
          :class="p.stock === 0 ? 'cancelled' : 'pending'"
          >{{ p.stock === 0 ? copy("Out of stock") : p.stock + " " + copy("left") }}</span
        >
      </div>
      <button class="c-stock-button" @click="emit('navigate', 'Inventory')">
        {{ copy("Manage inventory") }} <ArrowRight :size="14" />
      </button>
    </section>
    <section v-else class="card c-category-card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("THE RIGHT MIX") }}</span>
          <h2>{{ copy("Sales by category") }}</h2>
        </div>
      </header>
      <div
        v-for="[name, value] in categorySales"
        :key="name"
        class="c-category-row"
      >
        <div>
          <span>{{ copy(name) }}</span
          ><strong>{{ money(value) }}</strong>
        </div>
        <div class="c-progress">
          <i :style="{ width: (total ? (value / total) * 100 : 0) + '%' }"></i>
        </div>
        <small
          >{{ total ? ((value / total) * 100).toFixed(1) : 0 }}{{ copy("% of sales") }}</small
        >
      </div>
      <p class="c-empty-note">
        {{ copy("Product sales include discounts. Shipping is excluded.") }}
      </p>
    </section>
  </div>
  <section class="card c-recent-orders">
    <header class="c-panel-heading">
      <div>
        <span class="panel-kicker">{{ copy("FRESH FROM CHECKOUT") }}</span>
        <h2>{{ copy(analytics ? "Orders in this period" : "Recent orders") }}</h2>
        <p>{{ copy("Real people. Good choices. The next step is yours.") }}</p>
      </div>
      <button class="c-text-button" @click="emit('navigate', 'Orders')">
        {{ copy("View all orders") }} <ArrowUpRight :size="14" />
      </button>
    </header>
    <OrderTable
      :orders="periodOrders.slice(0, analytics ? 12 : 5)"
      @order="emit('order', $event)"
    />
  </section>
</template>
