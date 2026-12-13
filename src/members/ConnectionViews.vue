<script setup>
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { computed, reactive, ref } from "vue";
import {
  Plug,
  Search,
  Plus,
  X,
  Bell,
  Mail,
  Smartphone,
  Monitor,
  Check,
} from "lucide-vue-next";
import { pathForPage } from "../routes.js";
const props = defineProps({ page: String, state: Object });
const emit = defineEmits(["navigate", "notify"]);
const query = ref(""),
  category = ref("All categories"),
  onlyConnected = ref(false);
const categories = [
  "Communication",
  "Development",
  "Analytics",
  "Productivity",
  "Marketing",
];
const filtered = computed(() =>
  props.state.integrations.filter(
    (item) =>
      `${item.name} ${item.description}`
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()) &&
      (category.value === "All categories" ||
        item.category === category.value) &&
      (!onlyConnected.value || item.connected),
  ),
);
const editing = ref(false),
  error = ref("");
const form = reactive({ name: "", description: "", category: "Productivity" });
function create() {
  Object.assign(form, { name: "", description: "", category: "Productivity" });
  error.value = "";
  editing.value = true;
}
function submit() {
  const name = form.name.trim();
  if (!name) {
    error.value = "Enter an integration name.";
    return;
  }
  if (
    props.state.integrations.some(
      (item) => item.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    error.value = "An integration with this name already exists.";
    return;
  }
  props.state.integrations.push({
    id: crypto.randomUUID(),
    name,
    description: form.description.trim(),
    category: form.category,
    connected: false,
  });
  query.value = "";
  category.value = "All categories";
  onlyConnected.value = false;
  editing.value = false;
  emit("notify", "Demo integration added");
}
function toggle(item) {
  item.connected = !item.connected;
  emit(
    "notify",
    `${item.name} ${item.connected ? "connected" : "disconnected"} in demo mode. No external account was changed.`,
  );
}
const preferences = reactive({ ...props.state.notifications });
const channels = [
  ["email", "Email", "Updates delivered to your inbox.", Mail],
  ["mobile", "Mobile", "Preferences for mobile alerts.", Smartphone],
  [
    "desktop",
    "Desktop",
    "Preferences for notifications while you work.",
    Monitor,
  ],
];
const events = [
  ["orders", "Order updates", "New orders and payment status changes."],
  ["inventory", "Inventory alerts", "Low stock and product availability."],
  ["billing", "Invoice alerts", "New invoices and billing updates."],
  [
    "invitations",
    "Team invitations",
    "New members and collaboration requests.",
  ],
];
function save() {
  props.state.notifications = { ...preferences };
  emit("notify", "Demo notification preferences saved");
}
function reset() {
  Object.assign(preferences, props.state.notifications);
}
</script>
<template>
  <template v-if="page === 'Integrations'">
    <section class="card members-section-banner">
      <span class="members-avatar large"><Plug :size="30" /></span>
      <div>
        <span class="panel-kicker">{{ copy("YOUR TOOLS, WORKING TOGETHER") }}</span>
        <h2>{{ copy("Make room for your favorite tools.") }}</h2>
        <p>{{ copy("Explore connection states for your team's everyday workflow.") }}</p>
      </div>
      <button class="button primary" @click="create">
        <Plus :size="16" />{{ copy("Add integration") }}
      </button>
    </section>
    <section class="card">
      <div class="c-table-toolbar">
        <label class="c-search"
          ><Search :size="16" /><input
            v-model="query"
            :aria-label="copy(&quot;Search integrations&quot;)"
            type="search"
            :placeholder="copy(&quot;Search integrations…&quot;)" /></label
        ><select
          v-model="category"
          class="c-select"
          :aria-label="copy(&quot;Integration category&quot;)"
        >
          <option value="All categories">{{ copy("All categories") }}</option>
          <option v-for="item in categories" :key="item" :value="item">
            {{ copy(item) }}
          </option></select
        ><label class="members-checkbox"
          ><input v-model="onlyConnected" type="checkbox" />{{ copy("Connected only") }}</label
        >
      </div>
      <div class="members-integrations-grid">
        <article
          v-for="item in filtered"
          :key="item.id"
          class="members-integration-card"
        >
          <div class="members-role-heading">
            <span class="members-service-icon" :class="item.id">{{
              item.name.slice(0, 2)
            }}</span
            ><span v-if="item.connected" class="c-status paid"
              ><Check :size="12" />{{ copy("Demo connected") }}</span
            ><span v-else class="members-tag">{{ copy(item.category) }}</span>
          </div>
          <h2>{{ copy(item.name) }}</h2>
          <p>
            {{ copy(item.description || "A custom integration for your workspace.") }}
          </p>
          <button
            class="button"
            :class="{ primary: !item.connected }"
            :aria-label="`${copy(item.connected ? 'Disconnect demo' : 'Connect demo')} ${item.name}`"
            @click="toggle(item)"
          >
            {{ copy(item.connected ? "Disconnect demo" : "Connect demo") }}
          </button>
        </article>
      </div>
      <div v-if="!filtered.length" class="c-empty">
        <Plug :size="28" />
        <h3>{{ copy("No integrations found") }}</h3>
        <p>{{ copy("Try another search or category.") }}</p>
      </div>
      <footer class="c-catalog-footer">
        <span>{{ filtered.length }} {{ copy("integrations") }}</span
        ><span
          >{{ copy("Connection states are simulated. No external services are contacted.") }}</span
        >
      </footer>
    </section>
  </template>
  <template v-else>
    <div class="members-two-columns">
      <section class="card">
        <header class="c-panel-heading">
          <div>
            <span class="panel-kicker">{{ copy("STAY IN THE LOOP") }}</span>
            <h2>{{ copy("Notification channels") }}</h2>
            <p>{{ copy("Choose where you'd like to receive updates.") }}</p>
          </div>
          <Bell :size="23" />
        </header>
        <div class="members-settings-list">
          <div
            v-for="[key, label, description, icon] in channels"
            :key="key"
            class="members-setting-row"
          >
            <span class="members-avatar"
              ><component :is="icon" :size="21"
            /></span>
            <div>
              <strong>{{ copy(label) }}</strong>
              <p>{{ copy(description) }}</p>
            </div>
            <label class="members-switch"
              ><input
                v-model="preferences[key]"
                type="checkbox"
                role="switch"
                :aria-label="copy(`${label} notifications`)" /><span
                aria-hidden="true"
              ></span
            ></label>
          </div>
          <div class="members-setting-row">
            <span class="members-service-icon slack">Sl</span>
            <div>
              <strong>Slack</strong>
              <p>
                {{
                  copy(state.integrations.find((item) => item.id === "slack")?.connected
                    ? "Connected in demo mode"
                    : "Set up a demo Slack connection")
                }}
              </p>
            </div>
            <a
              class="c-text-button"
              :href="pathForPage('Integrations')"
              @click="emit('navigate', 'Integrations', $event)"
              >{{ copy("Manage") }}</a
            >
          </div>
        </div>
      </section>
      <section class="card">
        <header class="c-panel-heading">
          <div>
            <span class="panel-kicker">{{ copy("THE UPDATES THAT MATTER") }}</span>
            <h2>{{ copy("Workspace alerts") }}</h2>
            <p>{{ copy("Keep your notifications focused on your work.") }}</p>
          </div>
        </header>
        <div class="members-settings-list">
          <div class="members-setting-row">
            <div>
              <strong>{{ copy("Team-wide alerts") }}</strong>
              <p>{{ copy("Enable or pause all workspace event preferences.") }}</p>
            </div>
            <label class="members-switch"
              ><input
                v-model="preferences.team"
                type="checkbox"
                role="switch"
                :aria-label="copy(&quot;Team-wide alerts&quot;)" /><span aria-hidden="true"></span
            ></label>
          </div>
          <div
            v-for="[key, label, description] in events"
            :key="key"
            class="members-setting-row"
          >
            <div>
              <strong>{{ copy(label) }}</strong>
              <p>{{ copy(description) }}</p>
            </div>
            <label class="members-switch"
              ><input
                v-model="preferences[key]"
                type="checkbox"
                role="switch"
                :aria-label="copy(label)"
                :disabled="!preferences.team" /><span aria-hidden="true"></span
            ></label>
          </div>
        </div>
      </section>
    </div>
    <section class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("AT YOUR PACE") }}</span>
          <h2>{{ copy("Activity digest") }}</h2>
          <p>{{ copy("Choose how often you'd like a summary of workspace activity.") }}</p>
        </div>
        <label class="c-field members-role-picker"
          >{{ copy("Digest frequency") }}<select
            v-model="preferences.digest"
            :aria-label="copy(&quot;Digest frequency&quot;)"
          >
            <option value="Daily">{{ copy("Daily") }}</option>
            <option value="Weekly">{{ copy("Weekly") }}</option>
            <option value="Off">{{ copy("Off") }}</option>
          </select></label
        >
      </header>
      <footer class="members-permission-footer">
        <p>
          {{ copy("Demo preferences only. Email, SMS, Slack, and desktop alerts are not sent.") }}
        </p>
        <div class="members-button-row">
          <button class="button" @click="reset">{{ copy("Reset changes") }}</button
          ><button class="button primary" @click="save">
            {{ copy("Save preferences") }}
          </button>
        </div>
      </footer>
    </section>
  </template>
  <v-dialog v-model="editing" max-width="520" :aria-label="copy(&quot;Integration editor&quot;)"
    ><v-card class="c-dialog"
      ><form @submit.prevent="submit">
        <header class="c-dialog-heading">
          <h2>{{ copy("Add demo integration") }}</h2>
          <button
            class="c-icon-button"
            type="button"
            :aria-label="copy(&quot;Close integration editor&quot;)"
            @click="editing = false"
          >
            <X :size="20" />
          </button>
        </header>
        <div class="c-dialog-content">
          <label class="c-field"
            >{{ copy("Integration name") }}<input
              v-model="form.name"
              required
              maxlength="60" /></label
          ><label class="c-field"
            >{{ copy("Integration description") }}<textarea
              v-model="form.description"
              rows="3"
              maxlength="240"
            ></textarea></label
          ><label class="c-field"
            >{{ copy("Category") }}<select v-model="form.category">
              <option v-for="item in categories" :key="item" :value="item">{{ copy(item) }}</option>
            </select></label
          >
          <p class="c-demo-note">
            {{ copy("Adds a demo card. Real connections require a backend and service authorization.") }}
          </p>
          <p v-if="error" class="c-form-error" role="alert">{{ copy(error) }}</p>
        </div>
        <footer class="c-dialog-footer">
          <button class="button" type="button" @click="editing = false">
            {{ copy("Cancel") }}</button
          ><button class="button primary" type="submit">{{ copy("Add integration") }}</button>
        </footer>
      </form></v-card
    ></v-dialog
  >
</template>
