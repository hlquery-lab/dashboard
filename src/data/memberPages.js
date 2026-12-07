export const memberPages = [
  {
    page: "Teams Starter",
    slug: "team-starter",
    family: "teams",
    description: "Bring the right people together. Start your next team.",
  },
  {
    page: "Teams",
    slug: "teams",
    family: "teams",
    description: "Organize your people around the work they do best.",
  },
  {
    page: "Team Info",
    slug: "team-info",
    family: "teams",
    description: "Your team's people, purpose, and settings.",
  },
  {
    page: "Members Starter",
    slug: "members-starter",
    family: "members",
    description:
      "Build your workspace together. Invite your first collaborator.",
  },
  {
    page: "Team Members",
    slug: "team-members",
    family: "members",
    description: "Meet the people behind your workspace.",
  },
  {
    page: "Team Members (DataTables)",
    slug: "team-members-datatable",
    family: "members",
    description: "Search, filter, and manage every workspace member.",
  },
  {
    page: "Import Members",
    slug: "import-members",
    family: "members",
    description: "Bring your team into the workspace with a CSV import.",
  },
  {
    page: "Roles",
    slug: "roles",
    family: "roles",
    description: "Give each person the access they need.",
  },
  {
    page: "Permissions - Toggler",
    slug: "permissions-toggle",
    family: "roles",
    description: "Fine-tune role permissions with simple switches.",
  },
  {
    page: "Permissions - Check",
    slug: "permissions-check",
    family: "roles",
    description: "Review and adjust access across your workspace.",
  },
  {
    page: "Integrations",
    path: "/account/integrations",
    family: "connections",
    description: "Bring your everyday tools into your workflow.",
  },
  {
    page: "Notifications",
    path: "/account/notifications",
    family: "connections",
    description: "Choose the updates you want and where they appear.",
  },
];
export const memberPath = (item) =>
  item.path || `/account/members/${item.slug}`;
