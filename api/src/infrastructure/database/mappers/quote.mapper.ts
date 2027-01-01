import { Quote } from "../../../domain/quote.js"
import type { Models } from "../../../../prisma/contract.d.js"

type QuoteRecord = Omit<
    Models.public_Quote,
    "appointment"
>

export class QuoteMapper {
    static toDomain(record: QuoteRecord): Quote {
        return new Quote({
            id: record.id,
            appointmentId: record.appointmentId,
            description: record.description,
            amount: record.amount,
            status: record.status,
            createdAt: record.createdAt.toISOString()
        })
    }

    static toPersistence(quote: Quote): QuoteRecord {
        return {
            id: quote.id,
            appointmentId: quote.appointmentId,
            description: quote.description,
            amount: quote.amount,
            status: quote.status,
            createdAt: new Date(quote.createdAt)
        }
    }
}