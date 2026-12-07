<script setup>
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
        <span class="panel-kicker">YOUR TOOLS, WORKING TOGETHER</span>
        <h2>Make room for your favorite tools.</h2>
        <p>Explore connection states for your team's everyday workflow.</p>
      </div>
      <button class="button primary" @click="create">
        <Plus :size="16" />Add integration
      </button>
    </section>
    <section class="card">
      <div class="c-table-toolbar">
        <label class="c-search"
          ><Search :size="16" /><input
            v-model="query"
            aria-label="Search integrations"
            type="search"
            placeholder="Search integrations…" /></label
        ><select
          v-model="category"
          class="c-select"
          aria-label="Integration category"
        >
          <option>All categories</option>
          <option v-for="item in categories" :key="item">
            {{ item }}
          </option></select
        ><label class="members-checkbox"
          ><input v-model="onlyConnected" type="checkbox" />Connected
          only</label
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
              ><Check :size="12" />Demo connected</span
            ><span v-else class="members-tag">{{ item.category }}</span>
          </div>
          <h2>{{ item.name }}</h2>
          <p>
            {{ item.description || "A custom integration for your workspace." }}
          </p>
          <button
            class="button"
            :class="{ primary: !item.connected }"
            :aria-label="`${item.connected ? 'Disconnect' : 'Connect'} demo ${item.name}`"
            @click="toggle(item)"
          >
            {{ item.connected ? "Disconnect demo" : "Connect demo" }}
          </button>
        </article>
      </div>
      <div v-if="!filtered.length" class="c-empty">
        <Plug :size="28" />
        <h3>No integrations found</h3>
        <p>Try another search or category.</p>
      </div>
      <footer class="c-catalog-footer">
        <span>{{ filtered.length }} integrations</span
        ><span
          >Connection states are simulated. No external services are
          contacted.</span
        >
      </footer>
    </section>
  </template>
  <template v-else>
    <div class="members-two-columns">
      <section class="card">
        <header class="c-panel-heading">
          <div>
            <span class="panel-kicker">STAY IN THE LOOP</span>
            <h2>Notification channels</h2>
            <p>Choose where you'd like to receive updates.</p>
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
              <strong>{{ label }}</strong>
              <p>{{ description }}</p>
            </div>
            <label class="members-switch"
              ><input
                v-model="preferences[key]"
                type="checkbox"
                role="switch"
                :aria-label="`${label} notifications`" /><span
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
                  state.integrations.find((item) => item.id === "slack")
                    ?.connected
                    ? "Connected in demo mode"
                    : "Set up a demo Slack connection"
                }}
              </p>
            </div>
            <a
              class="c-text-button"
              :href="pathForPage('Integrations')"
              @click="emit('navigate', 'Integrations', $event)"
              >Manage</a
            >
          </div>
        </div>
      </section>
      <section class="card">
        <header class="c-panel-heading">
          <div>
            <span class="panel-kicker">THE UPDATES THAT MATTER</span>
            <h2>Workspace alerts</h2>
            <p>Keep your notifications focused on your work.</p>
          </div>
        </header>
        <div class="members-settings-list">
          <div class="members-setting-row">
            <div>
              <strong>Team-wide alerts</strong>
              <p>Enable or pause all workspace event preferences.</p>
            </div>
            <label class="members-switch"
              ><input
                v-model="preferences.team"
                type="checkbox"
                role="switch"
                aria-label="Team-wide alerts" /><span aria-hidden="true"></span
            ></label>
          </div>
          <div
            v-for="[key, label, description] in events"
            :key="key"
            class="members-setting-row"
          >
            <div>
              <strong>{{ label }}</strong>
              <p>{{ description }}</p>
            </div>
            <label class="members-switch"
              ><input
                v-model="preferences[key]"
                type="checkbox"
                role="switch"
                :aria-label="label"
                :disabled="!preferences.team" /><span aria-hidden="true"></span
            ></label>
          </div>
        </div>
      </section>
    </div>
    <section class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">AT YOUR PACE</span>
          <h2>Activity digest</h2>
          <p>Choose how often you'd like a summary of workspace activity.</p>
        </div>
        <label class="c-field members-role-picker"
          >Digest frequency<select
            v-model="preferences.digest"
            aria-label="Digest frequency"
          >
            <option>Daily</option>
            <option>Weekly</option>
            <option>Off</option>
          </select></label
        >
      </header>
      <footer class="members-permission-footer">
        <p>
          Demo preferences only. Email, SMS, Slack, and desktop alerts are not
          sent.
        </p>
        <div class="members-button-row">
          <button class="button" @click="reset">Reset changes</button
          ><button class="button primary" @click="save">
            Save preferences
          </button>
        </div>
      </footer>
    </section>
  </template>
  <v-dialog v-model="editing" max-width="520" aria-label="Integration editor"
    ><v-card class="c-dialog"
      ><form @submit.prevent="submit">
        <header class="c-dialog-heading">
          <h2>Add demo integration</h2>
          <button
            class="c-icon-button"
            type="button"
            aria-label="Close integration editor"
            @click="editing = false"
          >
            <X :size="20" />
          </button>
        </header>
        <div class="c-dialog-content">
          <label class="c-field"
            >Integration name<input
              v-model="form.name"
              required
              maxlength="60" /></label
          ><label class="c-field"
            >Integration description<textarea
              v-model="form.description"
              rows="3"
              maxlength="240"
            ></textarea></label
          ><label class="c-field"
            >Category<select v-model="form.category">
              <option v-for="item in categories" :key="item">{{ item }}</option>
            </select></label
          >
          <p class="c-demo-note">
            Adds a demo card. Real connections require a backend and service
            authorization.
          </p>
          <p v-if="error" class="c-form-error" role="alert">{{ error }}</p>
        </div>
        <footer class="c-dialog-footer">
          <button class="button" type="button" @click="editing = false">
            Cancel</button
          ><button class="button primary" type="submit">Add integration</button>
        </footer>
      </form></v-card
    ></v-dialog
  >
</template>
