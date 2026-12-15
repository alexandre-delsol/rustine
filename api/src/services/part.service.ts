import { Part } from "../domain/part.js"
import type { PartProps } from "../domain/part.js"
import type { PartRepository } from "../repositories/part.repository.js"

export class PartService {
    constructor(private readonly partRepository: PartRepository) { }

    async findAll(): Promise<Part[]> {
        return this.partRepository.findAll()
    }

    async findById(id: string): Promise<Part | null> {
        return this.partRepository.findById(id)
    }

    async create(partData: PartProps): Promise<Part> {
        const existingPart = await this.partRepository.findById(partData.id)

        if (existingPart) {
            throw new Error("Part already exists")
        }

        const part = new Part(partData)

        await this.partRepository.save(part)

        return part
    }

    async update(
        id: string,
        partData: Omit<PartProps, "id">
    ): Promise<Part> {
        const existingPart = await this.partRepository.findById(id)

        if (!existingPart) {
            throw new Error("Part not found")
        }

        const updatedPart = new Part({
            id,
            ...partData
        })

        await this.partRepository.update(updatedPart)

        return updatedPart
    }
}
