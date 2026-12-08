import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { median } from "../../supabase/functions/analyze-athlete-video/quality";

type AngleResult = {
  value: number | null;
  reason?: string;
  detail?: Record<string, unknown>;
};

type MetricForFlags = {
  name: string;
  status?: string;
  reason?: string;
  detail?: Record<string, unknown>;
};

type AnalyzerTestApi = {
  calculateAngle: (
    frames: number[][][][],
    personIdx: number,
    indices: number[],
    scores?: number[][][],
    threshold?: number,
    side?: "left" | "right",
  ) => AngleResult;
  buildConfidenceFlags: (
    metricResults: MetricForFlags[],
    keypointConfidence: unknown,
  ) => Array<Record<string, unknown>>;
};

// Load only the analyzer's inert functions; never initialize its Deno service.
function loadAnalyzerApi(): AnalyzerTestApi {
  const source = readFileSync(resolve("supabase/functions/analyze-athlete-video/index.ts"), "utf8");
  const ast = ts.createSourceFile("index.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const required = new Set([
    "collectMidWindowFrames",
    "collectFramesAround",
    "findPlantContactFrame",
    "calculateAngle",
    "isValidScoredPoint",
    "buildConfidenceFlags",
  ]);
  const declarations = ast.statements
    .filter(ts.isFunctionDeclaration)
    .filter((statement) => required.has(statement.name?.text ?? ""))
    .map((statement) => statement.getText(ast));
  const compiled = ts.transpileModule(
    [...declarations, "export { calculateAngle, buildConfidenceFlags };"].join("\n"),
    { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } },
  ).outputText;
  const exported: Record<string, unknown> = {};
  const evaluate = new Function("exports", "median", compiled);
  evaluate(exported, median);
  return exported as unknown as AnalyzerTestApi;
}

const api = loadAnalyzerApi();
const indices = [24, 26, 28];

function makeFrames(stepPx: number, stationaryFrame?: number): number[][][][] {
  return Array.from({ length: 11 }, (_, frame) => {
    const effectiveFrame = frame === stationaryFrame ? frame - 1 : frame;
    const x = 100 + effectiveFrame * stepPx;
    const person = Array.from({ length: 33 }, () => [100, 100]);
    person[23] = [x - 20, 100];
    person[24] = [x, 100];
    person[26] = [x, 200];
    person[28] = [x, 300];
    return [person];
  });
}

function makeScores(frames: number[][][][]): number[][][] {
  return frames.map((frame) => frame.map((person) => person.map(() => 0.99)));
}

describe("plant-contact angle sampling", () => {
  it("samples around a stationary ankle and records normalized displacement without a flag", () => {
    const frames = makeFrames(2, 5);
    const result = api.calculateAngle(frames, 0, indices, makeScores(frames), 0.7);

    expect(result.value).toBe(180);
    expect(result.detail).toMatchObject({
      method: "plant_contact",
      plantContactFrame: 5,
      ankleDisplacementPx: 0,
      ankleDisplacementNormalized: 0,
      framesUsed: [3, 4, 5, 6, 7],
    });
    expect(api.buildConfidenceFlags([{ name: "Break Angle", status: "scored", detail: result.detail }], []))
      .not.toContainEqual({ metric: "Break Angle", reason: "plant_contact_not_detected" });
  });

  it("rejects a minimum displacement above 7 px, uses mid-window frames, and flags the metric", () => {
    const frames = makeFrames(10);
    const result = api.calculateAngle(frames, 0, indices, makeScores(frames), 0.7);

    expect(result.value).toBe(180);
    expect(result.detail).toMatchObject({
      method: "mid_window_plant_not_found",
      plantContactFrame: 1,
      ankleDisplacementPx: 10,
      ankleDisplacementNormalized: 0.5,
      framesUsed: [3, 4, 5, 6, 7],
    });
    expect(api.buildConfidenceFlags([{ name: "Break Angle", status: "scored", detail: result.detail }], []))
      .toContainEqual({ metric: "Break Angle", reason: "plant_contact_not_detected" });
  });
  it("accepts a 6 px minimum (turning break) and rejects 8 px under the 7 px threshold", () => {
    const six = makeFrames(6);
    expect(api.calculateAngle(six, 0, indices, makeScores(six), 0.7).detail).toMatchObject({ method: "plant_contact", ankleDisplacementPx: 6 });
    const eight = makeFrames(8);
    expect(api.calculateAngle(eight, 0, indices, makeScores(eight), 0.7).detail).toMatchObject({ method: "mid_window_plant_not_found", ankleDisplacementPx: 8 });
  });
  it("keys a shoulder-hip-knee metric on the resolved side's ankle, never the knee", () => {
    const frames = Array.from({ length: 11 }, (_, frame) => {
      const x = 100 + frame * 10;
      const ankleX = 100 + (frame === 5 ? 4 : frame) * 10;
      const person = Array.from({ length: 33 }, () => [100, 100]);
      person[11] = [x, 10];
      person[23] = [x, 100];
      person[24] = [x + 20, 100];
      person[25] = [x, 200];
      person[27] = [ankleX, 300];
      person[28] = [x + 20, 300];
      return [person];
    });
    const result = api.calculateAngle(frames, 0, [11, 23, 25], makeScores(frames), 0.7, "left");

    expect(result.detail).toMatchObject({ method: "plant_contact", plantContactFrame: 5, ankleDisplacementPx: 0 });
  });
});

