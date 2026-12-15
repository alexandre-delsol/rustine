import { mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { ZodError } from "zod"
import { Part } from "../domain/part.js"
import type { PartRepository } from "./part.repository.js"
import { partsSchema } from "../schemas/part.schema.js"

export class JsonPartRepository implements PartRepository {
    private readonly filePath = resolve(process.cwd(), "data/parts.json")

    private async readParts(): Promise<Part[]> {
        try {
            const content = await readFile(this.filePath, "utf-8")
            const data: unknown = JSON.parse(content)
            const validatedParts = partsSchema.parse(data)

            return validatedParts.map((part) => new Part(part))
        } catch (error) {
            if (error instanceof Error && "code" in error && error.code === "ENOENT") {
                await mkdir(resolve(process.cwd(), "data"), { recursive: true })
                await writeFile(this.filePath, "[]", { flag: "wx" })
                return []
            }

            if (error instanceof ZodError) {
                throw new Error("Invalid parts data in JSON file")
            }

            throw error
        }
    }

    async findAll(): Promise<Part[]> {
        return this.readParts()
    }

    async findById(id: string): Promise<Part | null> {
        const parts = await this.readParts()
        return parts.find((part) => part.id === id) ?? null
    }

    async save(part: Part): Promise<void> {
        const parts = await this.readParts()
        parts.push(part)

        await writeFile(
            this.filePath,
            JSON.stringify(parts, null, 2),
            "utf-8"
        )
    }

    async update(part: Part): Promise<void> {
        const parts = await this.readParts()

        const partIndex = parts.findIndex(
            (existingPart) => existingPart.id === part.id
        )

        if (partIndex === -1) {
            throw new Error("Part not found")
        }

        parts[partIndex] = part

        await writeFile(
            this.filePath,
            JSON.stringify(parts, null, 2),
            "utf-8"
        )
    }
}
