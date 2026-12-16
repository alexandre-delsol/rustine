export type QuoteStatus = "PENDING" | "ACCEPTED" | "REFUSED"

export interface Quote {
    id: string
    appointmentId: string
    description: string
    amount: number
    status: QuoteStatus
    createdAt: string
}