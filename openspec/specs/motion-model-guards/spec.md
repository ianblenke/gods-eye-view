# motion-model-guards Specification

## Purpose
Say when the motion model makes a forward fix, and which speed and course the fix takes.
## Requirements
### Requirement: Forward fix of a late course change
The motion model MUST make no forward fix when the newest fix or the new time gives no basis. A forward fix MUST take the new speed and course. Without them, it MUST keep the old values. Without old values, it MUST use zero.
Origin: backfill

#### Scenario: Make no forward fix without a basis `motion-model-guards-001`
- **WHEN** the newest fix has no position, no time or no usable epoch, or the contact holds at its report
- **THEN** the model gives no forward fix
- **AND** a new time that is absent or not after the newest fix gives no forward fix

#### Scenario: Take the new kinematics, else the old ones `motion-model-guards-002`
- **WHEN** the model makes a forward fix with or without a new speed and course
- **THEN** the fix takes the new values, else the values of the newest fix, else zero
- **AND** a speed below zero gives zero
- **AND** a newest fix with a time and no epoch gives its time as the report epoch

