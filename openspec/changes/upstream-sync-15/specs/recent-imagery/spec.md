## MODIFIED Requirements

### Requirement: Convert box coordinates
The recent imagery feature MUST convert box coordinates.
Origin: backfill

#### Scenario: Convert box coordinates `recent-imagery-009`
- **WHEN** the model gets a rectangle of degrees or share coordinates
- **THEN** it makes a box of degrees and rounds share coordinates at degrees times 100000
