<script setup lang="ts">
import { computed } from 'vue'
import { useData } from '../stores/data'
import { useSession } from '../stores/session'
import { fullName, invoiceProjectId, money, shortDate } from '../lib/projects'
import SourceNote from '../components/SourceNote.vue'
import RoadmapCard from '../components/RoadmapCard.vue'

const data = useData()
const session = useSession()
const nameOf = (id?: string) => data.engagements.find((e) => e._id === id)?.name || '—'
const outstanding = computed(() => data.invoices.filter((i) => ['sent', 'partially_paid'].includes(i.status)).reduce((s, i) => s + i.amount, 0))
const statusClass = (s: string) => ({ paid: 'green', sent: 'blue', partially_paid: 'amber', processing_payment: 'amber', void: 'red' })[s] || ''
</script>

<template>
  <div class="page-head">
    <div>
      <div class="eyebrow">Deliver</div>
      <h1>Invoices &amp; Payments</h1>
      <p>{{ session.isConsultant ? 'Invoices you sent from Vendraw.' : 'Invoices your consultants sent through Vendraw, across all projects.' }}</p>
    </div>
  </div>
  <div class="cards" style="grid-template-columns:repeat(3,minmax(0,1fr))">
    <div class="card metric"><div class="label">Invoices</div><div class="value">{{ data.invoices.length }}</div></div>
    <div class="card metric"><div class="label">Outstanding</div><div class="value">{{ money(outstanding) }}</div></div>
    <div class="card metric"><div class="label">Paid</div><div class="value">{{ money(data.paid) }}</div></div>
  </div>
  <div class="panel" style="margin-bottom:15px">
    <div v-if="!data.invoices.length" class="empty">No invoices yet. When a consultant sends one in Vendraw, it appears here with its payment status.</div>
    <div v-else class="table-wrap">
      <table>
        <thead><tr><th>Invoice</th><th>Project</th><th>From</th><th>Amount</th><th>Due</th><th>Status</th></tr></thead>
        <tbody>
          <tr v-for="i in data.invoices" :key="i._id">
            <td>#{{ i.vendorInvoiceNo || i.invoiceNo }}</td><td>{{ nameOf(invoiceProjectId(i)) }}</td><td>{{ fullName(i.sentBy) }}</td>
            <td>{{ money(i.amount) }}</td><td>{{ shortDate(i.dueDate) }}</td>
            <td><span class="badge" :class="statusClass(i.status)">{{ i.status.replace('_', ' ') }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    <SourceNote text="Vendraw invoices" />
  </div>
  <RoadmapCard phase="Phase 1" title="Approvals, payment and accounting" :points="['Verify each invoice against its contract and remaining commitment', 'Approval routing by role and dollar limit, from a phone', 'ACH and card payment through Vendraw, with the client paying the transaction fee', 'QuickBooks sync and insurance compliance holds']" />
</template>
