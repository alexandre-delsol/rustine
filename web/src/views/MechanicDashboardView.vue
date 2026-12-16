<script setup lang="ts">
import { onMounted, ref } from "vue"
import {
    getMyAppointments,
    updateRepairStatus,
    returnBike,
    addDiagnosis
} from "../services/appointment.api"
import { getRepairServices } from "../services/repair-service.api"
import { createQuote, getMyMechanicQuotes } from "../services/quote.api"
import { useAuthStore } from "../stores/auth.store"
import type { Appointment } from "../types/appointment"
import type { RepairService } from "../types/repair-service"
import type { Quote } from "../types/quote"

const authStore = useAuthStore()

const appointments = ref<Appointment[]>([])
const services = ref<RepairService[]>([])
const quotes = ref<Quote[]>([])
const isLoading = ref(true)
const errorMessage = ref("")
const successMessage = ref("")
const updatingAppointmentId = ref<string | null>(null)

const diagnosisInputs = ref<Record<string, string>>({})
const quoteDescriptionInputs = ref<Record<string, string>>({})
const quoteAmountInputs = ref<Record<string, string>>({})
const existingQuoteAppointmentIds = ref<Set<string>>(new Set())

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

function getQuoteStatusLabel(status: Quote["status"]): string {
    const labels: Record<Quote["status"], string> = {
        PENDING: "En attente du client",
        ACCEPTED: "Devis accepté",
        REFUSED: "Devis refusé"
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

async function handleDiagnosisSubmit(appointmentId: string): Promise<void> {
    try {
        const token = authStore.token

        if (!token) {
            throw new Error("Authentification requise")
        }

        const diagnosis = diagnosisInputs.value[appointmentId]?.trim()

        if (!diagnosis) {
            throw new Error("Le diagnostic est obligatoire.")
        }

        updatingAppointmentId.value = appointmentId
        errorMessage.value = ""
        successMessage.value = ""

        const updatedAppointment = await addDiagnosis(
            appointmentId,
            diagnosis,
            token
        )

        appointments.value = appointments.value.map(appointment =>
            appointment.id === appointmentId
                ? { ...appointment, ...updatedAppointment }
                : appointment
        )

        successMessage.value = "Diagnostic enregistré."
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible d'enregistrer le diagnostic."
    } finally {
        updatingAppointmentId.value = null
    }
}

async function handleQuoteSubmit(appointmentId: string): Promise<void> {
    try {
        const token = authStore.token

        if (!token) {
            throw new Error("Authentification requise")
        }

        const description = quoteDescriptionInputs.value[appointmentId]?.trim()
        const amount = Number(quoteAmountInputs.value[appointmentId])

        if (!description) {
            throw new Error("La description du devis est obligatoire.")
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Le montant doit être supérieur à zéro.")
        }

        updatingAppointmentId.value = appointmentId
        errorMessage.value = ""
        successMessage.value = ""

        await createQuote(
            appointmentId,
            description,
            amount,
            token
        )

        existingQuoteAppointmentIds.value.add(appointmentId)

        successMessage.value = "Devis créé avec succès."

    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de créer le devis."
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

        const [appointmentData, serviceData, quoteData] = await Promise.all([
            getMyAppointments(token),
            getRepairServices(),
            getMyMechanicQuotes(token)
        ])

        appointments.value = appointmentData
        services.value = serviceData
        quotes.value = quoteData

        existingQuoteAppointmentIds.value = new Set(
            quoteData.map(quote => quote.appointmentId)
        )

        diagnosisInputs.value = Object.fromEntries(
            appointmentData.map(appointment => [
                appointment.id,
                appointment.diagnosis ?? ""
            ])
        )

        quoteDescriptionInputs.value = Object.fromEntries(
            appointmentData.map(appointment => [appointment.id, ""])
        )

        quoteAmountInputs.value = Object.fromEntries(
            appointmentData.map(appointment => [appointment.id, ""])
        )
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

        <!-- Quote tracking -->
        <section v-if="!isLoading && !errorMessage" class="mt-8">
            <h2 class="font-heading text-2xl text-[#244C38]">
                Suivi des devis
            </h2>

            <p v-if="quotes.length === 0" class="mt-4 text-[#3D3329]">
                Aucun devis créé pour le moment.
            </p>

            <div v-else class="mt-4 grid gap-4 md:grid-cols-2">
                <article v-for="quote in quotes" :key="quote.id"
                    class="rounded-xl bg-white p-5 shadow-sm">

                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <h3 class="font-semibold text-[#244C38]">
                            Devis
                        </h3>

                        <span
                            class="rounded-full px-3 py-1 text-sm font-medium"
                            :class="{
                                'bg-yellow-100 text-yellow-800': quote.status === 'PENDING',
                                'bg-green-100 text-green-800': quote.status === 'ACCEPTED',
                                'bg-red-100 text-red-800': quote.status === 'REFUSED'
                            }">
                            {{ getQuoteStatusLabel(quote.status) }}
                        </span>
                    </div>

                    <p class="mt-3 text-[#3D3329]">
                        {{ quote.description }}
                    </p>

                    <p class="mt-3 text-lg font-semibold text-[#244C38]">
                        {{ quote.amount.toFixed(2) }} €
                    </p>

                    <p class="mt-2 text-sm text-gray-500">
                        Créé le {{ formatDate(quote.createdAt) }}
                    </p>
                </article>
            </div>
        </section>

        <!-- Appointments -->
        <section v-if="!isLoading && !errorMessage" class="mt-10 space-y-4">
            <h2 class="font-heading text-2xl text-[#244C38]">
                Mes rendez-vous
            </h2>

            <p v-if="appointments.length === 0" class="text-[#3D3329]">
                Aucun rendez-vous ne vous est actuellement attribué.
            </p>

            <article v-for="appointment in appointments" :key="appointment.id"
                class="rounded-xl bg-white p-6 shadow-sm">

                <div class="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h3 class="text-xl font-semibold text-[#244C38]">
                            {{ getServiceName(appointment.serviceId) }}
                        </h3>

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

                <!-- Diagnosis -->
                <div class="mt-5 border-t border-gray-100 pt-4">
                    <h3 class="font-medium text-[#244C38]">
                        Diagnostic
                    </h3>

                    <textarea v-model="diagnosisInputs[appointment.id]"
                        placeholder="Décrivez les réparations nécessaires..."
                        rows="3"
                        maxlength="2000"
                        class="mt-2 w-full rounded-lg border border-gray-300 p-3 text-[#3D3329]" />

                    <p class="mt-2 text-sm text-gray-500">
                        {{ diagnosisInputs[appointment.id]?.length ?? 0 }}/2000 caractères
                    </p>

                    <button
                        :disabled="updatingAppointmentId === appointment.id"
                        class="mt-3 rounded-lg cursor-pointer bg-[#244C38] px-4 py-2 text-white disabled:opacity-50"
                        @click="handleDiagnosisSubmit(appointment.id)">
                        {{ appointment.diagnosis
                            ? "Modifier le diagnostic"
                            : "Enregistrer le diagnostic"
                        }}
                    </button>
                </div>

                <!-- Quote form -->
                <div v-if="appointment.diagnosis"
                    class="mt-5 border-t border-gray-100 pt-4">

                    <h3 class="font-medium text-[#244C38]">
                        Devis
                    </h3>

                    <p v-if="existingQuoteAppointmentIds.has(appointment.id)"
                        class="mt-3 font-medium text-green-700">
                        Un devis existe déjà pour ce rendez-vous.
                        Consultez son statut dans la section « Suivi des devis ».
                    </p>

                    <div v-else class="mt-3 space-y-3">
                        <div>
                            <label :for="`quote-description-${appointment.id}`"
                                class="block text-sm font-medium text-[#3D3329]">
                                Description du devis
                            </label>

                            <textarea
                                :id="`quote-description-${appointment.id}`"
                                v-model="quoteDescriptionInputs[appointment.id]"
                                rows="3"
                                maxlength="2000"
                                placeholder="Décrivez les travaux et pièces nécessaires..."
                                class="mt-1 w-full rounded-lg border border-gray-300 p-3 text-[#3D3329]" />
                        </div>

                        <div>
                            <label :for="`quote-amount-${appointment.id}`"
                                class="block text-sm font-medium text-[#3D3329]">
                                Montant du devis (€)
                            </label>

                            <input
                                :id="`quote-amount-${appointment.id}`"
                                v-model="quoteAmountInputs[appointment.id]"
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Ex : 45.50"
                                class="mt-1 w-full rounded-lg border border-gray-300 p-3 text-[#3D3329]" />
                        </div>

                        <button
                            :disabled="updatingAppointmentId === appointment.id"
                            class="rounded-lg cursor-pointer bg-[#C58B45] px-4 py-2 text-white disabled:opacity-50"
                            @click="handleQuoteSubmit(appointment.id)">
                            {{ updatingAppointmentId === appointment.id
                                ? "Création en cours..."
                                : "Créer le devis"
                            }}
                        </button>
                    </div>
                </div>

                <!-- Repair status and bike return -->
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
                            :disabled="updatingAppointmentId === appointment.id || !appointment.diagnosis"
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
                            <span v-if="!appointment.returnedAt"
                                class="font-medium text-green-700">
                                Réparation terminée
                            </span>

                            <button v-if="!appointment.returnedAt"
                                :disabled="updatingAppointmentId === appointment.id"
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
