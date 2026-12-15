import { z } from "zod"

export const partSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    quantity: z.number().int().nonnegative(),
    unitPrice: z.number().nonnegative(),
    minimumStock: z.number().int().nonnegative()
})

export const partsSchema = z.array(partSchema)

export type PartInput = z.infer<typeof partSchema>
