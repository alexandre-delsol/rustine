<script setup lang="ts">
import { onMounted, ref } from "vue"
import { getMyAppointments } from "../services/appointment.api"
import { getRepairServices } from "../services/repair-service.api"
import { useAuthStore } from "../stores/auth.store"
import type { Appointment } from "../types/appointment"
import type { RepairService } from "../types/repair-service"

const authStore = useAuthStore()

const appointments = ref<Appointment[]>([])
const services = ref<RepairService[]>([])
const isLoading = ref(true)
const errorMessage = ref("")

function getServiceName(serviceId: string): string {
    return services.value.find(service => service.id === serviceId)?.name
        ?? "Prestation inconnue"
}

function formatDate(date: string): string {
    return new Date(date).toLocaleString("fr-FR", {
        dateStyle: "long",
        timeStyle: "short"
    })
}

function getStatusLabel(status: Appointment["status"]): string {
    const labels: Record<Appointment["status"], string> = {
        PENDING: "En attente",
        CONFIRMED: "Confirmé",
        CANCELLED: "Annulé",
        COMPLETED: "Terminé"
    }

    return labels[status]
}

onMounted(async () => {
    try {
        const token = authStore.token

        if (!token) {
            throw new Error("Authentification requise")
        }

        const [appointmentData, serviceData] = await Promise.all([
            getMyAppointments(token),
            getRepairServices()
        ])

        appointments.value = appointmentData
        services.value = serviceData
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de charger les rendez-vous"
    } finally {
        isLoading.value = false
    }
})
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] p-6 md:p-10">
        <h1 class="font-heading text-4xl text-[#244C38]">
            Espace mécanicien
        </h1>

        <p class="mt-3 text-[#3D3329]">
            Retrouvez les réparations qui vous sont attribuées.
        </p>

        <p v-if="isLoading" class="mt-8 text-[#3D3329]">
            Chargement des rendez-vous...
        </p>

        <p v-else-if="errorMessage" class="mt-8 text-red-700">
            {{ errorMessage }}
        </p>

        <section v-else class="mt-8 space-y-4">
            <p v-if="appointments.length === 0" class="text-[#3D3329]">
                Aucun rendez-vous ne vous est actuellement attribué.
            </p>

            <article
                v-for="appointment in appointments"
                :key="appointment.id"
                class="rounded-xl bg-white p-6 shadow-sm"
            >
                <div class="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 class="text-xl font-semibold text-[#244C38]">
                            {{ getServiceName(appointment.serviceId) }}
                        </h2>

                        <p class="mt-2 text-[#3D3329]">
                            Client : {{ appointment.clientEmail }}
                        </p>

                        <p class="mt-1 text-[#3D3329]">
                            Date : {{ formatDate(appointment.startAt) }}
                        </p>
                    </div>

                    <span class="rounded-full bg-[#E8EFE8] px-3 py-1 text-sm text-[#244C38]">
                        {{ getStatusLabel(appointment.status) }}
                    </span>
                </div>
            </article>
        </section>
    </main>
</template>
