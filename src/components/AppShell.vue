<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSession } from '../stores/session'
import { useData } from '../stores/data'

const session = useSession()
const data = useData()
const router = useRouter()
const open = ref(false)

onMounted(() => data.load())
router.afterEach(() => (open.value = false))

async function signOut() {
  await session.logout()
  data.reset()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="shell">
    <aside class="sidebar" :class="{ open }">
      <div class="brand">
        <div class="brand-mark">Vendev</div>
        <small>by Vendraw</small>
      </div>
      <nav class="nav">
        <RouterLink to="/" exact-active-class="active"><span class="icon">▦</span>Overview</RouterLink>
        <div class="nav-label">Evaluate</div>
        <RouterLink to="/build"><span class="icon">◈</span>What can I build?<span class="soon">Phase 2</span></RouterLink>
        <div class="nav-label">Deliver</div>
        <RouterLink to="/projects" exact-active-class="active"><span class="icon">▤</span>Projects</RouterLink>
        <RouterLink v-for="p in data.projects" :key="p.id" class="sub" :to="`/projects/${p.id}`">{{ p.name }}</RouterLink>
        <RouterLink to="/invoices"><span class="icon">$</span>Invoices &amp; Payments</RouterLink>
        <RouterLink to="/directory"><span class="icon">☷</span>Consultant Directory<span class="soon">Phase 4</span></RouterLink>
      </nav>
      <div class="side-bottom"><b>VenDev preview</b> · live data from Vendraw staging</div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div style="display:flex;align-items:center">
          <button class="mobile-menu" @click="open = !open">☰</button>
          <div class="workspace-name">
            <small>Workspace</small>{{ session.user?.companyName || session.user?.email }}
          </div>
        </div>
        <div class="top-actions">
          <span class="pill-note">{{ session.isConsultant ? 'Consultant view' : 'Developer view' }}</span>
          <div class="user-menu">
            <div class="who">
              {{ session.user?.first_name }} {{ session.user?.last_name }}
              <small><button class="text-link" style="font-size:11px;padding:0" @click="signOut">Sign out</button></small>
            </div>
            <div class="avatar">{{ session.initials }}</div>
          </div>
        </div>
      </header>
      <section class="content">
        <div v-if="data.error" class="error" style="margin-bottom:16px">{{ data.error }}</div>
        <RouterView />
      </section>
    </main>
  </div>
</template>
