# TypeScript implementation and review

## Implementation

- Treat untrusted payloads as `unknown`. Parse with the project's validator before constructing domain values. A type
  assertion cannot validate runtime data.
- Model mutually exclusive states with discriminated unions. For a closed union, use a `never` check where exhaustive
  handling matters. Handle unexpected wire values before dispatch.
- Keep inference for obvious locals and name reusable public contracts. Prefer existing generated types and regenerate
  them through the owning procedure. Keep compiler settings intact.
- Distinguish missing fields, explicit nulls and valid falsy values. For example, `minutes ?? fallback` preserves zero.

## Review changed behavior

1. Trace external data to its first use. Check malformed input, missing optional fields and unexpected variants.
2. For new `any`, non-null assertions, casts or suppressions, identify the proof or replace the escape with narrowing.
3. Check affected callers and run the project's typecheck and relevant runtime tests. Report any gaps separately.

See the
[TypeScript handbook on narrowing and exhaustiveness](https://www.typescriptlang.org/docs/handbook/2/narrowing.html).
