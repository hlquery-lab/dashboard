<script setup>
import { computed, reactive, ref, watch } from "vue";
import {
  Users,
  Plus,
  Search,
  X,
  Layers,
  Check,
  Settings2,
} from "lucide-vue-next";
import { pathForPage } from "../routes.js";
import { initials } from "../commerce/data.js";
const props = defineProps({ page: String, state: Object });
const emit = defineEmits(["navigate", "notify"]);
const query = ref("");
const onlyActive = ref(false);
const editing = ref(false);
const error = ref("");
const editingId = ref(null);
const form = reactive({ name: "", description: "", active: true });
const details = reactive({ name: "", description: "", active: true });
const selectedTeam = computed(
  () =>
    props.state.teams.find((team) => team.id === props.state.selectedTeamId) ||
    props.state.teams[0],
);
const members = (id) =>
  props.state.members.filter((member) => member.teamId === id);
const roleName = (id) => props.state.roles.find((role) => role.id === id)?.name;
const filtered = computed(() =>
  props.state.teams.filter(
    (team) =>
      (!onlyActive.value || team.active) &&
      `${team.name} ${team.description}`
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
  ),
);
watch(
  selectedTeam,
  (team) => {
    if (team)
      Object.assign(details, {
        name: team.name,
        description: team.description,
        active: team.active,
      });
  },
  { immediate: true },
);
function openEditor(team) {
  editingId.value = team?.id || null;
  Object.assign(
    form,
    team
      ? { name: team.name, description: team.description, active: team.active }
      : { name: "", description: "", active: true },
  );
  error.value = "";
  editing.value = true;
}
function validate(values, id) {
  if (!values.name.trim()) throw new Error("Enter a team name.");
  if (
    props.state.teams.some(
      (team) =>
        team.id !== id &&
        team.name.toLowerCase() === values.name.trim().toLowerCase(),
    )
  )
    throw new Error("A team with that name already exists.");
}
function submit() {
  try {
    validate(form, editingId.value);
    const values = {
      name: form.name.trim(),
      description: form.description.trim(),
      active: form.active,
    };
    if (editingId.value)
      Object.assign(
        props.state.teams.find((team) => team.id === editingId.value),
        values,
      );
    else {
      const team = { id: crypto.randomUUID(), ...values };
      props.state.teams.push(team);
      props.state.selectedTeamId = team.id;
    }
    editing.value = false;
    emit("notify", editingId.value ? "Team updated" : "Demo team created");
    if (props.page === "Teams Starter") emit("navigate", "Teams");
  } catch (e) {
    error.value = e.message;
  }
}
const detailsError = ref("");
function saveDetails() {
  try {
    validate(details, selectedTeam.value.id);
    Object.assign(selectedTeam.value, {
      name: details.name.trim(),
      description: details.description.trim(),
      active: details.active,
    });
    detailsError.value = "";
    emit("notify", "Team settings saved");
  } catch (e) {
    detailsError.value = e.message;
  }
}
function viewTeam(team, event) {
  if (
    event &&
    (event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey)
  )
    return;
  props.state.selectedTeamId = team.id;
  emit("navigate", "Team Info", event);
}
</script>
<template>
  <section v-if="page === 'Teams Starter'" class="card members-starter">
    <div class="members-starter-art" aria-hidden="true">
      <span class="members-art-orbit"></span
      ><span class="members-art-icon"><Users :size="48" /></span
      ><span class="members-art-badge"><Check :size="20" /></span>
    </div>
    <span class="panel-kicker">GREAT WORK STARTS WITH PEOPLE</span>
    <h2>A shared space for your next big idea.</h2>
    <p>
      Create a team, bring your people together, and give everyone a clear place
      to contribute.
    </p>
    <div class="members-button-row">
      <button class="button primary" @click="openEditor()">
        <Plus :size="16" />Create new team</button
      ><a
        class="button"
        :href="pathForPage('Teams')"
        @click="emit('navigate', 'Teams', $event)"
        >Browse {{ state.teams.length }} teams</a
      >
    </div>
    <div class="members-feature-grid">
      <div>
        <Users :size="21" />
        <h3>Bring people together</h3>
        <p>Group members by the work they share.</p>
      </div>
      <div>
        <Layers :size="21" />
        <h3>A place for every project</h3>
        <p>Organize operations, growth, and support.</p>
      </div>
      <div>
        <Settings2 :size="21" />
        <h3>Keep details up to date</h3>
        <p>Manage names, descriptions, and team status.</p>
      </div>
    </div>
  </section>

  <template v-else-if="page === 'Teams'">
    <div class="members-stats">
      <article class="card">
        <Users :size="21" /><strong>{{ state.teams.length }}</strong
        ><span>Teams in your workspace</span>
      </article>
      <article class="card">
        <Check :size="21" /><strong>{{
          state.teams.filter((team) => team.active).length
        }}</strong
        ><span>Active teams</span>
      </article>
      <article class="card">
        <Layers :size="21" /><strong>{{ state.members.length }}</strong
        ><span>Workspace members</span>
      </article>
    </div>
    <section class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">BETTER TOGETHER</span>
          <h2>
            Teams <span class="members-count">{{ state.teams.length }}</span>
          </h2>
          <p>Give every group a clear purpose and a place to work.</p>
        </div>
        <button class="button primary" @click="openEditor()">
          <Plus :size="16" />Add new team
        </button>
      </header>
      <div class="c-table-toolbar">
        <label class="c-search"
          ><Search :size="16" /><input
            v-model="query"
            aria-label="Search teams"
            type="search"
            placeholder="Search teams…" /></label
        ><label class="members-checkbox"
          ><input v-model="onlyActive" type="checkbox" />Only active
          teams</label
        >
      </div>
      <div class="c-table-scroll">
        <table class="c-table">
          <thead>
            <tr>
              <th>Team</th>
              <th>Members</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="team in filtered" :key="team.id">
              <td>
                <div class="members-person">
                  <span class="members-avatar">{{ initials(team.name) }}</span>
                  <div>
                    <a
                      class="c-order-link"
                      :href="pathForPage('Team Info')"
                      @click="viewTeam(team, $event)"
                      >{{ team.name }}</a
                    ><small>{{ team.description }}</small>
                  </div>
                </div>
              </td>
              <td>
                <div class="members-avatar-stack">
                  <span
                    v-for="member in members(team.id).slice(0, 3)"
                    :key="member.id"
                    class="members-avatar small"
                    :title="member.name"
                    >{{ initials(member.name) }}</span
                  ><span>{{ members(team.id).length }} members</span>
                </div>
              </td>
              <td>
                <span
                  class="c-status"
                  :class="team.active ? 'paid' : 'draft'"
                  >{{ team.active ? "Active" : "Archived" }}</span
                >
              </td>
              <td>
                <button
                  class="c-text-button"
                  :aria-label="`Edit team ${team.name}`"
                  @click="openEditor(team)"
                >
                  Edit team
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!filtered.length" class="c-empty">
        <Users :size="28" />
        <h3>No teams found</h3>
        <p>Try another search or add a team.</p>
      </div>
      <footer class="c-catalog-footer">
        <span>{{ filtered.length }} teams</span
        ><span>Member counts update across all team views.</span>
      </footer>
    </section>
  </template>

  <template v-else-if="selectedTeam">
    <section class="card members-team-banner">
      <span class="members-avatar large">{{
        initials(selectedTeam.name)
      }}</span>
      <div>
        <span class="panel-kicker">TEAM OVERVIEW</span>
        <h2>{{ selectedTeam.name }}</h2>
        <p>{{ selectedTeam.description }}</p>
        <span
          class="c-status"
          :class="selectedTeam.active ? 'paid' : 'draft'"
          >{{ selectedTeam.active ? "Active team" : "Archived team" }}</span
        >
      </div>
      <label class="c-field members-team-picker"
        >Select team<select
          v-model="state.selectedTeamId"
          aria-label="Select team"
        >
          <option v-for="team in state.teams" :key="team.id" :value="team.id">
            {{ team.name }}
          </option>
        </select></label
      >
    </section>
    <div class="members-two-columns">
      <section class="card">
        <header class="c-panel-heading">
          <div>
            <span class="panel-kicker">THE PEOPLE BEHIND THE WORK</span>
            <h2>
              Team members
              <span class="members-count">{{
                members(selectedTeam.id).length
              }}</span>
            </h2>
          </div>
          <a
            class="button"
            :href="pathForPage('Team Members')"
            @click="emit('navigate', 'Team Members', $event)"
            >Manage members</a
          >
        </header>
        <div class="members-list">
          <div
            v-for="member in members(selectedTeam.id)"
            :key="member.id"
            class="members-list-row"
          >
            <span class="members-avatar">{{ initials(member.name) }}</span>
            <div>
              <strong>{{ member.name }}</strong
              ><small>{{ member.email }}</small>
            </div>
            <span class="members-tag">{{ roleName(member.roleId) }}</span>
          </div>
          <div v-if="!members(selectedTeam.id).length" class="c-empty">
            <Users :size="28" />
            <h3>Ready for your people</h3>
            <p>Assign members to this team from the members directory.</p>
          </div>
        </div>
      </section>
      <section class="card">
        <header class="c-panel-heading">
          <div>
            <span class="panel-kicker">THE DETAILS MATTER</span>
            <h2>Team settings</h2>
          </div>
        </header>
        <form class="members-form" @submit.prevent="saveDetails">
          <label class="c-field"
            >Team name<input
              v-model="details.name"
              required
              maxlength="80" /></label
          ><label class="c-field"
            >Description<textarea
              v-model="details.description"
              rows="3"
              maxlength="240"
            ></textarea></label
          ><label class="members-checkbox"
            ><input v-model="details.active" type="checkbox" />Active
            team</label
          >
          <p class="members-muted">
            Archiving a team keeps its members and history.
          </p>
          <p v-if="detailsError" class="c-form-error" role="alert">
            {{ detailsError }}
          </p>
          <div>
            <button class="button primary" type="submit">
              Save team settings
            </button>
          </div>
        </form>
      </section>
    </div>
  </template>
  <v-dialog v-model="editing" max-width="540" aria-label="Team editor"
    ><v-card class="c-dialog"
      ><form @submit.prevent="submit">
        <header class="c-dialog-heading">
          <h2>{{ editingId ? "Edit team" : "Create team" }}</h2>
          <button
            type="button"
            class="c-icon-button"
            aria-label="Close team editor"
            @click="editing = false"
          >
            <X :size="20" />
          </button>
        </header>
        <div class="c-dialog-content">
          <label class="c-field"
            >Team name<input
              v-model="form.name"
              required
              maxlength="80"
              placeholder="e.g. Product design" /></label
          ><label class="c-field"
            >Description<textarea
              v-model="form.description"
              maxlength="240"
              rows="3"
              placeholder="What brings this team together?"
            ></textarea></label
          ><label class="members-checkbox"
            ><input v-model="form.active" type="checkbox" />Active team</label
          >
          <p v-if="error" class="c-form-error" role="alert">{{ error }}</p>
        </div>
        <footer class="c-dialog-footer">
          <button type="button" class="button" @click="editing = false">
            Cancel</button
          ><button type="submit" class="button primary">
            {{ editingId ? "Save team" : "Create team" }}
          </button>
        </footer>
      </form></v-card
    ></v-dialog
  >
</template>
