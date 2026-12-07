import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import * as quality from '../../supabase/functions/analyze-athlete-video/quality';
import * as scoring from '../../supabase/functions/analyze-athlete-video/scoring';
import * as segmentation from '../../supabase/functions/analyze-athlete-video/segmentation';
import * as scaleGate from '../../supabase/functions/analyze-athlete-video/scaleGate';
import * as measurementQuality from '../../supabase/functions/analyze-athlete-video/measurementQuality';
import * as releaseSampling from '../../supabase/functions/analyze-athlete-video/releaseSampling';
import { gateStoredMeasurements, gradedReliabilityWindow, measurementCoverage, notGradableFeedback, type QualityMetric } from '../../supabase/functions/analyze-athlete-video/measurementQuality';

const metric = (name: string, weight: number, score: number): QualityMetric => ({ name, weight, score, status: 'scored', value: 150 });

// Exercise the actual analyzer wiring without initializing Deno or network clients.
function analyzerApi() {
  const source = readFileSync('supabase/functions/analyze-athlete-video/index.ts', 'utf8');
  const ast = ts.createSourceFile('index.ts', source, ts.ScriptTarget.Latest, true);
  const functions = ast.statements.filter(ts.isFunctionDeclaration)
    .filter(statement => !['logInfo', 'logWarn', 'logError'].includes(statement.name?.text ?? ''))
    .map(statement => statement.getText(ast));
  const dependencies = { ...quality, ...scoring, ...segmentation, ...scaleGate, ...measurementQuality, ...releaseSampling };
  const compiled = ts.transpileModule([...functions,
    'const MIRROR_INDEX_BY_INDEX = buildMirrorIndexMap();',
    'function logInfo() {} function logWarn() {} function logError() {}',
    'export { calculateAllMetrics, calculateAggregateScore };',
  ].join('\n'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exported: Record<string, unknown> = {};
  new Function('exports', ...Object.keys(dependencies), compiled)(exported, ...Object.values(dependencies));
  return exported as unknown as {
    calculateAllMetrics: (...args: unknown[]) => Promise<QualityMetric[]>;
    calculateAggregateScore: (...args: unknown[]) => { aggregate_score: number | null; result_status: string; failed_metrics: Array<{ name: string; reason: string }> };
  };
}

const api = analyzerApi();

describe('analyzer quality gate wiring', () => {
  const definition = { ...metric('Plant Leg Extension', 70, 100), eliteTarget: 150, tolerance: 15,
    keypoint_mapping: { keypoint_indices: [24, 26, 28], phase_id: 'plant', calculation_type: 'angle', bilateral: 'none', confidence_threshold: 0.7 } };
  const frames = Array.from({ length: 11 }, (_, frame) => [Array.from({ length: 33 }, (_, index) => [100 + frame * 10, 100 + index * 10])]);
  const highScores = frames.map(frame => frame.map(person => person.map(() => 0.99)));
  const run = (scores: number[][][], anchoring: unknown = null) => api.calculateAllMetrics([definition], frames, scores, { plant: { start: 3, end: 7 } }, 0, { pixelsPerYard: 100 }, 'pixel_warning', {}, 30, null, [], anchoring);
  const routeEvents = {
    snap: { detected: true, frame: 0 },
    break: null,
    catch: { detected: true, frame: 7 },
  };

  it('does not grade tracking loss inside the graded window', async () => {
    const scores = highScores.map((frame, index) => frame.map(person => person.map((score, point) => point === 28 && index >= 3 && index <= 7 ? 0.1 : score)));
    const result = await run(scores, { anchoredPhases: [], routeEvents });
    expect(result[0]).toMatchObject({ status: 'skipped', reason: 'keypoint_unreliable_at_clip_level', score: null });
  });

  it('grades a clean graded window when the dead tail is unreliable', async () => {
    const plantedFrames = frames.map(frame => frame.map(person => person.map((point, index) => index === 27 || index === 28 ? [100, 380] : point)));
    const longHighScores = Array.from({ length: 20 }, () => plantedFrames[0].map(person => person.map(() => 0.99)));
    const scores = longHighScores.map((frame, index) => frame.map(person => person.map((score, point) => point === 28 && index > 7 ? 0.1 : score)));
    const longRun = api.calculateAllMetrics([definition], plantedFrames.concat(Array.from({ length: 9 }, () => plantedFrames[0])), scores, { plant: { start: 3, end: 7 } }, 0, { pixelsPerYard: 100 }, 'pixel_warning', {}, 30, null, [], { anchoredPhases: [], routeEvents });
    const result = await longRun;
    expect(result[0].reason).toBeUndefined();
    expect(result[0]).toMatchObject({ status: 'scored', score: expect.any(Number) });
  });

  it('does not grade tracking loss before an expected but undetected catch', async () => {
    const longHighScores = Array.from({ length: 20 }, () => frames[0].map(person => person.map(() => 0.99)));
    const scores = longHighScores.map((frame, index) => frame.map(person => person.map((score, point) => point === 28 && index > 7 ? 0.1 : score)));
    const longFrames = frames.concat(Array.from({ length: 9 }, () => frames[0]));
    const noCatchEvents = { ...routeEvents, catch: { detected: false } };
    const result = await api.calculateAllMetrics([definition], longFrames, scores, { plant: { start: 3, end: 7 } }, 0, { pixelsPerYard: 100 }, 'pixel_warning', {}, 30, null, [], { anchoredPhases: [], routeEvents: noCatchEvents });
    expect(result[0]).toMatchObject({ status: 'skipped', reason: 'keypoint_unreliable_at_clip_level', score: null });
  });

  it('skips a plant-not-found angle before scoreMetric is applied', async () => {
    const result = await run(highScores);
    expect(result[0]).toMatchObject({ status: 'skipped', reason: 'plant_contact_not_detected', score: null, detail: { method: 'mid_window_plant_not_found', ankleDisplacementPx: 10 } });
    expect(typeof result[0].value).toBe('number');
  });

  it('returns null/not_gradable for insufficient weight and 94 for complete coverage', () => {
    const config = { min_metrics_threshold: 50, confidence_handling: 'skip', scoring_renormalize_on_skip: true, phase_breakdown: [] };
    expect(api.calculateAggregateScore([{ ...metric('Plant Leg Extension', 70, 0), status: 'skipped', reason: 'plant_contact_not_detected', score: null }, metric('Release Speed', 30, 100)], config, true)).toMatchObject({ aggregate_score: null, result_status: 'not_gradable', failed_metrics: [{ name: 'Plant Leg Extension', reason: 'plant_contact_not_detected' }] });
    expect(api.calculateAggregateScore([metric('Plant Leg Extension', 70, 100), metric('Release Speed', 30, 80)], config, true)).toMatchObject({ aggregate_score: 94, result_status: 'gradable' });
  });
});

describe('measurement quality gates', () => {
  it('ends reliability at the catch, or at the last phase window without one', () => {
    expect(gradedReliabilityWindow(20, { plant: { start: 3, end: 7 }, yac: { start: 8, end: 19 } }, { detected: true, frame: 1 }, { detected: true, frame: 12 })).toEqual({ start: 1, end: 12, basis: 'snap_to_catch' });
    expect(gradedReliabilityWindow(20, { plant: { start: 3, end: 7 }, track: { start: 8, end: 15 } }, { detected: true, frame: 1 }, null)).toEqual({ start: 1, end: 15, basis: 'snap_to_last_phase_window' });
    expect(gradedReliabilityWindow(20, { plant: { start: 3, end: 7 }, track: { start: 8, end: 15 } }, { detected: true, frame: 1 }, { detected: false })).toEqual({ start: 1, end: 19, basis: 'snap_to_clip_end_catch_not_detected' });
  });

  it('skips clip-level UNRELIABLE keypoints even when the window passed', () => {
    const result = gateStoredMeasurements([{ ...metric('Plant Leg Extension', 70, 100), keypoint_mapping: { keypoint_indices: [24, 26, 28] }, detail: { confidenceDiagnostics: { passed: true } } }], [{ index: 28, status: 'UNRELIABLE' }]);
    expect(result[0]).toMatchObject({ status: 'skipped', reason: 'keypoint_unreliable_at_clip_level', score: null });
  });

  it('keeps plant fallback values only for diagnostics, never scores them', () => {
    const result = gateStoredMeasurements([{ ...metric('Plant Leg Extension', 70, 0), value: 124.6, detail: { method: 'mid_window_plant_not_found', ankleDisplacementPx: 16.94, plantContactFrame: 1 } }], []);
    expect(result[0]).toMatchObject({ status: 'skipped', reason: 'plant_contact_not_detected', score: null, value: 124.6, detail: { ankleDisplacementPx: 16.94, plantContactFrame: 1 } });
  });

  it('does not grade Post when 52% of active weight drops out', () => {
    const result = measurementCoverage([metric('Release Speed', 24, 100), metric('Hip Stability', 24, 100), { ...metric('Break Angle', 30, 100), status: 'skipped', reason: 'anchor_event_not_found', score: null }, { ...metric('Hands Extension', 22, 100), status: 'flagged', reason: 'low_confidence', score: null }], 50);
    expect(result).toMatchObject({ scoredWeight: 48, scoredWeightPercent: 48, aggregateScore: null, resultStatus: 'not_gradable', failedMetrics: [{ name: 'Break Angle', reason: 'anchor_event_not_found', weight: 30 }, { name: 'Hands Extension', reason: 'low_confidence', weight: 22 }] });
    expect(notGradableFeedback(result.failedMetrics)).toContain('This rep is not gradable');
    expect(notGradableFeedback(result.failedMetrics)).toContain('Break Angle, Hands Extension');
    expect(notGradableFeedback(result.failedMetrics)).toContain('re-film');
  });

  it('passes a fully measured route normally', () => {
    expect(measurementCoverage([metric('Plant Leg Extension', 70, 100), metric('Release Speed', 30, 80)], 50)).toMatchObject({ aggregateScore: 94, resultStatus: 'gradable', scoredWeightPercent: 100, failedMetrics: [] });
  });

  it('renormalizes a gradable partial Slant over the weight that scored (73, not 66)', () => {
    const slant = [metric('Plant Leg Extension', 70, 70), metric('Release Speed', 10, 80), metric('Hip Stability', 10, 85), { ...metric('Torso Angle at Break', 10, 0), status: 'skipped', reason: 'plant_contact_not_detected', score: null }];
    expect(measurementCoverage(slant, 50)).toMatchObject({ aggregateScore: 73, resultStatus: 'gradable', scoredWeightPercent: 90 });
    expect(measurementCoverage(slant, 50, false).aggregateScore).toBe(66);
  });

  it('includes failed metrics in the active denominator, excludes inactive metrics, and rejects zero coverage', () => {
    expect(measurementCoverage([{ ...metric('A', 70, 100), status: 'failed' }, metric('B', 30, 100), { ...metric('Archived', 100, 100), active: false }], 50).aggregateScore).toBeNull();
    expect(measurementCoverage([], 0).resultStatus).toBe('not_gradable');
  });
});