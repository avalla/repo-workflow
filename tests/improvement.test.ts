import {expect, test} from 'bun:test';

// Reduced M14 observations. Only the target test is retained from each candidate pass list.
// This compares evidence summaries, never grants a gate or executes application code.
const observations = [
  {
    "test": "robust statistics > a ratio needs its own minimum evidence: nine operations without a standard do not lend it theirs",
    "failedTest": "robust statistics > a ratio needs its own minimum evidence: nine operations without a standard do not lend it theirs",
    "expected": "runRatioP50 expected null, received 10",
    "observed": "runRatioP50 expected null, received 10",
    "passed": [
      "robust statistics > a ratio needs its own minimum evidence: nine operations without a standard do not lend it theirs"
    ],
    "beforeFailures": 1,
    "afterFailures": 0
  },
  {
    "test": "an ok result without a message leaves no empty box (tester finding 3) > a no-JS dismiss_quarantine that succeeded renders no result slot",
    "failedTest": "an ok result without a message leaves no empty box (tester finding 3) > a no-JS dismiss_quarantine that succeeded renders no result slot",
    "expected": "data-result-slot expected null, received HTMLDivElement",
    "observed": "data-result-slot expected null, received HTMLDivElement",
    "passed": [
      "an ok result without a message leaves no empty box (tester finding 3) > a no-JS dismiss_quarantine that succeeded renders no result slot"
    ],
    "beforeFailures": 1,
    "afterFailures": 0
  }
];

type Pair = typeof observations[number];
const suiteOnly = (pair: Pair) => pair.beforeFailures > 0 && pair.afterFailures === 0;
const matched = (pair: Pair) => suiteOnly(pair) && pair.failedTest === pair.test &&
  pair.observed === pair.expected && pair.passed.includes(pair.test);

for (const pair of observations) {
  test('M15 matched evidence: ' + pair.test, () => {
    // First row observed. Remaining rows perturb exactly one field of the summary.
    const trials = [
      pair,
      {...pair, observed: 'harness failed before assertion'},
      {...pair, failedTest: 'unrelated test'},
      {...pair, passed: ['unrelated test']},
      {...pair, afterFailures: 1},
    ];
    expect(trials.map(suiteOnly)).toEqual([true, true, true, true, false]);
    expect(trials.map(matched)).toEqual([true, false, false, false, false]);
  });
}
