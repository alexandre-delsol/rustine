
import { Service } from "../domain/service.js"
import type { ServiceProps } from "../domain/service.js"
import type { ServiceRepository } from "../repositories/service.repository.js"

export class ServiceService {
    constructor(private readonly serviceRepository: ServiceRepository) { }

    async findAll(): Promise<Service[]> {
        const services = await this.serviceRepository.findAll()

        return services.filter((service) => service.isActive)
    }

    async findById(id: string): Promise<Service | null> {
        return this.serviceRepository.findById(id)
    }

    async create(serviceData: ServiceProps): Promise<Service> {
        const existingService = await this.serviceRepository.findById(serviceData.id)

        if (existingService) {
            throw new Error("Service already exists")
        }

        const service = new Service(serviceData)

        await this.serviceRepository.save(service)

        return service
    }
}
