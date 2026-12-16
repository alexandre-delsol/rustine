import { z } from "zod"

export const quoteSchema = z.object({
    id: z.string().min(1),
    appointmentId: z.string().min(1),
    description: z.string().min(1).max(2000),
    amount: z.number().positive(),
    status: z.enum(["PENDING", "ACCEPTED", "REFUSED"]),
    createdAt: z.string().datetime()
})

export const quotesSchema = z.array(quoteSchema)
