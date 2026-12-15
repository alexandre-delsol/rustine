import { z } from "zod"

export const registerSchema = z.object({
    email: z.email({
        error: "Veuillez saisir une adresse email valide.",
    }),
    password: z.string()
        .min(12, {
            error: "Le mot de passe doit contenir au moins 12 caractères.",
        })
        .max(128, {
            error: "Le mot de passe ne doit pas dépasser 128 caractères.",
        })
        .regex(/[a-z]/, {
            error: "Le mot de passe doit contenir au moins une minuscule.",
        })
        .regex(/[A-Z]/, {
            error: "Le mot de passe doit contenir au moins une majuscule.",
        })
        .regex(/[0-9]/, {
            error: "Le mot de passe doit contenir au moins un chiffre.",
        })
        .regex(/[^A-Za-z0-9]/, {
            error: "Le mot de passe doit contenir au moins un caractère spécial.",
        }),
})

export type RegisterInput = z.infer<typeof registerSchema>

export const userSchema = z.object({
    id: z.uuid(),
    email: z.email(),
    passwordHash: z.string().min(1),
    role: z.enum(["CLIENT", "MECHANIC", "MANAGER"]),
})

export const usersSchema = z.array(userSchema)

export const loginSchema = z.object({
    email: z.email({ error: "Veuillez saisir une adresse email valide." }),
    password: z.string().min(1, {
        error: "Le mot de passe est obligatoire."
    })
})

export type LoginInput = z.infer<typeof loginSchema>
