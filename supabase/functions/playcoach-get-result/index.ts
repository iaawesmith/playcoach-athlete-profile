import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8'
import { z } from 'https://deno.land/x/zod@v3.23.8/mod.ts'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { mapPlaycoachResult, playcoachFailureMessage, playcoachSecretMatches } from '../_shared/playcoachApi.ts'

const publicCorsHeaders = {
  ...corsHeaders,
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, x-playcoach-secret',
}

const QuerySchema = z.object({ uploadId: z.string().uuid() })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: publicCorsHeaders })
  if (req.method !== 'GET') return jsonResponse({ error: 'Method not allowed' }, 405)

  const expectedSecret = Deno.env.get('PLAYCOACH_SHARED_SECRET')
  if (!expectedSecret) return jsonResponse({ error: 'Server misconfigured' }, 500)
  if (!playcoachSecretMatches(req.headers.get('x-playcoach-secret'), expectedSecret)) {
    return jsonResponse({ error: 'Unauthorized' }, 401)
  }

  const parsed = QuerySchema.safeParse({ uploadId: new URL(req.url).searchParams.get('uploadId') })
  if (!parsed.success) return jsonResponse({ error: 'uploadId must be a valid UUID' }, 400)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceRoleKey) return jsonResponse({ error: 'Server misconfigured' }, 500)
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data: upload, error: uploadError } = await supabase
    .from('athlete_uploads')
    .select('id, status, error_message')
    .eq('id', parsed.data.uploadId)
    .maybeSingle()
  if (uploadError) return jsonResponse({ error: 'Could not read upload status' }, 500)
  if (!upload) return jsonResponse({ error: 'Upload not found' }, 404)

  if (upload.status === 'pending' || upload.status === 'processing') return jsonResponse({ status: 'processing' })
  if (upload.status === 'failed' || upload.status === 'cancelled') {
    return jsonResponse({ status: 'failed', message: playcoachFailureMessage(upload.status, upload.error_message) })
  }
  if (upload.status !== 'complete') return jsonResponse({ error: 'Upload is not ready' }, 409)

  const { data: result, error: resultError } = await supabase
    .from('athlete_lab_results')
    .select('aggregate_score, canonical_phase_scores, strengths, improvements, drills, coach_message, confidence_flags, result_data')
    .eq('upload_id', upload.id)
    .maybeSingle()
  if (resultError) return jsonResponse({ error: 'Could not read result' }, 500)
  if (!result) return jsonResponse({ error: 'Result not found' }, 404)

  return jsonResponse(mapPlaycoachResult(result))
})

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...publicCorsHeaders, 'Content-Type': 'application/json' },
  })
}
