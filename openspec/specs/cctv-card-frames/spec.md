# cctv-card-frames Specification

## Purpose
Ask for the frame of each camera card and put it into the slot of the camera. Stop each open request with the loop.
## Requirements
### Requirement: Card frame request
The camera card code MUST put a frame that arrives into the slot of its camera. The code MUST record the shortest time between a request without a user gesture and the request before it.
Origin: backfill

#### Scenario: Draw a frame that arrives `cctv-card-frames-001`
- **WHEN** the code asks for the frame of a camera, and the image arrives 40 milliseconds later
- **THEN** one request is open until the image arrives
- **AND** the code draws the image on a canvas of 192 by 108 pixels
- **AND** the slot of the camera gets that canvas and the time of the arrival
- **AND** the image has no load handler and no error handler

#### Scenario: Keep the smallest time and count a failure `cctv-card-frames-002`
- **WHEN** requests start 300, 100, 50 and 200 milliseconds after the request before each one
- **AND** a user gesture starts the request that comes after 50 milliseconds, and the third image fails
- **THEN** the recorded smallest time is 100 milliseconds
- **AND** the slot of the third camera has no frame and one failure
- **AND** four requests stay open

### Requirement: Card frame loop
The camera card code MUST run one request loop at most. When the code stops the loop, it MUST detach each open request.
Origin: backfill

#### Scenario: Start one loop and stop it `cctv-card-frames-003`
- **WHEN** a test starts the loop two times, waits 250 milliseconds, asks for one frame and stops the loop
- **THEN** the loop runs its step one time, and no step runs after the code stops the loop
- **AND** the open image has no handler, and the code removes its `src` attribute
- **AND** no request stays open

