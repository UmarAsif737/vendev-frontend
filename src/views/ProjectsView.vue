<script setup lang="ts">
import { useData } from '../stores/data'
import { fullName, money } from '../lib/projects'
import SourceNote from '../components/SourceNote.vue'

const data = useData()
</script>

<template>
  <div class="page-head">
    <div>
      <div class="eyebrow">Deliver</div>
      <h1>Projects</h1>
      <p>A VenDev project groups one engagement per consultant firm. Each engagement is that consultant's Vendraw project.</p>
    </div>
  </div>
  <div v-if="data.loading && !data.projects.length" class="empty"><span class="spinner"></span> Loading from Vendraw…</div>
  <div v-else-if="!data.projects.length" class="panel empty">No projects yet.</div>
  <div class="team-grid">
    <RouterLink v-for="p in data.projects" :key="p.id" :to="`/projects/${p.id}`" class="proj-card" style="padding:16px 18px">
      <div style="display:flex;justify-content:space-between;gap:8px">
        <b style="font:700 16px Manrope,sans-serif">{{ p.name }}</b>
        <span class="badge green">Active</span>
      </div>
      <small>{{ p.engagements.length }} consultant{{ p.engagements.length === 1 ? '' : 's' }} · {{ p.engagements.map((e) => fullName(e.createdBy)).join(', ') }}</small>
      <div class="budget-bar"><span :style="{ width: (p.committed ? Math.round((p.invoiced / p.committed) * 100) : 0) + '%' }"></span></div>
      <div class="budget-meta"><span>{{ money(p.invoiced) }} invoiced</span><span>{{ money(p.committed) }} committed</span></div>
    </RouterLink>
  </div>
  <SourceNote text="Vendraw projects, grouped by project name for this preview" />
</template>
