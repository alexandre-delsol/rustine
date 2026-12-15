import type { Part } from "../domain/part.js"

export interface PartRepository {
    findAll(): Promise<Part[]>
    findById(id: string): Promise<Part | null>
    save(part: Part): Promise<void>
    update(part: Part): Promise<void>
}