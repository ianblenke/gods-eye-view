# slider-markup Specification

## Purpose
Give the server markup of the range slider the value of its model or of its caller.
## Requirements
### Requirement: Value of the range slider in server markup
The server markup of the range slider MUST give the input the value of the model. For a null model, it MUST keep the value attribute of the caller.
Origin: backfill

#### Scenario: Give the value of the model or of the caller `slider-markup-001`
- **WHEN** a server renders the slider with a model of 40
- **THEN** the input has the value 40
- **AND** with a null model and a caller value of 7, the input has the value 7

