import { Quote } from "../domain/quote.js"
import type { QuoteRepository } from "../repositories/quote.repository.js"
import type { AppointmentService } from "./appointment.service.js"

interface CreateQuoteData {
    appointmentId: string
    mechanicId: string
    description: string
    amount: number
}

export class QuoteService {
    constructor(
        private readonly quoteRepository: QuoteRepository,
        private readonly appointmentService: AppointmentService
    ) { }

    async findAll(): Promise<Quote[]> {
        return this.quoteRepository.findAll()
    }

    async findByClientId(clientId: string): Promise<Quote[]> {
        const [quotes, appointments] = await Promise.all([
            this.quoteRepository.findAll(),
            this.appointmentService.findAll()
        ])

        const clientAppointmentIds = new Set(
            appointments
                .filter((appointment) => appointment.clientId === clientId)
                .map((appointment) => appointment.id)
        )

        return quotes.filter((quote) =>
            clientAppointmentIds.has(quote.appointmentId)
        )
    }

    async respondToQuote(
        quoteId: string,
        clientId: string,
        status: "ACCEPTED" | "REFUSED"
    ): Promise<Quote> {
        const quote = await this.quoteRepository.findById(quoteId)

        if (!quote) {
            throw new Error("Devis introuvable.")
        }

        const appointment = await this.appointmentService.findById(
            quote.appointmentId
        )

        if (!appointment || appointment.clientId !== clientId) {
            throw new Error("Vous n'êtes pas autorisé à modifier ce devis.")
        }

        if (quote.status !== "PENDING") {
            throw new Error("Ce devis a déjà reçu une réponse.")
        }

        quote.status = status

        await this.quoteRepository.update(quote)

        return quote
    }

    async create(data: CreateQuoteData): Promise<Quote> {
        const appointment = await this.appointmentService.findById(
            data.appointmentId
        )

        if (!appointment) {
            throw new Error("Rendez-vous introuvable.")
        }

        if (appointment.mechanicId !== data.mechanicId) {
            throw new Error("Vous n'êtes pas affecté à ce rendez-vous.")
        }

        if (!appointment.diagnosis) {
            throw new Error("Un diagnostic est obligatoire avant de créer un devis.")
        }

        if (!data.description.trim()) {
            throw new Error("La description du devis est obligatoire.")
        }

        if (!Number.isFinite(data.amount) || data.amount <= 0) {
            throw new Error("Le montant du devis doit être positif.")
        }

        const existingQuote = await this.quoteRepository.findByAppointmentId(
            data.appointmentId
        )

        if (existingQuote) {
            throw new Error("Un devis existe déjà pour ce rendez-vous.")
        }

        const quote = new Quote({
            id: crypto.randomUUID(),
            appointmentId: data.appointmentId,
            description: data.description.trim(),
            amount: data.amount,
            status: "PENDING",
            createdAt: new Date().toISOString()
        })

        await this.quoteRepository.save(quote)

        return quote
    }
    
    async findByMechanicId(mechanicId: string): Promise<Quote[]> {
    const [quotes, appointments] = await Promise.all([
        this.quoteRepository.findAll(),
        this.appointmentService.findAll()
    ])

    const mechanicAppointmentIds = new Set(
        appointments
            .filter(appointment => appointment.mechanicId === mechanicId)
            .map(appointment => appointment.id)
    )

    return quotes.filter(quote =>
        mechanicAppointmentIds.has(quote.appointmentId)
    )
}
}

