<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '../stores/session'

const session = useSession()
const router = useRouter()
const route = useRoute()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await session.login(email.value.trim(), password.value)
    router.replace((route.query.next as string) || '/')
  } catch (e: any) {
    error.value = e?.message || 'Sign-in failed.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="login-wrap">
    <section class="login-hero">
      <div class="brand" style="border:0;padding:0">
        <div class="brand-mark">Vendev</div>
        <small>by Vendraw</small>
      </div>
      <div>
        <h1>Run every development project in one place.</h1>
        <p>Procure consultants, track entitlement, manage budgets and approve invoices, connected to the consultants already working in Vendraw.</p>
        <div class="login-points">
          <div><span>1</span>One login for VenDev and Vendraw. Your existing Vendraw account works here.</div>
          <div><span>2</span>Each consultant engagement is the same project they see in Vendraw. Nothing is copied or synced.</div>
          <div><span>3</span>Contracts, documents, invoices and payments exist once and show on both sides.</div>
        </div>
      </div>
      <small style="color:#91a5c8">Preview build · connected to Vendraw staging</small>
    </section>
    <section class="login-card">
      <div>
        <div class="eyebrow">Sign in</div>
        <h2>Welcome to VenDev</h2>
        <p>Use your Vendraw email and password.</p>
      </div>
      <form @submit.prevent="submit">
        <div class="field">
          <label for="email">Email</label>
          <input id="email" v-model="email" class="input" type="email" autocomplete="username" required />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" v-model="password" class="input" type="password" autocomplete="current-password" required />
        </div>
        <div v-if="error" class="error">{{ error }}</div>
        <button class="btn primary" :disabled="busy">
          <span v-if="busy" class="spinner"></span>{{ busy ? 'Signing in…' : 'Sign in with Vendraw' }}
        </button>
      </form>
      <div class="connected"><span class="live"></span>Accounts, projects and invoices come live from the Vendraw API.</div>
    </section>
  </div>
</template>
