import { mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { ZodError } from "zod"
import { Quote } from "../domain/quote.js"
import type { QuoteRepository } from "./quote.repository.js"
import { quotesSchema } from "../schemas/quote.schema.js"
import type { AppointmentRepository } from "./appointment.repository.js"

export class JsonQuoteRepository implements QuoteRepository {

    constructor(
        private readonly appointmentRepository: AppointmentRepository
    ) { }

    private readonly filePath = resolve(process.cwd(), "data/quotes.json")

    private async readQuotes(): Promise<Quote[]> {
        try {
            const content = await readFile(this.filePath, "utf-8")
            const data: unknown = JSON.parse(content)
            const validatedQuotes = quotesSchema.parse(data)

            return validatedQuotes.map((quote) => new Quote(quote))
        } catch (error) {
            if (error instanceof Error && "code" in error && error.code === "ENOENT") {
                await mkdir(resolve(process.cwd(), "data"), { recursive: true })
                await writeFile(this.filePath, "[]", { flag: "wx" })
                return []
            }

            if (error instanceof ZodError) {
                throw new Error("Invalid quotes data in JSON file")
            }

            throw error
        }
    }

    async findAll(): Promise<Quote[]> {
        return this.readQuotes()
    }

    async findById(id: string): Promise<Quote | null> {
        const quotes = await this.readQuotes()
        return quotes.find((quote) => quote.id === id) ?? null
    }

    async findByAppointmentId(appointmentId: string): Promise<Quote | null> {
        const quotes = await this.readQuotes()

        return quotes.find(
            (quote) => quote.appointmentId === appointmentId
        ) ?? null
    }

    async findByClientId(clientId: string): Promise<Quote[]> {
        const appointments = await this.appointmentRepository.findAll()

        const clientAppointments = appointments.filter(
            (appointment) => appointment.clientId === clientId
        )

        const appointmentIds = clientAppointments.map(
            (appointment) => appointment.id
        )

        const quotes = await this.readQuotes()

        return quotes.filter(
            (quote) => appointmentIds.includes(quote.appointmentId)
        )
    }

    async findByMechanicId(mechanicId: string): Promise<Quote[]> {
        const appointments = await this.appointmentRepository.findAll()

        const mechanicAppointments = appointments.filter(
            (appointment) => appointment.mechanicId === mechanicId
        )

        const appointmentIds = mechanicAppointments.map(
            (appointment) => appointment.id
        )

        const quotes = await this.readQuotes()

        return quotes.filter(
            (quote) => appointmentIds.includes(quote.appointmentId)
        )
    }

    async save(quote: Quote): Promise<void> {
        const quotes = await this.readQuotes()
        quotes.push(quote)

        await writeFile(
            this.filePath,
            JSON.stringify(quotes, null, 2),
            "utf-8"
        )
    }

    async update(quote: Quote): Promise<void> {
        const quotes = await this.readQuotes()

        const quoteIndex = quotes.findIndex(
            (existingQuote) => existingQuote.id === quote.id
        )

        if (quoteIndex === -1) {
            throw new Error("Quote not found")
        }

        quotes[quoteIndex] = quote

        await writeFile(
            this.filePath,
            JSON.stringify(quotes, null, 2),
            "utf-8"
        )
    }
}
