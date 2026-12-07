<script setup>
import { computed, reactive, ref, watch } from "vue";
import { ShieldCheck, Plus, X, Users, Check, Search } from "lucide-vue-next";
import { modules, actions, makePermissions } from "./store.js";
import { pathForPage } from "../routes.js";
const props = defineProps({ page: String, state: Object });
const emit = defineEmits(["navigate", "notify"]);
const selectedId = computed({
  get: () => props.state.selectedRoleId || "manager",
  set: (value) => {
    props.state.selectedRoleId = value;
  },
});
const selectedRole = computed(
  () =>
    props.state.roles.find((role) => role.id === selectedId.value) ||
    props.state.roles.find((role) => role.id === "manager") ||
    props.state.roles[0],
);
const draft = ref({});
const query = ref("");
const visibleModules = computed(() =>
  modules.filter((module) =>
    module.toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
);
const clone = (permissions) => JSON.parse(JSON.stringify(permissions));
watch(
  selectedRole,
  (role) => {
    draft.value = clone(role.permissions);
  },
  { immediate: true },
);
const count = (role) =>
  Object.values(role.permissions).reduce(
    (total, permission) =>
      total + Object.values(permission).filter(Boolean).length,
    0,
  );
const assigned = (role) =>
  props.state.members.filter((member) => member.roleId === role.id).length;
const editing = ref(false),
  editingId = ref(null),
  error = ref(""),
  removing = ref(null);
const form = reactive({ name: "", description: "", preset: "Read only" });
function openEditor(role) {
  editingId.value = role?.id || null;
  Object.assign(form, {
    name: role?.name || "",
    description: role?.description || "",
    preset: "Read only",
  });
  error.value = "";
  editing.value = true;
}
function submit() {
  const name = form.name.trim();
  if (!name) {
    error.value = "Enter a role name.";
    return;
  }
  if (
    props.state.roles.some(
      (role) =>
        role.id !== editingId.value &&
        role.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    error.value = "A role with this name already exists.";
    return;
  }
  if (editingId.value)
    Object.assign(
      props.state.roles.find((role) => role.id === editingId.value),
      { name, description: form.description.trim() },
    );
  else
    props.state.roles.push({
      id: crypto.randomUUID(),
      name,
      description: form.description.trim(),
      permissions: makePermissions(form.preset === "Read only" ? ["View"] : []),
    });
  editing.value = false;
  emit("notify", editingId.value ? "Role updated" : "Demo role created");
}
function manage(role, page, event) {
  if (
    event &&
    (event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey)
  )
    return;
  selectedId.value = role.id;
  emit("navigate", page, event);
}
function remove() {
  if (
    assigned(removing.value) ||
    ["owner", "viewer"].includes(removing.value.id)
  )
    return;
  props.state.roles = props.state.roles.filter(
    (role) => role.id !== removing.value.id,
  );
  removing.value = null;
  emit("notify", "Unused role removed");
}
function normalize(module, action) {
  if (action === "View" && !draft.value[module].View)
    actions.forEach((name) => {
      draft.value[module][name] = false;
    });
  else if (draft.value[module][action]) draft.value[module].View = true;
}
function setModule(module) {
  const allow = !actions.every((action) => draft.value[module][action]);
  actions.forEach((action) => {
    draft.value[module][action] = allow;
  });
}
function savePermissions() {
  if (selectedRole.value.id === "owner") return;
  selectedRole.value.permissions = clone(draft.value);
  emit("notify", `Demo permissions saved for ${selectedRole.value.name}`);
}
</script>
<template>
  <template v-if="page === 'Roles'">
    <section class="card members-section-banner">
      <span class="members-avatar large"><ShieldCheck :size="30" /></span>
      <div>
        <span class="panel-kicker">ACCESS WITH PURPOSE</span>
        <h2>The right role for every person.</h2>
        <p>Build clear responsibilities with reusable workspace roles.</p>
      </div>
      <button class="button primary" @click="openEditor()">
        <Plus :size="16" />Create role
      </button>
    </section>
    <div class="members-role-grid">
      <article
        v-for="role in state.roles"
        :key="role.id"
        class="card members-role-card"
      >
        <div class="members-role-heading">
          <span class="members-avatar"><ShieldCheck :size="22" /></span
          ><span class="members-tag">{{ assigned(role) }} members</span>
        </div>
        <h2>{{ role.name }}</h2>
        <p>{{ role.description || "A custom role for your workspace." }}</p>
        <strong class="members-role-count"
          >{{ count(role) }}
          <span
            >of {{ modules.length * actions.length }} permissions</span
          ></strong
        >
        <ul class="members-role-summary">
          <li v-for="module in modules.slice(0, 4)" :key="module">
            <Check v-if="role.permissions[module].View" :size="15" /><span
              v-else
              class="members-muted"
              >—</span
            >{{ module
            }}<small
              >{{
                Object.values(role.permissions[module]).filter(Boolean).length
              }}
              / {{ actions.length }}</small
            >
          </li>
        </ul>
        <div class="members-button-row">
          <a
            class="button"
            :href="pathForPage('Permissions - Toggler')"
            @click="manage(role, 'Permissions - Toggler', $event)"
            >{{
              role.id === "owner" ? "View permissions" : "Manage permissions"
            }}</a
          ><button
            v-if="role.id !== 'owner'"
            class="c-text-button"
            :aria-label="`Edit role ${role.name}`"
            @click="openEditor(role)"
          >
            Edit role
          </button>
        </div>
        <p
          v-if="role.id === 'owner'"
          class="members-muted members-role-footnote"
        >
          Protected role · Full workspace access
        </p>
        <p
          v-else-if="role.id === 'viewer'"
          class="members-muted members-role-footnote"
        >
          Default role for new members
        </p>
        <button
          v-else
          class="c-text-button members-danger members-role-footnote"
          :disabled="assigned(role) > 0"
          :title="
            assigned(role)
              ? 'Reassign members before deleting this role'
              : 'Delete unused role'
          "
          :aria-label="`Delete role ${role.name}`"
          @click="removing = role"
        >
          {{ assigned(role) ? "Reassign members to delete" : "Delete role" }}
        </button>
      </article>
    </div>
  </template>
  <section v-else class="card">
    <header class="c-panel-heading">
      <div>
        <span class="panel-kicker">CONTROL THE DETAILS</span>
        <h2>Role permissions</h2>
        <p>
          Both layouts edit the same permissions. Save changes to apply them to
          demo records.
        </p>
      </div>
      <label class="c-field members-role-picker"
        >Select role<select
          v-model="selectedId"
          aria-label="Select permission role"
        >
          <option v-for="role in state.roles" :key="role.id" :value="role.id">
            {{ role.name }}
          </option>
        </select></label
      >
    </header>
    <div class="members-permission-summary">
      <div>
        <span class="members-avatar"><ShieldCheck :size="23" /></span>
        <div>
          <strong>{{ selectedRole.name }}</strong>
          <p>{{ selectedRole.description }}</p>
        </div>
      </div>
      <span class="members-tag"
        ><Users :size="14" />{{ assigned(selectedRole) }} members</span
      >
    </div>
    <div class="c-table-toolbar">
      <label class="c-search"
        ><Search :size="16" /><input
          v-model="query"
          aria-label="Search permission modules"
          type="search"
          placeholder="Find a module…"
      /></label>
      <nav class="members-layout-links" aria-label="Permission layout">
        <a
          :href="pathForPage('Permissions - Toggler')"
          :aria-current="page === 'Permissions - Toggler' ? 'page' : undefined"
          @click="emit('navigate', 'Permissions - Toggler', $event)"
          >Switches</a
        ><a
          :href="pathForPage('Permissions - Check')"
          :aria-current="page === 'Permissions - Check' ? 'page' : undefined"
          @click="emit('navigate', 'Permissions - Check', $event)"
          >Checkboxes</a
        >
      </nav>
    </div>
    <p v-if="selectedRole.id === 'owner'" class="members-import-warning">
      The Owner role always has full access and cannot be changed.
    </p>
    <div class="c-table-scroll">
      <table class="c-table members-permission-table">
        <thead>
          <tr>
            <th>Workspace module</th>
            <th v-for="action in actions" :key="action">{{ action }}</th>
            <th>All permissions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="module in visibleModules" :key="module">
            <td>
              <strong>{{ module }}</strong
              ><small
                >{{
                  Object.values(draft[module]).filter(Boolean).length
                }}
                permissions enabled</small
              >
            </td>
            <td v-for="action in actions" :key="action">
              <label
                :class="
                  page === 'Permissions - Toggler'
                    ? 'members-switch'
                    : 'members-permission-check'
                "
                ><input
                  v-model="draft[module][action]"
                  type="checkbox"
                  :role="
                    page === 'Permissions - Toggler' ? 'switch' : undefined
                  "
                  :aria-label="`${action} ${module}`"
                  :disabled="selectedRole.id === 'owner'"
                  @change="normalize(module, action)" /><span
                  v-if="page === 'Permissions - Toggler'"
                  aria-hidden="true"
                ></span
              ></label>
            </td>
            <td>
              <button
                class="c-text-button"
                :aria-label="`Toggle all ${module} permissions`"
                :disabled="selectedRole.id === 'owner'"
                @click="setModule(module)"
              >
                {{
                  actions.every((action) => draft[module][action])
                    ? "Clear all"
                    : "Allow all"
                }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="!visibleModules.length" class="c-empty">
      <Search :size="28" />
      <h3>No modules found</h3>
      <p>Try another module name.</p>
    </div>
    <footer class="members-permission-footer">
      <p>
        Creating, updating, or deleting records also requires View permission.
      </p>
      <div class="members-button-row">
        <button
          class="button"
          :disabled="selectedRole.id === 'owner'"
          @click="draft = clone(selectedRole.permissions)"
        >
          Reset changes</button
        ><button
          class="button primary"
          :disabled="selectedRole.id === 'owner'"
          @click="savePermissions"
        >
          Save permissions
        </button>
      </div>
    </footer>
  </section>
  <v-dialog v-model="editing" max-width="520" aria-label="Role editor"
    ><v-card class="c-dialog"
      ><form @submit.prevent="submit">
        <header class="c-dialog-heading">
          <h2>{{ editingId ? "Edit role" : "Create role" }}</h2>
          <button
            type="button"
            class="c-icon-button"
            aria-label="Close role editor"
            @click="editing = false"
          >
            <X :size="20" />
          </button>
        </header>
        <div class="c-dialog-content">
          <label class="c-field"
            >Role name<input
              v-model="form.name"
              required
              maxlength="60"
              placeholder="e.g. Content editor" /></label
          ><label class="c-field"
            >Role description<textarea
              v-model="form.description"
              maxlength="200"
              rows="3"
            ></textarea></label
          ><label v-if="!editingId" class="c-field"
            >Starting permissions<select v-model="form.preset">
              <option>Read only</option>
              <option>No access</option>
            </select></label
          >
          <p class="c-demo-note">
            Fine-tune access in Permissions after saving this role.
          </p>
          <p v-if="error" class="c-form-error" role="alert">{{ error }}</p>
        </div>
        <footer class="c-dialog-footer">
          <button type="button" class="button" @click="editing = false">
            Cancel</button
          ><button type="submit" class="button primary">
            {{ editingId ? "Save role" : "Create role" }}
          </button>
        </footer>
      </form></v-card
    ></v-dialog
  >
  <v-dialog
    :model-value="!!removing"
    max-width="460"
    aria-label="Delete role"
    @update:model-value="
      (value) => {
        if (!value) removing = null;
      }
    "
    ><v-card v-if="removing" class="c-dialog"
      ><header class="c-dialog-heading"><h2>Delete unused role?</h2></header>
      <div class="c-dialog-content">
        <p>
          Delete <strong>{{ removing.name }}</strong
          >? This role has no assigned members.
        </p>
      </div>
      <footer class="c-dialog-footer">
        <button class="button" @click="removing = null">Cancel</button
        ><button class="button primary" @click="remove">Delete role</button>
      </footer></v-card
    ></v-dialog
  >
</template>
