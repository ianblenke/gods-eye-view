## MODIFIED Requirements

### Requirement: model behavior
The wind model MUST sample grids and move particles.
Origin: backfill

#### Scenario: Sample a wind grid `wind-018`
- **WHEN** a point is in a grid
- **THEN** the model interpolates wind and wraps longitude

#### Scenario: Move a particle `wind-019`
- **WHEN** a particle has wind and a speed
- **THEN** the model moves it within bounds
