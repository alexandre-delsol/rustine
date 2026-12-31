
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { User } from "../domain/user.js"
import type { UserRepository } from "./user.repository.js"
import { usersSchema } from "../schemas/user.schema.js"

export class JsonUserRepository implements UserRepository {
    private readonly filePath = resolve(process.cwd(), "data/users.json")

    private async readUsers(): Promise<User[]> {
        try {
            const content = await readFile(this.filePath, "utf-8")
            const parsedData: unknown = JSON.parse(content)

            return usersSchema.parse(parsedData)
        } catch (error) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "ENOENT"
            ) {
                await mkdir(resolve(process.cwd(), "data"), {
                    recursive: true,
                })

                await writeFile(this.filePath, "[]", {
                    encoding: "utf-8",
                    flag: "wx",
                })

                return []
            }

            throw error
        }
    }

    async findByEmail(email: string): Promise<User | null> {
        const users = await this.readUsers()

        return users.find((user) => user.email === email) ?? null
    }

    async findById(id: string): Promise<User | null> {
        const users = await this.readUsers()

        return users.find((user) => user.id === id) ?? null
    }

    async findByRole(role: User["role"]): Promise<User[]> {
        const users = await this.readUsers()

        return users.filter((user) => user.role === role)
    }

    async save(user: User): Promise<void> {
        const users = await this.readUsers()

        users.push(user)

        await writeFile(
            this.filePath,
            JSON.stringify(users, null, 2),
            "utf-8"
        )
    }

    async findAll(): Promise<User[]> {
        return this.readUsers()
    }
}
