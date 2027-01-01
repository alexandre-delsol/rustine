import { Part } from "../../../domain/part.js"
import type { Models } from "../../../../prisma/contract.d.js"

type PartRecord = Models.public_Part

export class PartMapper {
    static toDomain(record: PartRecord): Part {
        return new Part({
            id: record.id,
            name: record.name,
            description: record.description,
            quantity: record.quantity,
            unitPrice: record.unitPrice,
            minimumStock: record.minimumStock
        })
    }

    static toPersistence(part: Part): PartRecord {
        return {
            id: part.id,
            name: part.name,
            description: part.description,
            quantity: part.quantity,
            unitPrice: part.unitPrice,
            minimumStock: part.minimumStock
        }
    }
}