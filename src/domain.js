export const TABS = [
  { id: "dashboard", label: "Executive dashboard", icon: "◫" },
  { id: "reporting", label: "Reporting", icon: "▤" },
  { id: "customer-care", label: "Customer Care", icon: "◎" },
  { id: "operations", label: "Operations", icon: "⌖" },
  { id: "oversight", label: "Oversight", icon: "◈" },
];

const ACCESS = {
  executive: ["dashboard"],
  oversight: ["dashboard", "reporting", "customer-care", "operations", "oversight"],
  mdaHead: ["dashboard", "reporting", "customer-care", "operations", "oversight"],
  director: ["dashboard", "reporting", "customer-care", "operations", "oversight"],
  officer: ["reporting", "customer-care", "operations"],
  auditor: ["dashboard", "reporting", "customer-care", "operations", "oversight"],
  ict: ["ict"],
};

export function visibleTabs(role) {
  return ACCESS[role] ?? [];
}

export function canWrite(role) {
  return ["officer", "director", "mdaHead"].includes(role);
}

export function statusForPercentage(value, { green, amber }) {
  if (!Number.isFinite(value)) return "red";
  if (value >= green) return "green";
  if (value >= amber) return "amber";
  return "red";
}

export function mdaStatus(metrics) {
  const statuses = [
    statusForPercentage(metrics.timeliness, { green: 100, amber: 75 }),
    statusForPercentage(metrics.inspectionDelivery, { green: 90, amber: 70 }),
    statusForPercentage(metrics.compliance, { green: 80, amber: 60 }),
  ];
  return statuses.includes("red") ? "red" : statuses.includes("amber") ? "amber" : "green";
}

export function transitionReturn(record, action, role) {
  const next = { ...record };
  if (action === "submit" && role === "officer" && ["draft", "returned"].includes(record.status)) {
    next.status = "submitted";
  } else if (action === "review" && role === "director" && record.status === "submitted") {
    next.status = "reviewed";
  } else if (action === "return" && ["director", "mdaHead"].includes(role) && ["submitted", "reviewed"].includes(record.status)) {
    next.status = "returned";
  } else if (action === "approve" && role === "mdaHead" && record.status === "reviewed") {
    next.status = "approved";
    next.approvedAt = new Date().toISOString();
  } else {
    throw new Error("This role cannot perform that action in the current return state.");
  }
  return next;
}

export function formatPercent(value) {
  return `${Math.round(value)}%`;
}
