# CLI modules

[Shared document coordination](../docs/USAGE.md#coordinate-shared-documents) uses the common Git directory. Worker
briefs protect configured state paths. Worktree removal takes the same lock for its ledger write.

The separate [worktrees command](../docs/VERIFY.md#worktree-cleanup) combines Git inventory, optional GitHub reads and
the task ledger. Only an explicit removal token enables writes. Principal startup reads local inventory only.

[Repository map](../REPO_GRAPH.md) lists the configuration, rendering and lifecycle owners. The CLI shares local
diagnostics between doctor, context and verify. Candidate inspection reads Git objects, index entries and checkout
bytes. Verification compares scoped reports and projects the requested ledger transition in memory. Keep project command
execution, remote operations and ledger writes outside this path. See the [verification contract](../docs/VERIFY.md).

The optional [adaptive route](../README.md#adaptive-workflow) combines task and path minima. Keep risk advice separate
from gate selection. Briefs widen explicit affected paths to include assigned subtrees. Verification uses actual Git
paths.

[Feature specifications](../docs/VERIFY.md#feature-specifications) live in the coordination ledger. Diagnostics validate
assignments and decisions. Verification uses the same specification for candidate identity and matches criterion IDs
only against evaluated gate results.

[Summary reuse](../README.md#context-reuse-and-usage) hashes observed inputs. The caller owns cached briefs. Usage
accounting accepts exclusive counters only and keeps incomplete totals visible.
