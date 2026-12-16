import type { Quote } from "../domain/quote.js"

export interface QuoteRepository {
    findAll(): Promise<Quote[]>
    findById(id: string): Promise<Quote | null>
    findByAppointmentId(appointmentId: string): Promise<Quote | null>
    save(quote: Quote): Promise<void>
    update(quote: Quote): Promise<void>
}
