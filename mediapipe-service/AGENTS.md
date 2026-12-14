# mediapipe-service

- Auto-zoom sizes from probes tracked every 3 frames on crops centred at the moving predicted hip (seed = most typical full-frame detection, 2.5x height tolerance); 3 of 4 tracked window quarters counts as full coverage, fewer still zooms from the tracked quarters, and only zero tracked quarters means no zoom, because unzoomed small athletes become ungradable.
