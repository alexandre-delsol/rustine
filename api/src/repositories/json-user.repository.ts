import { readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import type { User } from "../domain/user.js"
import type { UserRepository } from "./user.repository.js"

export class JsonUserRepository implements UserRepository {
  private readonly filePath = resolve(process.cwd(), "data/users.json")

  async findByEmail(email: string): Promise<User | null> {
    const content = await readFile(this.filePath, "utf-8")
    const users: User[] = JSON.parse(content)

    return users.find((user) => user.email === email) ?? null
  }

  async save(user: User): Promise<void> {
    const content = await readFile(this.filePath, "utf-8")
    const users: User[] = JSON.parse(content)

    users.push(user)

    await writeFile(
      this.filePath,
      JSON.stringify(users, null, 2),
      "utf-8"
    )
  }
}
