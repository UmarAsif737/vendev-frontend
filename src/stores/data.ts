import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { engagementsAsConsultant, engagementsAsDeveloper, receivedInvoices, sentInvoices, type Engagement, type Invoice } from '../api/vendraw'
import { groupProjects } from '../lib/projects'
import { useSession } from './session'

export const useData = defineStore('data', () => {
  const engagements = ref<Engagement[]>([])
  const invoices = ref<Invoice[]>([])
  const loading = ref(false)
  const error = ref('')
  const loadedAt = ref<Date | null>(null)

  const projects = computed(() => groupProjects(engagements.value, invoices.value))
  const committed = computed(() => engagements.value.reduce((s, e) => s + (e.estimatedProjectAmount || 0), 0))
  const invoiced = computed(() => projects.value.reduce((s, p) => s + p.invoiced, 0))
  const paid = computed(() => invoices.value.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0))
  const consultants = computed(() => new Set(engagements.value.map((e) => e.createdBy?._id)).size)

  async function load(force = false) {
    if (loading.value || (loadedAt.value && !force)) return
    const session = useSession()
    loading.value = true
    error.value = ''
    try {
      if (session.isConsultant) {
        ;[engagements.value, invoices.value] = await Promise.all([engagementsAsConsultant(), sentInvoices().catch(() => [])])
      } else {
        ;[engagements.value, invoices.value] = await Promise.all([engagementsAsDeveloper(), receivedInvoices().catch(() => [])])
      }
      loadedAt.value = new Date()
    } catch (e: any) {
      error.value = e?.message || 'Could not load data from Vendraw.'
    } finally {
      loading.value = false
    }
  }
  function reset() {
    engagements.value = []
    invoices.value = []
    loadedAt.value = null
  }
  return { engagements, invoices, loading, error, loadedAt, projects, committed, invoiced, paid, consultants, load, reset }
})
