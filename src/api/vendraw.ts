import { api } from './client'

// Shapes returned by the Vendraw API (only the fields VenDev reads).
export interface Person {
  _id: string
  first_name: string
  last_name: string
  email: string
}
export interface Engagement {
  _id: string
  name: string
  scopeOfWork?: string
  createdBy: Person
  collaborators: Person[]
  estimatedProjectAmount?: number
  status?: string
  createdAt: string
  noOfDocuments?: number
  invoicedToDate?: number
}
export interface Invoice {
  _id: string
  invoiceNo?: number
  vendorInvoiceNo?: string
  description: string
  amount: number
  status: string
  dueDate?: string
  createdAt?: string
  project?: { _id: string; name: string } | string
  sentBy?: Person
}

/** Vendraw projects where the signed-in developer is the client: each one is a consultant engagement. */
export async function engagementsAsDeveloper(): Promise<Engagement[]> {
  const list = (await api<{ data: Engagement[] }>('/folders/as-client?sortBy=createdAt&sortOrder=desc')).data ?? []
  // The list omits the contract value, so read each project's details (same records the vendor sees).
  const details = await Promise.all(
    list.map((f) =>
      api<{ data: { folderDetails: Engagement } }>(`/folders/details/${f._id}`)
        .then((r) => r.data.folderDetails)
        .catch(() => null),
    ),
  )
  return list.map((f, i) => ({ ...f, ...(details[i] ?? {}), createdBy: f.createdBy, collaborators: f.collaborators }))
}

/** Vendraw projects the signed-in consultant runs, with invoiced totals. */
export async function engagementsAsConsultant(): Promise<Engagement[]> {
  const [list, amounts] = await Promise.all([
    api<{ data: Engagement[] }>('/folders/as-service-provider?sortBy=createdAt&sortOrder=desc'),
    api<{ data: { folders: any[] } }>('/folders/amount-details').catch(() => ({ data: { folders: [] } })),
  ])
  const byId = new Map((amounts.data?.folders ?? []).map((f) => [f._id, f]))
  return (list.data ?? []).map((f) => {
    const a = byId.get(f._id)
    return { ...f, scopeOfWork: a?.scopeOfWork, estimatedProjectAmount: a?.estimatedProjectAmount, invoicedToDate: a?.currentTotalAmount ?? 0 }
  })
}

export async function receivedInvoices(): Promise<Invoice[]> {
  const r = await api<{ data: { invoices: Invoice[] } }>('/invoice/received/filter?page=1&limit=100')
  return r.data?.invoices ?? []
}
export async function sentInvoices(): Promise<Invoice[]> {
  const r = await api<{ data: { invoices: Invoice[] } }>('/invoice/sent/filter?page=1&limit=100')
  return r.data?.invoices ?? []
}
