# coverage-gate Specification

## Purpose
Measure line, branch and function coverage for each tracked code file. Count only coverage from the real source of each file. The capability also has a requirement for transformed code. A test runs that code in a child process.
## Requirements
### Requirement: Code inventory
The coverage gate MUST measure each code file that Git tracks. A code file has one of these extensions: `.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.cts`, `.jsx`, `.tsx`, `.html` or `.sh`. A file with a name that ends with `.test.mjs` is a test file and is not in the inventory.
Origin: spec-first

#### Scenario: Include each tracked JS file `coverage-gate-001`
- **WHEN** Git tracks `vite.config.js`, `src/ui.js`, `scripts/format.mjs` and `src/types.ts`
- **THEN** the inventory contains the four files

#### Scenario: Do not include test files `coverage-gate-002`
- **WHEN** Git tracks `src/orbit.test.mjs`
- **THEN** the inventory does not contain the file

#### Scenario: Include HTML files and shell files `coverage-gate-011`
- **WHEN** Git tracks `index.html` and `scripts/dev-fresh.sh`
- **THEN** the inventory contains the two files

#### Scenario: Stop for an untracked code file `coverage-gate-010`
- **WHEN** the project has the code file `src/draft.js`
- **AND** Git does not track or ignore the file
- **THEN** the coverage gate stops the build

#### Scenario: Stop when Git cannot list the files `coverage-gate-029`
- **WHEN** Git cannot list the tracked files or the untracked files
- **THEN** the coverage gate stops with a message from Git

### Requirement: Coverage measurement
The coverage gate MUST run each tracked test file with node:test coverage, except the allocation test files. It MUST record the line, branch and function counts for each file in the inventory.
Origin: spec-first

#### Scenario: Run each tracked test file `coverage-gate-003`
- **WHEN** Git tracks test files in `src` and in other folders
- **THEN** the coverage gate runs each tracked test file that is not an allocation test file

#### Scenario: Read the counts for a loaded file `coverage-gate-004`
- **WHEN** the coverage report has an entry for `src/orbit.js`
- **THEN** the gate records the total and the covered lines, branches and functions from that entry

#### Scenario: Use the worst entry for a file with two or more entries `coverage-gate-044`
- **WHEN** the coverage report has two or more entries for one file
- **THEN** for each metric, the gate uses the entry with the most not-covered items
- **AND** when two entries have the same number of not-covered items, the gate uses the entry with the smaller total

#### Scenario: Give 0% coverage to a JS file that no test loads `coverage-gate-005`
- **WHEN** no test loads `src/ui.js`
- **THEN** the gate records `src/ui.js` as not loaded
- **AND** the gate records each physical line of the file as not covered

#### Scenario: Mark a file with all counts covered as complete `coverage-gate-006`
- **WHEN** a file has all its lines, branches and functions covered
- **THEN** the gate records the file as complete

#### Scenario: Run the allocation tests without coverage `coverage-gate-007`
- **WHEN** the gate runs
- **THEN** the gate runs each allocation test file in its own process with `--expose-gc` and without coverage
- **AND** the trace gate uses the results of these tests

#### Scenario: Run the allocation tests at the same time as the main run `coverage-gate-022`
- **WHEN** the gate starts the test runs
- **THEN** the gate starts the main run and each allocation run at the same time
- **AND** the gate waits until each run is complete

#### Scenario: Stop when a test run cannot start `coverage-gate-026`
- **WHEN** the test runner or one test run stops with an error or writes no result file
- **THEN** the coverage gate stops the build
- **AND** the gate shows the status of the run

#### Scenario: Stop for a failed test run without a failed test `coverage-gate-035`
- **WHEN** a test run stops with a status that is not 0
- **AND** its result file has no test with the status `fail`
- **THEN** the coverage gate stops the build

#### Scenario: Mark an HTML file without inline scripts as complete `coverage-gate-012`
- **WHEN** an HTML file has no script element with code in it, no event handler attribute and no `javascript:` URL
- **THEN** the gate records the file as complete

#### Scenario: Measure a script element with a src text that is not the src attribute `coverage-gate-041`
- **WHEN** the start tag of a script element has the text `src=` only in another attribute name or in a quoted value
- **THEN** the gate records each line of the code in that script element as not covered

#### Scenario: Give 0% coverage to event handler attributes and javascript URLs `coverage-gate-042`
- **WHEN** an HTML file has an event handler attribute, such as `onclick`, or a `javascript:` URL
- **THEN** the gate records the file as not loaded
- **AND** the gate records one not-covered line for each attribute and each URL

#### Scenario: Give 0% coverage to the inline scripts of an HTML file `coverage-gate-013`
- **WHEN** an HTML file has script elements with code in them
- **THEN** the gate records the file as not loaded
- **AND** the gate records each line of that code as not covered

#### Scenario: Give 0% coverage to a shell file `coverage-gate-014`
- **WHEN** the inventory contains `scripts/dev-fresh.sh`
- **THEN** the gate records the file as not loaded
- **AND** the gate records each physical line of the file as not covered

#### Scenario: Run the tests without the Node options of the gate environment `coverage-gate-015`
- **WHEN** the environment of the gate has `NODE_OPTIONS`, `NODE_V8_COVERAGE` or `NODE_TEST_CONTEXT`
- **THEN** the test runs do not get these values from the gate environment
- **AND** each test run gets the test guard in `NODE_OPTIONS`
- **AND** each test run gets the hash of `inventory.json` in `GEV_SPEC_INVENTORY`

#### Scenario: Stop for a Node version that is not the pinned version `coverage-gate-016`
- **WHEN** the Node version is not equal to the version in `.node-version`
- **THEN** the coverage gate stops the build

#### Scenario: Stop for a local dotenv file that is not empty `coverage-gate-047`
- **WHEN** the project root has a file `.env` or a file with a name that starts with `.env.`
- **AND** Git does not track the file, and the file is not empty
- **THEN** the coverage gate stops the build before the gate starts the test runs
- **AND** the gate shows the file and tells you to make the file empty, or to run `make gates` when Git ignores the file

### Requirement: Test results
The coverage gate MUST read test results only from the result files that it named for its test runs. It makes a new result folder for each measurement.
Origin: spec-first

#### Scenario: Stop for a result file that the gate did not name `coverage-gate-030`
- **WHEN** the result folder has a test result file that the gate did not name
- **THEN** the coverage gate stops the build
- **AND** the gate does not read that file

### Requirement: No coverage ignore comments or filter options
A tracked file MUST NOT remove code from the coverage measurement. The coverage filter options of node:test are `--test-coverage-exclude` and `--test-coverage-include`.
Origin: spec-first

#### Scenario: Stop for a code file that imports a test file `coverage-gate-043`
- **WHEN** a file in the inventory loads a file with a name that ends with `.test.mjs` with `import` or `require`
- **THEN** the coverage gate stops the build
- **AND** the gate shows the file and the line

#### Scenario: Stop for a coverage ignore comment `coverage-gate-008`
- **WHEN** a file in the inventory has a `node:coverage` ignore, disable or enable comment, or a `c8`, `v8` or `istanbul` ignore comment
- **THEN** the coverage gate stops the build
- **AND** the gate shows the file and the line

#### Scenario: Stop for a coverage filter option `coverage-gate-017`
- **WHEN** a tracked code file, JSON file or YAML file other than `scripts/spec/gates.mjs` and its test file contains a coverage filter option of node:test
- **THEN** the coverage gate stops the build

### Requirement: True coverage
The coverage gate MUST count only code that runs from the real source of a code file. The gate calculates the content hash of each code file before the test runs start.
Origin: spec-first

#### Scenario: Stop for code that runs under the name of a code file `coverage-gate-018`
- **WHEN** a test runs code with the file name or URL of a file in the inventory
- **AND** the code is not equal to the content of that file at the start of the run
- **AND** the ledger entry of that file does not record untrue coverage
- **THEN** the coverage gate stops the build
- **AND** the gate shows the file

#### Scenario: Do not stop for code that a test imports from a code file `coverage-gate-019`
- **WHEN** a test imports a file in the inventory
- **THEN** the coverage gate does not stop the build for that file

#### Scenario: Give 0% coverage to a file with untrue coverage `coverage-gate-021`
- **WHEN** a test runs code with the file name of a file in the inventory and the code is not equal to the file
- **THEN** the gate records the file as not loaded
- **AND** the gate records each physical line of the file as not covered

#### Scenario: Stop for a module hook that changes a code file `coverage-gate-020`
- **WHEN** a test registers a module hook that loads other source for a file in the inventory
- **THEN** the coverage gate stops the build

#### Scenario: Stop for a code file that changes during the run `coverage-gate-023`
- **WHEN** the content hash of a file in the inventory after the test runs is not equal to its hash before the runs
- **THEN** the coverage gate stops the build
- **AND** the gate shows the file

#### Scenario: Give 0% coverage to a file that no guard checked `coverage-gate-024`
- **WHEN** the coverage report has an entry for a file in the inventory
- **AND** no test guard checked the source of that file
- **THEN** the gate records the file as not loaded and as untrue

### Requirement: Test guard
The test guard MUST load into each process of a gate test run. It MUST record the files that it checked, the errors that it found and the assertion counts of each test.
Origin: spec-first

#### Scenario: Give the guard to a child process that collects coverage `coverage-gate-025`
- **WHEN** a test starts a child process with `NODE_V8_COVERAGE` in its environment
- **THEN** the child process gets the test guard as the first preload in `NODE_OPTIONS`, also when `NODE_OPTIONS` already loads the guard
- **AND** the child process keeps the result of `util.promisify` for `execFile`

#### Scenario: Do not check the sources in a worker thread `coverage-gate-039`
- **WHEN** the test guard loads into a worker thread of a gate run, and the worker thread has the environment of its process
- **THEN** the guard does not check the sources, does not count the assertions and writes no results
- **AND** the guard gives the gate values to the child processes that the worker thread starts

#### Scenario: Give the gate values to the child processes of a test runner without an inspector `coverage-gate-040`
- **WHEN** a node:test runner without an inspector starts a child process that writes coverage to the coverage folder of the runner
- **AND** a preload of the runner removed `GEV_SPEC_OUT` from the environment of the runner
- **THEN** the child process gets the gate values and gets the test guard as the first preload

#### Scenario: Do nothing in a process that is not part of a gate run `coverage-gate-027`
- **WHEN** a process loads the test guard without `GEV_SPEC_OUT` in its environment
- **THEN** the guard does nothing

#### Scenario: Write the guard results of each process `coverage-gate-028`
- **WHEN** a process with the test guard exits
- **THEN** the guard writes the checked files, the errors and the assertion counts to a file in the guard folder

#### Scenario: Give the gate values to a child process that writes coverage to the coverage folder of the test process `coverage-gate-031`
- **WHEN** a test starts a child process that writes coverage to the coverage folder of the test process
- **THEN** the child process gets the gate values of `GEV_SPEC_OUT`, `GEV_SPEC_ROOT` and `GEV_SPEC_INVENTORY`
- **AND** the gate values replace the values from the test, also when the child process gets the environment of the test process

#### Scenario: Keep the values from the test in a child process with its own coverage folder `coverage-gate-032`
- **WHEN** a test starts a child process that writes coverage to a different folder
- **THEN** the child process keeps the values of `GEV_SPEC_OUT`, `GEV_SPEC_ROOT` and `GEV_SPEC_INVENTORY` from the test

#### Scenario: Stop a process with a changed `inventory.json` file `coverage-gate-033`
- **WHEN** the test guard starts in a process with `GEV_SPEC_OUT` in its environment
- **AND** the hash of `inventory.json` is not equal to the hash in `GEV_SPEC_INVENTORY`
- **THEN** the guard stops the process with an error

#### Scenario: Stop for an `inventory.json` file that changes during the run `coverage-gate-034`
- **WHEN** the content of `.gev-cache/spec/inventory.json` after the test runs is not equal to its content before the runs
- **THEN** the coverage gate stops the build

#### Scenario: Load the guard before the other preloads of a child process `coverage-gate-036`
- **WHEN** a test starts a child process with a preload that removes `GEV_SPEC_OUT`, in `NODE_OPTIONS` or on the command line
- **THEN** the guard of the child process loads before that preload
- **AND** the guard writes its results to the guard folder

#### Scenario: Stop for a process that collects coverage without an inspector `coverage-gate-037`
- **WHEN** a process with `GEV_SPEC_OUT` and `NODE_V8_COVERAGE` in its environment cannot start an inspector session
- **AND** the process is not a node:test runner that runs its tests in child processes
- **THEN** the guard writes an error that names no file to the guard folder
- **AND** the coverage gate stops the build for that error

#### Scenario: Do not check the sources in a test runner or a process without coverage that has no inspector `coverage-gate-038`
- **WHEN** a process with `GEV_SPEC_OUT` in its environment cannot start an inspector session
- **AND** the process is a node:test runner that runs its tests in child processes, or it has no `NODE_V8_COVERAGE`
- **THEN** the guard does not check the sources, does not count the assertions and writes no results
- **AND** the guard gives the gate values to the child processes that collect coverage

#### Scenario: Keep the assertion results on a Node version without the test context function `coverage-gate-045`
- **WHEN** the test guard starts in the main thread of a process with an inspector session and `GEV_SPEC_OUT`
- **AND** `node:test` has no function `getTestContext`
- **THEN** the guard does not count the assertions, and each assertion gives its usual result
- **AND** the guard writes an error that names no file to the guard folder, so the coverage gate stops the build

#### Scenario: Skip the tests that need assertion counts on a Node version without the test context function `coverage-gate-046`
- **WHEN** the tests of the gates run on a Node version with a `node:test` module without the function `getTestContext`
- **THEN** each test that needs the guard to count assertions has a skip reason that names the Node version and the function
- **AND** the other tests of the gates have no skip reason
- **AND** on a Node version with the function, the skip option of each test that needs the guard to count assertions is false

### Requirement: Run exit
The coverage gate MUST start each test run with the option `--test-force-exit`. A run then exits when a test leaves a live timer. The test guard MUST record each timer or immediate that keeps the event loop alive when a test process exits. The gate MUST stop the build for that record.
Origin: spec-first

#### Scenario: Exit a test run that leaves a live timer `coverage-gate-048`
- **WHEN** the gate starts a test run with the arguments of `buildTestRuns()`
- **AND** a test in that run arms an interval and then fails an assertion
- **THEN** the run exits with the status 1
- **AND** the result file of the run has the record of the failed test with the status `fail`

#### Scenario: Record a live timer at the exit of a test process `coverage-gate-049`
- **WHEN** a test process with the guard exits
- **AND** a `Timeout` or an `Immediate` keeps the event loop alive at that time
- **THEN** the guard writes a leak record with the test file and the kept resource types to the guard folder
- **AND** the coverage gate stops the build with the error `GATES-TEST-LEAK` and shows the test file
- **AND** the gate does not record untrue coverage for any code file because of that record

#### Scenario: Record no leak for a test process without a live timer `coverage-gate-050`
- **WHEN** a test process with the guard exits
- **AND** no `Timeout` and no `Immediate` keeps the event loop alive at that time
- **THEN** the guard writes an empty leak list
- **AND** the coverage gate reports no live-timer error for that process

### Requirement: Trace record durability
The trace reporter MUST write each finished test record itself, synchronously, to a `.sync` file beside its own destination. That record then survives a `--test-force-exit` that ends the process before Node's own destination stream flushes. The reporter MUST open that file only when the signal option is a real `AbortSignal` and the process arguments name its own destination. Without this check, a direct call could open the file with no such signal. That call could then corrupt the real destination of a run in the same process.
Origin: spec-first

#### Scenario: findOwnDestination pairs a reporter flag with its own destination `coverage-gate-051`
- **WHEN** `findOwnDestination()` reads an argument list with several `--test-reporter`/`--test-reporter-destination` pairs
- **THEN** it returns the destination paired with the reporter whose path matches the given module path
- **AND** it returns null for an argument list that names no reporter whose path matches the given module path

#### Scenario: only a real AbortSignal opens the reporter's own destination `coverage-gate-052`
- **WHEN** the reporter runs with a `signal` option that is a real `AbortSignal`, and `process.execArgv` names this module's own destination
- **THEN** it opens and writes that destination's `.sync` file
- **AND** the same call with no `AbortSignal` opens no file, even with the same `process.execArgv`

### Requirement: Reporter output durability
A test-file child process of a gate run MUST keep its standard output in blocking mode. Node marks such a process with the environment variable `NODE_TEST_CONTEXT=child-v8`. With blocking mode, `--test-force-exit` cannot end that process before its queued reporter output reaches the parent. Without blocking mode, the process can exit before a queued part of its reporter output reaches the parent, and the parent gets no error. Then the gate counts too few tests and scenario links for the test file of that process.
Origin: spec-first

#### Scenario: Set the standard output of a test-file child to blocking mode `coverage-gate-053`
- **WHEN** the test guard starts with `GEV_SPEC_OUT` in a process where `NODE_TEST_CONTEXT` is equal to `child-v8`
- **THEN** the guard sets the standard output of that process to blocking mode
- **AND** when that standard output has no blocking-mode function, the guard gives no error

#### Scenario: Do not change the standard output of another process `coverage-gate-054`
- **WHEN** the test guard starts in a process without `GEV_SPEC_OUT`, or in a process where `NODE_TEST_CONTEXT` is not set or is not equal to `child-v8`
- **THEN** the guard does not change the standard output of that process

### Requirement: Exact process coverage
The coverage gate MUST replace loaded lcov records with the exact merge of per-process V8 coverage.

The lcov report names LF as lines found.
The lcov report names LH as lines hit.
The lcov report names BRF as branches found.
The lcov report names BRH as branches hit.
The lcov report names FNF as functions found.
The lcov report names FNH as functions hit.

SF names the source file.

The merge module MUST give equal values for every process order and group order. Each process first supplies its own line values. A line contributes to the merge when any process covers it. Function identities use the name and first range extent. Branch identities also use the range extent and its occurrence within equal extents.

A listed branch uses its range value. An absent branch uses the innermost listed range that contains it. A function without block coverage supplies its first range value. An absent function supplies zero. The merge keeps every function identity and every block branch identity.

The merge module splits the source after each line feed and keeps CRLF offsets. Empty lines start with a positive value. Each later range replaces the value of each whole line that it contains. Ignored lines contribute to LH. Every block range contributes to BRF. Each function after the first contributes to FNF when it holds a range.

Origin: spec-first

#### Scenario: A process gives exact line values `coverage-gate-055`

- **WHEN** a source holds an outer positive range and an inner zero range
- **THEN** the inner range gives no covered line
- **AND** the split keeps line feed and CRLF offsets, and empty lines start with a positive value
- **AND** The first fixture gives LF 3, LH 2, BRF 2, BRH 1, FNF 0 and FNH 0.
- **AND** a positive whole range covers both lines of the two-line fixture.

#### Scenario: Comments set the line state `coverage-gate-056`

- **WHEN** a source holds next-line and disable comments
- **THEN** ignored lines contribute to LH
- **AND** an enable comment resets the next-line state after its own line
- **AND** The combined comment fixture gives LH 4.

#### Scenario: A process gives branch and function values `coverage-gate-057`

- **WHEN** a script holds block ranges and a function after its first function
- **THEN** each block range contributes to BRF
- **AND** the first range of each later function contributes to FNF, and ignored ranges contribute to the covered values
- **AND** The function fixture gives LF 3, LH 1, BRF 3, BRH 1, FNF 2 and FNH 1.

#### Scenario: The merge keeps real line coverage `coverage-gate-058`

- **WHEN** one process covers a line and another process does not
- **THEN** the merge covers that line
- **AND** an inner zero range in every process stays uncovered
- **AND** The line merge fixture gives LF 3, LH 2, BRF 4, BRH 3, FNF 0 and FNH 0.

#### Scenario: Function identities use names and extents `coverage-gate-059`

- **WHEN** functions share a name but differ in their first range extent
- **THEN** the merge keeps each identity
- **AND** a function absent from one process gets no coverage from that process
- **AND** The identity fixture gives FNF 3 and FNH 2.

#### Scenario: An absent branch uses its parent value `coverage-gate-060`

- **WHEN** one process lists a branch and another process lists only its parent
- **THEN** the absent branch uses the innermost parent value
- **AND** a function without block coverage supplies its first range value
- **AND** The parent fixture gives BRF 2 and BRH 2.
- **AND** the later listed parent supplies the value when two parents have equal widths
- **AND** the equal parent fixture gives LF 2, LH 0, BRF 3, BRH 1, FNF 0 and FNH 0

#### Scenario: Equal extents keep occurrence identities `coverage-gate-061`

- **WHEN** one function lists two ranges with equal extents
- **THEN** the merge keeps both occurrence identities
- **AND** each occurrence uses its own listed value before the parent fallback
- **AND** The duplicate fixture gives BRF 2 and BRH 1 before the second process.

#### Scenario: Process order and groups give equal values `coverage-gate-062`

- **WHEN** a seeded generator permutes the same process fixtures
- **THEN** each permutation gives equal line, branch and function values
- **AND** separate groups give the same merge as the whole input
- **AND** a group with two URLs keeps both records, each with LF 1, BRF 1 and FNF 0
- **AND** the first URL gives LH 1 and BRH 1; the second gives LH 0 and BRH 0
- **AND** Each order gives LF 3, LH 2, BRF 4, BRH 3, FNF 0 and FNH 0.

#### Scenario: The merge module gives lcov records `coverage-gate-063`

- **WHEN** the merge holds separate source URLs
- **THEN** the merge module writes SF, LF, LH, BRF, BRH, FNF and FNH records
- **AND** each URL keeps its own record and end marker
- **AND** The two URL records each give LF 1, BRF 1 and FNF 0.

#### Scenario: Only the main process gets raw coverage `coverage-gate-064`

- **WHEN** the gate prepares a main process and allocation processes
- **THEN** only the main process gets NODE_V8_COVERAGE
- **AND** the runs file holds only the environment overlay of each process, with no inherited variable
- **AND** allocation processes get no environment key in the runs file
- **AND** the helper adds each overlay to its own environment and keeps its old default

#### Scenario: The gate keeps unloaded records `coverage-gate-065`

- **WHEN** the gate replaces loaded lcov records with the exact merge
- **THEN** the loaded record gives the merge values
- **AND** records of unloaded files stay unchanged and excluded raw URLs give no records
- **AND** The loaded fixture gives LF 3 and LH 3 in the gate test.
- **AND** the replacement removes the old records for separate loaded paths.

#### Scenario: The gate removes its raw folder `coverage-gate-066`

- **WHEN** the gate measures coverage with lcov text, without lcov text, or with a coverage merge error
- **THEN** its random raw folder lies in the system temporary folder, outside the root and output folder
- **AND** only the main process gets that path
- **AND** each measurement uses a different name with a non-empty suffix after `gev-spec-v8-`
- **AND** the raw folder does not exist after the measurement ends normally or after an error inside it
- **AND** the gate keeps the other output files after a measurement without a coverage merge error

#### Scenario: The gate reports absent raw files `coverage-gate-067`

- **WHEN** lcov text exists but the raw folder is absent or holds no coverage JSON file
- **THEN** the gate gives COVERAGE-RAW-MISSING with an empty file name
- **AND** the message states that absent raw files prevent replacement of the Node records
- **AND** the gate still uses the Node text for the other checks
- **AND** raw files prevent this error, and absent lcov text causes no such error, also with no raw files

### Requirement: Trusted snapshot for document changes
The command `check --no-measure` MUST run each file check whose result can change under the three allowed paths.
The mode runs no tests and changes no trace files.
The mode trusts the snapshot from the last ratchet history line for the named change.
That line gives the ratchet commit.
An input file is any changed file outside the three allowed paths.

Allowed paths start with `openspec/changes/`, `openspec/specs/` or `openspec/trace/`.
The mode compares all tracked and untracked paths with the ratchet commit.

Both names of a moved file must have an allowed path.
Protected ignored files cause refusal, except files under `node_modules/` and `.gev-cache/`.

A protected ignored file belongs to these classes: tests, QA scripts, package metadata, lockfiles, Node version, Makefile, Dockerfiles, compose files and `scripts/spec/`.
The code inventory at the ratchet commit also defines protected ignored files.
Other ignored files do not cause refusal.

Use the last path part for Dockerfile and compose names.
A Dockerfile name starts with `Dockerfile`.
A compose name has `compose` and ends with `.yaml` or `.yml`.
The dependency exception also applies to nested `node_modules/` folders.

The mode MUST refuse with status 2 when input content differs, history is absent, or Git cannot find the commit.
The mode MUST also refuse when the snapshot is absent or its hash differs from the history hash.

The first refusal line is `NO TEST RUN: refused`.
Each changed file has its own line, followed by `Ratchet commit: <hash>`.
Without a history line, the mode prints `Ratchet commit: none`.
A refusal gives no gate verdict.
The first success line has this form:

```
NO TEST RUN: the mode trusts the snapshot of commit <hash>
```

The mode exits with status 0 for success or status 1 for comparison errors.

The mode prints the usual verdict lines and ends its verdict with `Gates passed.` or the line below.

```
Gates failed with <n> errors.
```
Origin: spec-first

#### Scenario: Trust a changed document `coverage-gate-068`
- **WHEN** only a change document differs from the ratchet commit
- **THEN** the mode runs all file checks without tests or changes to trace files

#### Scenario: Refuse a changed inventory file `coverage-gate-069`
- **WHEN** an inventory file differs from the ratchet commit and has a refused path
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed test file `coverage-gate-070`
- **WHEN** a test file differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed QA script `coverage-gate-071`
- **WHEN** a QA script differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed package lock `coverage-gate-072`
- **WHEN** `package-lock.json` differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed Node version `coverage-gate-073`
- **WHEN** `.node-version` differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed Makefile `coverage-gate-074`
- **WHEN** `Makefile` differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed Dockerfile `coverage-gate-075`
- **WHEN** a Dockerfile differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed compose file `coverage-gate-076`
- **WHEN** a compose file differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a changed gate input file `coverage-gate-077`
- **WHEN** a file under `scripts/spec/` differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse an untracked input file `coverage-gate-078`
- **WHEN** an untracked file has an input path
- **THEN** the mode refuses and names the file
- **AND** the mode also refuses a protected ignored file

#### Scenario: Refuse without ratchet history `coverage-gate-079`
- **WHEN** the change has no ratchet history line
- **THEN** the mode refuses because no snapshot has a ratchet commit

#### Scenario: Refuse a commit that Git cannot find `coverage-gate-080`
- **WHEN** Git cannot find the ratchet commit
- **THEN** the mode refuses and names that commit

#### Scenario: Refuse a changed word list `coverage-gate-081`
- **WHEN** only `openspec/ste/words.json` changes
- **THEN** the mode refuses and names the file

#### Scenario: Refuse an absent snapshot `coverage-gate-082`
- **WHEN** the ratchet snapshot is absent or its hash differs from the history hash
- **THEN** the mode refuses without a verdict

### Requirement: Gate command times
The commands `check`, `ratchet` and `check --no-measure` MUST show times after the first command or trust line.
Use Coordinated Universal Time (UTC).
The start line uses `Started:` and the last line uses `Finished:` with elapsed seconds.
Phases use the names `measure`, `specs`, `compare`, `lint` and `review`.
A phase MUST show its seconds only when its time is more than one second.

The clock MUST accept a clock function from a test.
The commands `check` and `ratchet` print time lines; the other commands print none.
Origin: spec-first

#### Scenario: Show command times `coverage-gate-083`
- **WHEN** `check` or `ratchet` completes with an injected clock
- **THEN** the command shows literal UTC start and finish times and elapsed seconds
- **AND** a full check starts with `Command: check`
- **AND** the other commands print no time lines

#### Scenario: Show slow phase times `coverage-gate-084`
- **WHEN** a phase takes more than one second
- **THEN** the command shows the phase name and seconds

### Requirement: File checks without tests
The document mode MUST check specs, OpenSpec, archived changes, registry, links, ledger against base, STE and reviews.
The mode MUST use current specs and prose with test names and assertions from the trusted snapshot.
The mode MUST keep the runtime, local environment, QA header and coverage filter gates.

The mode does not run the source import and coverage comment gates because they read only code files and test files.
The mode refuses changed code files and test files, so those gate results equal the ratchet results.
The coverage filter gate reads tracked `.json`, `.yaml` and `.yml` files under the three allowed paths.
The mode runs that gate.
Origin: spec-first

#### Scenario: Keep every file check `coverage-gate-085`
- **WHEN** a document has a fault in specs, links, registry, STE or reviews
- **THEN** the mode reports the fault without tests
- **AND** a coverage filter option in a tracked `.json` file under the three allowed paths gives `COVERAGE-FLAG`

### Requirement: Safe Git comparison
The document mode MUST protect package metadata because that file can change how Node loads code.
The mode MUST refuse when Git cannot compare content or list untracked input files.
Origin: spec-first

#### Scenario: Refuse changed package metadata `coverage-gate-086`
- **WHEN** `package.json` differs from the ratchet commit
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a failed Git comparison `coverage-gate-087`
- **WHEN** Git cannot compare content or list untracked input files
- **THEN** the mode refuses with status 2 and no verdict

### Requirement: Protected ignored file names in the container copy
The container copy for document gates MUST keep protected ignored file names outside dependency and cache folders, even when Git excludes those names.
The copy MUST add marker files when the usual container copy omits those names.
The marker files MUST have empty JSON objects instead of source contents.
Origin: spec-first

#### Scenario: Refuse an omitted protected ignored file `coverage-gate-088`
- **WHEN** the container copy omits a protected ignored file
- **THEN** the marker command adds a marker without source contents and the mode refuses

### Requirement: Three allowed paths
The document mode MUST refuse each changed path outside `openspec/changes/`, `openspec/specs/` and `openspec/trace/`.
The path prefixes MUST include the final slash.
Origin: spec-first

#### Scenario: Trust each allowed prefix `coverage-gate-089`
- **WHEN** a file changes under `openspec/changes/archive/`, `openspec/specs/` or `openspec/trace/`
- **THEN** the mode trusts the snapshot

#### Scenario: Refuse other file inputs `coverage-gate-090`
- **WHEN** a file under `docs/`, an agent file, command file, workflow, JSON fixture or config file changes outside the allowed paths
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a false prefix `coverage-gate-091`
- **WHEN** a file changes at `openspec/changes-old/x.md`, `openspec/specs.md` or `openspec/tracex/f.md`
- **THEN** the mode refuses and names the file

#### Scenario: Refuse a prefix inside another path `coverage-gate-098`
- **WHEN** a file changes at `docs/openspec/trace/x.md`, `docs/openspec/changes/x.md` or `src/openspec/specs/x.md`
- **THEN** the mode refuses and names the file

#### Scenario: Refuse files that move in either direction `coverage-gate-092`
- **WHEN** a file moves between an allowed path and another path
- **THEN** the mode refuses and names the path outside the allowed paths

#### Scenario: Refuse a dirty ratchet `coverage-gate-093`
- **WHEN** the ratchet history line has a `dirty` list that is not empty
- **THEN** the mode refuses with the reason "The ratchet ran with input files, code files or test files that differ from HEAD"
- **AND** the mode lists those files even after their content returns to HEAD

### Requirement: Safe cache contents
The marker command MUST exclude `.gev-cache/`.
The container MUST copy only `.gev-cache/spec/` back to the source cache.
The marker command MUST record only the markers that it creates.
The container MUST remove those markers before it copies files back.
The container MUST also copy files back without a marker list.
Origin: spec-first

#### Scenario: Keep cache contents after the ratchet container `coverage-gate-094`
- **WHEN** ignored files under `.gev-cache/` and `openspec/trace/` have source contents
- **THEN** the marker command adds no marker under `.gev-cache/`
- **AND** the container copies only `.gev-cache/spec/` back and keeps the source contents
- **AND** the container removes only created markers before it copies files back
- **AND** the container also copies files back without a marker list

#### Scenario: Stop when the container cannot remove a marker `coverage-gate-097`
- **WHEN** the container cannot remove a created marker
- **THEN** the command stops before it copies files back
- **AND** the source snapshot keeps its contents

### Requirement: Code and tests under allowed paths
The document mode MUST refuse changed code files and test files under the three allowed paths.
The mode checks the file class before the path.
Origin: spec-first

#### Scenario: Refuse code and tests under allowed paths `coverage-gate-095`
- **WHEN** a tracked or untracked code file or test file changes under any of the three allowed paths
- **THEN** the mode refuses and names the file

### Requirement: Ratchet commit hash
The ratchet commit MUST have forty hexadecimal digits.
Origin: spec-first

#### Scenario: Refuse a commit name `coverage-gate-096`
- **WHEN** the history line names a ref instead of a forty-digit commit hash
- **THEN** the mode refuses and names that value

### Requirement: Marker classes
The marker command MUST add a marker for each protected ignored file class and each code extension outside dependency and cache folders.
Origin: spec-first

#### Scenario: Add each marker class `coverage-gate-099`
- **WHEN** one ignored file of each class enters the marker command
- **THEN** the command adds an empty JSON marker for each file
- **AND** the command adds no marker under `.gev-cache/` or `node_modules/`
- **AND** the command names each class with its own pathspec

### Requirement: Current QA capability names
The document mode MUST compare QA capability names with current specs.
Origin: spec-first

#### Scenario: Check QA capability names without tests `coverage-gate-100`
- **WHEN** a QA script names `pending:x` and a document adds `openspec/specs/x/`
- **THEN** the mode reports `QA-COVERS-LANDED`
- **AND** a QA capability name without current specs gives `QA-COVERS-UNKNOWN`

### Requirement: Transformed code outside the guard
A test that loads project code through a Vite server that changes the source MUST run that code in a child process.
The child process MUST have a folder of its own for V8 coverage. It MUST have the value "" for the settings GEV_SPEC_OUT, GEV_SPEC_ROOT and GEV_SPEC_INVENTORY.
So the gate counts no code that runs under the name of a file with other source.
Origin: spec-first

#### Scenario: Run the traffic timing scenario in a child process `coverage-gate-101`
- **WHEN** the test with the Vite server in the file `src/data/trafficTiming.test.mjs` runs and the setting GEV_TRAFFIC_TIMING_CHILD is not set
- **THEN** the test starts a child process that runs the same test file
- **AND** the child process has the setting NODE_V8_COVERAGE with a new folder, and the settings GEV_SPEC_OUT, GEV_SPEC_ROOT and GEV_SPEC_INVENTORY with the value ""
- **AND** the setting GEV_TRAFFIC_TIMING_CHILD of the child process names that folder
- **AND** the child process exits with the status 0, and the folder holds a file whose name starts with "coverage-"
- **AND** the child process writes the file "scenario-done.json" into the folder after its last check
- **AND** the file holds the process number of the child process
- **AND** the traffic timing scenario runs only in the child process

### Requirement: Vue loader in test runs
The gate MUST give each test run the Vue loader of the project, when the project has one. Then a test can import a single-file component.
Origin: spec-first

#### Scenario: Load the Vue loader `coverage-gate-102`
- **WHEN** the project has the file `build/registerVue.js`
- **THEN** each test run of the gate starts with the option `--import=./build/registerVue.js`
- **AND** a test run for a project with no Vue loader and no catalog loader has no `--import` option

### Requirement: Recorded findings of upstream test files
The gate MUST give no error for one of three findings of an upstream test file. The record `openspec/trace/upstream-test-findings.json` must list the file with the code of the finding. The gate MUST NOT give such an exception for an owned file.
- A live timer at the end of its test process (`GATES-TEST-LEAK`).
- A test that a helper file registers (`TRACE-OUTSIDE-TEST-FILE`).
- A test file that reports no tests (`TRACE-EMPTY-TEST-FILE`).

Origin: spec-first

#### Scenario: Give no error for a recorded finding of an upstream file `coverage-gate-103`
- **WHEN** a finding names an upstream file, and the record lists the file with the code of the finding
- **THEN** the gate gives no error for the finding

#### Scenario: Stop for a finding that the record does not list `coverage-gate-104`
- **WHEN** a finding names an upstream file, and the record lists no such code for the file
- **THEN** the gate keeps the error of the finding
- **AND** a finding for an owned file always keeps its error

#### Scenario: Stop for a record that no longer fits `coverage-gate-105`
- **WHEN** the record lists an owned file, or lists a code other than `GATES-TEST-LEAK` that the run did not find for the file
- **THEN** the gate stops with the error `GATES-FINDING-OWNED` for the owned file
- **AND** the gate stops with the error `GATES-FINDING-STALE` for the code that the run did not find
- **AND** the gate gives no stale error for `GATES-TEST-LEAK`, because the run time decides whether a live timer occurs

#### Scenario: Write the record with the findings command `coverage-gate-106`
- **WHEN** the findings command runs
- **THEN** the command stops for each error except `GATES-FINDING-STALE`, `QA-HEADER` and the findings of upstream files that it records
- **AND** when no other error remains, the command writes the record with each finding of an upstream file, sorted by file and by code

### Requirement: Limit of parallel test processes
The main test run of the gate MUST use at most half of the processors at the same time, and at least two. Then a test with a time limit meets less load from the other tests.
Origin: spec-first

#### Scenario: Run half of the processors `coverage-gate-107`
- **WHEN** the gate builds the main test run
- **THEN** the run has the option `--test-concurrency` with half of the processors, rounded down, and at least 2

### Requirement: Catalog loader in test runs
The gate MUST give each test run the catalog loader of the project, when the project has one. Then a test can read the text of each locale.
Origin: spec-first

#### Scenario: Load the catalog loader after the Vue loader `coverage-gate-108`
- **WHEN** the project has the files `build/registerVue.js` and `src/testSupport/loadCatalogs.mjs`
- **THEN** each test run of the gate starts with the option `--import=./build/registerVue.js`
- **AND** the next option is `--import=./src/testSupport/loadCatalogs.mjs`
- **AND** a project with only the catalog loader gets only its option

