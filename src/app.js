import { canWrite, formatPercent, mdaStatus, statusForPercentage, TABS, transitionReturn, visibleTabs } from "./domain.js";
import { INITIAL_COMPLAINTS, INITIAL_DIRECTIVES, INITIAL_INSPECTIONS, INITIAL_RETURNS, MDAS } from "./seed.js";

const STORAGE_KEY = "sigop-demo-state-v1";
const ROLE_KEY = "sigop-demo-role-v1";
const MDA_KEY = "sigop-demo-mda-v1";
const ROLE_NAMES = {
  executive: "Executive viewer",
  oversight: "Service oversight",
  mdaHead: "MDA head",
  director: "Director / unit head",
  officer: "Officer",
  auditor: "Auditor",
  ict: "ICT administrator",
};
const ROLE_LABELS = {
  executive: "Executive",
  oversight: "Oversight",
  mdaHead: "MDA Head",
  director: "Director",
  officer: "Officer",
  auditor: "Auditor",
  ict: "ICT Admin",
};
const content = document.querySelector("#content");
const navigation = document.querySelector("#navigation");
const roleSelect = document.querySelector("#role-select");
const mdaSelect = document.querySelector("#mda-select");
const toast = document.querySelector("#toast");
const pageTitle = document.querySelector("#page-title");

function initialState() {
  return {
    returns: structuredClone(INITIAL_RETURNS),
    complaints: structuredClone(INITIAL_COMPLAINTS),
    inspections: structuredClone(INITIAL_INSPECTIONS),
    directives: structuredClone(INITIAL_DIRECTIVES),
  };
}

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored.returns) && Array.isArray(stored.complaints)) return stored;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return initialState();
}

let state = loadState();
let activeRole = ROLE_KEY in localStorage ? localStorage.getItem(ROLE_KEY) : "executive";
let activeMda = MDA_KEY in localStorage ? localStorage.getItem(MDA_KEY) : "all";
let activeTab = "dashboard";
let toastTimer;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function currentMda() {
  return MDAS.find((mda) => mda.id === activeMda) ?? MDAS[0];
}

function selectedMdas() {
  return activeMda === "all" ? MDAS : MDAS.filter((mda) => mda.id === activeMda);
}

function isCrossMdaRole() {
  return ["executive", "oversight", "auditor"].includes(activeRole);
}

function scopedRecords(records) {
  if (isCrossMdaRole() && activeMda === "all") return records;
  return records.filter((record) => record.mdaId === currentMda().id);
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function money(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function statusBadge(status) {
  const label = status.replaceAll("-", " ");
  return `<span class="badge badge-${escapeHtml(status.toLowerCase().replaceAll(" ", "-"))}">${escapeHtml(label)}</span>`;
}

function header(eyebrow, title, description, actions = "") {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${actions ? `<div class="heading-actions">${actions}</div>` : ""}</div>`;
}

function metricCard(label, value, detail, icon, tone = "") {
  return `<article class="metric-card ${tone}"><div class="metric-top"><span>${label}</span><span class="metric-icon">${icon}</span></div><strong class="metric-value">${value}</strong><span class="metric-detail">${detail}</span></article>`;
}

function mdaMetrics(mda) {
  return {
    timeliness: mda.timeliness,
    inspectionDelivery: (mda.inspections / mda.planned) * 100,
    compliance: (mda.compliant / mda.inspected) * 100,
  };
}

function navButton(tab) {
  return `<button class="nav-link ${activeTab === tab.id ? "active" : ""}" type="button" data-tab="${tab.id}" aria-current="${activeTab === tab.id ? "page" : "false"}"><span class="nav-icon">${tab.icon}</span><span>${tab.label}</span>${tab.id === "oversight" && state.directives.some((item) => item.status === "Overdue") ? '<span class="nav-count">2</span>' : ""}</button>`;
}

function renderNavigation() {
  const allowed = visibleTabs(activeRole);
  const tabs = TABS.filter((tab) => allowed.includes(tab.id));
  navigation.innerHTML = `${tabs.map(navButton).join("")}${allowed.includes("ict") ? `<button class="nav-link ${activeTab === "ict" ? "active" : ""}" type="button" data-tab="ict"><span class="nav-icon">⚙</span><span>ICT administration</span></button>` : ""}`;
}

function renderDashboard() {
  const mdas = selectedMdas();
  const statuses = mdas.map((mda) => ({ mda, status: mdaStatus(mdaMetrics(mda)) }));
  const green = statuses.filter((item) => item.status === "green").length;
  const amber = statuses.filter((item) => item.status === "amber").length;
  const red = statuses.filter((item) => item.status === "red").length;
  const approved = scopedRecords(state.returns).filter((record) => record.status === "approved").length;
  const pending = scopedRecords(state.returns).filter((record) => ["submitted", "reviewed"].includes(record.status)).length;
  const avgIndex = Math.round(mdas.reduce((total, mda) => {
    const metrics = mdaMetrics(mda);
    return total + (metrics.timeliness + metrics.inspectionDelivery + metrics.compliance) / 3;
  }, 0) / Math.max(mdas.length, 1));
  const sorted = [...statuses].sort((a, b) => {
    const score = (mda) => {
      const metrics = mdaMetrics(mda);
      return (metrics.timeliness + metrics.inspectionDelivery + metrics.compliance) / 3;
    };
    return score(a.mda) - score(b.mda);
  });
  const latest = scopedRecords(state.returns).slice(0, 4);
  const dashboardTitle = activeMda === "all" ? "State performance overview" : `${currentMda().short} performance overview`;
  const description = activeMda === "all"
    ? "A live view of MDA performance, weekly submissions and items requiring attention."
    : `Performance and oversight snapshot for ${currentMda().name}.`;

  return `${header("EXECUTIVE DASHBOARD", dashboardTitle, description, `<span class="updated-label"><span class="status-dot"></span>Updated just now</span>`)}
    <div class="metric-grid">
      ${metricCard(activeMda === "all" ? "State performance index" : "MDA performance index", `${avgIndex}<small>/100</small>`, "Weighted view of core indicators", "◔", "metric-primary")}
      ${metricCard(activeMda === "all" ? "MDAs on track" : "MDA status", activeMda === "all" ? green : statusBadge(statuses[0]?.status ?? "red"), `${green} green · ${amber} amber · ${red} red`, "✓", "metric-green")}
      ${metricCard("Returns approved", approved, `${pending} awaiting action`, "▤", "metric-blue")}
      ${metricCard("Open directives", scopedRecords(state.directives).filter((item) => item.status !== "Acknowledged").length, "Across selected MDAs", "⚑", "metric-orange")}
    </div>
    <div class="dashboard-grid">
      <section class="panel league-panel"><div class="panel-heading"><div><div class="eyebrow">PERFORMANCE</div><h2>MDA league table</h2></div><span class="muted">Lowest score first</span></div>
        <div class="league-list">${sorted.map(({ mda, status }, rank) => {
          const metrics = mdaMetrics(mda);
          const score = Math.round((metrics.timeliness + metrics.inspectionDelivery + metrics.compliance) / 3);
          return `<div class="league-row"><div class="league-rank">${String(rank + 1).padStart(2, "0")}</div><div class="league-name"><strong>${escapeHtml(mda.short)}</strong><small>${escapeHtml(mda.sector)}</small></div><div class="bar-track"><span class="bar-fill fill-${status}" style="width:${Math.max(score, 4)}%"></span></div><div class="league-score">${score}</div>${statusBadge(status)}</div>`;
        }).join("")}</div>
        <div class="legend"><span><i class="legend-dot green"></i>On track</span><span><i class="legend-dot amber"></i>At risk</span><span><i class="legend-dot red"></i>Needs attention</span></div>
      </section>
      <section class="panel status-panel"><div class="panel-heading"><div><div class="eyebrow">KPI STATUS</div><h2>State health</h2></div><span class="icon-muted">◉</span></div>
        <div class="health-total"><strong>${mdas.length}</strong><span>MDAs reporting</span></div>
        <div class="health-bars">${[["On track", green, "green"], ["At risk", amber, "amber"], ["Needs attention", red, "red"]].map(([label, count, color]) => `<div class="health-item"><div><span>${label}</span><strong>${count}</strong></div><div class="health-track"><span class="health-fill ${color}" style="width:${mdas.length ? (count / mdas.length) * 100 : 0}%"></span></div></div>`).join("")}</div>
      </section>
      <section class="panel tracker-panel"><div class="panel-heading"><div><div class="eyebrow">WEEKLY RETURNS</div><h2>Submission tracker</h2></div><button class="text-button" type="button" data-tab="reporting">View all <span>→</span></button></div>
        <div class="table-wrap"><table><thead><tr><th>MDA</th><th>Reporting week</th><th>Updated</th><th>Status</th></tr></thead><tbody>${latest.map((record) => `<tr><td><strong>${escapeHtml(MDAS.find((mda) => mda.id === record.mdaId)?.short ?? "MDA")}</strong></td><td>${escapeHtml(record.week)}</td><td>${escapeHtml(record.updatedAt)}</td><td>${statusBadge(record.status)}</td></tr>`).join("") || '<tr><td colspan="4" class="empty-cell">No returns yet.</td></tr>'}</tbody></table></div>
      </section>
      <section class="panel alerts-panel"><div class="panel-heading"><div><div class="eyebrow">FOLLOW-UP</div><h2>Alerts &amp; directives</h2></div><span class="alert-counter">${scopedRecords(state.directives).filter((item) => item.status !== "Acknowledged").length} open</span></div>
        <div class="alert-list">${scopedRecords(state.directives).filter((item) => item.status !== "Acknowledged").slice(0, 3).map((directive) => `<div class="alert-row"><span class="alert-mark ${directive.status === "Overdue" ? "is-red" : ""}">!</span><div><strong>${escapeHtml(directive.subject)}</strong><small>${escapeHtml(MDAS.find((mda) => mda.id === directive.mdaId)?.short ?? "")} · Due ${escapeHtml(directive.due)}</small></div>${statusBadge(directive.status === "Overdue" ? "Overdue" : "pending")}</div>`).join("") || '<p class="empty-state">No open directives.</p>'}</div>
      </section>
    </div>`;
}

function renderReporting() {
  const returns = scopedRecords(state.returns);
  const createForm = canWrite(activeRole) ? `<form id="return-form" class="inline-form">
      <label>Reporting week<input name="week" value="2026-W42" required pattern="\\d{4}-W\\d{2}" title="Use ISO week format, for example 2026-W42"></label>
      <label>Inspections conducted<input name="inspections" type="number" min="0" value="0" required></label>
      <label>Inspections planned<input name="planned" type="number" min="1" value="1" required></label>
      <label>Key issues / actions<input name="notes" maxlength="240" placeholder="Summary and recommended action"></label>
      <button class="button button-primary" type="submit">Save draft <span>＋</span></button>
    </form>` : "";
  const rows = returns.map((record) => {
    let actions = "";
    if (activeRole === "officer" && ["draft", "returned"].includes(record.status)) actions = `<button class="button button-small button-primary" data-action="submit" data-id="${escapeHtml(record.id)}" data-week="${escapeHtml(record.week)}">Submit</button>`;
    if (activeRole === "director" && record.status === "submitted") actions = `<button class="button button-small button-secondary" data-action="return" data-id="${escapeHtml(record.id)}" data-week="${escapeHtml(record.week)}">Return</button><button class="button button-small button-primary" data-action="review" data-id="${escapeHtml(record.id)}" data-week="${escapeHtml(record.week)}">Review</button>`;
    if (activeRole === "mdaHead" && record.status === "reviewed") actions = `<button class="button button-small button-secondary" data-action="return" data-id="${escapeHtml(record.id)}" data-week="${escapeHtml(record.week)}">Return</button><button class="button button-small button-primary" data-action="approve" data-id="${escapeHtml(record.id)}" data-week="${escapeHtml(record.week)}">Approve</button>`;
    return `<tr><td><strong>${escapeHtml(record.id)}</strong><small class="cell-sub">${escapeHtml(record.notes)}</small></td><td>${escapeHtml(record.week)}</td><td>${record.inspections} / ${record.planned}</td><td>${escapeHtml(record.updatedAt)}</td><td>${statusBadge(record.status)}</td><td class="action-cell">${actions || "—"}</td></tr>`;
  }).join("");
  return `${header("MDA WORKSPACE", "Reporting", "Prepare, review and approve structured weekly performance returns.", `<span class="due-chip"><span>◷</span> Due Monday, 12:00</span>`)}
    <div class="notice notice-info"><span class="notice-icon">i</span><div><strong>Weekly licensee monitoring return</strong><span>Cover Monday–Sunday inspections. Approved returns are locked and timestamped; corrections should be made as a linked amendment.</span></div></div>
    <section class="panel section-panel"><div class="panel-heading"><div><div class="eyebrow">WEEKLY SUBMISSIONS</div><h2>Return register <span class="count-pill">${returns.length}</span></h2></div><span class="muted">${escapeHtml(currentMda().name)}</span></div>
      ${createForm}
      <div class="table-wrap"><table><thead><tr><th>Return / notes</th><th>Week</th><th>Inspections</th><th>Last updated</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty-cell">No weekly returns. Create a draft to get started.</td></tr>'}</tbody></table></div>
      <div class="workflow-strip"><span>Capture</span><i>→</i><span>Review</span><i>→</i><span>Final approval</span><i>→</i><span>Central sync</span><small>Demo only: sync is not connected.</small></div>
    </section>
    <div class="info-grid"><article class="info-card"><span class="info-icon green-bg">✓</span><div><strong>Submission compliance</strong><span>${formatPercent(currentMda().timeliness)} on-time returns</span></div></article><article class="info-card"><span class="info-icon blue-bg">▧</span><div><strong>Evidence attachments</strong><span>Attach photos to records in Operations</span></div></article><article class="info-card"><span class="info-icon orange-bg">↗</span><div><strong>Export and integration</strong><span>Production export and API integration are not enabled in this demo.</span></div></article></div>`;
}

function renderCustomerCare() {
  const complaints = scopedRecords(state.complaints);
  return `${header("MDA WORKSPACE", "Customer Care", "Record enquiries, assign follow-up and keep resolution visible.", `<span class="sla-chip">SLA monitoring · Demo</span>`)}
    <div class="metric-grid metric-grid-compact">${metricCard("Received", complaints.length, "In selected MDA", "◎")}${metricCard("Resolved", complaints.filter((item) => item.status === "Resolved").length, "Marked resolved", "✓", "metric-green")}${metricCard("Open cases", complaints.filter((item) => item.status !== "Resolved").length, "Require a follow-up", "◷", "metric-orange")}${metricCard("SLA breaches", "—", "SLA clock not configured", "!", "metric-blue")}</div>
    <section class="panel section-panel"><div class="panel-heading"><div><div class="eyebrow">CASE MANAGEMENT</div><h2>Complaint register <span class="count-pill">${complaints.length}</span></h2></div><span class="muted">Walk-in · Phone · Email · Web · Social</span></div>
      ${canWrite(activeRole) ? `<form id="complaint-form" class="inline-form"><label>Complaint summary<input name="subject" required maxlength="100" placeholder="Briefly describe the enquiry"></label><label>Category<select name="category"><option>General enquiry</option><option>Licensing</option><option>Inspection</option><option>Revenue</option><option>Service delivery</option></select></label><label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Urgent</option></select></label><button class="button button-primary" type="submit">Log complaint <span>＋</span></button></form>` : ""}
      <div class="table-wrap"><table><thead><tr><th>Case</th><th>Summary</th><th>Category</th><th>Priority</th><th>Received</th><th>Status</th></tr></thead><tbody>${complaints.map((item) => `<tr><td><strong>${escapeHtml(item.id)}</strong></td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.category)}</td><td>${statusBadge(item.priority)}</td><td>${escapeHtml(item.received)}</td><td>${statusBadge(item.status.toLowerCase().replaceAll(" ", "-"))}</td></tr>`).join("") || '<tr><td colspan="6" class="empty-cell">No complaints have been logged.</td></tr>'}</tbody></table></div>
    </section>
    <p class="footnote">Citizen names and personal contact details are intentionally excluded from this sample. Complaint data is saved only in this browser.</p>`;
}

function renderOperations() {
  const inspections = scopedRecords(state.inspections);
  const mda = currentMda();
  return `${header("MDA WORKSPACE", "Operations", "Coordinate inspections and regulatory activity across licensees.", `<span class="location-chip">⌖ Rivers State · Sample locations</span>`)}
    <div class="metric-grid metric-grid-compact">${metricCard("Inspections conducted", mda.inspections, `of ${mda.planned} planned this period`, "⌖", "metric-blue")}${metricCard("Licensee compliance", formatPercent((mda.compliant / mda.inspected) * 100), `${mda.compliant} of ${mda.inspected} inspected`, "✓", "metric-green")}${metricCard("Revenue collected", money(mda.revenue), `Target ${money(mda.target)}`, "₦", "metric-orange")}${metricCard("Open follow-ups", inspections.filter((item) => item.outcome !== "Compliant").length, "Inspection actions required", "!", "metric-red")}</div>
    <div class="dashboard-grid operations-grid"><section class="panel section-panel"><div class="panel-heading"><div><div class="eyebrow">FIELD MONITORING</div><h2>Recent inspections <span class="count-pill">${inspections.length}</span></h2></div><span class="map-preview">⌖ Port Harcourt · Sample</span></div>
      ${canWrite(activeRole) ? `<form id="inspection-form" class="inline-form"><label>Licensee<input name="licensee" required maxlength="100" placeholder="Licensee or site name"></label><label>Location<input name="location" required maxlength="100" placeholder="LGA / community"></label><label>Outcome<select name="outcome"><option>Compliant</option><option>Partly compliant</option><option>Action required</option></select></label><button class="button button-primary" type="submit">Log inspection <span>＋</span></button></form>` : ""}
      <div class="table-wrap"><table><thead><tr><th>Record</th><th>Licensee</th><th>Location</th><th>Date</th><th>Outcome</th></tr></thead><tbody>${inspections.map((item) => `<tr><td><strong>${escapeHtml(item.id)}</strong></td><td>${escapeHtml(item.licensee)}</td><td>${escapeHtml(item.location)}</td><td>${escapeHtml(item.date)}</td><td>${statusBadge(item.outcome.toLowerCase().replaceAll(" ", "-"))}</td></tr>`).join("") || '<tr><td colspan="5" class="empty-cell">No inspections recorded.</td></tr>'}</tbody></table></div>
    </section><section class="panel map-panel"><div class="panel-heading"><div><div class="eyebrow">COVERAGE</div><h2>Geographic view</h2></div></div><div class="map-placeholder"><span class="map-grid"></span><span class="map-pin pin-one">⌖</span><span class="map-pin pin-two">⌖</span><span class="map-pin pin-three">⌖</span><div class="map-caption"><strong>Rivers State</strong><span>Illustrative only · Map not connected</span></div></div><div class="map-legend"><span><i class="legend-dot green"></i>Compliant</span><span><i class="legend-dot red"></i>Follow-up required</span></div></section></div>
    <div class="notice notice-warning"><span class="notice-icon">!</span><div><strong>Evidence and GPS are not captured in this prototype.</strong><span>Real field monitoring requires secure photo upload, malware scanning and verified location metadata.</span></div></div>`;
}

function renderOversight() {
  const directives = scopedRecords(state.directives);
  const mdas = selectedMdas();
  const rows = mdas.map((mda) => {
    const metrics = mdaMetrics(mda);
    return `<tr><td><strong>${escapeHtml(mda.short)}</strong></td><td>Return timeliness</td><td>${formatPercent(metrics.timeliness)}</td><td>${statusBadge(statusForPercentage(metrics.timeliness, { green: 100, amber: 75 }))}</td></tr><tr><td></td><td>Inspection delivery</td><td>${formatPercent(metrics.inspectionDelivery)}</td><td>${statusBadge(statusForPercentage(metrics.inspectionDelivery, { green: 90, amber: 70 }))}</td></tr><tr><td></td><td>Licensee compliance</td><td>${formatPercent(metrics.compliance)}</td><td>${statusBadge(statusForPercentage(metrics.compliance, { green: 80, amber: 60 }))}</td></tr>`;
  }).join("");
  const directiveForm = activeRole === "oversight" ? `<form id="directive-form" class="inline-form"><label>Directive for<select name="mdaId">${MDAS.map((mda) => `<option value="${mda.id}">${escapeHtml(mda.short)}</option>`).join("")}</select></label><label>Directive<input name="subject" required maxlength="140" placeholder="Action requested"></label><label>Due date<input name="due" type="date" required></label><button class="button button-primary" type="submit">Issue directive <span>＋</span></button></form>` : "";
  const directiveRows = directives.map((directive) => {
    const canAck = activeRole === "mdaHead" && directive.mdaId === currentMda().id && directive.status === "Awaiting acknowledgement";
    return `<tr><td><strong>${escapeHtml(directive.id)}</strong></td><td>${escapeHtml(directive.subject)}</td><td>${escapeHtml(MDAS.find((mda) => mda.id === directive.mdaId)?.short ?? "")}</td><td>${escapeHtml(directive.due)}</td><td>${statusBadge(directive.status === "Awaiting acknowledgement" ? "pending" : directive.status)}</td><td>${canAck ? `<button class="button button-small button-secondary" data-action="acknowledge" data-id="${escapeHtml(directive.id)}">Acknowledge</button>` : "—"}</td></tr>`;
  }).join("");
  return `${header("CONTROL & ACCOUNTABILITY", "Oversight", "Review core performance indicators, follow directives and monitor the audit trail.", `<span class="read-only-chip">${canWrite(activeRole) ? "Role permissions apply" : "Read-only view"}</span>`)}
    <div class="notice notice-info"><span class="notice-icon">i</span><div><strong>Core KPI thresholds are illustrative.</strong><span>Production KPI definitions, weights and approval controls must be configured and approved by the Service Oversight authority.</span></div></div>
    <section class="panel section-panel"><div class="panel-heading"><div><div class="eyebrow">PERFORMANCE SCORECARD</div><h2>MDA × KPI status</h2></div><span class="muted">Core indicators · Sample values</span></div><div class="table-wrap"><table><thead><tr><th>MDA</th><th>Indicator</th><th>Value</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div></section>
    <section class="panel section-panel"><div class="panel-heading"><div><div class="eyebrow">EXECUTIVE DIRECTIVES</div><h2>Directive register <span class="count-pill">${directives.length}</span></h2></div></div>${directiveForm}<div class="table-wrap"><table><thead><tr><th>Reference</th><th>Directive</th><th>MDA</th><th>Due</th><th>Status</th><th>Action</th></tr></thead><tbody>${directiveRows || '<tr><td colspan="6" class="empty-cell">No directives.</td></tr>'}</tbody></table></div></section>
    <section class="panel audit-panel"><span class="audit-icon">◈</span><div><strong>Audit trail preview</strong><span>Changes made in this demo stay in local browser storage and are not an append-only or tamper-evident audit record.</span></div><span class="audit-status">Not production-ready</span></section>`;
}

function renderIct() {
  return `${header("ADMIN CONSOLE", "ICT administration", "A placeholder for MDA user and device administration.", `<span class="read-only-chip">Demo placeholder</span>`)}
    <section class="panel section-panel"><div class="empty-admin"><span class="empty-admin-icon">⚙</span><h2>Identity administration is not implemented</h2><p>User registration, MFA, nominal-roll verification, device binding, account lockout and privilege approvals require a secure identity service. This local demo must not be used to manage real accounts.</p></div></section>`;
}

function render() {
  const allowedTabs = visibleTabs(activeRole);
  if (activeRole === "ict") {
    if (activeTab !== "ict") activeTab = "ict";
  } else if (!allowedTabs.includes(activeTab)) {
    activeTab = allowedTabs[0] ?? "dashboard";
  }
  renderNavigation();
  roleSelect.value = activeRole;
  mdaSelect.innerHTML = `<option value="all">All MDAs</option>${MDAS.map((mda) => `<option value="${mda.id}">${escapeHtml(mda.short)}</option>`).join("")}`;
  if (!isCrossMdaRole() && activeMda === "all") activeMda = "commerce";
  mdaSelect.value = activeMda;
  mdaSelect.disabled = !isCrossMdaRole();
  const titles = {
    dashboard: "Executive overview",
    reporting: "Reporting",
    "customer-care": "Customer Care",
    operations: "Operations",
    oversight: "Oversight",
    ict: "ICT administration",
  };
  pageTitle.textContent = titles[activeTab] ?? "SIGOP";
  const pages = {
    dashboard: renderDashboard,
    reporting: renderReporting,
    "customer-care": renderCustomerCare,
    operations: renderOperations,
    oversight: renderOversight,
    ict: renderIct,
  };
  content.innerHTML = pages[activeTab]?.() ?? "";
}

function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const values = Object.fromEntries(new FormData(form));

  if (form.id === "return-form") {
    const record = {
      id: `RET-${Date.now()}`,
      mdaId: currentMda().id,
      week: values.week,
      status: "draft",
      inspections: Number(values.inspections),
      planned: Number(values.planned),
      notes: values.notes || "Weekly monitoring return.",
      updatedAt: "Just now",
    };
    if (record.inspections > record.planned) {
      notify("Inspections conducted cannot exceed inspections planned.");
      return;
    }
    state.returns.unshift(record);
    saveState();
    render();
    notify("Weekly return saved as a draft.");
  } else if (form.id === "complaint-form") {
    state.complaints.unshift({
      id: `CC-${Date.now().toString().slice(-6)}`,
      mdaId: currentMda().id,
      subject: values.subject,
      category: values.category,
      priority: values.priority,
      status: "Open",
      received: "Just now",
    });
    saveState();
    render();
    notify("Complaint added to the register.");
  } else if (form.id === "inspection-form") {
    state.inspections.unshift({
      id: `IN-${Date.now().toString().slice(-6)}`,
      mdaId: currentMda().id,
      licensee: values.licensee,
      location: values.location,
      outcome: values.outcome,
      date: "Just now",
    });
    saveState();
    render();
    notify("Inspection recorded.");
  } else if (form.id === "directive-form") {
    const due = new Date(`${values.due}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    state.directives.unshift({
      id: `DIR-${String(Date.now()).slice(-3)}`,
      mdaId: values.mdaId,
      subject: values.subject,
      due,
      status: "Awaiting acknowledgement",
    });
    saveState();
    render();
    notify("Directive added to the register.");
  }
}

function handleAction(button) {
  const action = button.dataset.action;
  const recordId = button.dataset.id;
  if (action === "acknowledge") {
    const directive = state.directives.find((item) => item.id === recordId);
    if (!directive || activeRole !== "mdaHead" || directive.mdaId !== currentMda().id) return;
    directive.status = "Acknowledged";
    saveState();
    render();
    notify("Directive acknowledged.");
    return;
  }
  const record = state.returns.find((item) => item.id === recordId && item.week === button.dataset.week && item.mdaId === currentMda().id);
  if (!record) return;
  try {
    Object.assign(record, transitionReturn(record, action, activeRole));
    record.updatedAt = "Just now";
    saveState();
    render();
    const messages = {
      submit: "Return submitted for review.",
      review: "Return reviewed.",
      return: "Return sent back for correction.",
      approve: "Return approved and locked.",
    };
    notify(messages[action]);
  } catch (error) {
    notify(error.message);
  }
}

navigation.addEventListener("click", (event) => {
  const button = event.target.closest("[data-tab]");
  if (!button) return;
  activeTab = button.dataset.tab;
  render();
});

content.addEventListener("click", (event) => {
  const tabButton = event.target.closest("[data-tab]");
  if (tabButton) {
    activeTab = tabButton.dataset.tab;
    render();
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (actionButton) handleAction(actionButton);
});

content.addEventListener("submit", (event) => {
  event.preventDefault();
  handleSubmit(event);
});

roleSelect.addEventListener("change", () => {
  activeRole = roleSelect.value;
  if (isCrossMdaRole() && activeMda === "commerce") activeMda = "all";
  if (!isCrossMdaRole()) activeMda = "commerce";
  localStorage.setItem(ROLE_KEY, activeRole);
  localStorage.setItem(MDA_KEY, activeMda);
  activeTab = activeRole === "ict" ? "ict" : visibleTabs(activeRole)[0];
  render();
});

mdaSelect.addEventListener("change", () => {
  if (!isCrossMdaRole()) return;
  activeMda = mdaSelect.value;
  localStorage.setItem(MDA_KEY, activeMda);
  render();
});

document.querySelector("#reset-demo").addEventListener("click", () => {
  state = initialState();
  localStorage.removeItem(STORAGE_KEY);
  saveState();
  render();
  notify("Demo records were reset.");
});

render();
