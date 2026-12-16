export type QuoteStatus =
    | "PENDING"
    | "ACCEPTED"
    | "REFUSED"

export interface QuoteProps {
    id: string
    appointmentId: string
    description: string
    amount: number
    status: QuoteStatus
    createdAt: string
}

export class Quote {
    id: string
    appointmentId: string
    description: string
    amount: number
    status: QuoteStatus
    createdAt: string

    constructor({
        id,
        appointmentId,
        description,
        amount,
        status,
        createdAt
    }: QuoteProps) {
        this.id = id
        this.appointmentId = appointmentId
        this.description = description
        this.amount = amount
        this.status = status
        this.createdAt = createdAt
    }
}
