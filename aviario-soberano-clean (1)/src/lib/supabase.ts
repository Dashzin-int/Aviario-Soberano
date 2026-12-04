import { createClient } from '@supabase/supabase-js'

// Supabase connection for the storefront and the admin panel.
//
// The publishable key is meant to be public: it only allows what the Row Level
// Security policies in the database allow. The secret / service_role key must
// never be added here, to .env files or to any browser code.
const SUPABASE_URL = 'https://prlbmirhhnilnegfubho.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_vVXSNramzxHfMq1COvitEw_M9x5uAvC'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

/** Turns a failed `supabase.rpc(...)` into a message the shopkeeper can act on. */
export function rpcError(error: { message: string; code?: string }): Error {
  if (error.code === 'PGRST202' || /could not find the function|schema cache/i.test(error.message)) {
    return new Error('Rode o arquivo supabase/admin-senha.sql no SQL Editor do Supabase: as funções do painel ainda não existem.')
  }
  if (error.code === '28000' || /senha incorreta/i.test(error.message)) return new Error('Senha incorreta.')
  if (error.code === '23503') return new Error('Este produto ainda tem variações ou um vínculo inválido.')
  return new Error(error.message)
}
