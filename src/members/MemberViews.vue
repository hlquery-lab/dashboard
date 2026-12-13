<script setup>
import { useI18n } from "vue-i18n";
import { useCopy } from "../useCopy.js";
const copy = useCopy();
const { locale } = useI18n();
import { computed, reactive, ref, watch } from "vue";
import {
  Users,
  UserPlus,
  Search,
  X,
  Download,
  Upload,
  LayoutGrid,
  List,
  Mail,
  ShieldCheck,
  Check,
} from "lucide-vue-next";
import { dateLabel, initials, exportCsv } from "../commerce/data.js";
import { pathForPage } from "../routes.js";
import ImportMembers from "./ImportMembers.vue";
const props = defineProps({ page: String, state: Object });
const emit = defineEmits(["navigate", "notify"]);
const query = ref(""),
  status = ref("All statuses"),
  roleFilter = ref(""),
  teamFilter = ref("");
const pageNumber = ref(1),
  perPage = ref(5),
  sort = ref("name"),
  descending = ref(false);
const editing = ref(false),
  editingId = ref(null),
  removing = ref(null),
  error = ref("");
const form = reactive({
  name: "",
  email: "",
  roleId: "viewer",
  teamId: "",
  status: "Invited",
});
const roleName = (id) =>
  props.state.roles.find((role) => role.id === id)?.name || "No role";
const teamName = (id) =>
  props.state.teams.find((team) => team.id === id)?.name || "No team";
const filtered = computed(() =>
  props.state.members
    .filter(
      (member) =>
        `${member.name} ${member.email}`
          .toLowerCase()
          .includes(query.value.trim().toLowerCase()) &&
        (status.value === "All statuses" || member.status === status.value) &&
        (!roleFilter.value || member.roleId === roleFilter.value) &&
        (!teamFilter.value || member.teamId === teamFilter.value),
    )
    .sort(
      (a, b) =>
        String(
          sort.value === "role" ? roleName(a.roleId) : a[sort.value],
        ).localeCompare(
          String(sort.value === "role" ? roleName(b.roleId) : b[sort.value]),
        ) * (descending.value ? -1 : 1),
    ),
);
const pages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / perPage.value)),
);
const shown = computed(() =>
  filtered.value.slice(
    (pageNumber.value - 1) * perPage.value,
    pageNumber.value * perPage.value,
  ),
);
watch([query, status, roleFilter, teamFilter, perPage], () => {
  pageNumber.value = 1;
});
watch(pages, (value) => {
  pageNumber.value = Math.min(pageNumber.value, value);
});
function sortBy(key) {
  if (sort.value === key) descending.value = !descending.value;
  else {
    sort.value = key;
    descending.value = false;
  }
}
function openEditor(member) {
  editingId.value = member?.id || null;
  Object.assign(
    form,
    member
      ? {
          name: member.name,
          email: member.email,
          roleId: member.roleId,
          teamId: member.teamId,
          status: member.status,
        }
      : {
          name: "",
          email: "",
          roleId: "viewer",
          teamId: "",
          status: "Invited",
        },
  );
  error.value = "";
  editing.value = true;
}
function submit() {
  const name = form.name.trim(),
    email = form.email.trim().toLowerCase();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error.value = "Enter a name and valid email address.";
    return;
  }
  if (
    props.state.members.some(
      (member) =>
        member.id !== editingId.value && member.email.toLowerCase() === email,
    )
  ) {
    error.value = "A member with this email already exists.";
    return;
  }
  if (
    !props.state.roles.some(
      (role) => role.id === form.roleId && role.id !== "owner",
    )
  ) {
    error.value = "Choose an available role.";
    return;
  }
  const values = {
    name,
    email,
    roleId: form.roleId,
    teamId: form.teamId,
    status: form.status,
  };
  if (editingId.value)
    Object.assign(
      props.state.members.find((member) => member.id === editingId.value),
      values,
    );
  else
    props.state.members.push({
      id: crypto.randomUUID(),
      ...values,
      joined: new Date().toISOString().slice(0, 10),
    });
  editing.value = false;
  query.value = "";
  status.value = "All statuses";
  roleFilter.value = "";
  teamFilter.value = "";
  emit(
    "notify",
    editingId.value
      ? "Demo member updated"
      : "Demo invitation saved. No email was sent.",
  );
  if (props.page === "Members Starter") emit("navigate", "Team Members");
}
function remove() {
  props.state.members = props.state.members.filter(
    (member) => member.id !== removing.value.id,
  );
  removing.value = null;
  emit("notify", "Member removed from the demo workspace");
}
function download() {
  exportCsv("hlquery-members.csv", [
    ["Name", "Email", "Role", "Team", "Status", "Joined"],
    ...filtered.value.map((member) => [
      member.name,
      member.email,
      roleName(member.roleId),
      teamName(member.teamId),
      member.status,
      member.joined,
    ]),
  ]);
  emit("notify", "Filtered members exported");
}
const tone = (member) =>
  member.status === "Active"
    ? "paid"
    : member.status === "Invited"
      ? "pending"
      : "draft";
</script>
<template>
  <ImportMembers
    v-if="page === 'Import Members'"
    :state="state"
    @notify="emit('notify', $event)"
    @navigate="(...args) => emit('navigate', ...args)"
  />
  <section v-else-if="page === 'Members Starter'" class="card members-starter">
    <div class="members-starter-art" aria-hidden="true">
      <span class="members-art-orbit"></span
      ><span class="members-art-icon"><UserPlus :size="48" /></span
      ><span class="members-art-badge"><Check :size="20" /></span>
    </div>
    <span class="panel-kicker">{{ copy("MAKE ROOM FOR GREAT PEOPLE") }}</span>
    <h2>{{ copy("Good things happen together.") }}</h2>
    <p>
      {{ copy("Invite a teammate, choose their role, and give them a place in your workspace.") }}
    </p>
    <div class="members-button-row">
      <button class="button primary" @click="openEditor()">
        <UserPlus :size="16" />{{ copy("Invite member") }}</button
      ><a
        class="button"
        :href="pathForPage('Import Members')"
        @click="emit('navigate', 'Import Members', $event)"
        ><Upload :size="16" />{{ copy("Import from CSV") }}</a
      >
    </div>
    <div class="members-feature-grid">
      <div>
        <Mail :size="21" />
        <h3>{{ copy("A simple invitation") }}</h3>
        <p>{{ copy("Save a demo invitation with an email and a name.") }}</p>
      </div>
      <div>
        <ShieldCheck :size="21" />
        <h3>{{ copy("The right access") }}</h3>
        <p>{{ copy("Assign a role that fits their responsibilities.") }}</p>
      </div>
      <div>
        <Users :size="21" />
        <h3>{{ copy("Find their team") }}</h3>
        <p>{{ copy("Keep people connected to the work they share.") }}</p>
      </div>
    </div>
    <a
      class="c-text-button"
      :href="pathForPage('Team Members')"
      @click="emit('navigate', 'Team Members', $event)"
      >{{ copy("View") }} {{ state.members.length }} {{ copy("workspace members") }}</a
    >
  </section>
  <template v-else>
    <div class="members-stats">
      <article class="card">
        <Users :size="21" /><strong>{{ state.members.length }}</strong
        ><span>{{ copy("Workspace members") }}</span>
      </article>
      <article class="card">
        <Check :size="21" /><strong>{{
          state.members.filter((member) => member.status === "Active").length
        }}</strong
        ><span>{{ copy("Active members") }}</span>
      </article>
      <article class="card">
        <Mail :size="21" /><strong>{{
          state.members.filter((member) => member.status === "Invited").length
        }}</strong
        ><span>{{ copy("Pending invitations") }}</span>
      </article>
    </div>
    <section class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("YOUR PEOPLE, ALL HERE") }}</span>
          <h2>{{ copy("Team members") }}</h2>
          <p>{{ copy("Manage demo invitations, roles, and team assignments.") }}</p>
        </div>
        <div class="members-button-row">
          <button class="button" @click="download">
            <Download :size="15" />{{ copy("Export CSV") }}</button
          ><button class="button primary" @click="openEditor()">
            <UserPlus :size="15" />{{ copy("Invite member") }}
          </button>
        </div>
      </header>
      <div class="c-table-toolbar members-directory-toolbar">
        <label class="c-search"
          ><Search :size="16" /><input
            v-model="query"
            :aria-label="copy(&quot;Search members&quot;)"
            type="search"
            :placeholder="copy(&quot;Search by name or email…&quot;)" /></label
        ><select
          v-model="status"
          class="c-select"
          :aria-label="copy(&quot;Filter member status&quot;)"
        >
          <option value="All statuses">{{ copy("All statuses") }}</option>
          <option value="Active">{{ copy("Active") }}</option>
          <option value="Invited">{{ copy("Invited") }}</option>
          <option value="Suspended">{{ copy("Suspended") }}</option></select
        ><select
          v-model="roleFilter"
          class="c-select"
          :aria-label="copy(&quot;Filter member role&quot;)"
        >
          <option value="">{{ copy("All roles") }}</option>
          <option v-for="role in state.roles" :key="role.id" :value="role.id">
            {{ copy(role.name) }}
          </option></select
        ><select
          v-model="teamFilter"
          class="c-select"
          :aria-label="copy(&quot;Filter member team&quot;)"
        >
          <option value="">{{ copy("All teams") }}</option>
          <option v-for="team in state.teams" :key="team.id" :value="team.id">
            {{ copy(team.name) }}
          </option>
        </select>
      </div>
      <div class="members-view-bar">
        <span>{{ filtered.length }} {{ copy("members") }}</span>
        <nav :aria-label="copy(&quot;Member layout&quot;)">
          <a
            :href="pathForPage('Team Members')"
            :aria-current="page === 'Team Members' ? 'page' : undefined"
            :aria-label="copy(&quot;Members grid view&quot;)"
            @click="emit('navigate', 'Team Members', $event)"
            ><LayoutGrid :size="17" /></a
          ><a
            :href="pathForPage('Team Members (DataTables)')"
            :aria-current="
              page === 'Team Members (DataTables)' ? 'page' : undefined
            "
            :aria-label="copy(&quot;Members table view&quot;)"
            @click="emit('navigate', 'Team Members (DataTables)', $event)"
            ><List :size="17"
          /></a>
        </nav>
      </div>
      <div v-if="page === 'Team Members'" class="members-card-grid">
        <article
          v-for="member in shown"
          :key="member.id"
          class="members-person-card"
        >
          <span class="members-avatar large">{{ initials(member.name) }}</span>
          <h3>{{ member.name }}</h3>
          <p>{{ member.email }}</p>
          <span class="members-tag">{{ copy(roleName(member.roleId)) }}</span>
          <p>{{ copy(teamName(member.teamId)) }}</p>
          <span class="c-status" :class="tone(member)">{{
            copy(member.status)
          }}</span>
          <div class="members-card-actions" v-if="member.roleId !== 'owner'">
            <button
              class="c-text-button"
              :aria-label="`${copy('Edit member')} ${member.name}`"
              @click="openEditor(member)"
            >
              {{ copy("Edit member") }}</button
            ><button
              class="c-text-button members-danger"
              :aria-label="`${copy('Remove member')} ${member.name}`"
              @click="removing = member"
            >
              {{ copy("Remove") }}
            </button>
          </div>
          <div v-else class="members-card-actions members-muted">
            <ShieldCheck :size="15" />{{ copy("Workspace owner") }}
          </div>
        </article>
      </div>
      <div v-else class="c-table-scroll">
        <table class="c-table">
          <thead>
            <tr>
              <th
                :aria-sort="
                  sort === 'name'
                    ? descending
                      ? 'descending'
                      : 'ascending'
                    : 'none'
                "
              >
                <button class="members-sort" @click="sortBy('name')">
                  {{ copy("Member") }} {{ sort === "name" ? (descending ? "↓" : "↑") : "" }}
                </button>
              </th>
              <th
                :aria-sort="
                  sort === 'role'
                    ? descending
                      ? 'descending'
                      : 'ascending'
                    : 'none'
                "
              >
                <button class="members-sort" @click="sortBy('role')">
                  {{ copy("Role") }} {{ sort === "role" ? (descending ? "↓" : "↑") : "" }}
                </button>
              </th>
              <th>{{ copy("Team") }}</th>
              <th>{{ copy("Status") }}</th>
              <th
                :aria-sort="
                  sort === 'joined'
                    ? descending
                      ? 'descending'
                      : 'ascending'
                    : 'none'
                "
              >
                <button class="members-sort" @click="sortBy('joined')">
                  {{ copy("Joined") }} {{ sort === "joined" ? (descending ? "↓" : "↑") : "" }}
                </button>
              </th>
              <th>{{ copy("Actions") }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="member in shown" :key="member.id">
              <td>
                <div class="members-person">
                  <span class="members-avatar">{{
                    initials(member.name)
                  }}</span>
                  <div>
                    <strong>{{ member.name }}</strong
                    ><small>{{ member.email }}</small>
                  </div>
                </div>
              </td>
              <td>
                <span class="members-tag">{{ copy(roleName(member.roleId)) }}</span>
              </td>
              <td>{{ copy(teamName(member.teamId)) }}</td>
              <td>
                <span class="c-status" :class="tone(member)">{{
                  copy(member.status)
                }}</span>
              </td>
              <td>{{ member.joined ? dateLabel(member.joined, locale) : "—" }}</td>
              <td>
                <div
                  v-if="member.roleId !== 'owner'"
                  class="members-button-row"
                >
                  <button
                    class="c-text-button"
                    :aria-label="`${copy('Edit member')} ${member.name}`"
                    @click="openEditor(member)"
                  >
                    {{ copy("Edit") }}</button
                  ><button
                    class="c-text-button members-danger"
                    :aria-label="`${copy('Remove member')} ${member.name}`"
                    @click="removing = member"
                  >
                    {{ copy("Remove") }}
                  </button>
                </div>
                <span v-else class="members-muted">{{ copy("Protected owner") }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!filtered.length" class="c-empty">
        <Users :size="28" />
        <h3>{{ copy("No members found") }}</h3>
        <p>{{ copy("Try another name, email, or filter.") }}</p>
      </div>
      <footer class="members-pagination">
        <label
          >{{ copy("Show") }}<select
            v-model.number="perPage"
            class="c-select"
            :aria-label="copy(&quot;Members per page&quot;)"
          >
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="25">25</option></select
          >{{ copy("per page") }}</label
        >
        <div>
          <button
            class="button"
            :disabled="pageNumber === 1"
            :aria-label="copy(&quot;Previous members page&quot;)"
            @click="pageNumber--"
          >
            {{ copy("Previous") }}</button
          ><span>{{ pageNumber }} / {{ pages }}</span
          ><button
            class="button"
            :disabled="pageNumber >= pages"
            :aria-label="copy(&quot;Next members page&quot;)"
            @click="pageNumber++"
          >
            {{ copy("Next") }}
          </button>
        </div>
      </footer>
    </section>
  </template>
  <v-dialog v-model="editing" max-width="560" :aria-label="copy(&quot;Member editor&quot;)"
    ><v-card class="c-dialog"
      ><form @submit.prevent="submit">
        <header class="c-dialog-heading">
          <h2>{{ copy(editingId ? "Edit member" : "Invite member") }}</h2>
          <button
            type="button"
            class="c-icon-button"
            :aria-label="copy(&quot;Close member editor&quot;)"
            @click="editing = false"
          >
            <X :size="20" />
          </button>
        </header>
        <div class="c-dialog-content">
          <label class="c-field"
            >{{ copy("Full name") }}<input
              v-model="form.name"
              required
              maxlength="80" /></label
          ><label class="c-field"
            >{{ copy("Email address") }}<input
              v-model="form.email"
              required
              type="email"
              maxlength="160"
          /></label>
          <div class="c-form-grid">
            <label class="c-field"
              >{{ copy("Member role") }}<select v-model="form.roleId">
                <option
                  v-for="role in state.roles.filter(
                    (role) => role.id !== 'owner',
                  )"
                  :key="role.id"
                  :value="role.id"
                >
                  {{ copy(role.name) }}
                </option>
              </select></label
            ><label class="c-field"
              >{{ copy("Member team") }}<select v-model="form.teamId">
                <option value="">{{ copy("No team") }}</option>
                <option
                  v-for="team in state.teams"
                  :key="team.id"
                  :value="team.id"
                >
                  {{ copy(team.name) }}{{ team.active ? "" : ` (${copy("archived")})` }}
                </option>
              </select></label
            >
          </div>
          <label v-if="editingId" class="c-field"
            >{{ copy("Member status") }}<select v-model="form.status">
              <option value="Active">{{ copy("Active") }}</option>
              <option value="Invited">{{ copy("Invited") }}</option>
              <option value="Suspended">{{ copy("Suspended") }}</option>
            </select></label
          >
          <p class="c-demo-note">
            {{ copy("Demo only. Invitations and status changes do not send email or change real access.") }}
          </p>
          <p v-if="error" class="c-form-error" role="alert">{{ copy(error) }}</p>
        </div>
        <footer class="c-dialog-footer">
          <button class="button" type="button" @click="editing = false">
            {{ copy("Cancel") }}</button
          ><button class="button primary" type="submit">
            {{ copy(editingId ? "Save member" : "Save invitation") }}
          </button>
        </footer>
      </form></v-card
    ></v-dialog
  >
  <v-dialog
    :model-value="!!removing"
    max-width="460"
    :aria-label="copy(&quot;Remove member&quot;)"
    @update:model-value="
      (value) => {
        if (!value) removing = null;
      }
    "
    ><v-card v-if="removing" class="c-dialog"
      ><header class="c-dialog-heading"><h2>{{ copy("Remove member?") }}</h2></header>
      <div class="c-dialog-content">
        <p>
          {{ copy("Remove") }} <strong>{{ removing.name }}</strong> {{ copy("from the demo workspace and their team?") }}
        </p>
      </div>
      <footer class="c-dialog-footer">
        <button class="button" @click="removing = null">{{ copy("Cancel") }}</button
        ><button class="button primary" @click="remove">{{ copy("Remove member") }}</button>
      </footer></v-card
    ></v-dialog
  >
</template>
