import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8'

export interface AthleteUploadInsert {
  athleteId: string
  nodeId: string
  nodeVersion: number
  videoUrl: string
  cameraAngle: string
  startSeconds: number
  endSeconds: number | null
  analysisContext: Record<string, unknown>
}

/** The single insert path used by admin testing and the PlayCoach public endpoint. */
export function insertAthleteUpload(supabase: SupabaseClient, input: AthleteUploadInsert) {
  return supabase
    .from('athlete_uploads')
    .insert({
      athlete_id: input.athleteId,
      node_id: input.nodeId,
      node_version: input.nodeVersion,
      video_url: input.videoUrl,
      camera_angle: input.cameraAngle,
      start_seconds: input.startSeconds,
      end_seconds: input.endSeconds,
      analysis_context: input.analysisContext,
      status: 'pending',
      error_message: null,
      progress_message: 'Queued for analysis...',
    })
    .select('id, status, error_message, progress_message, created_at, video_url, node_id, node_version, camera_angle, start_seconds, end_seconds, analysis_context')
    .single()
}
