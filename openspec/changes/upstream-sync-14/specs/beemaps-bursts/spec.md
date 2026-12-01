## MODIFIED Requirements

### Requirement: Panel notice
The layer MUST tell the panel through the panel handle of `init` when an event changes the controls or the info text.
These events are a status answer, a press, an answer of a request, the end of a quote and the end of the lock. The layer MUST NOT tell the panel when a press changes nothing. The methods `enable`, `disable` and `destroy` MUST NOT call the handle.
Origin: spec-first

#### Scenario: Tell the panel about each change `beemaps-bursts-030`
- **WHEN** a test gives `init` a panel handle that counts its calls, and then makes each change of the list below
- **THEN** a status answer calls the handle once
- **AND** a press of "quote" calls it when the request starts and when the answer arrives, and a press with no box calls it once
- **AND** a press of "list" calls it when the request starts and when the answer arrives
- **AND** a press of "cancel", the end of a quote and the end of the lock of the Confirm chip call it once
- **AND** a press of the Confirm chip calls it when the request starts and when the answer arrives
- **AND** a press of "cancel" without a quote, a press while another request is open and a press after `disable` call it zero times
- **AND** `enable`, `disable` and `destroy` call the handle zero times
- **AND** after `destroy`, no press and no `update` call the handle
