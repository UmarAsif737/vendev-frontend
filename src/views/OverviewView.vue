<script setup lang="ts">
import { computed } from 'vue'
import { useData } from '../stores/data'
import { useSession } from '../stores/session'
import { fullName, money, shortDate, splitName } from '../lib/projects'
import SourceNote from '../components/SourceNote.vue'

const data = useData()
const session = useSession()
const remaining = computed(() => Math.max(data.committed - data.invoiced, 0))
const pct = computed(() => (data.committed ? Math.round((data.invoiced / data.committed) * 100) : 0))
const recent = computed(() => [...data.engagements].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6))
</script>

<template>
  <div class="page-head">
    <div>
      <div class="eyebrow">Portfolio</div>
      <h1>Good to see you, {{ session.user?.first_name || 'there' }}</h1>
      <p v-if="session.isConsultant">Your Vendraw projects, as developers will see them in VenDev.</p>
      <p v-else>Your projects and every consultant engaged on them, straight from Vendraw.</p>
    </div>
    <button class="btn" :disabled="data.loading" @click="data.load(true)">
      <span v-if="data.loading" class="spinner"></span>Refresh
    </button>
  </div>

  <div class="cards">
    <div class="card metric">
      <span class="metric-icon">▤</span>
      <div class="label">Active projects</div>
      <div class="value">{{ data.projects.length }}</div>
      <div class="sub">{{ data.engagements.length }} {{ session.isConsultant ? 'engagement' : 'consultant engagement' }}{{ data.engagements.length === 1 ? '' : 's' }}</div>
    </div>
    <div class="card metric">
      <span class="metric-icon">☷</span>
      <div class="label">{{ session.isConsultant ? 'Clients' : 'Consultants engaged' }}</div>
      <div class="value">{{ session.isConsultant ? new Set(data.engagements.flatMap((e) => e.collaborators.map((c) => c._id))).size : data.consultants }}</div>
      <div class="sub">{{ session.isConsultant ? 'Developers you work for' : 'Each one works in their own Vendraw account' }}</div>
    </div>
    <div class="card metric">
      <span class="metric-icon">$</span>
      <div class="label">Committed fees</div>
      <div class="value">{{ money(data.committed) }}</div>
      <div class="sub">From each engagement's contract value</div>
    </div>
    <div class="card metric">
      <span class="metric-icon">◔</span>
      <div class="label">Invoiced to date</div>
      <div class="value">{{ money(data.invoiced) }}</div>
      <div class="sub"><strong>{{ money(remaining) }}</strong> remaining</div>
    </div>
  </div>

  <div class="grid-main">
    <div class="panel">
      <div class="panel-head">
        <div>
          <h2>{{ session.isConsultant ? 'Your engagements' : 'Consultant engagements' }}</h2>
          <p>{{ session.isConsultant ? 'Each row is your Vendraw project. The developer sees the same record in VenDev.' : 'Each row is a live Vendraw project. The consultant sees the same record in Vendraw.' }}</p>
        </div>
        <RouterLink class="text-link" to="/projects">All projects →</RouterLink>
      </div>
      <div v-if="data.loading && !data.engagements.length" class="empty"><span class="spinner"></span> Loading from Vendraw…</div>
      <div v-else-if="!data.engagements.length" class="empty">No engagements yet. When a consultant adds you to a Vendraw project, it appears here.</div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr><th>Project</th><th>Discipline</th><th>{{ session.isConsultant ? 'Client' : 'Consultant' }}</th><th>Contract</th><th>Started</th></tr>
          </thead>
          <tbody>
            <tr v-for="e in recent" :key="e._id">
              <td><b>{{ splitName(e.name).project }}</b></td>
              <td><span class="badge blue">{{ splitName(e.name).discipline }}</span></td>
              <td>{{ session.isConsultant ? fullName(e.collaborators[0]) : fullName(e.createdBy) }}</td>
              <td>{{ e.estimatedProjectAmount ? money(e.estimatedProjectAmount) : '—' }}</td>
              <td>{{ shortDate(e.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <SourceNote :text="session.isConsultant ? 'Vendraw projects you created' : 'Vendraw projects where you are the client'" />
    </div>

    <div class="right-stack">
      <div class="panel">
        <div class="panel-head"><h2>Budget at a glance</h2></div>
        <div class="mini-stat"><span>Committed</span><b>{{ money(data.committed) }}</b></div>
        <div class="mini-stat"><span>Invoiced</span><b>{{ money(data.invoiced) }}</b></div>
        <div class="mini-stat"><span>Paid</span><b>{{ money(data.paid) }}</b></div>
        <div class="budget-bar"><span :style="{ width: pct + '%' }"></span></div>
        <div class="budget-meta"><span>{{ pct }}% invoiced</span><span>{{ money(remaining) }} remaining</span></div>
      </div>
      <div class="panel">
        <div class="panel-head"><h2>How this connects</h2></div>
        <div class="milestone"><span class="dot green"></span><div><b>One login</b><small>You signed in with your Vendraw account.</small></div></div>
        <div class="milestone"><span class="dot green"></span><div><b>Shared records</b><small>Engagements, contract values and invoices are read live from Vendraw.</small></div></div>
        <div class="milestone"><span class="dot"></span><div><b>Next in Phase 1</b><small>Firms, RFPs, approvals, budgets and messaging on the same records.</small></div></div>
      </div>
    </div>
  </div>
</template>
