# Optional JavaScript guidance

On 2026-12-20 the local change against `6c49d9d` added
[technology-javascript](../../profiles/technology-javascript.json) v0.1.0. The
[profile guide](../../profiles/README.md#javascript-and-typescript) records the source, selection and exceptions. The
change extends the catalogue within the existing composition contract. Roadmap scope and acceptance are unchanged.

The mixed-monorepo test checks the default brief, selects the profile for web, installs it in a temporary directory,
checks the web and worker briefs separately, compares applicable gates and previews a repeat update. The worker
component does not inherit the web selection in a focused brief. Full-context reviews may include all component rules
with their scopes. No project adoption, native agent benchmark or token savings claim.

Local verification passed typecheck and all 68 tests across seven files. Roadmap validation returned 80/80 with no
findings. Independent read-only review by `m10review` passed the profile (`de88a9b`) and tests (`b69519a`, `bc421f7`).
The reviewer did not execute the suite. No remote CI or publication.

## TypeScript and React, 2026-12-21

Against `d13a0d0`, separate technology profiles install local guides during apply for reading on demand. The focused
regression covers TypeScript alone, React with JavaScript alone, a React update, shared guide installation, brief
isolation, stable gates and an empty repeat update. No token benchmark was run.
