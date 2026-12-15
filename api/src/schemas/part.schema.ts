import { z } from "zod"

export const partSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    quantity: z.number().int().nonnegative(),
    unitPrice: z.number().nonnegative(),
    minimumStock: z.number().int().nonnegative()
})

export const createPartSchema = z.object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(500),
    quantity: z.number().int().nonnegative(),
    unitPrice: z.number().nonnegative(),
    minimumStock: z.number().int().nonnegative()
})

export type CreatePartInput = z.infer<typeof createPartSchema>

export const partsSchema = z.array(partSchema)

export type PartInput = z.infer<typeof partSchema>

export const updatePartSchema = createPartSchema

export type UpdatePartInput = z.infer<typeof updatePartSchema>