# Roadmap

## PlayCoach public upload/result API (Dec 10)
- [x] Add shared-secret POST submission and GET result endpoints, using the existing athlete_uploads insert trigger and child-safe response allow-list.
- [x] Add plain-English film-quality advice, CORS, request validation and focused security/mapping tests; 325 tests pass and both deployed OPTIONS responses permit the requested methods/header.
- [x] Relax active metric weight-total validation to a non-blocking warning without changing any metric weight or scoring.
- [ ] Live wrong/missing-secret and submission/result checks are blocked until the user saves PLAYCOACH_SHARED_SECRET in Project Settings → Secrets; generated Lovable secrets cannot be copied into the external Vercel app.

## Canonical phase keys and Catch Made (Dec 9)
- [x] Back up ten WR nodes before changes; add nullable canonical_phase_scores.
- [x] Map phase names to four canonical keys, weighted by active phase weight, omitting unscored keys; legacy fields unchanged and result API exposes the additive field.
- [x] Add context-only Catch Made (weight 5, caught 99/dropped 40); missing/no-ball evidence skips without coverage penalty. Existing library yes maps to caught; solo means no defender, not no ball.
- [x] Verified existing metrics unchanged and reran all ten clips; canonical keys and aggregate deltas were reported, with no move greater than 1 point.
- [x] Database readback confirms all ten nodes differ only by the appended Catch Made metric; 316 tests pass; analyzer 796f35e8 deployed.
- [x] User approved relaxing the editor's total-active-weight check to a non-blocking warning; no existing weights are reduced.

## Youth coaching output (Dec 9)
- [x] Back up results to zz_results_backup_20261209; add strengths/improvements/drills/coach_message and phase_names; keep legacy feedback.
- [x] Rerun Slant and Out: aggregates unchanged (90, 79); both passed the language check, no fallback.
- [ ] Age band is not yet in analysis_context (only athlete_level); vocabulary defaults to ages 6–12 until it is.

## Path-ratio tolerance validation (Dec 8)
- [x] Back up nine affected WR nodes to zz_node_backup_20261208i; change only specified path_straightness tolerances 0.22 → 0.03, preserving all other metric settings.
- [x] Rerun all ten calibration clips; compare path-ratio values/scores and previous/new aggregates; stop immediately if any aggregate moves by more than 3 points.
- [x] Verify configuration unchanged beyond the nine tolerances and no temporary test account remains.

## Step-count break validation (Dec 8)
- [x] Add coach break_steps for ten sideline clips, post-snap alternating ankle-minimum detection and labelled-versus-step diagnostics; preserve label priority and ordinary upload detector behavior.
- [x] 262 tests passed; analyzer 19f32d29-2026-12-08 deployed and all ten runs completed (pose 15f89e4). Every run retained hand-label priority; node snapshot identical before/after. Step-minus-label deltas: Slant -16, In +15, Out +19, Curl +3, Comeback +17, Post +13, Corner +19, Cross +3/+10, Wheel -1/-6; Go has no break.
- [x] Step counting is not yet trustworthy: Wheel ankles unavailable at frames 38–52; long gaps and rejected same-foot candidates suggest missed strikes; early post-snap minima may be stance noise. No tuning performed. Full strike lists and comparisons saved in each run's log_data.rtmlib.step_detection.
- [x] No temporary test user created; managed auth query confirmed zero test/calibration accounts.

## Plant threshold 7 px (Dec 8)
- [x] Raised plant-contact rejection 5.0 → 7.0 px only (f615cf26-2026-12-08); Curl 87, Wheel 61 now gradable, Cross still not gradable (8.27 px). Normalized displacement still logged.

## Weight-based phase coverage (Dec 8)
- [x] Require/test/deploy at least 50% scored active weight per phase alongside the overall threshold (bf2aed51-2026-12-08); 256 tests pass. Node settings and retired Break Sharpness untouched; persist phase shortfall reasons with results.
- [x] All ten runs completed on bf2aed51-2026-12-08: Go 98, Post 86, Corner 90, In 93, Comeback 83, Out 75, Slant 93; Curl, Cross and Wheel not gradable for phase-weight shortfalls. Saved per-metric values/scores/weights/statuses inspected; node configuration verified unchanged and Break Sharpness remains deactivated.
- [x] No temporary account created; managed read query confirms zero test/calibration accounts. Batch exit failure was only the restricted runner's account-check query, not an analysis failure.

## Scale-free route-shape metrics (Dec 8)
- [x] Implement/test/deploy Break Sharpness and Stem Path Straightness (5b1963ab-2026-12-08), with placeholder targets and initial 10-point weights funded from Stride Consistency.
- [x] All ten runs completed and saved metrics inspected: Break Sharpness does not match expected rounding ranking (Comeback 1, Curl 9, Cross 8 vs Corner 11, Wheel 12); no tuning performed. Cross now gradable through its scored Break Sharpness; plant metrics remain skipped.
- [x] Report run-time configuration caveats: Go Break Sharpness currently weight 0 and absent from results; Wheel release weight 0 and plant metrics active; Curl stored break label is now 75. No configuration overwritten during validation.
- [x] No temporary test user created; database check confirms zero test/calibration accounts remain. Stem ratios 1.00–1.02 except Wheel 2.02, whose configured stem spans its first turn.

## Release torso lean from vertical (Dec 7)
- [x] Separate bilateral shoulder/hip midpoint calculation; median over snap+2..snap+8, with break joint-angle calculations untouched. All ten release metrics use the new calculation; targets/tolerances preserved.
- [x] Ten runs complete on d3906e89-2026-12-07: nine measured release leans 21.18–43.89 degrees, Wheel low_confidence; Wheel/Cross not gradable. Left/right split absent; unchanged placeholder target 150 gives all measured release leans score 0.
- [x] Verified saved per-metric values, scores, statuses and sampling windows. Admin runs created no temporary account; database check found zero test/calibration accounts. Build OK.

## Path-length speed and coach reference speeds (Dec 7)
- [x] mph metrics sum frame-to-frame hip path, skip (not bridge) low-confidence frames and record skipped frames; net displacement and its mph kept in detail. Deceleration (built from the same speed math) follows.
- [x] `reference_speeds` stored for the ten sideline clips; library runs report measured vs reference and delta in diagnostics, never scoring. Clips without references unchanged.
- [x] 239 tests pass; analyzer 2c23ea42 deployed. Stored-data fingerprint now e6e04a15… / 80 (Release Speed 3.76→4.09) vs approved fba7237f… / 94; baseline unchanged.
- [x] Ten-clip run on 2c23ea42 completed and reported: path-length changes small; speed/calibration discrepancy unresolved, no tuning.

## Hand-labelled library event anchors (Dec 7)
- [x] Add nullable library-only `ground_truth_events` (30 fps, stored-clip frame indices), populate the ten sideline clips, and carry labels into new library-run contexts without changing ordinary uploads.
- [x] Keep detectors running; anchor used snap/break/catch windows and route-depth scale to labels, retain both breaks, and record detected/labelled/used frames plus deltas in diagnostics.
- [x] Add focused regression tests and verify existing analyzer tests/build without changing targets, tolerances, weights, node metrics, or plant thresholds. 232 tests/typecheck/build OK; approved Slant fingerprint remains unreplaced and still mismatches from pre-existing drift (current ae2c074a…/77).
- [x] Deployed 0148aa7a; Wheel 58 (140.993 route_depth), In 81 gradable (164.05), Cross 81 (172.215, plant contact not detected at labelled break 44). Temporary account deleted, count 0.

## Route-distance diagnosis and Wheel/Go proof (Dec 7)
- [x] Trace deployed runtime, depth, guards and metric ruler; route_depth already selected/used. Reported raw service ruler caused the apparent no-effect; cause reported before edits.
- [x] Correct result summary only; fresh build 9468a527 / pose 15f89e4: Wheel 383.549 route_depth, 0.59 mph / 48; Go 176.699 height_based, 7.04 and 4.69 mph / 68. Speeds remain inaccurate; no tuning.
- [x] Delete exact temporary test account; verify current and previous temporary accounts absent (count 0); remove one-use cleanup function.

## Route-distance pixels-per-yard calibration (Dec 4)
- [x] Add snap-to-break route-depth scale ahead of height-based scale, with documented upfield/lateral geometry and existing fallbacks.
- [x] Confirm original-frame coordinates after auto-zoom; test route-distance calibration and the no-break fallback without guessing Go's geometry.
- [x] Complete ten sideline runs on analyzer 1f1a958a: route scales 116.794–383.549 px/yd; only 3 of 9 numeric mph values fall in 8–12. Report historical-before/live-after values, skipped In/Comeback, geometry assumptions and divergence without tuning.
- [ ] Stored-data fingerprint remains mismatched: be25bf6d… / aggregate 30 vs approved fba7237f… / 94. Baseline unchanged; replacement requires user approval, and equivalence is not certified.

## Graded-window keypoint reliability (Dec 4)
- [x] Scope reliability from snap through catch, or the last phase window without a catch; retain whole-clip diagnostics.
- [x] Tests cover dead tail, in-window loss and missed catch; fresh Post grades 95 and In is not gradable with null aggregate.
- [x] Deploy analyzer and rerun all ten sideline clips; whole-clip/graded unreliable counts retained per run. Post 33→5; In 33→33; Cross 33→5 but not gradable due to missing plant contact.

## Slant scoring fixes (Dec 4)
- [x] Plant contact keys on the resolved side's ankle; gradable partial results renormalize over scored weight; 216 tests pass; analyzer 66aa0c50 deployed.
- [x] Fresh Slant 3e1eb18a: Torso Angle at Break 162.68°, scored 100; aggregate 75 after route-depth calibration (not the earlier expected 73).

## Measurement quality gate (Dec 3)
- [x] Gate clip-unreliable keypoints and missing plant contact; weight-based coverage, null/not-gradable result and re-film feedback, without partial renormalization.
- [x] 215 tests pass; analyzer and result delivery deployed. In rerun and real library-to-Testing-Panel flow show null score / NOT GRADABLE and named re-film feedback. Targets, tolerances, weights, node records, plant detector and pose service unchanged; historical fingerprint not replaced.

## Following auto-zoom (Nov 18)
- [x] Replace path-union static zoom with 12-frame box segments, symmetric 5-frame crop smoothing, 6x cap / 25% target, confidence backoff and per-frame original-coordinate mapping; 30 model-free service tests and 204 app tests pass.
- [x] Show crop mode, measured effective fill, zoom factor and reliable percentage in Analysis Log/export from stored service diagnostics; no analyzer math changes.
- [ ] User deploys pose service from Cloud Shell; then rerun Slant/Curl/Corner/In/Post and report scores, fill/reliability, In tracking and Post events; flag >5-point changes.

## Catch search from snap (Nov 18)
- [x] Search whole post-snap clip, prefer post-break candidates; log range/method without changing detection methods or break logic; 204 tests pass.
- [x] Analyzer ebf3657 deployed; fresh Wheel 67→67 / no catch, In 98→98 / no catch, Slant 94→94 / catch 85, Curl 69→69 / catch 99, Corner 79→79 / catch 126; UI and database verified; original fingerprint unchanged.

## Missing-break phase fallback (Nov 11)
- [x] Add weighted snap-to-catch fallback; keep genuine break phases skipped and catch/post-catch unchanged; log derivation and WARN; 200 tests pass.
- [x] Analyzer db8fb82 deployed; fresh Slant e704d9a2 stays 94 with identical metrics; Cross 064b73f0 scores 48 with Release 26–44 / Shallow Stem 39–72, Cross skipped, catch/YAC unchanged; browser and saved result verified; fba7237f… unchanged.

## Full-clip analysis + event-anchored phases (approved Oct 23)
- [x] Pose service: 300-frame cap, streaming frames at full resolution (no memory increase), decode fields; tests pass
- [x] Analyzer: snap/break/catch detection, event-anchored phases, event_not_detected skips, Analysis Log decode + events
- [ ] Deploy pose service from Cloud Shell — waiting on user
- [ ] Deploy analyzer, then fresh runs: Post – Behind WR, Slant Indoor (per-metric before/after), Go — after user deploy
- [ ] Replace stored baseline fba7237f… — waiting on user approval

- [x] Post-cleanup: three Slant admin notes corrected; percentage ratio prompt/log, actual velocity span (15 frames; minimum 3 elapsed) verified on stored run; static Reference scale retained/reachable and resolution-scaled (80→160 at 4K), analyzer deployed. fba7237f… matches/94, 176 tests/build OK; live read-only replay 134 words passes after retry. Stopped.

- [x] Correct Analysis Log reporting only: node measurement windows, separate smoothing/frames, active-used keypoint warnings, service identity/timings, optional variable display; real result 3e01efe2 verified in browser (3/15/10, smoothing 3, zero warnings, PASS); 11 reporting/export tests pass.

- [x] Audit and lock library run context, explicit changed-field overrides, fresh pre-submit comparison, clip-duration cap, edit link and result context; no analyzer or node changes. Verified UI, saved height override, mismatch blocking, Clear, and 2.27s preflight rejection; 32 tests pass.

- [x] Audit the specified 15 nodes' phase descriptions, coaching cues, and metric descriptions without changing node data.
- [x] Change only the ALL-tab display order to WR, TE, RB and official route order.
- [x] Verify filtered tabs and node records remain unchanged; WR Slant remains LIVE.
- [x] Calibration Video Library: direct-to-storage uploads (500MB), archive-instead-of-delete for clips with runs, chosen depth metric comparison, library-run tag + history filter.
- [ ] Lock Video Library to signed-in admins (blocked: needs admin login, tracked in F-SEC-1).
- [x] Slant 4K30 fixes: velocity whole-window, confidence gate 0.8 (window-only) + keypoint_warning flags, plausibility bounds, error-rule fix + detected_errors objects, results display parsing, low-quality LLM guard; reran clip.
- [ ] Node review: "Hands Extension at Catch" measures distance between both index fingers (kp 19↔20), not extension (left unchanged by request).

## Calibration v2 (approved Oct 20)
- [x] Height-based per-frame scale + candidate audit + depth_motion_present + static resolution flag (analyzer)
- [x] Calibration block in Testing Panel
- [x] Pose-service diff (item 2) prepared separately — deploy order: repo service as-is → analyzer → diff
- [ ] Deploy pose service (a) then diff (c), rerun 4K30 twice to confirm identical results — waiting on user deploy
- [ ] Re-check catch-frame scale vs manual 170 px/yd estimate (frame check reads ~215–225) — waiting on user

## Run 44c52897 fixes (approved Oct 21)
- [x] Stage 1 pose service: 150 px zoom gate, path-covering crop, IMAGE-mode exit fallback, body-height-relative partial-detection rejection, timings + build id (framing.py tested)
- [ ] Deploy Stage 1 from Cloud Shell (set SERVICE_BUILD) — waiting on user
- [x] Stage 2 analyzer: outside-foot plant rule (side_rule / Break heuristic), movement-anchored Release, catch-anchored Hands, not-measured phases out of prompt, export fixes; deployed
- [ ] Rerun 4K30 Slant twice after Stage 1 deploy and compare to 44c52897 — waiting on user deploy

## Runs 39702081 / 59d79766 fixes (approved Oct 21)
- [x] Service: zoom when athlete < 20% of frame height; leading-run recovery on path crop; robust-reference plausibility; rejected_frame_details (tests pass)
- [x] Service: path-fit zoom (min of cap and fit), probe record + retries, athlete-sized recovery crops (RECOVERY_CROP_HEIGHT_MULT=5) for leading frames and a following crop replacing the full-frame fallback
- [ ] Rerun 4K30 Slant clip twice after user deploys service; compare vs 39702081 / a634fbec (blocked: user Cloud Shell deploy)
- [x] Analyzer: missed/rejected/(0,0)/score-0 points excluded from smoothing; no fabricated points; dedicated 3-frame smoothing window (constant, independent of metric measurement windows) recorded in export; symmetric window at gaps; deployed
- [ ] Deploy service from Cloud Shell — waiting on user

## Grounded coaching feedback (approved Oct 21)
- [x] Metric descriptions + run context in prompt; system instructions get placeholders filled; Slant WR prompt v9 with evidence rules incl. no level-of-play comparisons
- [x] Admin-only replay (admin-replay-feedback → analyzer replay mode, nothing saved)
- [x] Replays of 3e01efe2 checked automatically (see feedback_check)
- [x] Post-check (level-of-play words always; other players on solo reps; 150 words), one named retry, data-only fallback; recorded as feedback_check in diagnostics
- [x] Add approved Slant example, extend solo bans, revise second-person fallback and Hip Stability wording; replay 3e01efe2 five times and report counts.

## Target direction (approved Oct 22)
- [x] target_direction (target/at_most/at_least) scoring + direction wording (within the limit / met the target / on target within 25% tolerance) in prompt, fallback, Analysis Log, results; editor dropdown
- [x] Slant v10 directions; high-level/top-level/next-level banned; 1f7c3450 rescored 91→93 and replayed

## Configurable coaching model (approved Oct 22)
- [x] Workspace default (seeded with pinned dated snapshot of current model) + per-node override; Anthropic direct + built-in AI providers
- [x] Record provider/requested/reported model, tokens, ms on every run (log + export)
- [x] Prompts always use "Athlete"; real first name inserted after generation and check (production + replays)
- [x] Comparison replay (N per model × result IDs) with cost estimate + confirm; disabled without a secret until admin login (F-SEC-1)
- [x] Data-handling/retention report per provider
- [ ] Run comparison — blocked: waiting for second route to be filmed and user go-ahead

## Phase display + Speed into the break (approved Oct 22)
- [x] Admin views show every phase with "Not measured" reason; athlete-facing filter helper (no athlete results screen exists yet)
- [x] Slant v11: Speed into the break (pre-Break end window, per-frame calibrated speeds), weights 50/20/15/15
- [x] Rescore bcf95d35 from stored data

## Pose overlay player (approved Oct 22)
- [x] Admin overlay player in Testing Panel: stored keypoints, confidence colors, metric highlights, hip trail, follow view + minimap, phase timeline
- [x] First-frame-timestamp sync; verify left knee (25) on frame 46 of bcf95d35
- [x] One-time signed link refresh on playback error, resume at current frame
- [x] Per-frame px/yd and athlete height readout

## Videos tab narrowing
- [x] Videos tab: teach-tape only, hide angle/type, copy fixes
- [x] Readiness: Reference video is a warning; Set Live needs no video
- [x] Answer: is athlete height required on every upload path; scale when missing
- [x] Make athlete height required on every upload path; Reference Calibration a warning
- [x] Required height (48–90 in) in Testing Panel + library clips + edge validation
- [x] Analyzer: no real scale -> skip distance-unit metrics with no_scale
- [x] Readiness: Reference Calibration becomes a warning
- [x] Testing Panel: athlete height always visible, outside Analysis Context

## c6fa0895 follow-ups (approved Oct 22)
- [x] Speed into the break: peak only before Break (end_before_phase_id), tolerance 0.05 (Slant v12)
- [x] "Perfect" allowed about the score; test with c6fa0895 rejected retry
- [x] Word budget: instruct 120–140, reject above 160
- [x] analyzer_build from deploy stamp; cloud_run_revision from service response
- [x] Library ground-truth distance check (lowest-hip break anchor) in Analysis Log + export
- [x] Frame-source seam flags in export + overlay
- [x] Clip 932b91df expected source → height_based
- [x] Deploy analyzer + clips function; rescore c6fa0895 and report

## Behind WR camera angle
- [x] Add "Behind WR" to library clip form + Run Analysis context; check DB constraint; report readiness impact before applying any Reference-tab change; list "Other" records (no remap)
- [x] Reference tab per-angle list: leave Behind WR unchanged, as requested.

## Node simplification (approved Oct 23, one batch at a time, user OK between batches; hide fields, never wipe data; reproducible semantic baseline replaces historical 718c917a… by user approval)
- [x] Batch 0 Measurement windows: fixed per-type constants, read-only display, fingerprint unchanged
- [x] Batch 1 Camera: hidden FPS/resolution/auto-reject settings preserved; active-only body parts; distance-only readiness; Slant WR filming instructions updated with original archived. All 147 tests pass; current analyzer rescore matches baseline 718c917a66f44a5edb40fde67c80ccf704f9a0ebc22a7d916541adaf6e55688e, aggregate 94. Real Slant Reference page verified. Stopped for Batch 2 approval.
- [x] Batch 2 source: hide Pipeline Setup / checkpoints, preserve retired saved values, proportional readiness, three-key analyzer request, every-frame service loop; 149 app tests + 19 service tests pass.
- [x] Batch 2 fresh run on deployed 4b79473 / mediapipe-service-00021-dzs: 90 detections, aa28d25d… unchanged, leading recovery 0–22 and following crop 77–89 unchanged, aggregate 94; stored c6fa0895 rescore values unchanged, aggregate 94.
- [x] Batch 2 equivalence accepted by user: pre-Batch-2 7712968 and current code have byte-identical metrics and aggregate 94. Historical hash retired; save and verify semantic comparison in scripts/fingerprint-rescore.ts.
- [ ] Batch 2 overlay end-to-end — actual bcf95d35 stored skeleton/panel/timeline loaded directly; blocked: history returns no rows and original video fails sandbox Chromium playback after fresh link (media error 4). No simulated history or video substitution. Batch 3 separately approved by user.
- [x] Establish c6fa0895 semantic baseline (4-decimal values/scores/statuses/aggregate, sorted keys, no diagnostics) and document in AGENTS.md: fba7237f605f41960d27375977057819623d820906c28a57c148cce25fc72b21; pre-Batch-2 and current both match, aggregate 94.
- [x] Batch 3: hide Depends On and Body Groups, unrestricted landmark picker, single Side adapter, admin notes preserved; baseline unchanged on identical stored input and fresh read, aggregate 94; 160 tests pass; actual Slant draft Side interactions checked and cancelled without node writes. Stopped after Batch 3; later batches await approval.
- [x] Batch 4 Phases: all five current Slant cues/descriptions archived and read-back verified before hiding; unused phase-context and migration presentation removed; structural controls/buffers and stored legacy fields preserved. Identical-input and fresh-read fba7237f… baseline PASS, aggregate 94; 160 tests pass, actual Slant draft verified without node save. Stopped after Batch 4.
- [x] Batch 5 Errors: severity hidden/preserved, three dead Slant WR rules removed, plant error renamed with unchanged <125 condition. Read-only c6fa0895 before/after errors and fba7237f… fingerprint PASS (94); only Slow release triggers; 162 tests and real editor verification pass. Stopped after Batch 5.
- [x] Wheel WR: exact Drifting to the sideline wording archived and read-back verified before removal; other rules/metrics/version preserved.
- [x] Batch 6 Reference: camera-angle + px/yd controls, legacy metadata/fallback settings hidden and preserved, filming guidance retained; fba7237f… unchanged (94), identical before/after errors; 165 tests and real Slant/Wheel browser checks pass. Stopped after Batch 6.
- [x] Batch 7 Scoring and fixes: hidden/preserved bands/rules/llm_max_words, fixed 500-token cap on both providers, Max skipped metrics % label, zero confidence blocked. Identical-input/fresh-read fba7237f… PASS (94), 170 tests, real editor verification, deployed read-only replay 131 words passes 160-word guard. Stopped after Batch 7.
- [x] Batch 8a only: audited dead pose items removed, live names renamed with stored log/config/checklist aliases preserved; fba7237f… PASS, fresh 932b91df aa28d25d…/90 frames/94 and recovery ranges unchanged; bcf95d35 skeleton/panel/timeline loaded (existing Chromium video error 4 remains). 171 tests, build OK; analyzer/health deployed, pose service untouched. Stopped after 8a.
- [x] Batch 8b: nine short code-verified guide pages (eight tabs + new-route checklist), original node knowledge in read-only Archive; real Slant 103 archived pages/cues preserved, entire node unchanged; desktop/mobile and Run Analysis help verified, 171 tests/build OK, fba7237f… matches (94). No scoring/service/node writes. Stopped after 8b.
- [x] Event detection fixes: acceleration snap fallback, clip-relative break fallback (body-size depth when scale is flat), chest-height converging-reach catch. Stored-data: In 98 and Slant 94 unchanged, fba7237f… PASS; 192 tests.
- [x] Event detection fresh runs on all sideline clips + Slant; Go twice identical (63). Open: Post tracking lost before break; upload trigger drops runs when many are queued.

## Auto-zoom tracked probes (approved 2026-12-11)
- [x] Probe follow-ups track the moving athlete; coverage gate; no-zoom fallback; 37 pose-service tests. Local check: full 4.7s vs trimmed 3.5s at 0-3.5s now zoom 1.536x vs 1.512x (was 1.578x vs 3.108x).
- [ ] User deploys pose service from Cloud Shell — waiting on user
- [ ] Then: acceptance test (both files, 0-3.5s, Plant Leg Extension side by side), ten-clip before/after aggregates vs board, flag >10-point moves, check Wheel release / Cross separation / Corner+Out plant
