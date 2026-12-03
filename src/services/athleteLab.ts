import { metricConfidenceErrors } from "@/features/athlete-lab/utils/confidenceValidation";
import { groundTruthLines, type GroundTruthDistance } from "../../supabase/functions/analyze-athlete-video/groundTruth";
import { parseDetectedErrors, parseMetricResults } from "@/features/athlete-lab/utils/pipelineResults";
import { buildPhaseStatuses } from "@/features/athlete-lab/utils/phaseStatus";
import { analyzerBuildLine } from "@/features/athlete-lab/utils/analysisLogReporting";
import { supabase } from "@/integrations/supabase/client";
import { isLibraryRun, listCalibrationClips } from "@/services/calibrationLibrary";
import type { CalibrationClip } from "@/services/calibrationLibrary";
import type {
  TrainingNode,
  AnalysisLogData,
  AdminHistoryCalibrationFilter,
  AdminHistoryCalibrationSummary,
  AdminHistoryDateRange,
  AdminHistoryRecord,
  AdminHistoryRunSourceFilter,
  AdminHistorySortOption,
  AdminHistoryStatusFilter,
  NodeStatus,
  PipelineAnalysisResult,
  PipelineConfidenceFlag,
  PipelineMetricResult,
  PipelinePhaseScore,
  PipelineRunStage,
  PipelineUploadSnapshot,
  PipelineUploadStatus,
} from "@/features/athlete-lab/types";

export async function fetchNodes(): Promise<TrainingNode[]> {
  const { data, error } = await supabase
    .from("athlete_lab_nodes" as never)
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as unknown as TrainingNode[];
}

export async function fetchNode(id: string): Promise<TrainingNode> {
  const { data, error } = await supabase
    .from("athlete_lab_nodes" as never)
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as unknown as TrainingNode;
}

export async function createNode(node: Partial<TrainingNode>): Promise<TrainingNode> {
  const { data, error } = await supabase
    .from("athlete_lab_nodes" as never)
    .insert(node as never)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as TrainingNode;
}

export async function updateNode(id: string, updates: Partial<TrainingNode>): Promise<TrainingNode> {
  const errors = metricConfidenceErrors(updates.key_metrics ?? []);
  if (errors.length > 0) throw new Error(errors.join(" "));
  const { data, error } = await supabase
    .from("athlete_lab_nodes" as never)
    .update(updates as never)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as TrainingNode;
}

export async function deleteNode(id: string): Promise<void> {
  const { error } = await supabase
    .from("athlete_lab_nodes" as never)
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function setNodeStatus(id: string, status: NodeStatus): Promise<TrainingNode> {
  const { data, error } = await supabase
    .from("athlete_lab_nodes" as never)
    .update({ status } as never)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as TrainingNode;
}

export interface AnalysisContext {
  camera_angle: string;
  people_in_video: string;
  route_direction?: string;
  catch_included: boolean;
  catch_status: string;
  athlete_level: string;
  focus_area: string;
  athlete_height?: AthleteMeasurement;
  athlete_wingspan?: AthleteMeasurement;
}

export type MeasurementUnit = "inches" | "cm";

export interface AthleteMeasurement {
  value: number;
  unit: MeasurementUnit;
}

// Phase 1c.2 Slice B1: `runAnalysis()` and the `athlete-lab-analyze` edge function
// it called were the dead "synchronous Claude analysis" pre-pipeline path. The active
// path is `pollRunAnalysisResult()` (below) which calls the live `analyze-athlete-video`
// pipeline. Removed to eliminate the dead-data confusion documented in the audit.


const TEST_VIDEO_FOLDER = "test-clips";
const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_MS = 240_000;

const FIXED_TEST_ATHLETE_ID = "8F42B1C3-5D9E-4A7B-B2E1-9C3F4D5A6E7B".toLowerCase();

export const ADMIN_TEST_ATHLETE_ID = FIXED_TEST_ATHLETE_ID;

const ADMIN_HISTORY_LIMIT = 25;

type UploadHistoryRow = {
  id: string;
  node_id: string | null;
  node_version: number | null;
  video_url: string | null;
  analysis_context: unknown;
  created_at: string | null;
  status: string | null;
  error_message: string | null;
  progress_message?: string | null;
  athlete_lab_nodes?: { name: string | null; phase_breakdown?: unknown } | null;
};

type ResultHistoryRow = {
  id: string;
  upload_id: string | null;
  node_id: string;
  athlete_id: string | null;
  aggregate_score: number | null;
  phase_scores: unknown;
  metric_results: unknown;
  confidence_flags: unknown;
  detected_errors: unknown;
  feedback: string | null;
  analyzed_at: string | null;
};

export interface FetchAdminHistoryOptions {
  limit?: number;
}

export interface AdminHistoryFilters {
  nodeId: string;
  dateRange: AdminHistoryDateRange;
  calibrationSource: AdminHistoryCalibrationFilter;
  runSource?: AdminHistoryRunSourceFilter;
  status: AdminHistoryStatusFilter;
  sort: AdminHistorySortOption;
}

export interface RunAnalysisSubmissionInput {
  node: TrainingNode;
  uploadedFile?: File | null;
  externalVideoUrl?: string;
  cameraAngle: string;
  startSeconds?: number;
  endSeconds?: number;
  analysisContext: AnalysisContext & Record<string, unknown>;
}

export interface RunAnalysisSubmissionOptions {
  onStageChange?: (stage: PipelineRunStage) => void;
  onProgressMessage?: (message: string) => void;
  signal?: AbortSignal;
}

export interface SubmittedAnalysisJob {
  uploadId: string;
  upload: PipelineUploadSnapshot;
  videoUrl: string;
  storagePath: string | null;
  preparationNote?: string;
}

export interface PollPipelineOptions {
  onStageChange?: (stage: PipelineRunStage, upload: PipelineUploadSnapshot | null) => void;
}

function getFileExtension(fileName: string): string {
  const ext = fileName.split(".").pop()?.trim().toLowerCase();
  return ext && ext.length > 0 ? ext : "mp4";
}

function buildTestClipPath(nodeId: string, fileName: string): string {
  return `${TEST_VIDEO_FOLDER}/${nodeId}-${Date.now()}.${getFileExtension(fileName)}`;
}

function createAbortError(): Error {
  return new DOMException("The operation was aborted.", "AbortError");
}

function ensureNotAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw createAbortError();
  }
}

function emitProgress(options: RunAnalysisSubmissionOptions, stage: PipelineRunStage, message: string) {
  options.onStageChange?.(stage);
  options.onProgressMessage?.(message);
}

function waitForVideoEvent(target: HTMLVideoElement, eventName: "loadedmetadata" | "ended", signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const onResolve = () => {
      cleanup();
      resolve();
    };

    const onAbort = () => {
      cleanup();
      reject(createAbortError());
    };

    const cleanup = () => {
      target.removeEventListener(eventName, onResolve);
      target.removeEventListener("error", onError);
      signal?.removeEventListener("abort", onAbort);
    };

    const onError = () => {
      cleanup();
      reject(new Error("Failed to read the selected video."));
    };

    target.addEventListener(eventName, onResolve, { once: true });
    target.addEventListener("error", onError, { once: true });
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function getSupportedRecordingMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;

  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1.4D401E,mp4a.40.2",
    "video/mp4;codecs=h264,aac",
    "video/mp4;codecs=h264",
    "video/mp4",
  ];

  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

async function prepareVideoForUpload(
  file: File,
  options: RunAnalysisSubmissionOptions,
): Promise<{ file: File; wasPrepared: boolean; note?: string }> {
  const canProcessInBrowser =
    typeof window !== "undefined" &&
    typeof document !== "undefined" &&
    typeof HTMLVideoElement !== "undefined" &&
    typeof HTMLCanvasElement !== "undefined" &&
    typeof MediaRecorder !== "undefined";

  if (!canProcessInBrowser) {
    return {
      file,
      wasPrepared: false,
      note: "Video will be processed as-is.",
    };
  }

  const mimeType = getSupportedRecordingMimeType();
  if (!mimeType) {
    return {
      file,
      wasPrepared: false,
      note: "Video will be processed as-is.",
    };
  }

  ensureNotAborted(options.signal);
  emitProgress(options, "preparing_video", "Compressing video to 30 fps...");

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;
  video.src = objectUrl;

  try {
    await waitForVideoEvent(video, "loadedmetadata", options.signal);
    ensureNotAborted(options.signal);

    const width = Math.max(2, Math.round(video.videoWidth || 1280));
    const height = Math.max(2, Math.round(video.videoHeight || 720));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { alpha: false });

    if (!context) {
      return {
        file,
        wasPrepared: false,
        note: "Video will be processed as-is.",
      };
    }

    const stream = canvas.captureStream(30);
    const chunks: BlobPart[] = [];
    let frameRequest = 0;

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 2_500_000,
    });

    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    });

    const recorderStopped = new Promise<void>((resolve, reject) => {
      recorder.addEventListener("stop", () => resolve(), { once: true });
      recorder.addEventListener("error", () => reject(new Error("Video compression failed during recording.")), { once: true });
    });

    const drawFrame = () => {
      ensureNotAborted(options.signal);
      context.drawImage(video, 0, 0, width, height);
      if (!video.paused && !video.ended) {
        frameRequest = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopProcessing = () => {
      if (frameRequest) window.cancelAnimationFrame(frameRequest);
      stream.getTracks().forEach((track) => track.stop());
      if (recorder.state !== "inactive") recorder.stop();
      video.pause();
    };

    const onAbort = () => stopProcessing();
    options.signal?.addEventListener("abort", onAbort, { once: true });

    try {
      recorder.start(250);
      await video.play();
      drawFrame();
      await waitForVideoEvent(video, "ended", options.signal);
      stopProcessing();
      await recorderStopped;
    } finally {
      options.signal?.removeEventListener("abort", onAbort);
    }

    ensureNotAborted(options.signal);

    const processedBlob = new Blob(chunks, { type: "video/mp4" });
    if (processedBlob.size === 0) {
      return {
        file,
        wasPrepared: false,
        note: "Video will be processed as-is.",
      };
    }

    if (processedBlob.type !== "video/mp4") {
      return {
        file,
        wasPrepared: false,
        note: "Video will be processed as-is.",
      };
    }

    const baseName = file.name.replace(/\.[^.]+$/, "");
    const processedFile = new File([processedBlob], `${baseName}-30fps.mp4`, {
      type: "video/mp4",
      lastModified: Date.now(),
    });

    return { file: processedFile, wasPrepared: true };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    return {
      file,
      wasPrepared: false,
      note: "Video will be processed as-is.",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function parseNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function parseRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function mapPhaseBreakdown(phaseScores: Record<string, number>, node: TrainingNode, runMetrics: PipelineMetricResult[]): PipelinePhaseScore[] {
  const configured = buildPhaseStatuses(node.phase_breakdown, phaseScores, runMetrics);
  const extras = Object.entries(phaseScores)
    .filter(([phaseId]) => !configured.some((phase) => phase.id === phaseId))
    .map(([phaseId, score]) => ({ id: phaseId, name: phaseId, score: Math.round(score) }));
  return [...configured, ...extras];
}

function historyPhaseBreakdown(rawPhases: unknown, phaseScores: Record<string, number>, runMetrics: PipelineMetricResult[]): PipelinePhaseScore[] {
  const phases = (Array.isArray(rawPhases) ? rawPhases : [])
    .map((p) => parseRecord(p))
    .filter((p) => typeof p.name === "string")
    .map((p) => ({ id: typeof p.id === "string" ? p.id : null, name: String(p.name) }));
  if (phases.length === 0) return Object.entries(phaseScores).map(([id, score]) => ({ id, name: id, score: Math.round(score) }));
  return buildPhaseStatuses(phases, phaseScores, runMetrics);
}

function normalizeUploadSnapshot(value: unknown): PipelineUploadSnapshot | null {
  const record = parseRecord(value);
  const id = typeof record.id === "string" ? record.id : "";
  if (!id) return null;

  return {
    id,
    status: (typeof record.status === "string" ? record.status : "pending") as PipelineUploadStatus,
    error_message: typeof record.error_message === "string" ? record.error_message : null,
    progress_message: typeof record.progress_message === "string" ? record.progress_message : null,
    created_at: typeof record.created_at === "string" ? record.created_at : null,
    video_url: typeof record.video_url === "string" ? record.video_url : null,
    node_id: typeof record.node_id === "string" ? record.node_id : null,
    node_version: typeof record.node_version === "number" && Number.isFinite(record.node_version) ? record.node_version : null,
    camera_angle: typeof record.camera_angle === "string" ? record.camera_angle : null,
    start_seconds: parseNumber(record.start_seconds),
    end_seconds: parseNumber(record.end_seconds),
    analysis_context: parseRecord(record.analysis_context),
  };
}

function parseCalibrationAudit(value: unknown): PipelineAnalysisResult["calibrationAudit"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const r = value as Record<string, unknown>;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    selected_source: typeof r.selected_source === "string" ? r.selected_source : null,
    selected_ppy: n(r.selected_ppy),
    body_based_ppy: n(r.body_based_ppy),
    static_ppy: n(r.static_ppy),
    selected_mode: typeof r.selected_mode === "string" ? r.selected_mode : null,
    candidates: Array.isArray(r.candidates)
      ? r.candidates.flatMap((c) => {
          if (!c || typeof c !== "object") return [];
          const rec = c as Record<string, unknown>;
          if (typeof rec.source !== "string") return [];
          return [{
            source: rec.source,
            ppy: n(rec.ppy),
            status: typeof rec.status === "string" ? rec.status : "unknown",
            reason: typeof rec.reason === "string" ? rec.reason : null,
          }];
        })
      : [],
    flags: Array.isArray(r.flags)
      ? r.flags.flatMap((f) => {
          if (!f || typeof f !== "object") return [];
          const rec = f as Record<string, unknown>;
          return typeof rec.flag === "string" ? [{ flag: rec.flag, note: typeof rec.note === "string" ? rec.note : "" }] : [];
        })
      : [],
    per_frame_scale: r.per_frame_scale && typeof r.per_frame_scale === "object"
      ? (() => {
          const pf = r.per_frame_scale as Record<string, unknown>;
          return { start: n(pf.start), end: n(pf.end), min: n(pf.min), max: n(pf.max) };
        })()
      : null,
  };
}

function groundTruthLinesFrom(value: unknown): string[] | undefined {
  const g = parseRecord(value);
  const anchor = parseRecord(g.break_anchor);
  const ok = ["expected_yd", "measured_yd", "percent_off", "expected_yps", "measured_yps", "seconds", "release_frame"].every((k) => typeof g[k] === "number")
    && typeof anchor.frame === "number" && (g.status === "PASS" || g.status === "WARN");
  return ok ? groundTruthLines(g as unknown as GroundTruthDistance) : undefined;
}

function normalizePipelineResult(value: unknown, uploadId: string, node: TrainingNode): PipelineAnalysisResult | null {
  const row = parseRecord(value);
  const resultId = typeof row.id === "string" ? row.id : "";
  if (!resultId) return null;
  const resultData = parseRecord(row.result_data);
  const rawLogData = row.log_data ?? resultData.log_data;
  const diagnostics = parseRecord(resultData.diagnostics);
  const resultStatus = row.result_status ?? resultData.result_status ?? parseRecord(diagnostics.aggregate).result_status;
  const service = parseRecord(diagnostics.service);
  const zoom = parseRecord(service.auto_zoom);
  const parsedLog = rawLogData && typeof rawLogData === "object" && !Array.isArray(rawLogData)
    ? rawLogData as AnalysisLogData : undefined;
  const timings = Object.fromEntries(Object.entries(parseRecord(service.timings_ms))
    .filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1])));
  const reportingLog = parsedLog ? {
    ...parsedLog,
    rtmlib: {
      ...parsedLog.rtmlib,
      auto_zoom_factor: parseNumber(zoom.factor) ?? undefined,
      auto_zoom_final_fill_ratio: parseNumber(zoom.final_fill_ratio) ?? undefined,
      auto_zoom_crop_mode: zoom.applied === true ? (typeof zoom.reason === 'string' && zoom.reason.includes('following crop') ? 'following' : 'static') : 'none',
      service_revision: typeof service.service_revision === "string" ? service.service_revision : parsedLog.rtmlib?.service_revision,
      service_build: typeof service.service_build === "string" ? service.service_build : parsedLog.rtmlib?.service_build,
      analyzer_build_line: analyzerBuildLine(typeof diagnostics.analyzer_build === "string" ? diagnostics.analyzer_build : null, typeof row.analyzed_at === "string" ? row.analyzed_at : typeof row.created_at === "string" ? row.created_at : null),
      timings_ms: Object.keys(timings).length ? timings : parsedLog.rtmlib?.timings_ms,
      ground_truth_lines: groundTruthLinesFrom(diagnostics.ground_truth_distance),
    },
  } : undefined;

  const phaseScores = Object.entries(parseRecord(row.phase_scores)).reduce<Record<string, number>>((acc, [key, rawValue]) => {
    if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
      acc[key] = rawValue;
    }
    return acc;
  }, {});

  return {
    uploadId,
    resultId,
    uploadStatus: "complete",
    aggregateScore: parseNumber(row.aggregate_score),
    resultStatus: resultStatus === "not_gradable" ? "not_gradable" : resultStatus === "gradable" ? "gradable" : undefined,
    phaseScores,
    phaseBreakdown: mapPhaseBreakdown(phaseScores, node, parseMetricResults(row.metric_results, node.phase_breakdown, node.key_metrics)),
    metricResults: parseMetricResults(row.metric_results, node.phase_breakdown, node.key_metrics),
    confidenceFlags: Array.isArray(row.confidence_flags) ? row.confidence_flags as PipelineConfidenceFlag[] : [],
    detectedErrors: parseDetectedErrors(row.detected_errors),
    feedback: typeof row.feedback === "string" ? row.feedback : "",
    analyzedAt: typeof row.analyzed_at === "string" ? row.analyzed_at : null,
    errorMessage: null,
    log_data: reportingLog,
    calibrationAudit: parseCalibrationAudit(resultData.calibration_audit),
  };
}

async function uploadTestClip(file: File, node: TrainingNode): Promise<{ signedUrl: string; path: string }> {
  const path = buildTestClipPath(node.id, file.name);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("path", path);

  const { data, error } = await supabase.functions.invoke("admin-test-upload", {
    body: formData,
  });

  if (error) {
    throw new Error(`Video upload failed: ${error.message}`);
  }

  const record = parseRecord(data);
  const signedUrl = typeof record.signedUrl === "string" ? record.signedUrl : "";
  const uploadedPath = typeof record.path === "string" ? record.path : path;

  if (!signedUrl) {
    const uploadError = typeof record.error === "string"
      ? record.error
      : "Unexpected response from upload helper.";
    throw new Error(`Video upload failed: ${uploadError}`);
  }

  return { signedUrl, path: uploadedPath };
}

export async function submitRunAnalysisJob(
  input: RunAnalysisSubmissionInput,
  options: RunAnalysisSubmissionOptions = {},
): Promise<SubmittedAnalysisJob> {
  const { node, uploadedFile, externalVideoUrl, cameraAngle, startSeconds = 0, endSeconds, analysisContext } = input;

  let signedVideoUrl = externalVideoUrl?.trim() ?? "";
  let storagePath: string | null = null;
  let preparationNote: string | undefined;

  if (uploadedFile) {
    const prepared = await prepareVideoForUpload(uploadedFile, options);
    preparationNote = prepared.note;

    ensureNotAborted(options.signal);
    emitProgress(options, "uploading", "Uploading video...");
    const uploaded = await uploadTestClip(prepared.file, node);
    signedVideoUrl = uploaded.signedUrl;
    storagePath = uploaded.path;
  }

  ensureNotAborted(options.signal);
  if (!signedVideoUrl) {
    throw new Error("Provide a video file or a direct video URL before running analysis.");
  }

  const payload = {
    athleteId: FIXED_TEST_ATHLETE_ID,
    nodeId: node.id,
    nodeVersion: node.node_version,
    videoUrl: signedVideoUrl,
    cameraAngle,
    startSeconds,
    endSeconds: typeof endSeconds === "number" && Number.isFinite(endSeconds) ? endSeconds : null,
    analysisContext,
  };

  const { data, error } = await supabase.functions.invoke("admin-create-athlete-upload", {
    body: payload,
  });

  if (error) {
    throw new Error(error.message || "Failed to create analysis job.");
  }

  const record = parseRecord(data);
  const uploadId = typeof record.uploadId === "string" ? record.uploadId : "";
  if (!uploadId) {
    throw new Error("Analysis job did not return an upload ID.");
  }

  const upload = await fetchUploadStatus(uploadId);
  options.onProgressMessage?.("");
  options.onStageChange?.(upload.status === "pending" ? "queued" : "processing");
  return { uploadId, upload, videoUrl: signedVideoUrl, storagePath, preparationNote };
}

export async function fetchUploadStatus(uploadId: string): Promise<PipelineUploadSnapshot> {
  const { data, error } = await supabase.functions.invoke("admin-get-upload-status", {
    body: { uploadId },
  });

  if (error) {
    throw new Error(error.message || "Failed to load upload status.");
  }

  const record = parseRecord(data);
  if (typeof record.error === "string" && record.error) {
    throw new Error(record.error);
  }

  const upload = normalizeUploadSnapshot(record.upload);
  if (!upload) {
    throw new Error("Failed to load upload status.");
  }

  return upload;
}

export async function cancelRunAnalysis(uploadId: string): Promise<PipelineUploadSnapshot> {
  const { data, error } = await supabase.functions.invoke("admin-cancel-upload", {
    body: { uploadId },
  });

  if (error) {
    throw new Error(error.message || "Failed to cancel analysis run.");
  }

  const record = parseRecord(data);
  if (typeof record.error === "string" && record.error) {
    throw new Error(record.error);
  }

  const upload = normalizeUploadSnapshot(record.upload);
  if (!upload) {
    throw new Error("Failed to cancel analysis run.");
  }

  return upload;
}

async function fetchPipelineResult(uploadId: string, node: TrainingNode): Promise<PipelineAnalysisResult | null> {
  const { data, error } = await supabase.functions.invoke("admin-get-pipeline-result", {
    body: {
      uploadId,
      nodeId: node.id,
      athleteId: FIXED_TEST_ATHLETE_ID,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  const record = parseRecord(data);
  if (typeof record.error === "string" && record.error) {
    throw new Error(record.error);
  }

  return normalizePipelineResult(record.result, uploadId, node);
}

export interface RunDiagnosticData {
  upload: PipelineUploadSnapshot;
  /** Raw result row as returned by admin-get-pipeline-result (includes result_data.diagnostics). */
  result: Record<string, unknown> | null;
  clip: CalibrationClip | null;
}

/**
 * Fetches everything the diagnostic export needs for one run: the upload
 * snapshot, the full result row (with result_data.diagnostics), and the
 * library clip record when the run came from the Video Library.
 */
export async function fetchRunDiagnosticData(uploadId: string, nodeId: string): Promise<RunDiagnosticData> {
  const upload = await fetchUploadStatus(uploadId);

  const { data, error } = await supabase.functions.invoke("admin-get-pipeline-result", {
    body: { uploadId, nodeId, athleteId: FIXED_TEST_ATHLETE_ID },
  });
  if (error) {
    throw new Error(error.message || "Failed to load run result.");
  }
  const record = parseRecord(data);
  if (typeof record.error === "string" && record.error) {
    throw new Error(record.error);
  }
  const result = record.result && typeof record.result === "object" && !Array.isArray(record.result)
    ? (record.result as Record<string, unknown>)
    : null;

  const clipId = upload.analysis_context.calibration_clip_id;
  let clip: CalibrationClip | null = null;
  if (typeof clipId === "string" && clipId) {
    const clips = await listCalibrationClips(true);
    clip = clips.find((c) => c.id === clipId) ?? null;
  }

  return { upload, result, clip };
}

export async function pollRunAnalysisResult(
  uploadId: string,
  node: TrainingNode,
  options: PollPipelineOptions = {},
): Promise<{ stage: PipelineRunStage; upload: PipelineUploadSnapshot; result: PipelineAnalysisResult | null }> {
  const startedAt = Date.now();
  let latestUpload = await fetchUploadStatus(uploadId);
  options.onStageChange?.(latestUpload.status === "pending" ? "queued" : "processing", latestUpload);

  while (Date.now() - startedAt <= POLL_TIMEOUT_MS) {
    if (latestUpload.status === "complete") {
      options.onStageChange?.("fetching_results", latestUpload);
      const result = await fetchPipelineResult(uploadId, node);
      return { stage: "complete", upload: latestUpload, result };
    }

    if (latestUpload.status === "cancelled") {
      options.onStageChange?.("cancelled", latestUpload);
      return { stage: "cancelled", upload: latestUpload, result: null };
    }

    if (latestUpload.status === "failed") {
      options.onStageChange?.("failed", latestUpload);
      return { stage: "failed", upload: latestUpload, result: null };
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    latestUpload = await fetchUploadStatus(uploadId);
    options.onStageChange?.(latestUpload.status === "pending" ? "queued" : "processing", latestUpload);
  }

  const finalUpload = await fetchUploadStatus(uploadId);
  if (finalUpload.status === "cancelled") {
    options.onStageChange?.("cancelled", finalUpload);
    return { stage: "cancelled", upload: finalUpload, result: null };
  }
  options.onStageChange?.("timed_out", finalUpload);
  return { stage: "timed_out", upload: finalUpload, result: null };
}

function parseConfidenceFlags(value: unknown): PipelineConfidenceFlag[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    const record = parseRecord(entry);
    const metric = typeof record.metric === "string" ? record.metric : "Unknown metric";
    const reason = typeof record.reason === "string" ? record.reason : "No reason provided";
    return [{ metric, reason, ...record }];
  });
}

function parsePhaseScores(value: unknown): Record<string, number> {
  return Object.entries(parseRecord(value)).reduce<Record<string, number>>((acc, [key, raw]) => {
    if (typeof raw === "number" && Number.isFinite(raw)) acc[key] = raw;
    return acc;
  }, {});
}

function formatMeasurement(value: unknown): string | null {
  const record = parseRecord(value);
  const numeric = parseNumber(record.value);
  const unit = typeof record.unit === "string" ? record.unit : "";
  if (numeric === null) return null;
  return `${numeric}${unit ? ` ${unit}` : ""}`;
}

function formatContextField(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractVideoIdentifier(videoUrl: string | null, uploadId: string): string {
  if (!videoUrl) return uploadId;

  try {
    const parsed = new URL(videoUrl);
    const lastSegment = parsed.pathname.split("/").filter(Boolean).pop();
    if (lastSegment) return decodeURIComponent(lastSegment);
  } catch {
    const fallbackSegment = videoUrl.split("/").filter(Boolean).pop();
    if (fallbackSegment && !fallbackSegment.includes(":")) return decodeURIComponent(fallbackSegment);
  }

  if (videoUrl.length > 20) {
    return `…${videoUrl.slice(-20)}`;
  }

  return videoUrl || uploadId;
}

function normalizeCalibrationSource(value: unknown): Exclude<AdminHistoryCalibrationFilter, "all"> {
  if (typeof value !== "string") return "none";
  const normalized = value.trim().toLowerCase().replace(/[-\s]+/g, "_");
  if (normalized === "dynamic" || normalized === "body_based" || normalized === "static") {
    return normalized;
  }
  return "none";
}

function getCalibrationSummary(metricResults: PipelineMetricResult[]): AdminHistoryCalibrationSummary | null {
  for (const metric of metricResults) {
    const detail = parseRecord(metric.detail);
    const source = detail.calibrationSource ?? detail.calibration_source;
    const confidence = detail.calibrationConfidence ?? detail.calibration_confidence;
    const pixelsPerYard = parseNumber(detail.pixelsPerYard ?? detail.pixels_per_yard);
    const rawPixelValue = parseNumber(detail.rawPixelValue ?? detail.raw_pixel_value ?? detail.pixelValue ?? detail.pixel_value);
    const details = parseRecord(detail.calibrationDetails ?? detail.calibration_details);

    if (typeof source === "string" || confidence !== undefined || pixelsPerYard !== null || Object.keys(details).length > 0) {
      return {
        source: typeof source === "string" ? source : null,
        normalizedSource: normalizeCalibrationSource(source),
        confidence: typeof confidence === "number" || typeof confidence === "string" ? confidence : null,
        pixelsPerYard,
        rawPixelValue,
        details: Object.keys(details).length > 0 ? details : Object.keys(detail).length > 0 ? detail : null,
      };
    }
  }

  return null;
}

function normalizeHistoryRow(upload: UploadHistoryRow, result: ResultHistoryRow | null): AdminHistoryRecord {
  const metricResults = parseMetricResults(result?.metric_results);
  const phaseScores = parsePhaseScores(result?.phase_scores);
  const context = parseRecord(upload.analysis_context);
  const nodeName = upload.athlete_lab_nodes?.name?.trim() || "Unknown node";

  return {
    uploadId: upload.id,
    resultId: result?.id ?? null,
    nodeId: upload.node_id,
    nodeName,
    nodeVersion: upload.node_version,
    status: (upload.status ?? "pending") as PipelineUploadStatus,
    errorMessage: upload.error_message,
    uploadCreatedAt: upload.created_at,
    analyzedAt: result?.analyzed_at ?? null,
    videoUrl: upload.video_url,
    videoIdentifier: extractVideoIdentifier(upload.video_url, upload.id),
    isLibraryRun: isLibraryRun(context),
    aggregateScore: result?.aggregate_score ?? null,
    phaseScores,
    phaseBreakdown: historyPhaseBreakdown(upload.athlete_lab_nodes?.phase_breakdown, phaseScores, metricResults),
    metricResults,
    confidenceFlags: parseConfidenceFlags(result?.confidence_flags),
    detectedErrors: parseDetectedErrors(result?.detected_errors),
    feedback: result?.feedback ?? "",
    calibration: getCalibrationSummary(metricResults),
    analysisContext: {
      athleteHeightText: formatMeasurement(context.athlete_height),
      athleteWingspanText: formatMeasurement(context.athlete_wingspan),
      cameraAngle: formatContextField(context.camera_angle) ?? formatContextField(upload.analysis_context && parseRecord(upload.analysis_context).camera_angle),
      routeDirection: formatContextField(context.route_direction),
      raw: context,
    },
  };
}

function diffMillis(a: string | null, b: string | null): number {
  const aMs = a ? new Date(a).getTime() : Number.NaN;
  const bMs = b ? new Date(b).getTime() : Number.NaN;
  if (!Number.isFinite(aMs) || !Number.isFinite(bMs)) return Number.POSITIVE_INFINITY;
  return Math.abs(aMs - bMs);
}

function resolveFallbackResult(upload: UploadHistoryRow, results: ResultHistoryRow[]): ResultHistoryRow | null {
  if (!upload.node_id) return null;

  const candidates = results.filter((result) => result.node_id === upload.node_id && result.athlete_id === FIXED_TEST_ATHLETE_ID);
  if (candidates.length === 0) return null;

  return candidates.sort((a, b) => diffMillis(a.analyzed_at, upload.created_at) - diffMillis(b.analyzed_at, upload.created_at))[0] ?? null;
}

export async function fetchAdminTestHistory(options: FetchAdminHistoryOptions = {}): Promise<AdminHistoryRecord[]> {
  const limit = options.limit ?? ADMIN_HISTORY_LIMIT;
  const { data: uploads, error: uploadError } = await supabase
    .from("athlete_uploads")
    .select("id, node_id, node_version, video_url, analysis_context, created_at, status, error_message, athlete_lab_nodes(name, phase_breakdown)")
    .eq("athlete_id", FIXED_TEST_ATHLETE_ID)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (uploadError) throw uploadError;

  const typedUploads = (uploads ?? []) as unknown as UploadHistoryRow[];
  if (typedUploads.length === 0) return [];

  const uploadIds = typedUploads.map((upload) => upload.id);
  const nodeIds = Array.from(new Set(typedUploads.map((upload) => upload.node_id).filter((value): value is string => Boolean(value))));

  const { data: linkedResults, error: linkedError } = await supabase
    .from("athlete_lab_results")
    .select("id, upload_id, node_id, athlete_id, aggregate_score, phase_scores, metric_results, confidence_flags, detected_errors, feedback, analyzed_at")
    .in("upload_id", uploadIds);

  if (linkedError) throw linkedError;

  const { data: fallbackResults, error: fallbackError } = await supabase
    .from("athlete_lab_results")
    .select("id, upload_id, node_id, athlete_id, aggregate_score, phase_scores, metric_results, confidence_flags, detected_errors, feedback, analyzed_at")
    .eq("athlete_id", FIXED_TEST_ATHLETE_ID)
    .in("node_id", nodeIds)
    .order("analyzed_at", { ascending: false })
    .limit(limit * 3);

  if (fallbackError) throw fallbackError;

  const linkedByUpload = new Map<string, ResultHistoryRow>();
  ((linkedResults ?? []) as unknown as ResultHistoryRow[]).forEach((row) => {
    if (row.upload_id) linkedByUpload.set(row.upload_id, row);
  });

  const fallbackPool = (fallbackResults ?? []) as unknown as ResultHistoryRow[];
  return typedUploads.map((upload) => normalizeHistoryRow(upload, linkedByUpload.get(upload.id) ?? resolveFallbackResult(upload, fallbackPool)));
}

export function filterAndSortAdminHistory(records: AdminHistoryRecord[], filters: AdminHistoryFilters): AdminHistoryRecord[] {
  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();
  const last7DaysMs = now - 7 * 24 * 60 * 60 * 1000;

  const filtered = records.filter((record) => {
    if (filters.nodeId !== "all" && record.nodeId !== filters.nodeId) return false;
    if (filters.status !== "all" && record.status !== filters.status) return false;
    if (filters.runSource === "library" && !record.isLibraryRun) return false;
    if (filters.runSource === "athlete" && record.isLibraryRun) return false;
    if (filters.calibrationSource !== "all" && (record.calibration?.normalizedSource ?? "none") !== filters.calibrationSource) return false;

    const timestamp = record.analyzedAt ?? record.uploadCreatedAt;
    const dateMs = timestamp ? new Date(timestamp).getTime() : Number.NaN;

    if (filters.dateRange === "today" && (!Number.isFinite(dateMs) || dateMs < todayMs)) return false;
    if (filters.dateRange === "last_7_days" && (!Number.isFinite(dateMs) || dateMs < last7DaysMs)) return false;

    return true;
  });

  return filtered.sort((a, b) => {
    if (filters.sort === "score_asc") return (a.aggregateScore ?? Number.POSITIVE_INFINITY) - (b.aggregateScore ?? Number.POSITIVE_INFINITY);
    if (filters.sort === "score_desc") return (b.aggregateScore ?? Number.NEGATIVE_INFINITY) - (a.aggregateScore ?? Number.NEGATIVE_INFINITY);
    if (filters.sort === "node_name_asc") return a.nodeName.localeCompare(b.nodeName);

    const aDate = new Date(a.analyzedAt ?? a.uploadCreatedAt ?? 0).getTime();
    const bDate = new Date(b.analyzedAt ?? b.uploadCreatedAt ?? 0).getTime();
    return filters.sort === "date_asc" ? aDate - bDate : bDate - aDate;
  });
}

/* ---------------------------------------------------------- pipeline health --- */

export type HealthProbeStatus = "pass" | "fail" | "warn" | "skip";

export interface HealthProbe {
  id: string;
  group: string;
  label: string;
  status: HealthProbeStatus;
  detail: string;
  latency_ms?: number;
}

export interface PipelineHealthReport {
  ran_at: string;
  deep: boolean;
  duration_ms: number;
  healthy: boolean;
  summary: { pass: number; fail: number; warn: number; skip: number };
  probes: HealthProbe[];
}

export async function runPipelineHealthCheck(deep = false): Promise<PipelineHealthReport> {
  const { data, error } = await supabase.functions.invoke("pipeline-health", { body: { deep } });

  if (error) {
    throw new Error(error.message || "Health check could not run.");
  }

  const record = parseRecord(data);
  if (typeof record.error === "string" && record.error) {
    throw new Error(record.error);
  }
  if (!Array.isArray(record.probes)) {
    throw new Error("Health check returned an unexpected response.");
  }

  return record as unknown as PipelineHealthReport;
}
