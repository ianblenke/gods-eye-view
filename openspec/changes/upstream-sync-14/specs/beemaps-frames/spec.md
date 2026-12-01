## MODIFIED Requirements

### Requirement: Layer display
While it is enabled, the layer MUST show the points of the answer to its newest press. It MUST keep them when a later press fails, and it MUST release everything when it is disabled or destroyed.
Origin: spec-first

#### Scenario: Show the points `beemaps-frames-019`
- **WHEN** the layer is enabled and a press gets an answer with 3 frames
- **THEN** the data source has 3 entities, and the id of each entity is "beemaps:" followed by the `id` of the frame
- **AND** each entity has a point on the ground at the position of the frame
- **AND** the point has the color, the alpha and the size of the model
- **AND** the stats have `count` 3, a `lastUpdate` and `error` null
- **AND** a second good answer replaces the points of the first
- **AND** the age of a point is the time of the clock that the layer was given, minus the time of the frame

#### Scenario: Keep the points when a press fails `beemaps-frames-020`
- **WHEN** a press fails after a good answer
- **THEN** the data source keeps its entities, and the info text starts with the message of the failure
- **AND** the stats have `count` unchanged and `error` equal to that message
- **AND** a press that has no box does not change the points either
- **AND** a good answer after a failure removes the message and the `error` of the stats

#### Scenario: Stop on disable `beemaps-frames-021`
- **WHEN** a test disables the layer while a request runs
- **THEN** the request is aborted, an answer that arrives afterwards changes nothing, and the data source is hidden and has no entity
- **AND** the stats have `count` 0, and the next enable shows the hint and no message
- **AND** a status answer that arrives after `disable` changes nothing, and a new `update` aborts the status request of the one before
- **AND** the next enable forgets a status with no key and a failed status, and the chip has `disabled` false
- **AND** an `update` or a `disable` does not abort a status request that has ended

#### Scenario: Release everything on destroy `beemaps-frames-022`
- **WHEN** a test calls `destroy` on a layer that shows points
- **THEN** the viewer has no data source of the layer, and the stats have `count` 0 and `lastUpdate` null
- **AND** `destroy` aborts the request in flight, and a second `destroy` does nothing
- **AND** `destroy` on a layer that was never initialized does nothing
- **AND** the layer can be initialized again after `destroy`

#### Scenario: Tell the panel about each change `beemaps-frames-023`
- **WHEN** a test gives `init` a panel handle, and then presses the chip
- **THEN** the layer calls the handle when the request starts and when it ends, and when `update` ends
- **AND** a press that has no box calls the handle once
- **AND** after `destroy`, no press and no `update` call the handle
