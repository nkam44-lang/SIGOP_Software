export const MDAS = [
  { id: "commerce", name: "Ministry of Commerce", short: "Commerce", sector: "Economy", timeliness: 100, inspections: 54, planned: 60, compliant: 38, inspected: 54, revenue: 18_450_000, target: 20_000_000, complaints: 23, resolved: 20 },
  { id: "environment", name: "Ministry of Environment", short: "Environment", sector: "Infrastructure", timeliness: 80, inspections: 36, planned: 45, compliant: 23, inspected: 36, revenue: 8_100_000, target: 9_000_000, complaints: 14, resolved: 10 },
  { id: "health", name: "Ministry of Health", short: "Health", sector: "Social", timeliness: 100, inspections: 48, planned: 50, compliant: 43, inspected: 48, revenue: 4_700_000, target: 5_000_000, complaints: 31, resolved: 29 },
  { id: "revenue", name: "Rivers State Internal Revenue Service", short: "Revenue Service", sector: "Economy", timeliness: 60, inspections: 40, planned: 60, compliant: 27, inspected: 40, revenue: 31_000_000, target: 30_000_000, complaints: 19, resolved: 12 },
  { id: "works", name: "Ministry of Works", short: "Works", sector: "Infrastructure", timeliness: 100, inspections: 28, planned: 30, compliant: 25, inspected: 28, revenue: 2_500_000, target: 3_000_000, complaints: 17, resolved: 16 },
];

export const INITIAL_RETURNS = [
  { id: "RET-2026-041", mdaId: "commerce", week: "2026-W41", status: "approved", inspections: 54, planned: 60, notes: "Market monitoring completed; follow-up notices issued.", updatedAt: "Today, 09:14", approvedAt: "2026-10-12T09:14:00.000Z" },
  { id: "RET-2026-041", mdaId: "environment", week: "2026-W41", status: "reviewed", inspections: 36, planned: 45, notes: "Air quality inspections are below target.", updatedAt: "Today, 08:42" },
  { id: "RET-2026-041", mdaId: "health", week: "2026-W41", status: "submitted", inspections: 48, planned: 50, notes: "Routine facility inspections.", updatedAt: "Yesterday, 16:20" },
  { id: "RET-2026-040", mdaId: "revenue", week: "2026-W41", status: "returned", inspections: 40, planned: 60, notes: "Please reconcile the inspection totals.", updatedAt: "Yesterday, 14:05" },
  { id: "RET-2026-041", mdaId: "works", week: "2026-W41", status: "approved", inspections: 28, planned: 30, notes: "Road project field checks completed.", updatedAt: "Today, 10:03", approvedAt: "2026-10-12T10:03:00.000Z" },
];

export const INITIAL_COMPLAINTS = [
  { id: "CC-1024", mdaId: "commerce", subject: "Market operating permit renewal", category: "Licensing", priority: "Normal", status: "In progress", received: "Today, 08:32" },
  { id: "CC-1023", mdaId: "commerce", subject: "Inspection follow-up request", category: "Inspection", priority: "High", status: "Open", received: "Yesterday, 15:10" },
  { id: "CC-1018", mdaId: "commerce", subject: "Levy payment receipt", category: "Revenue", priority: "Normal", status: "Resolved", received: "10 Oct, 11:42" },
  { id: "CC-987", mdaId: "environment", subject: "Noise complaint — Trans-Amadi", category: "Environment", priority: "High", status: "Open", received: "Today, 07:54" },
];

export const INITIAL_INSPECTIONS = [
  { id: "IN-2208", mdaId: "commerce", licensee: "Rivers Central Market", location: "Port Harcourt City", outcome: "Compliant", date: "Today, 09:02" },
  { id: "IN-2207", mdaId: "commerce", licensee: "Eastern Trade Hub", location: "Obio/Akpor", outcome: "Action required", date: "Today, 08:15" },
  { id: "IN-2206", mdaId: "commerce", licensee: "New Creek Foods", location: "Eleme", outcome: "Compliant", date: "Yesterday, 14:40" },
];

export const INITIAL_DIRECTIVES = [
  { id: "DIR-047", mdaId: "commerce", subject: "Submit Q3 market inspection summary", due: "16 Oct 2026", status: "Acknowledged" },
  { id: "DIR-046", mdaId: "environment", subject: "Address outstanding industrial emissions cases", due: "14 Oct 2026", status: "Overdue" },
  { id: "DIR-045", mdaId: "revenue", subject: "Reconcile September collection returns", due: "18 Oct 2026", status: "Awaiting acknowledgement" },
];
