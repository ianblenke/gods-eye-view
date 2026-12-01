# directions-source Specification

## Purpose
Get a route from the route proxy. Use the transport that the caller gives. With none, use the global fetch function.
## Requirements
### Requirement: Default transport
A route source with no `fetchImpl` option MUST send its request with the global `fetch` function.
Origin: backfill

#### Scenario: Get a route with the global fetch function `directions-source-001`
- **WHEN** a source with no options gets a route for the mode `foot` from longitude 1, latitude 2 to longitude 3, latitude 4
- **THEN** the global `fetch` function gets one call with the URL "/api/route?profile=foot&coords=1.000000%2C2.000000%3B3.000000%2C4.000000&steps=1"
- **AND** the source returns the body of the answer

