<script setup lang="ts">
import { onMounted, ref } from "vue"
import { getMyAppointments, updateRepairStatus, returnBike } from "../services/appointment.api"
import { getRepairServices } from "../services/repair-service.api"
import { useAuthStore } from "../stores/auth.store"
import type { Appointment } from "../types/appointment"
import type { RepairService } from "../types/repair-service"

const authStore = useAuthStore()

const appointments = ref<Appointment[]>([])
const services = ref<RepairService[]>([])
const isLoading = ref(true)
const errorMessage = ref("")

const successMessage = ref("")
const updatingAppointmentId = ref<string | null>(null)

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

async function handleRepairStatusUpdate(
    appointmentId: string,
    repairStatus: "IN_PROGRESS" | "COMPLETED"
): Promise<void> {
    try {
        const token = authStore.token

        if (!token) {
            throw new Error("Authentification requise")
        }

        updatingAppointmentId.value = appointmentId
        errorMessage.value = ""
        successMessage.value = ""

        const updatedAppointment = await updateRepairStatus(
            appointmentId,
            repairStatus,
            token
        )

        appointments.value = appointments.value.map(appointment =>
            appointment.id === appointmentId
                ? { ...appointment, ...updatedAppointment }
                : appointment
        )

        successMessage.value = "Statut de réparation mis à jour."
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de mettre à jour le statut"
    } finally {
        updatingAppointmentId.value = null
    }
}


async function handleBikeReturn(appointmentId: string): Promise<void> {
    try {
        const token = authStore.token

        if (!token) {
            throw new Error("Authentification requise")
        }

        updatingAppointmentId.value = appointmentId
        errorMessage.value = ""
        successMessage.value = ""

        const updatedAppointment = await returnBike(
            appointmentId,
            token
        )

        appointments.value = appointments.value.map(appointment =>
            appointment.id === appointmentId
                ? { ...appointment, ...updatedAppointment }
                : appointment
        )

        successMessage.value = "Restitution du vélo enregistrée."
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible d'enregistrer la restitution du vélo."
    } finally {
        updatingAppointmentId.value = null
    }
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

        <p v-if="successMessage" class="mt-4 text-green-700">
            {{ successMessage }}
        </p>

        <section v-if="!isLoading && !errorMessage" class="mt-8 space-y-4">
            <p v-if="appointments.length === 0" class="text-[#3D3329]">
                Aucun rendez-vous ne vous est actuellement attribué.
            </p>

            <article v-for="appointment in appointments" :key="appointment.id"
                class="rounded-xl bg-white p-6 shadow-sm">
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
                        {{ appointment.repairStatus === "COMPLETED"
                            ? "Réparation terminée"
                            : appointment.repairStatus === "IN_PROGRESS"
                                ? "Réparation en cours"
                                : "En attente de réparation"
                        }}
                    </span>
                </div>
                <div class="mt-5 border-t border-gray-100 pt-4">
                    <p class="font-medium text-[#244C38]">
                        État de la réparation :
                        <span v-if="appointment.repairStatus === 'PENDING'">
                            En attente
                        </span>
                        <span v-else-if="appointment.repairStatus === 'IN_PROGRESS'">
                            En cours
                        </span>
                        <span v-else>
                            Terminée
                        </span>
                    </p>

                    <div class="mt-3 flex flex-col items-start gap-3">
                        <button v-if="appointment.repairStatus === 'PENDING'"
                            :disabled="updatingAppointmentId === appointment.id"
                            class="rounded-lg cursor-pointer bg-[#244C38] px-4 py-2 text-white disabled:opacity-50"
                            @click="handleRepairStatusUpdate(appointment.id, 'IN_PROGRESS')">
                            Commencer la réparation
                        </button>

                        <button v-if="appointment.repairStatus === 'IN_PROGRESS'"
                            :disabled="updatingAppointmentId === appointment.id"
                            class="rounded-lg cursor-pointer bg-[#244C38] px-4 py-2 text-white disabled:opacity-50"
                            @click="handleRepairStatusUpdate(appointment.id, 'COMPLETED')">
                            Terminer la réparation
                        </button>

                        <template v-if="appointment.repairStatus === 'COMPLETED'">

                            <span v-if="!appointment.returnedAt" class="font-medium text-green-700">
                                Réparation terminée
                            </span>
                            <button v-if="!appointment.returnedAt" :disabled="updatingAppointmentId === appointment.id"
                                class="rounded-lg cursor-pointer bg-[#C58B45] px-4 py-2 text-white disabled:opacity-50"
                                @click="handleBikeReturn(appointment.id)">
                                Restituer le vélo
                            </button>

                            <span v-else class="font-medium text-green-700">
                                Vélo restitué le {{ formatDate(appointment.returnedAt) }}
                            </span>
                        </template>

                    </div>
                </div>
            </article>
        </section>
    </main>
</template>
