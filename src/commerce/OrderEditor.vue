<script setup>
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { computed, nextTick, reactive, ref } from "vue";
import { ArrowLeft, Plus, Trash2, ShoppingBag, Package, Users, Wallet } from "lucide-vue-next";
import { useCommerce } from "./store.js";
import { money } from "../utils/currency.js";

const emit = defineEmits(["cancel", "created"]);
const { state, product, createOrder } = useCommerce();
const available = computed(() => state.products.filter(p => p.status === "Active" && p.stock > 0));
const form = reactive({
  customerId: "",
  items: available.value.length ? [{ productId: available.value[0].id, quantity: 1 }] : [],
  payment: "Paid",
  discountCode: "",
  note: "",
});
const error = ref("");
const errorMessage = ref(null);
const submitting = ref(false);
const subtotal = computed(() => form.items.reduce((sum, line) => sum + (product(line.productId)?.price || 0) * Number(line.quantity || 0), 0));
const discount = computed(() => state.discounts.find(d => d.code === form.discountCode.trim().toUpperCase() && d.active && subtotal.value >= d.minimum));
const discountAmount = computed(() => discount.value ? Math.round(subtotal.value * discount.value.percent) / 100 : 0);
function add() {
  const next = available.value.find(p => !form.items.some(line => line.productId === p.id));
  if (next) form.items.push({ productId: next.id, quantity: 1 });
}
async function submit() {
  if (submitting.value) return;
  submitting.value = true;
  error.value = "";
  try {
    const order = createOrder(form);
    emit("created", order);
  } catch (e) {
    error.value = e.message;
    submitting.value = false;
    await nextTick();
    errorMessage.value?.focus();
  }
}
</script>

<template>
  <section class="c-order-create">
    <button type="button" class="text-button c-create-back" @click="emit('cancel')"><ArrowLeft :size="16" /> {{ copy("Back to orders") }}</button>
    <form class="c-create-layout" :aria-label="copy(&quot;Create order&quot;)" @submit.prevent="submit">
      <div class="c-create-main">
        <section class="card c-create-panel" aria-labelledby="create-customer-title">
          <header class="c-panel-heading"><span class="c-summary-icon"><Users :size="19" /></span><div><h2 id="create-customer-title">{{ copy("Customer details") }}</h2><p>{{ copy("Choose who this order is for.") }}</p></div></header>
          <div class="c-create-panel-body">
            <label class="c-field">{{ copy("Customer") }}<select v-model="form.customerId" :aria-label="copy(&quot;Customer&quot;)" required>
              <option value="" disabled>{{ copy("Select a customer") }}</option>
              <option v-for="customer in state.customers" :key="customer.id" :value="customer.id">{{ customer.name }} · {{ customer.email }}</option>
            </select></label>
          </div>
        </section>

        <section class="card c-create-panel" aria-labelledby="create-items-title">
          <header class="c-panel-heading"><span class="c-summary-icon"><Package :size="19" /></span><div><h2 id="create-items-title">{{ copy("Order items") }}</h2><p>{{ copy("Add products and review available stock.") }}</p></div>
            <button type="button" class="button c-create-add" :disabled="form.items.length >= available.length" @click="add"><Plus :size="15" /> {{ copy("Add item") }}</button>
          </header>
          <div class="c-create-panel-body">
            <div v-for="(line, i) in form.items" :key="i" class="c-order-item-editor">
              <label class="c-field">{{ copy("Product") }}<select v-model="line.productId" :aria-label="copy(&quot;Product&quot;)" required @change="line.quantity = 1">
                <option v-for="item in available" :key="item.id" :value="item.id" :disabled="form.items.some((other, n) => n !== i && other.productId === item.id)">{{ item.name }} · {{ money(item.price) }}</option>
              </select></label>
              <label class="c-field c-quantity">{{ copy("Qty") }}<input v-model.number="line.quantity" type="number" min="1" step="1" :max="product(line.productId)?.stock" required /></label>
              <strong>{{ money((product(line.productId)?.price || 0) * (line.quantity || 0)) }}</strong>
              <button type="button" class="c-icon-button c-danger" :aria-label="`${copy('Remove item')} ${i + 1}`" @click="form.items.splice(i, 1)"><Trash2 :size="16" /></button>
              <small>{{ product(line.productId)?.stock }} {{ copy("units available") }}</small>
            </div>
            <p v-if="!available.length" class="c-form-error">{{ copy("No products are available. Publish a product and restock it first.") }}</p>
            <p v-else-if="!form.items.length" class="c-empty-note">{{ copy("Add at least one product to create an order.") }}</p>
          </div>
        </section>

        <section class="card c-create-panel" aria-labelledby="create-note-title">
          <header class="c-panel-heading"><div><h2 id="create-note-title">{{ copy("Order note") }}</h2><p>{{ copy("A little context for your team. Optional.") }}</p></div></header>
          <div class="c-create-panel-body"><label class="c-field">{{ copy("Order note") }} <span class="muted">{{ copy("(optional)") }}</span><textarea v-model="form.note" rows="3" maxlength="500" :placeholder="copy(&quot;Delivery instructions or a note for your team&quot;)"></textarea></label></div>
        </section>
      </div>

      <aside class="card c-create-summary" aria-labelledby="create-summary-title">
        <header class="c-panel-heading"><span class="c-summary-icon"><Wallet :size="19" /></span><div><h2 id="create-summary-title">{{ copy("Order summary") }}</h2><p>{{ copy("Review everything before creating.") }}</p></div></header>
        <div class="c-create-panel-body">
          <label class="c-field">{{ copy("Payment status") }}<select v-model="form.payment" :aria-label="copy(&quot;Payment status&quot;)"><option value="Paid">{{ copy("Paid") }}</option><option value="Pending">{{ copy("Pending") }}</option></select></label>
          <label class="c-field">{{ copy("Discount code") }}<input v-model="form.discountCode" :placeholder="copy(&quot;e.g. WELCOME10&quot;)" maxlength="24" /></label>
          <dl class="c-order-totals" aria-live="polite">
            <div><dt>{{ copy("Subtotal") }}</dt><dd>{{ money(subtotal) }}</dd></div>
            <div><dt>{{ copy("Discount") }}</dt><dd>−{{ money(discountAmount) }}</dd></div>
            <div><dt>{{ copy("Shipping") }}</dt><dd>{{ copy("Free") }}</dd></div>
            <div class="c-total-row"><dt>{{ copy("Total (USD)") }}</dt><dd>{{ money(subtotal - discountAmount) }}</dd></div>
          </dl>
          <p class="c-demo-note">{{ copy("Sample order only. Stock is reserved when you create the order. No card is charged.") }}</p>
          <p v-if="error" ref="errorMessage" class="c-form-error" tabindex="-1" role="alert">{{ copy(error) }}</p>
        </div>
        <footer class="c-create-actions">
          <button type="submit" class="button primary" :disabled="!form.items.length || submitting"><ShoppingBag :size="16" />{{ copy(submitting ? 'Creating order…' : 'Create order') }}</button>
          <button type="button" class="button" @click="emit('cancel')">{{ copy("Cancel") }}</button>
        </footer>
      </aside>
    </form>
  </section>
</template>

<style scoped>
.c-create-back { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 22px; }
.c-create-layout { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(290px, 1fr); gap: 24px; align-items: start; }
.c-create-main { display: grid; gap: 24px; min-width: 0; }
.c-create-panel .c-panel-heading, .c-create-summary .c-panel-heading { justify-content: flex-start; gap: 13px; padding: 22px 24px; border-bottom: 1px solid var(--line); }
.c-create-panel .c-panel-heading > div, .c-create-summary .c-panel-heading > div { min-width: 0; }
.c-create-panel-body { padding: 24px; }
.c-create-panel .c-field { margin-bottom: 0; }
.c-create-add { margin-left: auto; flex-shrink: 0; }
.c-create-summary { position: sticky; top: 100px; }
.c-create-summary .c-order-totals { width: 100%; margin: 24px 0 0; }
.c-create-summary .c-demo-note { margin-top: 20px; }
.c-create-summary .c-form-error { margin-top: 18px; }
.c-create-actions { display: grid; gap: 10px; padding: 20px 24px 24px; border-top: 1px solid var(--line); background: var(--surface-tint); }
.c-create-panel .c-order-item-editor:last-child { margin-bottom: 0; }
.c-create-panel-body .c-field > :is(input, select, textarea) { border-radius: 10px; border-color: var(--control-line); }
.c-create-panel-body .c-field > :is(input, select, textarea):focus { outline: none; border-color: var(--primary); box-shadow: var(--focus-ring); }
@media (max-width: 1100px) {
  .c-create-layout { grid-template-columns: minmax(0, 1fr); }
  .c-create-summary { position: static; }
}
@media (max-width: 600px) {
  .c-create-layout, .c-create-main { gap: 16px; }
  .c-create-panel .c-panel-heading, .c-create-summary .c-panel-heading { padding: 18px; flex-wrap: wrap; }
  .c-create-panel-body { padding: 18px; }
  .c-create-actions { padding: 18px; }
  .c-create-add { margin-left: 0; }
  .c-create-panel .c-order-item-editor { grid-template-columns: minmax(0, 1fr) 60px 28px; gap: 10px; }
  .c-create-panel .c-order-item-editor > .c-field:first-child { grid-column: 1/-1; grid-row: 1; }
  .c-create-panel .c-order-item-editor > .c-quantity { grid-column: 1; grid-row: 2; max-width: 80px; }
  .c-create-panel .c-order-item-editor > strong { grid-column: 2; grid-row: 2; margin-top: 22px; text-align: right; }
  .c-create-panel .c-order-item-editor > button { grid-column: 3; grid-row: 2; }
  .c-create-panel .c-order-item-editor > small { grid-column: 1/-1; grid-row: 3; }
}
</style>
