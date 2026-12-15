import { z } from "zod"

export const serviceSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    duration: z.number().positive(),
    price: z.number().nonnegative(),
    isActive: z.boolean()
})

export const servicesSchema = z.array(serviceSchema)

export type ServiceInput = z.infer<typeof serviceSchema>
