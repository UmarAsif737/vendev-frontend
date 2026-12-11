import type { Engagement, Invoice } from '../api/vendraw'

// A VenDev project groups one engagement per consultant firm.
// Vendraw has no such record yet (Phase 1 adds it), so this preview groups
// engagements by the project name before " - ", e.g. "Harbor Point Townhomes - Civil".
export interface VenDevProject {
  id: string
  name: string
  engagements: Engagement[]
  committed: number
  invoiced: number
}

export function splitName(name: string) {
  const m = name.match(/^(.*?)\s+[-–—]\s+(.+)$/)
  return m ? { project: m[1].trim(), discipline: m[2].trim() } : { project: name.trim(), discipline: 'General' }
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export function invoiceProjectId(inv: Invoice) {
  return typeof inv.project === 'string' ? inv.project : inv.project?._id
}

export function invoicedFor(e: Engagement, invoices: Invoice[]) {
  if (e.invoicedToDate != null) return e.invoicedToDate
  return invoices
    .filter((i) => invoiceProjectId(i) === e._id && !['draft', 'void'].includes(i.status))
    .reduce((s, i) => s + (i.amount || 0), 0)
}

export function groupProjects(engagements: Engagement[], invoices: Invoice[]): VenDevProject[] {
  const map = new Map<string, VenDevProject>()
  for (const e of engagements) {
    const { project } = splitName(e.name)
    const id = slug(project)
    if (!map.has(id)) map.set(id, { id, name: project, engagements: [], committed: 0, invoiced: 0 })
    const p = map.get(id)!
    p.engagements.push(e)
    p.committed += e.estimatedProjectAmount || 0
    p.invoiced += invoicedFor(e, invoices)
  }
  return [...map.values()]
}

export const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const fullName = (p?: { first_name?: string; last_name?: string; email?: string }) =>
  p ? [p.first_name, p.last_name].filter(Boolean).join(' ') || p.email || '' : ''

export const shortDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
