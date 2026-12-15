
import { hash } from "argon2"
import type { UserRole } from "../domain/user.js"
import type { UserService } from "./user.service.js"

export class InitialUserService {
    constructor(
        private readonly userService: UserService
    ) { }

    async initialize(): Promise<void> {
        const accounts: {
            email: string
            password: string
            role: UserRole
        }[] = [
                {
                    email: "manager@rustine.fr",
                    password: "RustineDemo2026!",
                    role: "MANAGER"
                },
                {
                    email: "mechanic1@rustine.fr",
                    password: "RustineDemo2026!",
                    role: "MECHANIC"
                },
                {
                    email: "mechanic2@rustine.fr",
                    password: "RustineDemo2026!",
                    role: "MECHANIC"
                },
                {
                    email: "mechanic3@rustine.fr",
                    password: "RustineDemo2026!",
                    role: "MECHANIC"
                }
            ]

        for (const account of accounts) {
            const existingUser = await this.userService.findByEmail(account.email)

            if (existingUser) {
                continue
            }

            const passwordHash = await hash(account.password)

            await this.userService.register(
                account.email,
                passwordHash,
                account.role
            )
        }
    }
}
