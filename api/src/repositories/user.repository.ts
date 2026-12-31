import type { User } from "../domain/user.js"

export interface UserRepository {
    findAll(): Promise<User[]>
    findByEmail(email: string): Promise<User | null>
    findById(id: string): Promise<User | null>
    findByRole(role: User["role"]): Promise<User[]>
    save(user: User): Promise<void>
}
