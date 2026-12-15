import type { Service } from "../domain/service.js"

export interface ServiceRepository {
    findAll(): Promise<Service[]>
    findById(id: string): Promise<Service | null>
    save(service: Service): Promise<void>
}
