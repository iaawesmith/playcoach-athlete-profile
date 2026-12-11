# mediapipe-service

- Auto-zoom sizes from probes tracked every 3 frames on crops centred at the moving predicted hip (seed = most typical full-frame detection, 2.5x height tolerance); it zooms only when every quarter of the in-frame span (minus one tracker gap) is tracked, else no zoom, so encode noise can't flip the framing.
