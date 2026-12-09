export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_enhancements: {
        Row: {
          created_at: string
          description: string
          id: string
          lovable_prompt: string | null
          notes: string | null
          reason: string
          tab: string
          title: string
          updated_at: string
          urgency: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          lovable_prompt?: string | null
          notes?: string | null
          reason?: string
          tab: string
          title: string
          updated_at?: string
          urgency?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          lovable_prompt?: string | null
          notes?: string | null
          reason?: string
          tab?: string
          title?: string
          updated_at?: string
          urgency?: string
        }
        Relationships: []
      }
      admin_implementation_docs: {
        Row: {
          content: string
          created_at: string
          display_order: number
          id: string
          subtitle: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          display_order?: number
          id?: string
          subtitle?: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          display_order?: number
          id?: string
          subtitle?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_reference_cache: {
        Row: {
          cache_key: string
          created_at: string
          data: NonNullable<Json>
          id: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          synced_at?: string
        }
        Update: {
          cache_key?: string
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          synced_at?: string
        }
        Relationships: []
      }
      admin_reference_links: {
        Row: {
          created_at: string
          description: string
          display_order: number
          id: string
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      admin_tab_guidance: {
        Row: {
          content: string
          created_at: string
          id: string
          tab_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          id?: string
          tab_key: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          tab_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      athlete_lab_nodes: {
        Row: {
          badges: NonNullable<Json>
          camera_guidelines: string
          clip_duration_max: number
          clip_duration_min: number
          coaching_cues_migration_status: string
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: NonNullable<Json>
          confidence_handling: string
          created_at: string
          det_frequency_defender: number
          det_frequency_multiple: number
          det_frequency_solo: number
          elite_videos: NonNullable<Json>
          form_checkpoints: NonNullable<Json>
          icon_url: string | null
          id: string
          key_metrics: NonNullable<Json>
          knowledge_base: NonNullable<Json>
          llm_max_words: number
          llm_prompt_template: string
          llm_system_instructions: string
          min_metrics_threshold: number
          name: string
          node_version: number
          overview: string
          phase_breakdown: NonNullable<Json>
          phase_context_mode: string
          position: string | null
          reference_calibrations: NonNullable<Json>
          reference_fallback_behavior: string
          score_bands: NonNullable<Json>
          scoring_renormalize_on_skip: boolean
          scoring_rules: string
          segmentation_method: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badges?: NonNullable<Json>
          camera_guidelines?: string
          clip_duration_max?: number
          clip_duration_min?: number
          coaching_cues_migration_status?: string
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: NonNullable<Json>
          confidence_handling?: string
          created_at?: string
          det_frequency_defender?: number
          det_frequency_multiple?: number
          det_frequency_solo?: number
          elite_videos?: NonNullable<Json>
          form_checkpoints?: NonNullable<Json>
          icon_url?: string | null
          id?: string
          key_metrics?: NonNullable<Json>
          knowledge_base?: NonNullable<Json>
          llm_max_words?: number
          llm_prompt_template?: string
          llm_system_instructions?: string
          min_metrics_threshold?: number
          name: string
          node_version?: number
          overview?: string
          phase_breakdown?: NonNullable<Json>
          phase_context_mode?: string
          position?: string | null
          reference_calibrations?: NonNullable<Json>
          reference_fallback_behavior?: string
          score_bands?: NonNullable<Json>
          scoring_renormalize_on_skip?: boolean
          scoring_rules?: string
          segmentation_method?: string
          status?: string
          updated_at?: string
        }
        Update: {
          badges?: NonNullable<Json>
          camera_guidelines?: string
          clip_duration_max?: number
          clip_duration_min?: number
          coaching_cues_migration_status?: string
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: NonNullable<Json>
          confidence_handling?: string
          created_at?: string
          det_frequency_defender?: number
          det_frequency_multiple?: number
          det_frequency_solo?: number
          elite_videos?: NonNullable<Json>
          form_checkpoints?: NonNullable<Json>
          icon_url?: string | null
          id?: string
          key_metrics?: NonNullable<Json>
          knowledge_base?: NonNullable<Json>
          llm_max_words?: number
          llm_prompt_template?: string
          llm_system_instructions?: string
          min_metrics_threshold?: number
          name?: string
          node_version?: number
          overview?: string
          phase_breakdown?: NonNullable<Json>
          phase_context_mode?: string
          position?: string | null
          reference_calibrations?: NonNullable<Json>
          reference_fallback_behavior?: string
          score_bands?: NonNullable<Json>
          scoring_renormalize_on_skip?: boolean
          scoring_rules?: string
          segmentation_method?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      athlete_lab_nodes_phase1c_backup: {
        Row: {
          audit_pattern: string | null
          audit_reason: string | null
          captured_at: string
          content: string | null
          disposition: string | null
          id: string
          node_id: string
          node_name: string | null
          original_intent: string | null
          slice: string | null
          source_column: string
        }
        ComputedFields: never
        Insert: {
          audit_pattern?: string | null
          audit_reason?: string | null
          captured_at?: string
          content?: string | null
          disposition?: string | null
          id?: string
          node_id: string
          node_name?: string | null
          original_intent?: string | null
          slice?: string | null
          source_column: string
        }
        Update: {
          audit_pattern?: string | null
          audit_reason?: string | null
          captured_at?: string
          content?: string | null
          disposition?: string | null
          id?: string
          node_id?: string
          node_name?: string | null
          original_intent?: string | null
          slice?: string | null
          source_column?: string
        }
        Relationships: []
      }
      athlete_lab_results: {
        Row: {
          aggregate_score: number | null
          analyzed_at: string
          athlete_id: string | null
          canonical_phase_scores: Json | null
          coach_message: string | null
          confidence_flags: NonNullable<Json>
          created_at: string
          detected_errors: NonNullable<Json>
          drills: Json | null
          feedback: string
          id: string
          improvements: Json | null
          metric_results: NonNullable<Json>
          node_id: string
          node_version: number
          overall_score: number | null
          phase_names: Json | null
          phase_scores: NonNullable<Json>
          result_data: NonNullable<Json>
          strengths: Json | null
          upload_id: string | null
          video_description: string
        }
        ComputedFields: never
        Insert: {
          aggregate_score?: number | null
          analyzed_at?: string
          athlete_id?: string | null
          canonical_phase_scores?: Json | null
          coach_message?: string | null
          confidence_flags?: NonNullable<Json>
          created_at?: string
          detected_errors?: NonNullable<Json>
          drills?: Json | null
          feedback?: string
          id?: string
          improvements?: Json | null
          metric_results?: NonNullable<Json>
          node_id: string
          node_version?: number
          overall_score?: number | null
          phase_names?: Json | null
          phase_scores?: NonNullable<Json>
          result_data?: NonNullable<Json>
          strengths?: Json | null
          upload_id?: string | null
          video_description?: string
        }
        Update: {
          aggregate_score?: number | null
          analyzed_at?: string
          athlete_id?: string | null
          canonical_phase_scores?: Json | null
          coach_message?: string | null
          confidence_flags?: NonNullable<Json>
          created_at?: string
          detected_errors?: NonNullable<Json>
          drills?: Json | null
          feedback?: string
          id?: string
          improvements?: Json | null
          metric_results?: NonNullable<Json>
          node_id?: string
          node_version?: number
          overall_score?: number | null
          phase_names?: Json | null
          phase_scores?: NonNullable<Json>
          result_data?: NonNullable<Json>
          strengths?: Json | null
          upload_id?: string | null
          video_description?: string
        }
        Relationships: [
          {
            foreignKeyName: "athlete_lab_results_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "athlete_lab_nodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "athlete_lab_results_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "athlete_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
      athlete_uploads: {
        Row: {
          analysis_context: NonNullable<Json>
          athlete_id: string
          camera_angle: string | null
          created_at: string | null
          end_seconds: number | null
          error_message: string | null
          id: string
          node_id: string | null
          node_version: number | null
          progress_message: string | null
          start_seconds: number | null
          status: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_context?: NonNullable<Json>
          athlete_id: string
          camera_angle?: string | null
          created_at?: string | null
          end_seconds?: number | null
          error_message?: string | null
          id?: string
          node_id?: string | null
          node_version?: number | null
          progress_message?: string | null
          start_seconds?: number | null
          status?: string | null
          video_url?: string | null
        }
        Update: {
          analysis_context?: NonNullable<Json>
          athlete_id?: string
          camera_angle?: string | null
          created_at?: string | null
          end_seconds?: number | null
          error_message?: string | null
          id?: string
          node_id?: string | null
          node_version?: number | null
          progress_message?: string | null
          start_seconds?: number | null
          status?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "athlete_uploads_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "athlete_lab_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      calibration_clips: {
        Row: {
          archived: boolean
          athlete_height: number | null
          athlete_height_unit: string
          athlete_level: string
          athlete_wingspan: number | null
          athlete_wingspan_unit: string
          break_steps: number[] | null
          break_yard_line: number | null
          camera_angle: string
          camera_distance_notes: string
          camera_setup: string
          catch_status: string
          created_at: string
          created_by: string | null
          depth_metric_key: string | null
          duration_seconds: number | null
          expected_calibration_source: string
          expected_route_depth_yards: number | null
          file_size_bytes: number | null
          fps: number | null
          ground_truth_events: Json | null
          hand_timed_splits: string
          id: string
          node_id: string | null
          notes: string
          people_in_video: string
          reference_speeds: Json | null
          resolution: string | null
          route_direction: string
          start_yard_line: number | null
          storage_path: string
          title: string
          updated_at: string
          yard_line_notes: string
          yard_lines_visible: boolean
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          athlete_height?: number | null
          athlete_height_unit?: string
          athlete_level?: string
          athlete_wingspan?: number | null
          athlete_wingspan_unit?: string
          break_steps?: number[] | null
          break_yard_line?: number | null
          camera_angle?: string
          camera_distance_notes?: string
          camera_setup?: string
          catch_status?: string
          created_at?: string
          created_by?: string | null
          depth_metric_key?: string | null
          duration_seconds?: number | null
          expected_calibration_source?: string
          expected_route_depth_yards?: never
          file_size_bytes?: number | null
          fps?: number | null
          ground_truth_events?: Json | null
          hand_timed_splits?: string
          id?: string
          node_id?: string | null
          notes?: string
          people_in_video?: string
          reference_speeds?: Json | null
          resolution?: string | null
          route_direction?: string
          start_yard_line?: number | null
          storage_path: string
          title: string
          updated_at?: string
          yard_line_notes?: string
          yard_lines_visible?: boolean
        }
        Update: {
          archived?: boolean
          athlete_height?: number | null
          athlete_height_unit?: string
          athlete_level?: string
          athlete_wingspan?: number | null
          athlete_wingspan_unit?: string
          break_steps?: number[] | null
          break_yard_line?: number | null
          camera_angle?: string
          camera_distance_notes?: string
          camera_setup?: string
          catch_status?: string
          created_at?: string
          created_by?: string | null
          depth_metric_key?: string | null
          duration_seconds?: number | null
          expected_calibration_source?: string
          expected_route_depth_yards?: never
          file_size_bytes?: number | null
          fps?: number | null
          ground_truth_events?: Json | null
          hand_timed_splits?: string
          id?: string
          node_id?: string | null
          notes?: string
          people_in_video?: string
          reference_speeds?: Json | null
          resolution?: string | null
          route_direction?: string
          start_yard_line?: number | null
          storage_path?: string
          title?: string
          updated_at?: string
          yard_line_notes?: string
          yard_lines_visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "calibration_clips_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "athlete_lab_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      coaching_model_settings: {
        Row: {
          id: boolean
          model: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          model: string
          provider: string
          updated_at?: string
        }
        Update: {
          id?: boolean
          model?: string
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      pipeline_setup_checklist: {
        Row: {
          completed: boolean
          completed_at: string | null
          id: string
          item_id: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          id?: string
          item_id: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          id?: string
          item_id?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      zz_node_backup_20261109: {
        Row: {
          backed_up_at: string | null
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261125: {
        Row: {
          backed_up_at: string | null
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261202: {
        Row: {
          backed_up_at: string | null
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261203: {
        Row: {
          backed_up_at: string | null
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261203b: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261203c: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261203d: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261203e: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261204b: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261204c: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261207: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261207b: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261207c: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261207d: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208b: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208c: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208d: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208e: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208f: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208g: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208h: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261208i: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_node_backup_20261209_catch: {
        Row: {
          badges: Json | null
          camera_guidelines: string | null
          clip_duration_max: number | null
          clip_duration_min: number | null
          coaching_cues_migration_status: string | null
          coaching_model: string | null
          coaching_provider: string | null
          common_errors: Json | null
          confidence_handling: string | null
          created_at: string | null
          det_frequency_defender: number | null
          det_frequency_multiple: number | null
          det_frequency_solo: number | null
          elite_videos: Json | null
          form_checkpoints: Json | null
          icon_url: string | null
          id: string | null
          key_metrics: Json | null
          knowledge_base: Json | null
          llm_max_words: number | null
          llm_prompt_template: string | null
          llm_system_instructions: string | null
          min_metrics_threshold: number | null
          name: string | null
          node_version: number | null
          overview: string | null
          phase_breakdown: Json | null
          phase_context_mode: string | null
          position: string | null
          reference_calibrations: Json | null
          reference_fallback_behavior: string | null
          score_bands: Json | null
          scoring_renormalize_on_skip: boolean | null
          scoring_rules: string | null
          segmentation_method: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          badges?: Json | null
          camera_guidelines?: string | null
          clip_duration_max?: number | null
          clip_duration_min?: number | null
          coaching_cues_migration_status?: string | null
          coaching_model?: string | null
          coaching_provider?: string | null
          common_errors?: Json | null
          confidence_handling?: string | null
          created_at?: string | null
          det_frequency_defender?: number | null
          det_frequency_multiple?: number | null
          det_frequency_solo?: number | null
          elite_videos?: Json | null
          form_checkpoints?: Json | null
          icon_url?: string | null
          id?: string | null
          key_metrics?: Json | null
          knowledge_base?: Json | null
          llm_max_words?: number | null
          llm_prompt_template?: string | null
          llm_system_instructions?: string | null
          min_metrics_threshold?: number | null
          name?: string | null
          node_version?: number | null
          overview?: string | null
          phase_breakdown?: Json | null
          phase_context_mode?: string | null
          position?: string | null
          reference_calibrations?: Json | null
          reference_fallback_behavior?: string | null
          score_bands?: Json | null
          scoring_renormalize_on_skip?: boolean | null
          scoring_rules?: string | null
          segmentation_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      zz_prompt_backup_20261203: {
        Row: {
          backed_up_at: string | null
          id: string | null
          llm_prompt_template: string | null
          name: string | null
          position: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          llm_prompt_template?: string | null
          name?: string | null
          position?: string | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          llm_prompt_template?: string | null
          name?: string | null
          position?: string | null
        }
        Relationships: []
      }
      zz_results_backup_20261209: {
        Row: {
          aggregate_score: number | null
          analyzed_at: string | null
          athlete_id: string | null
          confidence_flags: Json | null
          created_at: string | null
          detected_errors: Json | null
          feedback: string | null
          id: string | null
          metric_results: Json | null
          node_id: string | null
          node_version: number | null
          overall_score: number | null
          phase_scores: Json | null
          result_data: Json | null
          upload_id: string | null
          video_description: string | null
        }
        ComputedFields: never
        Insert: {
          aggregate_score?: number | null
          analyzed_at?: string | null
          athlete_id?: string | null
          confidence_flags?: Json | null
          created_at?: string | null
          detected_errors?: Json | null
          feedback?: string | null
          id?: string | null
          metric_results?: Json | null
          node_id?: string | null
          node_version?: number | null
          overall_score?: number | null
          phase_scores?: Json | null
          result_data?: Json | null
          upload_id?: string | null
          video_description?: string | null
        }
        Update: {
          aggregate_score?: number | null
          analyzed_at?: string | null
          athlete_id?: string | null
          confidence_flags?: Json | null
          created_at?: string | null
          detected_errors?: Json | null
          feedback?: string | null
          id?: string | null
          metric_results?: Json | null
          node_id?: string | null
          node_version?: number | null
          overall_score?: number | null
          phase_scores?: Json | null
          result_data?: Json | null
          upload_id?: string | null
          video_description?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      pipeline_health_introspect: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
