## MODIFIED Requirements

### Requirement: Vue loader in test runs
The gate MUST give each test run the Vue loader of the project, when the project has one. Then a test can import a single-file component.
Origin: spec-first

#### Scenario: Load the Vue loader `coverage-gate-102`
- **WHEN** the project has the file `build/registerVue.js`
- **THEN** each test run of the gate starts with the option `--import=./build/registerVue.js`
- **AND** a test run for a project with no Vue loader and no catalog loader has no `--import` option

## ADDED Requirements

### Requirement: Catalog loader in test runs
The gate MUST give each test run the catalog loader of the project, when the project has one. Then a test can read the text of each locale.
Origin: spec-first

#### Scenario: Load the catalog loader after the Vue loader `coverage-gate-108`
- **WHEN** the project has the files `build/registerVue.js` and `src/testSupport/loadCatalogs.mjs`
- **THEN** each test run of the gate starts with the option `--import=./build/registerVue.js`
- **AND** the next option is `--import=./src/testSupport/loadCatalogs.mjs`
- **AND** a project with only the catalog loader gets only its option
