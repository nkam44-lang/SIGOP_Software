# SIGOP local demo

A dependency-free, browser-based prototype of the State Integrated Government MDA Performance & Oversight System. It demonstrates the executive overview and the four MDA work tabs: Reporting, Customer Care, Operations and Oversight.

## Run locally

Requirements: Python 3 and Node.js 20 or newer.

```sh
npm test
npm start
```

Open [http://localhost:4173](http://localhost:4173). The app uses sample Rivers State MDAs. Choose a role in the top bar to preview its tabs and workflow permissions. Executive, Service Oversight and Auditor roles can view across MDAs; MDA roles are restricted to the sample Commerce MDA. Use **Reset demo data** to restore the initial browser data.

## What works in this prototype

- Role-aware navigation and MDA selection for executive and oversight views.
- A sample state dashboard with KPI status, an MDA league table, returns and directives.
- Weekly return drafts with officer submission, director review/return and MDA Head approval.
- Complaint and inspection entry, directive acknowledgement and local persistence in browser storage.
- Responsive layout for desktop and smaller screens.
- Unit tests for KPI thresholds, role tabs and the return approval workflow.

## Important limitations

This is a user-interface and workflow demo, **not a production SIGOP deployment**. It has no real authentication, MFA, authorization boundary, server, central database, encrypted offline store, sync service, API, audit log, media storage/scanning, verified GPS, maps, export, notifications or backup/DR. Role selection is only a preview control and browser storage is not secure. Data is not shared between users or devices. Do not enter real, personal, confidential or government data.

Production implementation still requires the identity, data segregation, security, central services, client applications, integrations and operational controls described in the SIGOP design blueprint.
