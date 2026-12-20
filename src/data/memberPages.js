export const memberPages = [
  {
    page: "Teams Starter",
    slug: "team-starter",
    family: "teams",
  },
  {
    page: "Teams",
    slug: "teams",
    family: "teams",
  },
  {
    page: "Team Info",
    slug: "team-info",
    family: "teams",
  },
  {
    page: "Members Starter",
    slug: "members-starter",
    family: "members",
  },
  {
    page: "Team Members",
    slug: "team-members",
    family: "members",
  },
  {
    page: "Team Members (DataTables)",
    slug: "team-members-datatable",
    family: "members",
  },
  {
    page: "Import Members",
    slug: "import-members",
    family: "members",
  },
  {
    page: "Roles",
    slug: "roles",
    family: "roles",
  },
  {
    page: "Permissions - Toggler",
    slug: "permissions-toggle",
    family: "roles",
  },
  {
    page: "Permissions - Check",
    slug: "permissions-check",
    family: "roles",
  },
  {
    page: "Integrations",
    path: "/account/integrations",
    family: "connections",
  },
  {
    page: "Notifications",
    path: "/account/notifications",
    family: "connections",
  },
];
export const memberPath = (item) =>
  item.path || `/account/members/${item.slug}`;
