# fake-globe-port Specification

## Purpose
Give tests a fake globe port. With no settle function, it reports each kind as settled.
## Requirements
### Requirement: Settled answer of the fake globe port
The fake globe port MUST report each kind of imagery as settled, when the test gives it no settle function.
Origin: backfill

#### Scenario: Report settled with no settle function `fake-globe-port-001`
- **WHEN** a test makes the fake globe port with no options
- **THEN** the port reports each kind as settled
- **AND** a settle function from the test gives the answer, when the test passes one

