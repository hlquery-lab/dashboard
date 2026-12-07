<script setup>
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
import { initials, exportCsv } from "../commerce/data.js";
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
    <span class="panel-kicker">MAKE ROOM FOR GREAT PEOPLE</span>
    <h2>Good things happen together.</h2>
    <p>
      Invite a teammate, choose their role, and give them a place in your
      workspace.
    </p>
    <div class="members-button-row">
      <button class="button primary" @click="openEditor()">
        <UserPlus :size="16" />Invite member</button
      ><a
        class="button"
        :href="pathForPage('Import Members')"
        @click="emit('navigate', 'Import Members', $event)"
        ><Upload :size="16" />Import from CSV</a
      >
    </div>
    <div class="members-feature-grid">
      <div>
        <Mail :size="21" />
        <h3>A simple invitation</h3>
        <p>Save a demo invitation with an email and a name.</p>
      </div>
      <div>
        <ShieldCheck :size="21" />
        <h3>The right access</h3>
        <p>Assign a role that fits their responsibilities.</p>
      </div>
      <div>
        <Users :size="21" />
        <h3>Find their team</h3>
        <p>Keep people connected to the work they share.</p>
      </div>
    </div>
    <a
      class="c-text-button"
      :href="pathForPage('Team Members')"
      @click="emit('navigate', 'Team Members', $event)"
      >View {{ state.members.length }} workspace members</a
    >
  </section>
  <template v-else>
    <div class="members-stats">
      <article class="card">
        <Users :size="21" /><strong>{{ state.members.length }}</strong
        ><span>Workspace members</span>
      </article>
      <article class="card">
        <Check :size="21" /><strong>{{
          state.members.filter((member) => member.status === "Active").length
        }}</strong
        ><span>Active members</span>
      </article>
      <article class="card">
        <Mail :size="21" /><strong>{{
          state.members.filter((member) => member.status === "Invited").length
        }}</strong
        ><span>Pending invitations</span>
      </article>
    </div>
    <section class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">YOUR PEOPLE, ALL HERE</span>
          <h2>Team members</h2>
          <p>Manage demo invitations, roles, and team assignments.</p>
        </div>
        <div class="members-button-row">
          <button class="button" @click="download">
            <Download :size="15" />Export CSV</button
          ><button class="button primary" @click="openEditor()">
            <UserPlus :size="15" />Invite member
          </button>
        </div>
      </header>
      <div class="c-table-toolbar members-directory-toolbar">
        <label class="c-search"
          ><Search :size="16" /><input
            v-model="query"
            aria-label="Search members"
            type="search"
            placeholder="Search by name or email…" /></label
        ><select
          v-model="status"
          class="c-select"
          aria-label="Filter member status"
        >
          <option>All statuses</option>
          <option>Active</option>
          <option>Invited</option>
          <option>Suspended</option></select
        ><select
          v-model="roleFilter"
          class="c-select"
          aria-label="Filter member role"
        >
          <option value="">All roles</option>
          <option v-for="role in state.roles" :key="role.id" :value="role.id">
            {{ role.name }}
          </option></select
        ><select
          v-model="teamFilter"
          class="c-select"
          aria-label="Filter member team"
        >
          <option value="">All teams</option>
          <option v-for="team in state.teams" :key="team.id" :value="team.id">
            {{ team.name }}
          </option>
        </select>
      </div>
      <div class="members-view-bar">
        <span>{{ filtered.length }} members</span>
        <nav aria-label="Member layout">
          <a
            :href="pathForPage('Team Members')"
            :aria-current="page === 'Team Members' ? 'page' : undefined"
            aria-label="Members grid view"
            @click="emit('navigate', 'Team Members', $event)"
            ><LayoutGrid :size="17" /></a
          ><a
            :href="pathForPage('Team Members (DataTables)')"
            :aria-current="
              page === 'Team Members (DataTables)' ? 'page' : undefined
            "
            aria-label="Members table view"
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
          <span class="members-tag">{{ roleName(member.roleId) }}</span>
          <p>{{ teamName(member.teamId) }}</p>
          <span class="c-status" :class="tone(member)">{{
            member.status
          }}</span>
          <div class="members-card-actions" v-if="member.roleId !== 'owner'">
            <button
              class="c-text-button"
              :aria-label="`Edit member ${member.name}`"
              @click="openEditor(member)"
            >
              Edit member</button
            ><button
              class="c-text-button members-danger"
              :aria-label="`Remove member ${member.name}`"
              @click="removing = member"
            >
              Remove
            </button>
          </div>
          <div v-else class="members-card-actions members-muted">
            <ShieldCheck :size="15" />Workspace owner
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
                  Member {{ sort === "name" ? (descending ? "↓" : "↑") : "" }}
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
                  Role {{ sort === "role" ? (descending ? "↓" : "↑") : "" }}
                </button>
              </th>
              <th>Team</th>
              <th>Status</th>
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
                  Joined {{ sort === "joined" ? (descending ? "↓" : "↑") : "" }}
                </button>
              </th>
              <th>Actions</th>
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
                <span class="members-tag">{{ roleName(member.roleId) }}</span>
              </td>
              <td>{{ teamName(member.teamId) }}</td>
              <td>
                <span class="c-status" :class="tone(member)">{{
                  member.status
                }}</span>
              </td>
              <td>{{ member.joined }}</td>
              <td>
                <div
                  v-if="member.roleId !== 'owner'"
                  class="members-button-row"
                >
                  <button
                    class="c-text-button"
                    :aria-label="`Edit member ${member.name}`"
                    @click="openEditor(member)"
                  >
                    Edit</button
                  ><button
                    class="c-text-button members-danger"
                    :aria-label="`Remove member ${member.name}`"
                    @click="removing = member"
                  >
                    Remove
                  </button>
                </div>
                <span v-else class="members-muted">Protected owner</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!filtered.length" class="c-empty">
        <Users :size="28" />
        <h3>No members found</h3>
        <p>Try another name, email, or filter.</p>
      </div>
      <footer class="members-pagination">
        <label
          >Show<select
            v-model.number="perPage"
            class="c-select"
            aria-label="Members per page"
          >
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="25">25</option></select
          >per page</label
        >
        <div>
          <button
            class="button"
            :disabled="pageNumber === 1"
            aria-label="Previous members page"
            @click="pageNumber--"
          >
            Previous</button
          ><span>{{ pageNumber }} / {{ pages }}</span
          ><button
            class="button"
            :disabled="pageNumber >= pages"
            aria-label="Next members page"
            @click="pageNumber++"
          >
            Next
          </button>
        </div>
      </footer>
    </section>
  </template>
  <v-dialog v-model="editing" max-width="560" aria-label="Member editor"
    ><v-card class="c-dialog"
      ><form @submit.prevent="submit">
        <header class="c-dialog-heading">
          <h2>{{ editingId ? "Edit member" : "Invite member" }}</h2>
          <button
            type="button"
            class="c-icon-button"
            aria-label="Close member editor"
            @click="editing = false"
          >
            <X :size="20" />
          </button>
        </header>
        <div class="c-dialog-content">
          <label class="c-field"
            >Full name<input
              v-model="form.name"
              required
              maxlength="80" /></label
          ><label class="c-field"
            >Email address<input
              v-model="form.email"
              required
              type="email"
              maxlength="160"
          /></label>
          <div class="c-form-grid">
            <label class="c-field"
              >Member role<select v-model="form.roleId">
                <option
                  v-for="role in state.roles.filter(
                    (role) => role.id !== 'owner',
                  )"
                  :key="role.id"
                  :value="role.id"
                >
                  {{ role.name }}
                </option>
              </select></label
            ><label class="c-field"
              >Member team<select v-model="form.teamId">
                <option value="">No team</option>
                <option
                  v-for="team in state.teams"
                  :key="team.id"
                  :value="team.id"
                >
                  {{ team.name }}{{ team.active ? "" : " (archived)" }}
                </option>
              </select></label
            >
          </div>
          <label v-if="editingId" class="c-field"
            >Member status<select v-model="form.status">
              <option>Active</option>
              <option>Invited</option>
              <option>Suspended</option>
            </select></label
          >
          <p class="c-demo-note">
            Demo only. Invitations and status changes do not send email or
            change real access.
          </p>
          <p v-if="error" class="c-form-error" role="alert">{{ error }}</p>
        </div>
        <footer class="c-dialog-footer">
          <button class="button" type="button" @click="editing = false">
            Cancel</button
          ><button class="button primary" type="submit">
            {{ editingId ? "Save member" : "Save invitation" }}
          </button>
        </footer>
      </form></v-card
    ></v-dialog
  >
  <v-dialog
    :model-value="!!removing"
    max-width="460"
    aria-label="Remove member"
    @update:model-value="
      (value) => {
        if (!value) removing = null;
      }
    "
    ><v-card v-if="removing" class="c-dialog"
      ><header class="c-dialog-heading"><h2>Remove member?</h2></header>
      <div class="c-dialog-content">
        <p>
          Remove <strong>{{ removing.name }}</strong> from the demo workspace
          and their team?
        </p>
      </div>
      <footer class="c-dialog-footer">
        <button class="button" @click="removing = null">Cancel</button
        ><button class="button primary" @click="remove">Remove member</button>
      </footer></v-card
    ></v-dialog
  >
</template>
