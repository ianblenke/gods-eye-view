## ADDED Requirements

### Requirement: Host classification text
The HUD MUST NOT show a classification text that a host program gives.
Origin: spec-first

#### Scenario: Hide the classification text of a host `hud-markings-005`
- **WHEN** a host sets the classification "FRONTIER // RX", the system line "@OPERATOR" and the accent
- **THEN** the HUD text does not have "FRONTIER // RX"
- **AND** the system line is "@OPERATOR", and the HUD element has the accent attribute with the value "on"
- **AND** after the host removes its identity, the system line has its first text and the element has no accent attribute
