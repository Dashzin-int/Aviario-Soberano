import { rpcError, supabase } from './supabase'

// The admin entrance is a single password. It is checked in the database by
// `admin_entrar` (a SECURITY DEFINER function); the password never comes back
// from the API. The current password lives hashed in `admin_config`, so a
// change made in the panel is saved for every device.
//
// The password is kept only for the browser tab (sessionStorage): closing the
// tab asks for it again.

const KEY = 'aviario-admin-senha'
const INTENT = 'aviario-abrir-admin'

// The panel is only opened from the site's own "Admin" buttons. A plain link
// to /admin (an old bookmark, a restored tab, a shared URL) goes to the shop
// instead of showing the login as the first screen.
export function marcarEntradaAdmin(): void {
  try {
    sessionStorage.setItem(INTENT, '1')
  } catch {
    // Storage blocked: the click still navigates to the panel.
  }
}

export function entradaAdminPedida(): boolean {
  try {
    return sessionStorage.getItem(INTENT) === '1'
  } catch {
    return false
  }
}

export function senhaSalva(): string | null {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function guardarSenha(senha: string): void {
  try {
    sessionStorage.setItem(KEY, senha)
  } catch {
    // Storage blocked: the password still works for this page view.
  }
}

export function limparSenha(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing to clear.
  }
}

/** True when the password matches the one saved in the database. */
export async function entrarComSenha(senha: string): Promise<void> {
  const { data, error } = await supabase.rpc('admin_entrar', { p_senha: senha })
  if (error) throw rpcError(error)
  if (!data) throw new Error('Senha incorreta.')
}

/** Saves a new password after checking the current one. */
export async function trocarSenha(atual: string, nova: string): Promise<void> {
  const { data, error } = await supabase.rpc('admin_trocar_senha', { p_atual: atual, p_nova: nova })
  if (error) throw rpcError(error)
  if (!data) throw new Error('A senha atual não confere (a nova precisa de pelo menos 8 caracteres).')
}
