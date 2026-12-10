import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8'
import { z } from 'https://deno.land/x/zod@v3.23.8/mod.ts'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { athleteHeightError } from '../_shared/athleteHeight.ts'
import { insertAthleteUpload } from '../_shared/athleteUpload.ts'
import { buildPlaycoachAnalysisContext, normalizeRouteName, playcoachSecretMatches } from '../_shared/playcoachApi.ts'

const publicCorsHeaders = {
  ...corsHeaders,
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, x-playcoach-secret',
}

const BodySchema = z.object({
  athleteId: z.string().uuid().transform((value) => value.toLowerCase()),
  routeName: z.string().trim().min(1).max(80),
  videoUrl: z.string().url().max(4096).refine((value) => /^https?:\/\//i.test(value), 'videoUrl must use HTTP or HTTPS'),
  athleteHeightInches: z.number().finite(),
  cameraAngle: z.string().trim().min(1).max(64).default('sideline'),
  routeDirection: z.string().trim().min(1).max(64).optional(),
  catchStatus: z.string().trim().min(1).max(64).optional(),
  peopleInVideo: z.string().trim().min(1).max(64).optional(),
  athleteLevel: z.string().trim().min(1).max(64).optional(),
  routeDepthYards: z.number().finite().positive().max(100).nullish(),
  breakDepthYards: z.number().finite().positive().max(100).nullish(),
  startSeconds: z.number().finite().min(0).max(3600).default(0),
  endSeconds: z.number().finite().positive().max(3600),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: publicCorsHeaders })
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405)

  const expectedSecret = Deno.env.get('PLAYCOACH_SHARED_SECRET')
  if (!expectedSecret) return jsonResponse({ error: 'Server misconfigured' }, 500)
  if (!playcoachSecretMatches(req.headers.get('x-playcoach-secret'), expectedSecret)) {
    return jsonResponse({ error: 'Unauthorized' }, 401)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceRoleKey) return jsonResponse({ error: 'Server misconfigured' }, 500)

  let payload: unknown
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: 'Expected JSON body' }, 400)
  }
  const parsed = BodySchema.safeParse(payload)
  if (!parsed.success) return jsonResponse({ error: parsed.error.flatten().fieldErrors }, 400)
  const input = parsed.data

  const heightError = athleteHeightError(input.athleteHeightInches, 'inches')
  if (heightError) return jsonResponse({ error: heightError }, 400)
  if (input.endSeconds <= input.startSeconds) {
    return jsonResponse({ error: 'endSeconds must be greater than startSeconds' }, 400)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: nodes, error: nodeError } = await supabase
    .from('athlete_lab_nodes')
    .select('id, name, node_version')
    .eq('position', 'WR')
    .eq('status', 'live')
  if (nodeError) return jsonResponse({ error: 'Could not resolve routeName' }, 500)

  const matches = (nodes ?? []).filter((node) => normalizeRouteName(node.name) === normalizeRouteName(input.routeName))
  if (matches.length === 0) {
    return jsonResponse({ error: `Unknown routeName: ${input.routeName}`, availableRoutes: (nodes ?? []).map((node) => node.name.trim()).sort() }, 400)
  }
  if (matches.length !== 1) return jsonResponse({ error: 'routeName matches more than one live WR node' }, 500)
  const node = matches[0]

  const analysisContext = buildPlaycoachAnalysisContext(input)
  const { data, error } = await insertAthleteUpload(supabase, {
    athleteId: input.athleteId,
    nodeId: node.id,
    nodeVersion: node.node_version,
    videoUrl: input.videoUrl,
    cameraAngle: input.cameraAngle,
    startSeconds: input.startSeconds,
    endSeconds: input.endSeconds,
    analysisContext,
  })
  if (error || !data) return jsonResponse({ error: 'Failed to create upload' }, 500)

  return jsonResponse({ uploadId: data.id, status: 'pending' })
})

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...publicCorsHeaders, 'Content-Type': 'application/json' },
  })
}
