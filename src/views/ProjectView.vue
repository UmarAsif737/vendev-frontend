<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useData } from '../stores/data'
import { useSession } from '../stores/session'
import { fullName, invoicedFor, invoiceProjectId, money, shortDate, splitName } from '../lib/projects'
import RoadmapCard from '../components/RoadmapCard.vue'
import SourceNote from '../components/SourceNote.vue'

const route = useRoute()
const router = useRouter()
const data = useData()
const session = useSession()

const tabs = [
  { id: 'engagements', label: 'Consultants' },
  { id: 'budget', label: 'Budget' },
  { id: 'procurement', label: 'RFPs & Proposals' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'entitlement', label: 'Agency Review' },
]
const tab = computed(() => (route.params.tab as string) || 'engagements')
const project = computed(() => data.projects.find((p) => p.id === route.params.id))
const ids = computed(() => new Set(project.value?.engagements.map((e) => e._id)))
const invoices = computed(() => data.invoices.filter((i) => ids.value.has(invoiceProjectId(i) || '')))
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
const go = (t: string) => router.replace(`/projects/${route.params.id}/${t === 'engagements' ? '' : t}`)
const statusClass = (s: string) => ({ paid: 'green', sent: 'blue', partially_paid: 'amber', processing_payment: 'amber', void: 'red' })[s] || ''
</script>

<template>
  <div v-if="!project" class="empty">
    <template v-if="data.loading"><span class="spinner"></span> Loading from Vendraw…</template>
    <template v-else>Project not found. <RouterLink to="/projects" class="text-link">Back to projects</RouterLink></template>
  </div>
  <template v-else>
    <div class="detail-title">
      <button class="back" @click="router.push('/projects')">←</button>
      <h1>{{ project.name }}</h1>
      <span class="badge green">Active</span>
    </div>
    <p class="summary-line">{{ project.engagements.length }} consultant engagements, each a live Vendraw project.</p>

    <div class="detail-grid">
      <div class="info-box"><small>Committed fees</small><b>{{ money(project.committed) }}</b></div>
      <div class="info-box"><small>Invoiced to date</small><b>{{ money(project.invoiced) }}</b></div>
      <div class="info-box"><small>Remaining commitments</small><b>{{ money(Math.max(project.committed - project.invoiced, 0)) }}</b></div>
      <div class="info-box"><small>Consultants</small><b>{{ project.engagements.length }}</b></div>
    </div>

    <div class="tabs">
      <button v-for="t in tabs" :key="t.id" :class="{ active: tab === t.id }" @click="go(t.id)">{{ t.label }}</button>
    </div>

    <div v-if="tab === 'engagements'" class="panel">
      <div class="panel-head">
        <div><h2>Consultant engagements</h2><p>Opening one in Vendraw shows the consultant's own project, documents and invoices.</p></div>
      </div>
      <div class="eng-row header"><span>Discipline / scope</span><span>{{ session.isConsultant ? 'Client' : 'Consultant' }}</span><span class="num">Contract</span><span class="num">Invoiced</span><span>Progress</span></div>
      <div v-for="e in project.engagements" :key="e._id" class="eng-row">
        <span><b>{{ splitName(e.name).discipline }}</b><span class="project-loc" style="white-space:normal">{{ e.scopeOfWork || 'No scope entered' }}</span></span>
        <span>{{ session.isConsultant ? fullName(e.collaborators[0]) : fullName(e.createdBy) }}<span class="project-loc">{{ session.isConsultant ? e.collaborators[0]?.email : e.createdBy?.email }}</span></span>
        <span class="num">{{ e.estimatedProjectAmount ? money(e.estimatedProjectAmount) : '—' }}</span>
        <span class="num">{{ money(invoicedFor(e, data.invoices)) }}</span>
        <span>
          <div class="budget-bar" style="margin:0 0 4px"><span :style="{ width: pct(invoicedFor(e, data.invoices), e.estimatedProjectAmount || 0) + '%' }"></span></div>
          <small style="color:var(--muted);font-size:11px">{{ pct(invoicedFor(e, data.invoices), e.estimatedProjectAmount || 0) }}% invoiced · since {{ shortDate(e.createdAt) }}</small>
        </span>
      </div>
      <SourceNote text="Vendraw project details (contract value and scope set by the consultant)" />
    </div>

    <template v-else-if="tab === 'budget'">
      <div class="panel" style="margin-bottom:15px">
        <div class="panel-head"><div><h2>Consultant fees</h2><p>Commitments come from each engagement's contract value; actuals from its invoices.</p></div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Budget line</th><th>Committed</th><th>Invoiced</th><th>Remaining commitment</th></tr></thead>
            <tbody>
              <tr v-for="e in project.engagements" :key="e._id">
                <td><b>{{ splitName(e.name).discipline }}</b> · {{ fullName(e.createdBy) }}</td>
                <td>{{ money(e.estimatedProjectAmount || 0) }}</td>
                <td>{{ money(invoicedFor(e, data.invoices)) }}</td>
                <td>{{ money(Math.max((e.estimatedProjectAmount || 0) - invoicedFor(e, data.invoices), 0)) }}</td>
              </tr>
            </tbody>
            <tfoot><tr><td><b>Total</b></td><td><b>{{ money(project.committed) }}</b></td><td><b>{{ money(project.invoiced) }}</b></td><td><b>{{ money(Math.max(project.committed - project.invoiced, 0)) }}</b></td></tr></tfoot>
          </table>
        </div>
        <SourceNote />
      </div>
      <RoadmapCard phase="Phase 1" title="Full budget and forecast" :points="['Original and revised budgets by cost code, with CSV import', 'Commitments created automatically when a contract is signed', 'Approved invoices and payments as actuals, with no double counting', 'Cost to complete, forecast final cost and variance', 'Manual impact fees until fee intelligence arrives in Phase 4']" />
    </template>

    <RoadmapCard v-else-if="tab === 'procurement'" phase="Phase 1" title="RFPs, proposals and contracts" :points="['Draft an RFP and scope with AI, with sources and your confirmation', 'Invite consultants, including ones already on Vendraw', 'Structured proposals: included, excluded and optional services', 'Side-by-side comparison with scope gaps highlighted', 'Award, then one e-signed contract both sides see', 'The awarded consultant gets an active project in their Vendraw account, like the engagements on this page']" />

    <div v-else-if="tab === 'invoices'" class="panel">
      <div class="panel-head"><div><h2>Invoices</h2><p>Invoices your consultants sent through Vendraw for this project.</p></div></div>
      <div v-if="!invoices.length" class="empty">No invoices yet on this project. When a consultant sends one in Vendraw, it shows here with its payment status.</div>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Invoice</th><th>Description</th><th>Amount</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="i in invoices" :key="i._id">
              <td>#{{ i.vendorInvoiceNo || i.invoiceNo }}</td><td>{{ i.description }}</td><td>{{ money(i.amount) }}</td><td>{{ shortDate(i.dueDate) }}</td>
              <td><span class="badge" :class="statusClass(i.status)">{{ i.status.replace('_', ' ') }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <SourceNote text="Vendraw invoices" />
      <RoadmapCard style="margin-top:15px" phase="Phase 1" title="Approvals and payment" :points="['Route each invoice to the right approver by role and dollar limit', 'Approve from a phone with email and SMS alerts', 'Pay by ACH or card through Vendraw, synced to QuickBooks']" />
    </div>

    <RoadmapCard v-else-if="tab === 'schedule'" phase="Phase 1" title="Project schedule" :points="['Editable Gantt chart with milestones, tasks and dependencies', 'Baseline vs current dates', 'Consultant deliverables and review cycles', 'CSV import and export, and reminders']" />

    <RoadmapCard v-else phase="Phase 1" title="Entitlement and agency comments" :points="['Agency and department review matrix, permits and hearings', 'Enter comments and assign them to the responsible consultant', 'Check each comment against the signed scope', 'Turn out-of-scope work into an amendment or a new RFP']" />
  </template>
</template>
