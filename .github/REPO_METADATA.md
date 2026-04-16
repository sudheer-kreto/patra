# GitHub Repository Metadata

Suggested values when creating / updating the GitHub repository.

## Repository description (short, under 350 chars)

> Patra — the universal schema for government correspondence. One
> schema, every notice, every agency. IRS CP2000, state unemployment
> rate notices, OSHA citations, workers comp audits — normalized into
> a single typed JSON envelope. Open standard, MIT-licensed,
> maintained by Kreto Systems.

## Website URL

```
https://patra.kreto.ai
```

(or link to the npm package / docs site if a dedicated domain isn't
set up yet)

## Topics (tags)

```
government
compliance
tax
unemployment
irs
osha
eeoc
cpa
payroll
schema
json-schema
open-standard
typescript
notices
workers-compensation
aca
ugcs
patra
```

Exactly one of these should be primary:

- Primary topic: `open-standard`

## About section

- Description: *Universal schema for government correspondence*
- Website: *(link above)*
- Topics: *(from the list above — pick 10–15 most relevant)*
- Include in the home page: ✓ Releases ✓ Packages

## Default branch

`main`

## Branch protection (recommended)

- Require pull request reviews: 1
- Require status checks to pass: `test`, `typecheck`, `build`
- Require branches to be up to date: ✓
- Include administrators: ✓ (keeps maintainers honest)

## Issue templates (to add later)

Suggested `.github/ISSUE_TEMPLATE/`:

- `new-agency.md`   — "Add a new agency to the registry"
- `new-notice-type.md` — "Add a new notice type"
- `bug-report.md`   — standard bug report
- `schema-change.md` — "Propose a breaking schema change (ADR)"

## PR template (to add later)

`.github/pull_request_template.md` — checklist mirroring
CONTRIBUTING.md §PR checklist.
