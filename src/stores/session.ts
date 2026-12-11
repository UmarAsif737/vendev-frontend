import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { login as apiLogin, logout as apiLogout, loadSession, type Session } from '../api/client'

export const useSession = defineStore('session', () => {
  const session = ref<Session | null>(loadSession())
  const user = computed(() => session.value?.user ?? null)
  const isConsultant = computed(() => !!user.value?.roles?.includes('service_provider') && !user.value?.roles?.includes('client'))
  const initials = computed(() => {
    const u = user.value
    if (!u) return ''
    return ((u.first_name?.[0] ?? '') + (u.last_name?.[0] ?? '')).toUpperCase() || u.email[0].toUpperCase()
  })
  async function login(email: string, password: string) {
    session.value = await apiLogin(email, password)
  }
  async function logout() {
    await apiLogout().catch(() => {})
    session.value = null
  }
  function expire() {
    session.value = null
  }
  return { session, user, isConsultant, initials, login, logout, expire }
})
