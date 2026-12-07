import { useStorage } from "@vueuse/core";

export const modules = [
  "Orders",
  "Products",
  "Customers",
  "Analytics",
  "Billing",
  "Members",
  "Settings",
];
export const actions = ["View", "Create", "Update", "Delete"];
export const makePermissions = (allowed = []) =>
  Object.fromEntries(
    modules.map((module) => [
      module,
      Object.fromEntries(
        actions.map((action) => [action, allowed.includes(action)]),
      ),
    ]),
  );
const seed = {
  teams: [
    {
      id: "operations",
      name: "Store operations",
      description:
        "Orders, fulfillment, and the details that keep the store running.",
      active: true,
    },
    {
      id: "growth",
      name: "Growth & marketing",
      description: "Campaigns, customer insights, and our next great idea.",
      active: true,
    },
    {
      id: "support",
      name: "Customer experience",
      description:
        "Helpful answers and a better experience for every customer.",
      active: true,
    },
    {
      id: "launch",
      name: "Holiday launch",
      description: "A seasonal project ready for its next chapter.",
      active: false,
    },
  ],
  roles: [
    {
      id: "owner",
      name: "Owner",
      description: "Full workspace access. This role is protected.",
      permissions: makePermissions(actions),
    },
    {
      id: "manager",
      name: "Manager",
      description: "Manage day-to-day store operations.",
      permissions: makePermissions(["View", "Create", "Update"]),
    },
    {
      id: "viewer",
      name: "Viewer",
      description: "Read workspace records and reports.",
      permissions: makePermissions(["View"]),
    },
  ],
  members: [
    {
      id: "james",
      name: "James Wilson",
      email: "james@example.com",
      roleId: "owner",
      teamId: "operations",
      status: "Active",
      joined: "2026-11-01",
    },
    {
      id: "olivia",
      name: "Olivia Martin",
      email: "olivia@example.com",
      roleId: "manager",
      teamId: "operations",
      status: "Active",
      joined: "2026-11-03",
    },
    {
      id: "noah",
      name: "Noah Williams",
      email: "noah@example.com",
      roleId: "viewer",
      teamId: "growth",
      status: "Active",
      joined: "2026-11-05",
    },
    {
      id: "emma",
      name: "Emma Brown",
      email: "emma@example.com",
      roleId: "manager",
      teamId: "growth",
      status: "Active",
      joined: "2026-11-08",
    },
    {
      id: "liam",
      name: "Liam Davis",
      email: "liam@example.com",
      roleId: "viewer",
      teamId: "support",
      status: "Invited",
      joined: "2026-11-15",
    },
    {
      id: "ava",
      name: "Ava Garcia",
      email: "ava@example.com",
      roleId: "viewer",
      teamId: "support",
      status: "Suspended",
      joined: "2026-11-12",
    },
  ],
  selectedTeamId: "operations",
  selectedRoleId: "manager",
  integrations: [
    {
      id: "slack",
      name: "Slack",
      category: "Communication",
      description: "Keep conversations and team updates in one place.",
      connected: true,
    },
    {
      id: "github",
      name: "GitHub",
      category: "Development",
      description: "Organize code reviews and release workflows.",
      connected: false,
    },
    {
      id: "google-analytics",
      name: "Google Analytics",
      category: "Analytics",
      description: "Explore traffic and understand your audience.",
      connected: true,
    },
    {
      id: "notion",
      name: "Notion",
      category: "Productivity",
      description: "Keep project notes and team knowledge together.",
      connected: false,
    },
    {
      id: "jira",
      name: "Jira",
      category: "Development",
      description: "Track issues, plan sprints, and coordinate delivery.",
      connected: false,
    },
    {
      id: "mailchimp",
      name: "Mailchimp",
      category: "Marketing",
      description: "Plan campaigns and stay in touch with customers.",
      connected: false,
    },
  ],
  notifications: {
    email: true,
    mobile: false,
    desktop: true,
    team: true,
    orders: true,
    inventory: true,
    billing: true,
    invitations: true,
    digest: "Daily",
  },
};
export function useMembers() {
  const state = useStorage("hlquery-members-v1", structuredClone(seed));
  const role = (id) => state.value.roles.find((item) => item.id === id);
  const team = (id) => state.value.teams.find((item) => item.id === id);
  const teamMembers = (id) =>
    state.value.members.filter((member) => member.teamId === id);
  return { state, role, team, teamMembers };
}

// RFC-style CSV fields, including commas, escaped quotes, and embedded newlines.
export function parseMemberCsv(text) {
  const rows = [];
  let row = [],
    field = "",
    quoted = false,
    closed = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
        closed = true;
      } else field += char;
    } else if (char === '"') {
      if (field || closed) throw new Error("Unexpected quote in CSV field.");
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
      closed = false;
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      field = "";
      closed = false;
    } else {
      if (closed && char.trim())
        throw new Error("Unexpected text after a quoted CSV field.");
      if (!closed) field += char;
    }
  }
  if (quoted) throw new Error("A quoted CSV field was not closed.");
  row.push(field);
  if (row.some((value) => value.trim())) rows.push(row);
  if (rows.length < 2)
    throw new Error("Include a header and at least one member.");
  const headers = rows.shift().map((value) => value.trim().toLowerCase());
  if (new Set(headers).size !== headers.length)
    throw new Error("CSV headers must be unique.");
  if (!["name", "email"].every((name) => headers.includes(name)))
    throw new Error("CSV headers must include name and email.");
  if (rows.length > 500) throw new Error("Import up to 500 members at a time.");
  return rows.map((values, index) => {
    if (values.length !== headers.length)
      throw new Error(
        `Row ${index + 2} has a different number of fields than the header.`,
      );
    return Object.fromEntries(
      headers.map((header, i) => [header, values[i].trim()]),
    );
  });
}
