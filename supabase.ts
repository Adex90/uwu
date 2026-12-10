import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { toast } from 'sonner'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

// Missing optional configuration must not prevent React from mounting.
export const supabase = url && anonKey ? createClient(url, anonKey) : null

// The platform Storage gateway also requires the public key for browser media requests.
export function mediaUrl(value: string | null | undefined): string {
  if (!value || !url || !anonKey) return value ?? ''

  try {
    const supabaseUrl = new URL(url)
    const media = new URL(value, supabaseUrl)
    const isSupabaseStorage =
      media.origin === supabaseUrl.origin &&
      media.pathname.startsWith('/storage/v1/')

    if (!isSupabaseStorage) return value

    media.searchParams.set('apikey', anonKey)
    return media.toString()
  } catch {
    return value
  }
}

type SupabaseResult = {
  error: unknown
}

// Raw errors may expose table or policy details, so they stay in the console.
function reportFailure(failureMessage: string, error?: unknown) {
  if (error !== undefined) console.error(failureMessage, error)
  toast.error(failureMessage)
}

export async function runSupabaseOperation<TResult extends SupabaseResult>(
  operation: (client: SupabaseClient) => PromiseLike<TResult>,
  failureMessage: string,
): Promise<TResult | null> {
  if (!supabase) {
    reportFailure(failureMessage)
    return null
  }

  try {
    const result = await operation(supabase)

    if (result.error) {
      reportFailure(failureMessage, result.error)
      return null
    }

    return result
  } catch (error) {
    reportFailure(failureMessage, error)
    return null
  }
}
