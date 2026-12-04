# Tracking loss: findings and next steps

## Findings
- Cross, In and Post lose the athlete because he runs out of the right edge of the picture (cause B). He is still 11-19% of frame height and fully confident until 1-3 frames before the loss, so the cutoff is sudden. Nothing after the exit can be measured.
- Wheel's early gap (frames 30-51) is not A or B. The athlete is about 15% of frame height and 800+ px from every edge. Tracking breaks down at the start of the release. Auto-zoom was off for this run because no probe frame gave a reliable box. Feet confidence is about 0.08 through the stance.
- Size alone (cause A) never caused a loss. Wheel, Corner, Comeback and Go shrink to 6-8% of frame height and are still tracked on every frame.

## Proposed next steps (nothing changes until approved)
1. Exit cutoff: when the body touches the original right edge and then disappears, mark it "athlete left frame". Show that in the Analysis Log and in filming guidance, without trying to recover those frames.
2. Wheel start: test whether the start of the release recovers with a forced following crop, built from the stance box, when the probe finds no box. Do this as an investigation in the pose service, and it needs a Cloud Shell deploy.
3. Re-check In and Post on the current pose service build. All ten stored runs used build 15f89e4, from before the crop-edge fix (dee563c).
4. Before you trust any of this, look at the last frames of Cross, In and Post to confirm he actually leaves the shot.
