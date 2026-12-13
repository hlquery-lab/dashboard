<script setup>
import { useI18n } from "vue-i18n";
import { dateLabel } from "../commerce/data.js";
import { useCopy } from "../useCopy.js";
const copy = useCopy();
const { locale } = useI18n();
import { computed, reactive, ref } from "vue";
import { useStorage } from "@vueuse/core";
import { KeyRound, Copy, Eye, EyeOff, Search, ShieldCheck, Webhook, X, Plus, BookOpen, Download } from "lucide-vue-next";

const emit = defineEmits(["notify"]);
const keys = useStorage("hlquery-demo-api-keys", [
  { id: "store", name: "Storefront integration", token: "demo_hlq_storefront_84c9e2a7", permission: "Read only", active: true, revoked: false, created: "2026-11-18" },
  { id: "reports", name: "Analytics reporting", token: "demo_hlq_analytics_a2b8d4f1", permission: "Read only", active: true, revoked: false, created: "2026-11-15" },
  { id: "sandbox", name: "Development sandbox", token: "demo_hlq_sandbox_7f3c9e12", permission: "Read and write", active: false, revoked: false, created: "2026-11-12" },
]);
const savedWebhook = useStorage("hlquery-demo-webhook", { url: "", name: "", event: "order.created", enabled: false });
const webhook = reactive({ ...savedWebhook.value });
const query = ref("");
const status = ref("All statuses");
const revealed = ref([]);
const editing = ref(false);
const revoking = ref(null);
const form = reactive({ name: "", permission: "Read only" });
const filtered = computed(() => keys.value.filter((key) =>
  [key.name, copy(key.name)].some((name) => name.toLowerCase().includes(query.value.trim().toLowerCase())) &&
  (status.value === "All statuses" || keyStatus(key) === status.value),
));
const activeCount = computed(() => keys.value.filter((key) => key.active && !key.revoked).length);
const keyStatus = (key) => key.revoked ? "Revoked" : key.active ? "Active" : "Paused";
const masked = (key) => `demo_hlq_${"•".repeat(12)}${key.token.slice(-4)}`;
function create() {
  Object.assign(form, { name: "", permission: "Read only" });
  editing.value = true;
}
function submit() {
  const name = form.name.trim();
  if (!name) return;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const suffix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  keys.value.push({ id: crypto.randomUUID(), name, token: `demo_hlq_${suffix}`, permission: form.permission, active: true, revoked: false, created: new Date().toISOString().slice(0, 10) });
  query.value = "";
  status.value = "All statuses";
  editing.value = false;
  emit("notify", "Demo API key created");
}
async function copyToken(key) {
  try {
    await navigator.clipboard.writeText(key.token);
    emit("notify", "Demo API key copied");
  } catch {
    if (!revealed.value.includes(key.id)) revealed.value.push(key.id);
    emit("notify", "Clipboard unavailable. Select and copy the revealed key.");
  }
}
function toggle(key) {
  if (key.revoked) return;
  key.active = !key.active;
  emit("notify", key.active ? "Demo API key activated" : "Demo API key paused");
}
function revoke() {
  revoking.value.active = false;
  revoking.value.revoked = true;
  revealed.value = revealed.value.filter((id) => id !== revoking.value.id);
  revoking.value = null;
  emit("notify", "Demo API key revoked");
}
function saveWebhook() {
  savedWebhook.value = { ...webhook, url: webhook.url.trim(), name: webhook.name.trim() };
  emit("notify", "Webhook settings saved. Demo only; no events are sent.");
}
function exportCsv() {
  const safeCell = (value) => {
    const text = String(value ?? "");
    const safeText = /^[=+@\-\t\r]/.test(text) ? `'${text}` : text;
    return `"${safeText.replaceAll('"', '""')}"`;
  };
  const rows = [
    ["Name", "API key (masked)", "Permission", "Created", "Status"],
    ...filtered.value.map((key) => [key.name, masked(key), key.permission, key.created, keyStatus(key)]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(safeCell).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `api-keys-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  emit("notify", `Exported ${filtered.value.length} API keys with tokens masked`);
}
defineExpose({ create });
</script>

<template>
  <div class="api-page">
    <section class="api-intro card">
      <span class="api-intro-icon"><KeyRound :size="28" /></span>
      <div><span class="panel-kicker">{{ copy("CONNECTED TO YOUR WORKFLOW") }}</span><h2>{{ copy("A key for every connection.") }}</h2><p>{{ copy("Manage access for your storefront, reports, and integrations.") }}</p></div>
      <div class="api-active-count"><strong>{{ activeCount }}</strong><span>{{ copy("active demo keys") }}</span></div>
    </section>
    <p class="api-demo-note"><ShieldCheck :size="18" />{{ copy("Demo keys and settings are stored in this browser. They do not grant API access or send webhook events.") }}</p>

    <section class="card" :aria-label="copy(&quot;Project API keys&quot;)">
      <header class="c-panel-heading"><div><span class="panel-kicker">{{ copy("ACCESS MANAGEMENT") }}</span><h2>{{ copy("Project API keys") }}</h2><p>{{ copy("Keep each integration separate with its own key and permissions.") }}</p></div><button class="button" @click="create"><Plus :size="16" />{{ copy("Create API key") }}</button></header>
      <div class="c-table-toolbar">
        <label class="c-search"><Search :size="16" /><input v-model="query" :aria-label="copy(&quot;Search API keys&quot;)" type="search" :placeholder="copy(&quot;Search by key name…&quot;)" /></label>
        <select v-model="status" class="c-select" :aria-label="copy(&quot;Filter API keys&quot;)"><option value="All statuses">{{ copy("All statuses") }}</option><option value="Active">{{ copy("Active") }}</option><option value="Paused">{{ copy("Paused") }}</option><option value="Revoked">{{ copy("Revoked") }}</option></select>
        <button class="button api-export-button" type="button" :disabled="!filtered.length" @click="exportCsv"><Download :size="16" />{{ copy("Export CSV") }}</button>
      </div>
      <div class="c-table-scroll"><table class="c-table api-table"><thead><tr><th>{{ copy("Name") }}</th><th>{{ copy("API key") }}</th><th>{{ copy("Permissions") }}</th><th>{{ copy("Created") }}</th><th>{{ copy("Status") }}</th><th>{{ copy("Actions") }}</th></tr></thead>
        <tbody><tr v-for="key in filtered" :key="key.id">
          <td><strong>{{ copy(key.name) }}</strong></td>
          <td><div class="api-token"><code>{{ revealed.includes(key.id) && !key.revoked ? key.token : masked(key) }}</code><template v-if="!key.revoked"><button class="c-icon-button" :aria-label="`${copy(revealed.includes(key.id) ? 'Hide key' : 'Reveal key')} ${copy(key.name)}`" @click="revealed.includes(key.id) ? revealed = revealed.filter((id) => id !== key.id) : revealed.push(key.id)"><component :is="revealed.includes(key.id) ? EyeOff : Eye" :size="16" /></button><button class="c-icon-button" :aria-label="`${copy('Copy key')} ${copy(key.name)}`" @click="copyToken(key)"><Copy :size="16" /></button></template></div></td>
          <td>{{ copy(key.permission) }}</td><td>{{ dateLabel(key.created, locale) }}</td>
          <td><span class="c-status" :class="key.revoked ? 'refunded' : key.active ? 'paid' : 'draft'">{{ copy(keyStatus(key)) }}</span></td>
          <td><div v-if="!key.revoked" class="api-row-actions"><button class="c-text-button" :aria-label="`${copy(key.active ? 'Pause' : 'Activate')} ${copy(key.name)}`" @click="toggle(key)">{{ copy(key.active ? 'Pause' : 'Activate') }}</button><button class="c-text-button api-danger" :aria-label="`${copy('Revoke')} ${copy(key.name)}`" @click="revoking = key">{{ copy("Revoke") }}</button></div><span v-else class="api-muted">{{ copy("Access removed") }}</span></td>
        </tr></tbody>
      </table></div>
      <div v-if="!filtered.length" class="c-empty"><KeyRound :size="28" /><h3>{{ copy("No API keys found") }}</h3><p>{{ copy("Try another search or create a new demo key.") }}</p></div>
      <footer class="c-catalog-footer"><span>{{ filtered.length }} {{ copy("keys") }}</span><span>{{ copy("All keys use the demo_hlq_ prefix.") }}</span></footer>
    </section>

    <div class="api-bottom-grid">
      <section class="card">
        <header class="c-panel-heading"><div><span class="panel-kicker">{{ copy("KEEP YOUR TOOLS IN SYNC") }}</span><h2>Webhooks</h2><p>{{ copy("Prepare event notifications for your integrations.") }}</p></div><Webhook :size="23" /></header>
        <form class="api-webhook-form" @submit.prevent="saveWebhook">
          <label class="c-field">{{ copy("Webhook name") }}<input v-model="webhook.name" required maxlength="80" :placeholder="copy(&quot;e.g. Order notifications&quot;)" /></label>
          <label class="c-field">{{ copy("Endpoint URL") }}<input v-model="webhook.url" required type="url" pattern="https://.+" :title="copy(&quot;Use an HTTPS URL&quot;)" placeholder="https://example.com/webhooks" /></label>
          <label class="c-field">{{ copy("Event type") }}<select v-model="webhook.event"><option value="order.created">{{ copy("Order created") }}</option><option value="order.paid">{{ copy("Order paid") }}</option><option value="order.fulfilled">{{ copy("Order fulfilled") }}</option><option value="inventory.updated">{{ copy("Inventory updated") }}</option></select></label>
          <label class="api-checkbox"><input v-model="webhook.enabled" type="checkbox" />{{ copy("Enable webhook configuration") }}</label>
          <div><button class="button primary" type="submit">{{ copy("Save changes") }}</button></div>
        </form>
      </section>
      <section class="card api-guide">
        <header class="c-panel-heading"><div><span class="panel-kicker">{{ copy("A LITTLE GUIDANCE") }}</span><h2>{{ copy("Working with API keys") }}</h2></div><BookOpen :size="23" /></header>
        <div class="api-guide-content">
          <details open><summary>{{ copy("Can I use these keys in my application?") }}</summary><p>{{ copy("These are sample keys for exploring the dashboard. A connected API and server authentication are needed for real integrations.") }}</p></details>
          <details><summary>{{ copy("Which permission should I choose?") }}</summary><p>{{ copy("Read only represents access to reports and records. Read and write represents access to create or update records. Choose the smallest scope your integration needs.") }}</p></details>
          <details><summary>{{ copy("What happens when I revoke a key?") }}</summary><p>{{ copy("The demo marks it as revoked and removes its copy and activation controls. Create a new key to replace it.") }}</p></details>
          <details><summary>{{ copy("Are webhook events delivered?") }}</summary><p>{{ copy("No events are sent in this demo. The form saves your endpoint and selected event in this browser so you can explore the setup.") }}</p></details>
        </div>
      </section>
    </div>
  </div>

  <v-dialog v-model="editing" max-width="520" :aria-label="copy(&quot;Create API key&quot;)"><v-card class="c-dialog"><form @submit.prevent="submit">
    <header class="c-dialog-heading"><div><span class="panel-kicker">{{ copy("NEW CONNECTION") }}</span><h2>{{ copy("Create API key") }}</h2></div><button class="c-icon-button" type="button" :aria-label="copy(&quot;Close API key editor&quot;)" @click="editing = false"><X :size="20" /></button></header>
    <div class="c-dialog-content"><label class="c-field">{{ copy("Key name") }}<input v-model="form.name" required maxlength="80" pattern=".*\S.*" :placeholder="copy(&quot;e.g. Reporting integration&quot;)" /></label><label class="c-field">{{ copy("Permissions") }}<select v-model="form.permission"><option value="Read only">{{ copy("Read only") }}</option><option value="Read and write">{{ copy("Read and write") }}</option></select></label><p class="c-demo-note">{{ copy("This creates a sample key stored in your browser. It does not provide access to a live API.") }}</p></div>
    <footer class="c-dialog-footer"><button class="button" type="button" @click="editing = false">{{ copy("Cancel") }}</button><button class="button primary" type="submit">{{ copy("Create key") }}</button></footer>
  </form></v-card></v-dialog>
  <v-dialog :model-value="!!revoking" max-width="460" :aria-label="copy(&quot;Revoke API key&quot;)" @update:model-value="(value) => { if (!value) revoking = null; }"><v-card v-if="revoking" class="c-dialog">
    <header class="c-dialog-heading"><h2>{{ copy("Revoke API key?") }}</h2></header><div class="c-dialog-content"><p>{{ copy("Revoke") }} <strong>{{ copy(revoking.name) }}</strong>{{ copy("? This demo key cannot be reactivated.") }}</p></div><footer class="c-dialog-footer"><button class="button" @click="revoking = null">{{ copy("Cancel") }}</button><button class="button primary" @click="revoke">{{ copy("Revoke key") }}</button></footer>
  </v-card></v-dialog>
</template>

<style scoped>
.api-page { display: grid; gap: 22px; min-width: 0; }
.api-intro { display: flex; align-items: center; gap: 22px; padding: 28px; background: linear-gradient(115deg, var(--primary-soft), var(--surface) 75%); }
.api-intro-icon { display: grid; place-items: center; flex-shrink: 0; width: 62px; height: 62px; border: 1px solid var(--line); border-radius: 16px; color: var(--primary); background: var(--surface); }
.api-intro h2 { font-size: 24px; margin: 6px 0; letter-spacing: -.6px; }
.api-intro p, .api-active-count span, .api-muted { color: var(--muted); }
.api-active-count { margin-left: auto; display: grid; gap: 3px; text-align: center; flex-shrink: 0; }
.api-active-count strong { color: var(--primary); font-size: 32px; }
.api-active-count span { font-size: 14px; }
.api-demo-note { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: var(--muted); margin: 0; }
.api-demo-note svg { flex-shrink: 0; color: var(--primary); }
.api-export-button { flex-shrink: 0; white-space: nowrap; }
.api-export-button:disabled { cursor: not-allowed; opacity: .55; }
.api-token, .api-row-actions { display: flex; align-items: center; gap: 8px; }
.api-token code { font-size: 13px; user-select: all; }
.api-danger { color: #c53f52; }
.api-bottom-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 22px; min-width: 0; }
.api-bottom-grid > *, .api-page > * { min-width: 0; }
.api-webhook-form { display: grid; gap: 20px; padding: 0 24px 24px; }
.api-checkbox { display: flex; flex-direction: row; align-items: center; gap: 10px; font-size: 14px; }
.api-checkbox input { accent-color: var(--primary); width: 16px; height: 16px; }
.api-guide-content { padding: 0 24px 12px; }
.api-guide details { border-top: 1px solid var(--line); padding: 18px 0; }
.api-guide summary { cursor: pointer; font-size: 14px; font-weight: 600; }
.api-guide details p { color: var(--muted); font-size: 14px; line-height: 1.7; margin: 12px 0 0; }
@media (max-width: 900px) { .api-bottom-grid { grid-template-columns: 1fr; } }
@media (max-width: 560px) { .api-page .c-panel-heading { flex-wrap: wrap; } .api-page .c-panel-heading > div { flex: 1; min-width: 180px; } .api-intro { padding: 20px; flex-wrap: wrap; gap: 14px; } .api-intro h2 { font-size: 21px; } .api-intro-icon { width: 45px; height: 45px; } .api-intro > div:not(.api-active-count) { flex: 1; min-width: 170px; } .api-active-count { display: flex; align-items: center; margin-left: 0; gap: 10px; } .api-active-count strong { font-size: 24px; } .api-webhook-form { padding: 0 16px 20px; } }
</style>
