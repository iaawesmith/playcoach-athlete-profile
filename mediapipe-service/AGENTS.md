# mediapipe-service

- Auto-zoom sizes from probes tracked every 3 frames on crops centred at the moving predicted hip (seed = most typical full-frame detection, 2.5x height tolerance); 3 of 4 tracked window quarters counts as full coverage; any partial coverage skips zoom because an incomplete track crops to where the athlete was and can lose them later in the clip.
