import { mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

import type { Service } from "../domain/service.js"
import type { ServiceRepository } from "./service.repository.js"

import { servicesSchema } from "../schemas/service.schema.js"

export class JsonServiceRepository implements ServiceRepository {
    private readonly filePath = resolve(process.cwd(), "data/services.json")

    private async readServices(): Promise<Service[]> {
        try {
            const content = await readFile(this.filePath, "utf-8")
            const parsedData: unknown = JSON.parse(content)

            return servicesSchema.parse(parsedData)
        } catch (error) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "ENOENT"
            ) {
                await mkdir(resolve(process.cwd(), "data"), {
                    recursive: true
                })

                await writeFile(this.filePath, "[]", {
                    encoding: "utf-8",
                    flag: "wx"
                })

                return []
            }

            throw error
        }
    }

    async findAll(): Promise<Service[]> {
        return this.readServices()
    }

    async findById(id: string): Promise<Service | null> {
        const services = await this.readServices()

        return services.find((service) => service.id === id) ?? null
    }

    async save(service: Service): Promise<void> {
        const services = await this.readServices()

        services.push(service)

        await writeFile(
            this.filePath,
            JSON.stringify(services, null, 2),
            "utf-8"
        )
    }
}
