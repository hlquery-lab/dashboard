<script setup>
import { useI18n } from "vue-i18n";
import { useCopy } from "../useCopy.js";
const copy = useCopy();
const { locale } = useI18n();
import { computed, ref } from "vue";
import {
  Wallet,
  Clock3,
  RotateCcw,
  Download,
  Search,
  Receipt,
  ArrowUpRight,
} from "lucide-vue-next";
import { useCommerce } from "./store.js";
import { money } from "../utils/currency.js";
import { orderTotal, dateLabel, downloadInvoice, exportCsv } from "./data.js";
const props = defineProps({ page: String });
const emit = defineEmits(["order", "notify"]);
const { state, customer, paid } = useCommerce();
const query = ref(""),
  filter = ref("All payments");
const total = (type) =>
  state.orders
    .filter(
      (o) =>
        o.payment === type && (type !== "Pending" || o.status !== "Cancelled"),
    )
    .reduce((s, o) => s + orderTotal(o), 0);
const filtered = computed(() =>
  state.orders.filter(
    (o) =>
      (filter.value === "All payments" || o.payment === filter.value) &&
      `${o.id} ${customer(o.customerId)?.name}`
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
  ),
);
function download() {
  exportCsv(`hlquery-${props.page.toLowerCase()}.csv`, [
    ["Order", "Date", "Customer", "Amount USD", "Payment", "Channel"],
    ...filtered.value.map((o) => [
      o.id,
      o.date,
      customer(o.customerId)?.name,
      orderTotal(o).toFixed(2),
      o.payment,
      o.channel,
    ]),
  ]);
  emit("notify", copy("Financial report exported in USD"));
}
defineExpose({ exportReport: download });
</script>
<template>
  <section class="c-finance-metrics">
    <article
      v-for="[label, value, icon, tone] in [
        ['Payments received', total('Paid'), Wallet, 'blue'],
        ['Awaiting payment', total('Pending'), Clock3, 'amber'],
        ['Refunded', total('Refunded'), RotateCcw, 'green'],
      ]"
      :key="label"
      class="card"
    >
      <span class="c-metric-icon" :class="tone"
        ><component :is="icon" :size="21"
      /></span>
      <p>{{ copy(label) }}</p>
      <strong>{{ money(value) }}</strong
      ><small>{{ copy("USD · Sample order data") }}</small>
    </article>
  </section>
  <section class="card">
    <header class="c-panel-heading">
      <div>
        <span class="panel-kicker">{{
          copy(page === "Invoices" ? "YOUR PAPER TRAIL" : "FOLLOW THE MONEY")
        }}</span>
        <h2>
          {{ copy(page === "Invoices" ? "Order invoices" : "Payment activity") }}
        </h2>
        <p>
          {{
            copy(page === "Invoices"
              ? "Download an itemized sample invoice for any order."
              : "Review payment status and open an order to update it.")
          }}
        </p>
      </div>
      <button class="button" @click="download">
        <Download :size="15" />{{ copy("Export CSV") }}
      </button>
    </header>
    <div class="c-table-toolbar">
      <label class="c-search"
        ><Search :size="16" /><input
          v-model="query"
          type="search"
          :aria-label="copy(page === 'Invoices' ? 'Search invoices' : 'Search payments')"
          :placeholder="copy(&quot;Search by order or customer…&quot;)" /></label
      ><select v-model="filter" class="c-select" :aria-label="copy(&quot;Filter payments&quot;)">
        <option value="All payments">{{ copy("All payments") }}</option>
        <option value="Paid">{{ copy("Paid") }}</option>
        <option value="Pending">{{ copy("Pending") }}</option>
        <option value="Refunded">{{ copy("Refunded") }}</option>
        <option value="Voided">{{ copy("Voided") }}</option>
      </select>
    </div>
    <div class="c-table-scroll">
      <table class="c-table">
        <thead>
          <tr>
            <th>{{ copy("Order / invoice") }}</th>
            <th>{{ copy("Customer") }}</th>
            <th>{{ copy("Date") }}</th>
            <th>{{ copy("Payment") }}</th>
            <th class="c-number">{{ copy("Amount (USD)") }}</th>
            <th>{{ copy("Action") }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in filtered" :key="o.id">
            <td>
              <button class="c-order-link" @click="emit('order', o)">
                {{ o.id }}</button
              ><small>{{ copy(o.channel) }}</small>
            </td>
            <td>{{ customer(o.customerId)?.name }}</td>
            <td>{{ dateLabel(o.date, locale) }}</td>
            <td>
              <span class="c-status" :class="o.payment.toLowerCase()"
                ><i></i>{{ copy(o.payment) }}</span
              >
            </td>
            <td class="c-number c-amount">{{ money(orderTotal(o)) }}</td>
            <td>
              <button
                v-if="page === 'Invoices'"
                class="c-text-button"
                :aria-label="`${copy('Download invoice')} ${o.id}`"
                @click="downloadInvoice(o, customer(o.customerId))"
              >
                <Download :size="15" />{{ copy("Download") }}</button
              ><button
                v-else
                class="c-text-button"
                :aria-label="`${copy('View payment')} ${o.id}`"
                @click="emit('order', o)"
              >
                {{ copy("Details") }} <ArrowUpRight :size="14" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="!filtered.length" class="c-empty">
      <Receipt :size="28" />
      <h3>{{ copy("No records found") }}</h3>
      <p>{{ copy("Try a different search or payment status.") }}</p>
    </div>
    <div class="c-catalog-footer">
      <span>{{ filtered.length }} {{ copy("records") }}</span
      ><span>{{ copy("Demo data. No payment processing, payouts, or tax invoices.") }}</span>
    </div>
  </section>
</template>
