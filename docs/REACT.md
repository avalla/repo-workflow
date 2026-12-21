# React implementation and review

Use only for React components and Hooks. Follow the project design system, framework data loading and accessibility
rules. In mixed packages, ignore this guide for unrelated utilities.

## Implementation

- Keep rendering repeatable. Treat props and state as snapshots. Use functional updates when the next value depends on
  previous state. Derive filtered lists and totals directly from inputs.
- Call ordinary Hooks at the top level of a component or custom Hook, before early returns. React's `use` API has its
  own conditional call rules.
- Handle a user action in its event handler. Use Effects to synchronize external resources. Include reactive
  dependencies and release subscriptions, timers and pending work when inputs change or the component unmounts.
- Use stable domain keys for reorderable lists. Prefer semantic controls with accessible names and visible focus.

## Review changed behavior

1. Reorder a list with an edited row. Does the draft stay with its record?
2. Change inputs rapidly and unmount. Can a stale response win or a subscription survive cleanup?
3. Check keyboard operation, focus recovery and applicable empty, loading and error states. For SSR, compare initial
   server and client output. Record actual checks and gaps under existing project gates.

Sources include [React rules](https://react.dev/reference/rules) and
[choosing when to use Effects](https://react.dev/learn/you-might-not-need-an-effect).
