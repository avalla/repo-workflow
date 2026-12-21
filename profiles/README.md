# Representative profiles

Six baseline modules cover monorepo coordination, web/browser/accessibility, Supabase SQL/RLS, outbox workers, Unreal
native/hardware checks, and library/CLI consumers/packaging. They are specification-derived examples informed by
verified sources in [provenance](../docs/SOURCES.md), not tested support claims. No exact command is inferred. Empty
contributed-file lists avoid inventing installer behavior.

Presets are authoring selections: replace `<selected-component>` explicitly for each applicable component. Never apply
web rules to a worker automatically. SaaS delivery remains a separate dimension. A Supabase worker selects
database/outbox modules without web. An Unreal client can share a repository with a SaaS API. Local custom profiles use
the same schema and pinned IDs/versions; never auto-fetch. Unknown stacks receive core guidance plus missing
technical-gate coverage until a real profile exists.

Compatibility rejects mismatched scope/applicability, incompatible versions/settings, overlapping roots, duplicate
targets and declared conflicts. `conflicts` is symmetric within a scope even when declared on one side only. `requires`
inherits scope and exact version. Empty requirements/conflicts are intentional for these independent modules; synthetic
cases exercise those relationships.

## JavaScript and TypeScript

For the optional [JavaScript profile](technology-javascript.json), append this selection to the target component's
`profiles` array in `.repo-workflow.json`. Replace `web` with its component key, then preview and apply the
[update](../docs/USAGE.md).

```json
{ "id": "technology-javascript", "version": "0.1.0", "scope": "component:web" }
```

Select it explicitly for JS or TS components. Stack selectors require every listed label, so this profile leaves that
list empty. No preset enables it. The brief includes a short adaptation of the
[Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript) sections 2, 7 and 15. No network lookup,
formatter, lint package or extra gate is required. Project rules determine formatting, module exports and TypeScript
idioms. Review behavior before changing comparisons. For example, replacing `value == null` with `value === null` would
stop matching `undefined`.

## TypeScript and React

Select `technology-typescript` v0.1.0 for components declaring `typescript` in their stack. Select `technology-react`
v0.1.0 independently for React code, including JSX in JavaScript projects and shared UI packages. React selection is
explicit because projects may label their stack by framework. Use the same component scope syntax as above.

Each profile contributes a short rule and installs its own guide under `.repo-workflow/docs/`. Load the relevant
implementation section on demand and use the review section for changed behavior. See
[TypeScript](../docs/TYPESCRIPT.md) and [React](../docs/REACT.md). The guides add no gates or dependencies.
