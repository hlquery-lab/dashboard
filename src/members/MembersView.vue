<script setup>
import { useI18n } from "vue-i18n";
const { t } = useI18n();
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { computed } from "vue";
import { ShieldCheck } from "lucide-vue-next";
import { memberPages } from "../data/memberPages.js";
import { pathForPage } from "../routes.js";
import TeamViews from "./TeamViews.vue";
import MemberViews from "./MemberViews.vue";
import RoleViews from "./RoleViews.vue";
import ConnectionViews from "./ConnectionViews.vue";
import "./members.css";
const props = defineProps({ page: String, state: Object });
const emit = defineEmits(["navigate", "notify"]);
const family = computed(
  () => memberPages.find((item) => item.page === props.page)?.family,
);
const tabs = [
  ["Teams", "teams"],
  ["Team Members", "members"],
  ["Roles", "roles"],
  ["Integrations", "integrations"],
  ["Notifications", "notifications"],
  ["API keys", "api"],
];
const active = (tab) =>
  tab === family.value || props.page.toLowerCase() === tab;
</script>
<template>
  <div class="members-page">
    <nav class="members-tabs" :aria-label="t('members.sections')">
      <a
        v-for="[label, tab] in tabs"
        :key="tab"
        :href="pathForPage(label)"
        :aria-current="active(tab) ? 'page' : undefined"
        @click="emit('navigate', label, $event)"
        >{{ t(label === 'Team Members' ? 'members.members' : `pages.${label}`) }}</a
      >
    </nav>
    <p class="members-demo-note">
      <ShieldCheck :size="17" />{{ copy("Demo workspace. Changes are saved in this browser; invitations, access rules, and connections are simulated.") }}
    </p>
    <TeamViews
      v-if="family === 'teams'"
      :page="page"
      :state="state"
      @navigate="(...args) => emit('navigate', ...args)"
      @notify="emit('notify', $event)"
    />
    <MemberViews
      v-else-if="family === 'members'"
      :page="page"
      :state="state"
      @navigate="(...args) => emit('navigate', ...args)"
      @notify="emit('notify', $event)"
    />
    <RoleViews
      v-else-if="family === 'roles'"
      :page="page"
      :state="state"
      @navigate="(...args) => emit('navigate', ...args)"
      @notify="emit('notify', $event)"
    />
    <ConnectionViews
      v-else
      :page="page"
      :state="state"
      @navigate="(...args) => emit('navigate', ...args)"
      @notify="emit('notify', $event)"
    />
  </div>
</template>
