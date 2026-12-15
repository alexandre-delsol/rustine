<script setup lang="ts">
import { onMounted, ref } from "vue"
import { useAuthStore } from "../stores/auth.store"
import { getAppointments } from "../services/appointment.api"
import { getRepairServices } from "../services/repair-service.api"
import type { Appointment } from "../types/appointment"
import type { RepairService } from "../types/repair-service"

const authStore = useAuthStore()

const appointments = ref<Appointment[]>([])
const services = ref<RepairService[]>([])
const isLoading = ref(true)
const errorMessage = ref("")

function getServiceName(serviceId: string): string {
    return services.value.find(service => service.id === serviceId)?.name
        ?? serviceId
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
        if (!authStore.token) {
            throw new Error("Authentification requise.")
        }

        const [appointmentData, serviceData] = await Promise.all([
            getAppointments(authStore.token),
            getRepairServices()
        ])

        appointments.value = appointmentData
        services.value = serviceData
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de charger les rendez-vous."
    } finally {
        isLoading.value = false
    }
})
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] px-6 py-10">
        <div class="mx-auto max-w-6xl">
            <h1 class="font-heading text-3xl text-[#244C38]">
                Gestion des rendez-vous
            </h1>

            <p class="mt-2 text-[#766B5E]">
                Consultez les réservations enregistrées dans l'atelier.
            </p>

            <p v-if="isLoading" class="mt-8 text-[#766B5E]">
                Chargement des rendez-vous...
            </p>

            <p v-else-if="errorMessage" class="mt-8 text-red-700">
                {{ errorMessage }}
            </p>

            <div
                v-else-if="appointments.length === 0"
                class="mt-8 rounded-xl bg-white p-8 text-center text-[#766B5E]"
            >
                Aucun rendez-vous pour le moment.
            </div>

            <div v-else class="mt-8 space-y-4">
                <article
                    v-for="appointment in appointments"
                    :key="appointment.id"
                    class="rounded-xl border border-[#E5DDCE] bg-white p-6 shadow-sm"
                >
                    <div class="flex flex-col justify-between gap-4 sm:flex-row">
                        <div>
                            <h2 class="text-lg font-semibold text-[#244C38]">
                                {{ getServiceName(appointment.serviceId) }}
                            </h2>

                            <p class="mt-2 text-sm text-[#766B5E]">
                                Client : {{ appointment.clientEmail }}
                            </p>

                            <p class="mt-1 text-sm text-[#766B5E]">
                                Date : {{ formatDate(appointment.startAt) }}
                            </p>

                            <p class="mt-1 text-sm text-[#766B5E]">
                                Durée : {{ formatDate(appointment.startAt) }}
                                – {{ new Date(appointment.endAt).toLocaleTimeString("fr-FR", {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                }) }}
                            </p>
                        </div>

                        <span
                            class="h-fit w-fit rounded-full bg-[#E5DDCE] px-4 py-2 text-sm font-medium text-[#244C38]"
                        >
                            {{ getStatusLabel(appointment.status) }}
                        </span>
                    </div>
                </article>
            </div>
        </div>
    </main>
</template>
