import { Service } from "../../../domain/service.js"
import type { Models } from "../../../../prisma/contract.d.js"

type ServiceRecord = Omit<
    Models.public_Service,
    "appointments"
>

export class ServiceMapper {
    static toDomain(record: ServiceRecord): Service {
        return new Service({
            id: record.id,
            name: record.name,
            description: record.description,
            duration: record.duration,
            price: record.price,
            isActive: record.isActive
        })
    }

    static toPersistence(service: Service): ServiceRecord {
        return {
            id: service.id,
            name: service.name,
            description: service.description,
            duration: service.duration,
            price: service.price,
            isActive: service.isActive
        }
    }
}