export type TargetDirection = "target" | "at_most" | "at_least";

export type CalculationType = "angle" | "distance" | "velocity" | "acceleration" | "frame_delta" | "distance_variance" | "speed_retention" | "lean_from_vertical" | "break_sharpness" | "path_straightness" | "break_step_count" | "catch_made";
// 'none' = the metric's keypoint indices already span both sides (e.g. hips
// [23,24]) or reference a center keypoint (nose, hip-center). The analyzer
// uses base indices verbatim — no mirroring, no side selection.
export type BilateralMode = "auto" | "left" | "right" | "none";

export type BilateralOverride = "auto" | "force_left" | "force_right" | "none";

export interface KeypointMapping {
  body_groups: string[];
  keypoint_indices: number[];
  calculation_type: CalculationType | null;
  bilateral: BilateralMode;
  bilateral_override: BilateralOverride;
  confidence_threshold: number;
  phase_id: string | null;
  /** speed_retention only: the end window stops before this phase starts (defaults to the next phase). */
  end_before_phase_id?: string | null;
}

export interface KeyMetric {
  name: string;
  /** Short (2-3 sentence) athlete/LLM-facing description. Sent to Claude as coaching context. */
  description: string;
  /**
   * Admin-only documentation. Multi-paragraph markdown explaining metric derivation,
   * technical limitations, and upgrade paths. NEVER sent to athletes or to the LLM —
   * surfaced only inside the admin metric editor and node text exports.
   */
  internal_documentation?: string;
  eliteTarget: string;
  unit: string;
  weight: number;
  tolerance?: number | null;
  /** DEPRECATED: no longer editable or read. Measurement windows are fixed per calculation type (measurementWindow.ts). Kept so saved values survive. */
  temporal_window?: number;
  depends_on_metric_id?: string | null;
  keypoint_mapping?: KeypointMapping | null;
  requires_catch?: boolean;
  /** target (default, two-sided) | at_most (at or under is perfect) | at_least (at or over is perfect). */
  target_direction?: TargetDirection;
  /** When false, this metric is preserved in storage but excluded from UI editing and scoring. Defaults to true. */
  active?: boolean;
}

export type ErrorSeverity = "minor" | "common" | "critical";

export interface CommonError {
  error: string;
  correction: string;
  severity?: ErrorSeverity;
  auto_detection_condition?: string;
  auto_detectable?: boolean;
}

export interface PhaseNote {
  id?: string;
  name: string;
  description: string;
  /**
   * Phase 1c.1 Slice 2 — coaching cues for this phase.
   * Migrated from `pro_mechanics` (per-phase JSON) and from inline
   * `— Coaching cues —` separator content embedded in `description`.
   * Empty string is the default and produces zero Claude prompt change.
   */
  coaching_cues?: string;
  sequence_order?: number;
  proportion_weight?: number;
  frame_buffer?: number;
}

/**
 * Phase 1c.1 Slice 2 — per-node lifecycle for the Mechanics → Phases coaching cues migration.
 * Stored as `athlete_lab_nodes.coaching_cues_migration_status` text column with DB CHECK constraint.
 */
export type CoachingCuesMigrationStatus = "pending" | "in_progress" | "confirmed";

export type SegmentationMethod = "proportional" | "checkpoint";

export type PhaseTransitionRole = "marks_start" | "marks_end" | "informational";

export interface Checkpoint {
  id: string;
  name: string;
  description: string;
  phase_id: string | null;
  phase_transition_role: PhaseTransitionRole;
  trigger_condition: string;
  required_keypoint_indices: number[];
  confidence_threshold: number;
  priority: number;
  sequence_order: number;
}

export interface MechanicsSection {
  id: string;
  phase_id: string | null;
  content: string;
}

export type BadgeRarity = "common" | "rare" | "epic" | "legendary";
export type BadgeConditionType = "score" | "metric" | "streak" | "custom";

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  rarity: BadgeRarity;
  condition: string;
  condition_type: BadgeConditionType;
  condition_operator: string;
  condition_threshold: number;
  condition_metric_id: string | null;
  condition_count: number;
  condition_custom: string | null;
  sequence_order: number;
}

export type CameraAngle = "sideline" | "endzone" | "behind_qb";
export type VideoType = "educational" | "analysis" | "both";
export type CameraAngleStatus = "primary" | "supported" | "not_supported";

export interface EliteVideo {
  url: string;
  label: string;
  start_seconds?: number | null;
  end_seconds?: number | null;
  camera_angle?: CameraAngle | null;
  video_type?: VideoType;
  is_reference?: boolean;
}

export interface KnowledgeSection {
  id: string;
  sectionTitle: string;
  content: string;
}

/**
 * Legacy 3-value sidebar grouper. Drives the position filter tabs and the
 * `Add New Node` picker in `NodeSidebar`. Intentionally narrow — the sidebar
 * UX has not been redesigned to surface all 11 positions.
 *
 * For the editable position field on the Basics tab, see `PositionValue` /
 * `POSITION_OPTIONS` below — that is the canonical list of selectable values
 * for `TrainingNode.position`.
 */
export type NodePosition = "WR" | "QB" | "RB";

/**
 * Phase 1c.1 Slice 3 — canonical list of selectable football positions for
 * the Basics tab Position dropdown. Order matches the project-wide stat map
 * (offense skill → offense line → defense → specialists). Used to derive
 * `PositionValue` and to render the dropdown options.
 *
 * Backlog: this list is football-only. When PlayCoach expands beyond
 * football, the position field needs to become sport-aware.
 */
export const POSITION_OPTIONS = [
  "QB",
  "RB",
  "WR",
  "TE",
  "OL",
  "DL",
  "LB",
  "CB",
  "S",
  "K",
  "P",
] as const;

export type PositionValue = (typeof POSITION_OPTIONS)[number];

export type NodeStatus = "draft" | "live";

export type ConfidenceHandling = "skip" | "penalize" | "flag_only";

export type ReferenceFallback = "pixel_warning" | "disable_distance" | "estimate_field_lines";

export interface ReferenceCalibration {
  camera_angle: CameraAngle;
  status?: CameraAngleStatus;
  reference_object_name: string;
  known_size_yards: number | null;
  known_size_unit?: string;
  placement_instructions: string;
  pixels_per_yard: number | null;
  filming_instructions?: string;
  calibration_notes?: string;
}

export interface ScoreBands {
  elite: string;
  varsity: string;
  developing: string;
  needs_work: string;
}

export type PerformanceMode = "performance" | "balanced" | "lightweight";

export interface TrainingNode {
  id: string;
  name: string;
  icon_url: string | null;
  position: PositionValue | null;
  status: NodeStatus;
  clip_duration_min: number;
  clip_duration_max: number;
  node_version: number;
  overview: string;
  /**
   * Phase 1c.3-B (V-1c.3-06): retained for the in-flight CoachingCues
   * migration subsystem. Column dropped post-migration; field stays on the
   * type until that subsystem is retired.
   */
  pro_mechanics: string;
  key_metrics: KeyMetric[];
  scoring_rules: string;
  common_errors: CommonError[];
  phase_breakdown: PhaseNote[];
  // Phase 1c.3-C (F-SLICE-E-6): reference_object removed — column dropped 20260426025918.
  camera_guidelines: string;
  form_checkpoints: Checkpoint[];
  llm_prompt_template: string;

  llm_max_words: number;
  llm_system_instructions: string;
  /** Optional per-node coaching model override; null uses the workspace default. */
  coaching_provider?: "anthropic" | "lovable_ai" | null;
  coaching_model?: string | null;
  /** Phase 1c.1 — controls how phase_breakdown is rendered into the {{phase_context}} template variable. */
  phase_context_mode?: "off" | "names_only" | "compact" | "full";
  /** Phase 1c.1 Slice 2 — lifecycle for the Mechanics → Phases coaching cues migration. */
  coaching_cues_migration_status?: CoachingCuesMigrationStatus;
  badges: Badge[];
  elite_videos: EliteVideo[];
  knowledge_base: Record<string, KnowledgeSection[]>;
  segmentation_method: SegmentationMethod;
  confidence_handling: ConfidenceHandling;
  min_metrics_threshold: number;
  score_bands: ScoreBands;
  // Phase 1c.3-C (F-SLICE-E-6): solution_class removed — column dropped 20260426025918.
  reference_calibrations: ReferenceCalibration[];
  // Phase 1c.3-C (F-SLICE-E-6): reference_filming_instructions removed — column dropped 20260426025918.
  skill_specific_filming_notes?: string;
  reference_fallback_behavior: ReferenceFallback;
  // Phase 1c.3-C (F-SLICE-E-6): performance_mode removed — column dropped 20260426025918.
  // Phase 1c.3-C (F-SLICE-E-6): det_frequency (root) removed — column dropped 20260426025918.
  det_frequency_solo: number;
  det_frequency_defender: number;
  det_frequency_multiple: number;
  scoring_renormalize_on_skip: boolean;
  // Phase 1c.3-C (F-SLICE-E-6): tracking_enabled removed — column dropped 20260426025918.
  created_at: string;
  updated_at: string;
}

export interface PreflightCheck {
  name: string;
  expected: string;
  actual: string;
  result: "PASS" | "WARN" | "FAIL";
}

export interface PhaseWindow {
  phase: string;
  start: number;
  end: number;
  frame_count: number;
  percent: number;
  /** Set when the phase got no window (e.g. event_not_detected:break). */
  not_measured?: string;
  derivation?: string;
}

export interface KeypointConfidence {
  index: number;
  name: string;
  mean_confidence: number;
  min_confidence: number;
  min_frame: number;
  frames_below: number;
  total_frames: number;
  percent_below: number;
  status: "RELIABLE" | "MARGINAL" | "UNRELIABLE";
}

export interface MetricLogEntry {
  name: string;
  weight: number;
  phase: string;
  frames_evaluated: number;
  frame_range: string;
  keypoints: string;
  calculation_type: string;
  temporal_window: number;
  /** Fixed measurement-window description for the metric's calculation type. */
  measurement_window?: string;
  /** Reporting-only actual sample count, separate from configured measurement window. */
  frames_used?: number;
  extracted_values?: string;
  calculated_result: string;
  unit: string;
  elite_target: string;
  deviation: string;
  against_target?: string;
  raw_score: number;
  weighted_contribution: string;
  status: "SCORED" | "SKIPPED" | "FLAGGED";
  skip_reason?: string;
}

export interface ErrorDetectionEntry {
  name: string;
  auto_detectable: boolean;
  condition: string;
  metric_value: string;
  evaluation_expression: string;
  triggered: boolean;
}

export interface AnalysisLogData {
  timestamp?: string;
  preflight: {
    checks: PreflightCheck[];
    pipeline_stopped?: boolean;
    stop_reason?: string;
  };
  /** Historical storage namespace; use poseLog as the live-code alias. */
  rtmlib?: {
    solution_class?: string;
    model?: string;
    backend?: string;
    total_frames?: number;
    source_fps?: number;
    calibration_source?: string;
    pixels_per_yard?: number;
    processing_time_ms?: number;
    service_revision?: string | null;
    service_build?: string | null;
    /** Joined at normalization from diagnostics.analyzer_build (display only). */
    analyzer_build_line?: string;
    timings_ms?: Record<string, number>;
    /** Library runs only: ground-truth distance + implied speed lines (display only). */
    ground_truth_lines?: string[];
    temporal_smoothing?: { smoothing_window_frames?: number; keypoint_windows?: Record<string, number> };
    person_detected?: boolean;
    average_keypoint_confidence?: number;
    reliable_frame_percentage?: number;
    auto_zoom_factor?: number;
    auto_zoom_final_fill_ratio?: number;
    auto_zoom_crop_mode?: string;
    most_common_issue?: string;
    phase_windows?: PhaseWindow[];
    keypoint_confidence?: KeypointConfidence[];
    decode?: { frame_cap?: number | null; frame_cap_reached?: boolean | null; frames_requested?: number | null; frames_decoded?: number | null; achieved_fps?: number | null; source_fps?: number | null; clip_duration_s?: number | null };
    route_events?: Record<"snap" | "break" | "catch", { detected?: boolean; frame?: number; start?: number; end?: number; confidence?: number; reason?: string } | null>;
  };
  metrics?: MetricLogEntry[];
  aggregate?: {
    mastery_score: number | null;
    result_status?: "gradable" | "not_gradable";
    confidence_adjusted: boolean;
    metrics_skipped: number;
    metrics_total: number;
  };
  /**
   * Snapshot of the scoring config that was actually applied to this run.
   * Mirrors `PipelineLogData['scoring_config']` in the analyze-athlete-video
   * edge function. Surfaced in AnalysisLog Section 0 so admins can verify the
   * node's configured values were honored. Absence indicates missing
   * observability (treated as WARN), not silent success.
   */
  scoring_config?: {
    confidence_handling: "skip" | "penalize" | "flag_only";
    min_metrics_threshold: number;
    renormalize_on_skip: boolean;
    total_metrics: number;
    scored_count: number;
    flagged_count: number;
    skipped_count: number;
    skipped_percent: number;
    active_weight?: number;
    scored_weight?: number;
    scored_weight_percent?: number;
    result_status?: "gradable" | "not_gradable";
  };
  error_detection?: ErrorDetectionEntry[];
  claude_api?: {
    model?: string;
    provider?: string;
    requested_model?: string;
    reported_model?: string | null;
    model_source?: string;
    latency_ms?: number;
    cost_usd?: number | null;
    system_instructions_present?: boolean;
    system_instructions_chars?: number;
    variables_injected?: Array<{ name: string; value_summary: string; present: boolean }>;
    missing_variables?: string[];
    prompt_tokens?: number;
    system_tokens?: number;
    template_tokens?: number;
    variable_tokens?: number;
    response_tokens?: number;
    total_tokens?: number;
    word_count?: number;
    target_words?: number;
    truncated?: boolean;
    skipped_reason?: string;
    status?: "COMPLETE" | "FAILED" | "SKIPPED";
  };
}

export interface AnalysisResult {
  overallScore: number;
  phaseBreakdown: Array<{ phase: string; score: number; feedback: string }>;
  metricScores: Array<{ name: string; score: number; value: string; target: string; difference: string }>;
  strengths: string[];
  improvements: string[];
  coachFeedback: string;
  confidence: number;
  eliteComparison: string;
  warnings: string[];
  log_data?: AnalysisLogData;
}

export type PipelineUploadStatus = "pending" | "processing" | "complete" | "failed" | "cancelled";

export type PipelineRunStage =
  | "idle"
  | "preparing_video"
  | "uploading"
  | "queued"
  | "processing"
  | "fetching_results"
  | "complete"
  | "cancelled"
  | "failed"
  | "timed_out";

export type PipelineMetricStatus = "scored" | "flagged" | "skipped" | "failed";

export interface PipelinePhaseScore {
  id: string;
  name: string;
  /** null = no scored metric in this phase ("not measured"). */
  score: number | null;
  status?: "scored" | "no_active_metric" | "not_measurable";
  /** Admin-facing reason when not measured. */
  reason?: string | null;
}

export interface PipelineDetectedError {
  name: string;
  condition: string | null;
  metric_value: number | null;
  severity: string | null;
}

export interface PipelineConfidenceFlag {
  metric: string;
  reason: string;
  [key: string]: unknown;
}

export interface PipelineMetricResult {
  name: string;
  unit: string;
  value: number | null;
  elite_target: string;
  tolerance?: number | null;
  deviation?: number | null;
  score?: number | null;
  weight: number;
  status: PipelineMetricStatus;
  reason?: string;
  detail?: Record<string, unknown>;
  phase_id?: string | null;
  phase_name?: string | null;
  calculation_type?: string | null;
  target_direction?: TargetDirection;
  /** Direction-aware wording, e.g. "within the limit". */
  against_target?: string | null;
}

export interface PipelineUploadSnapshot {
  id: string;
  status: PipelineUploadStatus;
  error_message: string | null;
  progress_message: string | null;
  created_at: string | null;
  video_url: string | null;
  node_id: string | null;
  node_version: number | null;
  camera_angle: string | null;
  start_seconds: number | null;
  end_seconds: number | null;
  analysis_context: Record<string, unknown>;
}

export interface PipelineAnalysisResult {
  uploadId: string;
  resultId: string | null;
  uploadStatus: PipelineUploadStatus;
  aggregateScore: number | null;
  resultStatus?: "gradable" | "not_gradable";
  phaseScores: Record<string, number>;
  phaseBreakdown: PipelinePhaseScore[];
  metricResults: PipelineMetricResult[];
  confidenceFlags: PipelineConfidenceFlag[];
  detectedErrors: PipelineDetectedError[];
  feedback: string;
  analyzedAt: string | null;
  errorMessage: string | null;
  log_data?: AnalysisLogData;
  /** result_data.calibration_audit from analyze-athlete-video, when present. */
  calibrationAudit?: {
    selected_source: string | null;
    selected_ppy: number | null;
    body_based_ppy: number | null;
    static_ppy: number | null;
    selected_mode?: string | null;
    candidates?: PipelineCalibrationCandidate[];
    flags?: { flag: string; note: string }[];
    per_frame_scale?: { start: number | null; end: number | null; min: number | null; max: number | null } | null;
  } | null;
}

export interface PipelineCalibrationCandidate {
  source: string;
  ppy: number | null;
  status: string;
  reason: string | null;
}

export type AdminHistoryDateRange = "today" | "last_7_days" | "all";

export type AdminHistoryCalibrationFilter = "all" | "dynamic" | "body_based" | "static" | "none";

export type AdminHistoryStatusFilter = "all" | "complete" | "failed" | "cancelled";

export type AdminHistoryRunSourceFilter = "all" | "library" | "athlete";

export type AdminHistorySortOption = "date_desc" | "date_asc" | "score_asc" | "score_desc" | "node_name_asc";

export interface AdminHistoryCalibrationSummary {
  source: string | null;
  normalizedSource: Exclude<AdminHistoryCalibrationFilter, "all">;
  confidence: number | string | null;
  pixelsPerYard: number | null;
  rawPixelValue: number | null;
  details: Record<string, unknown> | null;
}

export interface AdminHistoryContextSnapshot {
  athleteHeightText: string | null;
  athleteWingspanText: string | null;
  cameraAngle: string | null;
  routeDirection: string | null;
  raw: Record<string, unknown>;
}

export interface AdminHistoryRecord {
  uploadId: string;
  resultId: string | null;
  nodeId: string | null;
  nodeName: string;
  nodeVersion: number | null;
  status: PipelineUploadStatus;
  errorMessage: string | null;
  uploadCreatedAt: string | null;
  analyzedAt: string | null;
  videoUrl: string | null;
  videoIdentifier: string;
  aggregateScore: number | null;
  resultStatus?: "gradable" | "not_gradable";
  phaseScores: Record<string, number>;
  phaseBreakdown: PipelinePhaseScore[];
  metricResults: PipelineMetricResult[];
  confidenceFlags: PipelineConfidenceFlag[];
  detectedErrors: PipelineDetectedError[];
  feedback: string;
  calibration: AdminHistoryCalibrationSummary | null;
  analysisContext: AdminHistoryContextSnapshot;
  isLibraryRun: boolean;
}
