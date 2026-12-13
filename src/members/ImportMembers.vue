<script setup>
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { computed, ref } from "vue";
import {
  Upload,
  Download,
  FileSpreadsheet,
  Check,
  AlertCircle,
} from "lucide-vue-next";
import { exportCsv } from "../commerce/data.js";
import { pathForPage } from "../routes.js";
import { parseMemberCsv } from "./store.js";
const props = defineProps({ state: Object });
const emit = defineEmits(["notify", "navigate"]);
const records = ref([]),
  filename = ref(""),
  error = ref(""),
  loading = ref(false),
  imported = ref(0);
const preview = computed(() => {
  const emails = new Set(
    props.state.members.map((member) => member.email.toLowerCase()),
  );
  return records.value.map((record, index) => {
    const email = record.email.toLowerCase();
    const role = record.role
      ? props.state.roles.find(
          (role) => role.name.toLowerCase() === record.role.toLowerCase(),
        )
      : props.state.roles.find((role) => role.id === "viewer");
    const team = record.team
      ? props.state.teams.find(
          (team) => team.name.toLowerCase() === record.team.toLowerCase(),
        )
      : null;
    const errors = [];
    if (!record.name || record.name.length > 80)
      errors.push("Name must contain 1–80 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160)
      errors.push("Invalid email address");
    if (emails.has(email))
      errors.push("Email already exists or is repeated in this file");
    emails.add(email);
    if (!role || role.id === "owner")
      errors.push("Choose an existing role other than Owner");
    if (record.team && !team) errors.push("Team does not exist");
    return {
      line: index + 2,
      name: record.name,
      email,
      roleId: role?.id,
      roleName: role?.name,
      teamId: team?.id || "",
      teamName: team?.name || "No team",
      errors,
    };
  });
});
const invalid = computed(
  () => preview.value.filter((record) => record.errors.length).length,
);
async function readFile(event) {
  const file = event.target.files?.[0];
  records.value = [];
  error.value = "";
  imported.value = 0;
  filename.value = file?.name || "";
  if (!file) return;
  if (file.size > 1024 * 1024) {
    error.value = "Choose a CSV file smaller than 1 MB.";
    return;
  }
  loading.value = true;
  try {
    records.value = parseMemberCsv(await file.text());
  } catch (e) {
    error.value = e.message || "The file could not be read.";
  } finally {
    loading.value = false;
  }
}
function template() {
  exportCsv("hlquery-members-template.csv", [
    ["name", "email", "role", "team"],
    ["Taylor Morgan", "taylor@example.com", "Viewer", "Store operations"],
    ["Alex Chen", "alex@example.com", "Manager", "Growth & marketing"],
  ]);
}
function importMembers() {
  if (!preview.value.length || invalid.value) return;
  const rows = preview.value.map((record) => ({
    id: crypto.randomUUID(),
    name: record.name,
    email: record.email,
    roleId: record.roleId,
    teamId: record.teamId,
    status: "Invited",
    joined: new Date().toISOString().slice(0, 10),
  }));
  props.state.members.push(...rows);
  imported.value = rows.length;
  records.value = [];
  emit(
    "notify",
    `${rows.length} demo members imported. No invitations were sent.`,
  );
}
</script>
<template>
  <div class="members-two-columns members-import-layout">
    <section class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("A WARM WELCOME, AT SCALE") }}</span>
          <h2>{{ copy("Import members") }}</h2>
          <p>{{ copy("Upload, review, then add your team to the demo workspace.") }}</p>
        </div>
        <Upload :size="24" />
      </header>
      <div class="members-form">
        <label class="members-upload"
          ><FileSpreadsheet :size="36" /><strong>{{ copy("Choose your members CSV") }}</strong
          ><span>{{ copy("Up to 500 members · Maximum 1 MB") }}</span
          ><input
            type="file"
            accept=".csv,text/csv"
            :aria-label="copy(&quot;Upload members CSV&quot;)"
            :disabled="loading"
            @change="readFile"
        /></label>
        <p v-if="loading" role="status">{{ copy("Reading CSV…") }}</p>
        <p v-if="filename" class="members-muted">{{ copy("Selected:") }} {{ filename }}</p>
        <p v-if="error" class="c-form-error" role="alert">
          <AlertCircle :size="16" />{{ copy(error) }}
        </p>
        <div v-if="imported" class="members-import-success" role="status">
          <Check :size="24" />
          <div>
            <strong>{{ imported }} {{ copy("members imported") }}</strong>
            <p>{{ copy("Saved as demo invitations. No email was sent.") }}</p>
            <a
              class="c-text-button"
              :href="pathForPage('Team Members (DataTables)')"
              @click="emit('navigate', 'Team Members (DataTables)', $event)"
              >{{ copy("View imported members") }}</a
            >
          </div>
        </div>
        <div class="members-button-row">
          <button class="button" @click="template">
            <Download :size="15" />{{ copy("Download CSV template") }}
          </button>
        </div>
      </div>
    </section>
    <aside class="card">
      <header class="c-panel-heading">
        <div>
          <span class="panel-kicker">{{ copy("BEFORE YOU UPLOAD") }}</span>
          <h2>{{ copy("A simple format") }}</h2>
        </div>
      </header>
      <div class="members-form">
        <p class="members-muted">
          {{ copy("Use one row per person with these column headers:") }}
        </p>
        <dl class="members-import-fields">
          <div>
            <dt>name</dt>
            <dd>{{ copy("Required · Full name, up to 80 characters.") }}</dd>
          </div>
          <div>
            <dt>email</dt>
            <dd>{{ copy("Required · A unique email for each member.") }}</dd>
          </div>
          <div>
            <dt>role</dt>
            <dd>{{ copy("Optional · An existing role name. Defaults to Viewer.") }}</dd>
          </div>
          <div>
            <dt>team</dt>
            <dd>{{ copy("Optional · An existing team name.") }}</dd>
          </div>
        </dl>
        <p class="members-muted">
          {{ copy("Duplicate emails, unknown teams, and invalid roles must be corrected before import. The Owner role cannot be imported.") }}
        </p>
      </div>
    </aside>
  </div>
  <section v-if="records.length" class="card">
    <header class="c-panel-heading">
      <div>
        <span class="panel-kicker">{{ copy("CHECK BEFORE ADDING") }}</span>
        <h2>{{ copy("Import preview") }}</h2>
        <p>{{ records.length }} {{ copy("rows ·") }} {{ invalid }} {{ copy("with errors") }}</p>
      </div>
      <button
        class="button primary"
        :disabled="invalid > 0 || loading"
        @click="importMembers"
      >
        {{ copy("Import") }} {{ records.length }} {{ copy("members") }}
      </button>
    </header>
    <p v-if="invalid" class="members-import-warning" role="alert">
      {{ copy("Correct the highlighted rows in your CSV and upload it again. Nothing has been imported.") }}
    </p>
    <div class="c-table-scroll">
      <table class="c-table">
        <thead>
          <tr>
            <th>{{ copy("CSV row") }}</th>
            <th>{{ copy("Name") }}</th>
            <th>{{ copy("Email") }}</th>
            <th>{{ copy("Role / team") }}</th>
            <th>{{ copy("Validation") }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in preview" :key="record.line">
            <td>{{ record.line }}</td>
            <td>{{ record.name }}</td>
            <td>{{ record.email }}</td>
            <td>
              {{ copy(record.roleName || "Unknown role")
              }}<small>{{ copy(record.teamName) }}</small>
            </td>
            <td>
              <span v-if="!record.errors.length" class="c-status paid"
                >{{ copy("Ready") }}</span
              ><span v-else class="members-danger">{{
                record.errors.join("; ")
              }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
