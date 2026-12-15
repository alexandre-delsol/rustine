
<script setup lang="ts">
import { onMounted, ref } from "vue"
import { getRepairServices } from "../services/repair-service.api"
import type { RepairService } from "../types/repair-service"

const services = ref<RepairService[]>([])
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)

onMounted(async () => {
    try {
        services.value = await getRepairServices()
    } catch {
        errorMessage.value = "Impossible de charger les prestations."
    } finally {
        isLoading.value = false
    }
})
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] px-6 py-12">
        <section class="mx-auto max-w-6xl">
            <header class="mb-10">
                <p class="mb-2 text-sm font-semibold uppercase tracking-widest text-[#C46B42]">
                    Nos prestations
                </p>

                <h1 class="font-heading text-4xl text-[#244C38]">
                    Prenez soin de votre vélo
                </h1>

                <p class="mt-3 max-w-2xl text-[#3D3329]">
                    Découvrez nos services de réparation et d'entretien proposés par nos mécaniciens bénévoles.
                </p>
            </header>

            <p v-if="isLoading" class="text-[#3D3329]">
                Chargement des prestations...
            </p>

            <p v-else-if="errorMessage" class="text-red-700">
                {{ errorMessage }}
            </p>

            <p v-else-if="services.length === 0" class="text-[#3D3329]">
                Aucune prestation disponible pour le moment.
            </p>

            <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <article
                    v-for="service in services"
                    :key="service.id"
                    class="rounded-2xl border border-[#E5DDCE] bg-white p-6 shadow-sm"
                >
                    <h2 class="font-heading text-xl text-[#244C38]">
                        {{ service.name }}
                    </h2>

                    <p class="mt-3 min-h-12 text-sm leading-relaxed text-[#3D3329]">
                        {{ service.description }}
                    </p>

                    <div class="mt-6 flex items-center justify-between border-t border-[#E5DDCE] pt-4">
                        <span class="text-sm text-[#3D3329]">
                            {{ service.duration }} min
                        </span>

                        <span class="font-semibold text-[#C46B42]">
                            {{ service.price }} €
                        </span>
                    </div>
                </article>
            </div>
        </section>
    </main>
</template>
