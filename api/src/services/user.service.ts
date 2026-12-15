import { randomUUID } from "node:crypto"
import { User } from "../domain/user.js"
import type { UserRole } from "../domain/user.js"
import type { UserRepository } from "../repositories/user.repository.js"

export class UserService {
    constructor(
        private readonly userRepository: UserRepository
    ) { }

    async register(
        email: string,
        passwordHash: string,
        role: UserRole
    ): Promise<User> {
        const existingUser = await this.userRepository.findByEmail(email)

        if (existingUser) {
            throw new Error("Email already in use")
        }

        const id = randomUUID()

        const user = new User(id, email, passwordHash, role)

        await this.userRepository.save(user)

        return user
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findByEmail(email)
    }

    async findById(id: string): Promise<User | null> {
        return this.userRepository.findById(id)
    }

    async findAll(): Promise<User[]> {
        return this.userRepository.findAll()
    }
}
