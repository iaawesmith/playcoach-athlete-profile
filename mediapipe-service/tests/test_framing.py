"""Run: python3 mediapipe-service/tests/test_framing.py (no MediaPipe needed)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from app import framing as f  # noqa: E402

W, H = 3840, 2160


def person(cx, cy, h):
    kps = [[cx + (i % 3 - 1) * h * 0.1, cy - h / 2 + h * i / 32] for i in range(33)]
    kps[23] = [cx - 5, cy]
    kps[24] = [cx + 5, cy]
    return kps, [0.9] * 33


def test_zoom_gate_share_of_frame_height():
    assert f.needs_zoom(184, 2160)  # 8.5% -> zoom
    assert not f.needs_zoom(450, 2160)  # 20.8% -> no zoom
    assert f.needs_zoom(431, 2160) and not f.needs_zoom(432, 2160)


def test_following_path_reaches_twenty_percent_and_never_abandons_wide_travel():
    anchors = [(0, (100, 900, 160, 1000)), (60, (3500, 900, 3560, 1000))]
    path = f.following_crop_path(anchors, 61, W, H)
    assert len(path) == 61
    assert path[0]['x'] < path[-1]['x']
    assert all(100 / r['h'] >= 0.20 for r in path)
    assert all(H / r['h'] > 3 for r in path)
    assert all(0 <= r['x'] <= W-r['w'] and 0 <= r['y'] <= H-r['h'] for r in path)


def test_following_crop_path_is_deterministic_and_smooth():
    anchors = [(0, (900, 900, 1000, 1100)), (12, (905, 904, 1005, 1104)), (24, (900, 900, 1000, 1100))]
    a = f.following_crop_path(anchors, 25, W, H)
    assert a == f.following_crop_path(anchors, 25, W, H)
    assert max(abs(a[i]['x']-a[i-1]['x']) for i in range(1,25)) <= 1


def test_crop_inverse_mapping_uses_each_original_offset_and_keeps_missing_points():
    rect = {'x': 1000, 'y': 700, 'w': 960, 'h': 540}
    mapped = f.map_crop_points([[1920,1080],[0,0],[100,100]], [0.9,0.9,0], rect, W,H)
    assert mapped == [[1480,970],[0,0],[0,0]]
    shifted = {**rect, 'x': 2000}
    assert f.map_crop_points([[1920,1080]], [0.9], shifted,W,H) == [[2480,970]]


def test_leading_missed_run():
    det = [False] * 18 + [True, True, False, True]
    assert f.leading_missed_run(det) == list(range(18))
    assert f.leading_missed_run([True, False]) == []


def _run_series():
    import json
    path = os.path.join(os.path.dirname(__file__), "fixtures", "run_39702081_series.json")
    frames = json.load(open(path))["frames"]
    return [None if x is None else (x["h"], tuple(x["hip"]) if x["hip"] else None) for x in frames]


def test_run_39702081_frames_24_to_28_accepted():
    # 24-28 were rejected vs frame 21 under the old last-accepted rule.
    rej = f.robust_validate(_run_series())
    for i in range(24, 29):
        assert i not in rej, (i, rej)
    for i in range(29, 46):
        assert i not in rej, (i, rej)


def test_rejected_frame_never_becomes_reference():
    series = [(230.0, (1000.0 + 30 * i, 1250.0)) for i in range(12)]
    series[5] = (420.0, (1000.0 + 150, 1250.0))  # ghost
    series[6] = (430.0, (1000.0 + 180, 1250.0))  # second ghost next to it
    rej = f.robust_validate(series)
    assert set(rej) == {5, 6}, rej


def test_ghost_mid_track_rejected_genuine_motion_kept():
    series = [(230.0, (1000.0 + 30 * i, 1250.0)) for i in range(15)]
    series[7] = (230.0, (700.0, 850.0))  # far off the path
    rej = f.robust_validate(series)
    assert rej == {7: "hip_jump"}, rej


def test_crop_covers_full_path_plus_margin():
    boxes = [f.bbox(*person(x, 800, 100)) for x in (1000, 1500, 2000, 2900)]
    crop, _ = f.path_crop(boxes, 100, W, H, 1.75)
    for b in boxes:
        assert crop["x"] <= b[0] - 100 and crop["x"] + crop["w"] >= b[2] + 100


def test_frame_75_style_hallucination_rejected():
    prev = person(2910, 800, 203)
    bad = person(1951, 836, 421)
    assert f.validate_frame(*bad, W, H, f.hip_center(*prev), 203) == "height_jump"


def test_fast_genuine_movement_kept():
    prev = person(2910, 800, 200)
    nxt = person(2990, 800, 205)  # 80 px hip move < half a body height
    assert f.validate_frame(*nxt, W, H, f.hip_center(*prev), 200) is None


def test_cut_off_and_sparse_rejected():
    k, s = person(3830, 800, 200)
    assert f.validate_frame(k, s, W, H, None, None) == "clipped_at_edge"
    k, _ = person(1000, 800, 200)
    assert f.validate_frame(k, [0.9] * 15 + [0.1] * 18, W, H, None, None) == "too_few_visible_landmarks"




# --- Path crop + athlete-sized recovery crops (run a634fbec / 39702081) -------

def _full_series():
    import json
    path = os.path.join(os.path.dirname(__file__), "fixtures", "run_slant_full_hip_series.json")
    return [(x["h"], tuple(x["hip"])) for x in json.load(open(path))["frames"]]


def _box(h, hip):
    return (hip[0] - 0.3 * h, hip[1] - 0.55 * h, hip[0] + 0.3 * h, hip[1] + 0.45 * h)


PROBES = [0, 11, 22, 34, 45, 56, 68, 79, 88, 89]


def test_path_crop_contains_every_hip_plus_margin():
    s = _full_series()
    boxes = [_box(*s[i]) for i in PROBES]
    med_h = f.median([s[i][0] for i in PROBES])
    rect, factor = f.path_crop(boxes, med_h, W, H, 1.75)
    assert 1.2 < factor < 1.4, factor  # fits the path, not the 1.75x cap
    for h, (x, y) in s:
        assert rect["x"] + med_h <= x <= rect["x"] + rect["w"] - med_h
        assert rect["y"] + med_h <= y <= rect["y"] + rect["h"] - med_h


def test_path_crop_still_capped_for_short_path():
    boxes = [_box(230, (1800, 1200)), _box(230, (1900, 1200))]
    _, factor = f.path_crop(boxes, 230, W, H, 1.75)
    assert factor == 1.75


def test_trailing_probe_extension_reaches_route_end():
    s = _full_series()
    seen = [(i, s[i][1]) for i in (0, 11, 22, 34, 45, 56)]  # 68, 79, 88, 89 missed
    end = f.predict_hip(seen, 89)
    assert end[0] > s[56][1][0] + 800  # extended toward the end (under-reaches: athlete accelerates; retries cover the rest)


def test_recovery_crop_sized_from_athlete_not_path():
    # 1.27x path crop would be ~1700 px tall; recovery crop is 5 x 230 = 1150.
    s = _full_series()
    path_h = H / 1.27
    for i in list(range(0, 18)) + list(range(66, 90)):
        r = f.recovery_crop(s[i][1], 230, W, H, 6.0, mult=5)
        assert abs(r["h"] - 1150) <= 1, r
        assert r["h"] < path_h - 400
        assert abs(r["w"] / r["h"] - W / H) < 0.01


def test_recovery_crop_never_smaller_than_cap_crop():
    # With max_factor=6.0, recovery_crop must give mult*athlete_h (not shrink to H/6.0).
    r = f.recovery_crop((1900, 1200), 250, W, H, 6.0, mult=5)
    assert r["h"] == 1250
    # For a tiny athlete, it still respects the max_factor zoom ceiling (H/6.0).
    r_small = f.recovery_crop((1900, 1200), 40, W, H, 6.0, mult=5)
    assert r_small["h"] == round(H / 6.0)


def test_crop_edge_only_distinguishes_crop_from_original_frame():
    crop = {"x": 500, "y": 400, "w": 800, "h": 450}
    # Box touching the right edge of the crop, well inside the 3840x2160 original frame.
    crop_edge_box = (1150.0, 500.0, 1295.0, 750.0)
    assert f.is_crop_edge_only(crop_edge_box, crop, W, H) is True
    widened = f.widen_crop_around_box(crop_edge_box, crop, W, H, scale=1.5)
    assert widened["w"] > crop["w"]
    assert widened["x"] <= crop_edge_box[0] and widened["x"] + widened["w"] >= crop_edge_box[2]
    # Box touching the original frame's right edge is NOT crop-edge-only.
    frame_edge_box = (W - 10.0, 500.0, float(W), 750.0)
    assert f.is_crop_edge_only(frame_edge_box, {"x": W - 800, "y": 400, "w": 800, "h": 450}, W, H) is False


def _detector(series):
    def try_detect(i, rect):
        h, (x, y) = series[i]
        inside = rect["x"] <= x <= rect["x"] + rect["w"] and rect["y"] <= y <= rect["y"] + rect["h"]
        return (h, (x, y)) if inside else None
    return try_detect


def test_following_crop_recovers_frames_lost_at_crop_edge():
    s = _full_series()
    lost = [66] + list(range(69, 90))  # a634fbec missed frames
    detected = [None if i in lost else s[i] for i in range(90)]
    attempts = f.plan_follow(detected, lost, W, H, 1.75, _detector(s))
    assert [a["frame"] for a in attempts] == lost
    assert all(a["recovered"] for a in attempts)
    for a in attempts:
        x, y = s[a["frame"]][1]
        r = a["crop"]
        assert r["h"] <= 5 * 260  # athlete-sized
        assert r["x"] <= x <= r["x"] + r["w"]


def test_following_crop_attempts_every_missed_frame_after_run_of_misses():
    s = _full_series()
    lost = list(range(60, 90))
    detected = [None if i in lost else s[i] for i in range(90)]
    attempts = f.plan_follow(detected, lost, W, H, 6.0, lambda i, r: None)
    assert [a["frame"] for a in attempts] == lost
    assert all(not a["recovered"] for a in attempts)


def test_implausible_recovery_never_anchors():
    s = _full_series()
    lost = list(range(70, 76))
    detected = [None if i in lost else s[i] for i in range(90)]

    def det(i, rect):
        if i == 70:
            return (600.0, (rect["x"] + 5, rect["y"] + 5))  # ghost: wrong size and place
        return _detector(s)(i, rect)

    attempts = f.plan_follow(detected, lost, W, H, 1.75, det)
    assert attempts[0]["recovered"] is False
    assert all(a["recovered"] for a in attempts[1:])


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("pass", name)


def _runner(x0, vx, h=200.0):
    def at(i):
        x = x0 + vx * i
        return ((x - 40, 1000 - h, x + 40, 1000.0), (x, 900.0), h)
    return at


def test_track_follows_moving_athlete_from_single_seed():
    at = _runner(500, 20)
    calls = []

    def detect(i, rect):
        calls.append((i, rect))
        hx = at(i)[1][0]
        return at(i) if rect["x"] <= hx <= rect["x"] + rect["w"] else None

    track, _ = f.track_probes(60, {26: at(26)}, detect, 3840, 2160, 6.0)
    assert min(track) <= 2 and max(track) >= 57
    # Crops move with the athlete instead of staying on one point.
    xs = {r["x"] for _, r in calls}
    assert len(xs) > 10


def test_track_seed_ignores_outlier_full_frame_detection():
    at = _runner(500, 10)
    bogus = ((3000, 100, 3020, 140), (3010.0, 120.0), 40.0)
    full = {0: at(0), 12: at(12), 13: bogus, 24: at(24)}
    track, _ = f.track_probes(30, full, lambda i, r: at(i), 3840, 2160, 6.0)
    assert 13 not in track or track[13] != bogus
    assert track[12] == at(12)


def test_track_stops_after_gap_without_detections():
    at = _runner(500, 10)
    track, _ = f.track_probes(90, {0: at(0)}, lambda i, r: at(i) if i < 30 else None, 3840, 2160, 6.0)
    assert max(track) < 30


def test_coverage_requires_every_segment():
    assert f.probe_coverage([0, 30, 60, 99], 100) == [True] * 4
    assert f.probe_coverage([0, 10, 26], 100) == [True, True, False, False]
    assert f.probe_coverage([0, 1, 2], 3) == [True, True, True]


def test_track_accepts_true_athlete_after_undersized_seed():
    at = _runner(500, 20, h=350.0)
    seed = ((480, 820, 520, 1000), (500.0, 900.0), 173.0)
    track, _ = f.track_probes(45, {0: seed}, lambda i, r: at(i), 3840, 2160, 6.0)
    assert max(track) >= 42


def test_exit_frame_excuses_frames_after_athlete_leaves():
    at = _runner(-500, 50)
    track = {i: at(i) for i in range(60, 73, 3)}
    exit_t = f.predicted_exit_frame(track, 105, 3840, 2160)
    assert 86 <= exit_t <= 88
    assert f.predicted_exit_frame({0: _runner(500, 0)(0)}, 50, 3840, 2160) == 50


def test_coverage_mode_three_of_four_is_full():
    assert f.coverage_mode([True, True, True, False]) == "full"
    assert f.coverage_mode([True] * 4) == "full"


def test_coverage_mode_identifies_partial_coverage():
    assert f.coverage_mode([True, True, False, False]) == "partial"
    assert f.coverage_mode([False, False, False, True]) == "partial"


def test_coverage_mode_none_only_when_nothing_tracked():
    assert f.coverage_mode([False] * 4) == "none"
