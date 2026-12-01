## MODIFIED Requirements

### Requirement: Layer display
While it is enabled, the layer MUST show the footprints of the newest good answer that it keeps, also after a later press fails. A call of `disable` MUST abort each request that runs, forget the answer, and remove the footprints and the card. A call of `destroy` MUST release everything.
Origin: spec-first

#### Scenario: Show the footprints `scene-layers-022`
- **WHEN** the layer is enabled and a press gets an answer with 3 scenes
- **THEN** the data source has 3 entities for 3 scenes with one ring each
- **AND** the id of each entity is "<layer>:" followed by the `id` of the scene
- **AND** each entity has a polyline on the ground through each position of the ring of its scene
- **AND** a scene with 3 rings has 3 entities
- **AND** the id of the first is "<layer>:" followed by the `id`, and the ids of the others end with ":1" and ":2"
- **AND** the entities of one scene have the same style
- **AND** the polyline has the color, the outline alpha and the width of the style of a footprint that is not selected
- **AND** an entity of a footprint that is not selected has no polygon
- **AND** the stats have `count` 3 for 3 scenes, `lastUpdate` equal to the time of the clock of the layer, and `error` null
- **AND** `count` is the number of scenes, not the number of entities
- **AND** the row controls have the list of `sceneList` for that answer
- **AND** a second good answer replaces the footprints and the list of the first
- **AND** the layer calls its option `requestRender` with "<layer>" after each change of the entities
- **AND** a layer without the option `requestRender` also shows the footprints

#### Scenario: Keep the footprints when a press fails `scene-layers-023`
- **WHEN** a press fails after a good answer
- **THEN** the data source keeps its entities, the list stays, and the info text starts with the message of the failure
- **AND** the stats have `count` unchanged and `error` equal to that message
- **AND** the selected scene and its thumbnail card stay
- **AND** a press that has no box does not change the footprints either
- **AND** a good answer after a failure removes the message and the `error` of the stats

#### Scenario: Stop on disable `scene-layers-024`
- **WHEN** a test disables the layer while a search, a status request and a thumbnail request run
- **THEN** the layer aborts each request, and an answer that arrives afterwards changes nothing
- **AND** the data source is hidden and has no entity, and the stats have `count` 0
- **AND** the layer calls `clearSource` and `setVisible` with false for the source "<layer>" of the overlay host
- **AND** after the next `enable`, the layer shows the hint, no message and no list, and it calls `setVisible` with true
- **AND** after the next `enable`, the layer forgets a status with no key and a failed status, and the chip has `disabled` false
- **AND** a new `update` aborts the status request of the update before
- **AND** an `update` or a `disable` does not abort a status request that ended

#### Scenario: Release everything on destroy `scene-layers-025`
- **WHEN** a test calls `destroy` on a layer that shows footprints and a thumbnail card
- **THEN** the viewer has no data source of the layer, and the stats have `count` 0 and `lastUpdate` null
- **AND** `destroy` aborts each request in flight, and clears and hides the source "<layer>" of the overlay host
- **AND** a second `destroy` does nothing, and `destroy` on a layer that was never initialized does nothing
- **AND** the layer can initialize again after `destroy`

#### Scenario: Tell the panel about each change `scene-layers-026`
- **WHEN** a test gives `init` a panel handle, and then presses the chip
- **THEN** the layer calls the handle when the search starts and when it ends, and when `update` ends
- **AND** a press that has no box calls the handle once
- **AND** a selection calls the handle once, and the end of its thumbnail request calls the handle once more
- **AND** after `destroy`, no press and no `update` call the handle
