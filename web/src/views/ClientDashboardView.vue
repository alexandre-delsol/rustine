
<script setup lang="ts">
import { onMounted, ref } from "vue"
import { useAuthStore } from "../stores/auth.store"
import { getMyQuotes, respondToQuote } from "../services/quote.api"
import type { Quote } from "../types/quote"

const authStore = useAuthStore()

const quotes = ref<Quote[]>([])
const isLoading = ref(true)
const errorMessage = ref("")
const successMessage = ref("")
const respondingQuoteId = ref<string | null>(null)

async function loadQuotes(): Promise<void> {
    if (!authStore.token) {
        errorMessage.value = "Vous devez être connecté."
        isLoading.value = false
        return
    }

    try {
        quotes.value = await getMyQuotes(authStore.token)
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Une erreur est survenue."
    } finally {
        isLoading.value = false
    }
}

async function handleQuoteResponse(
    quoteId: string,
    status: "ACCEPTED" | "REFUSED"
): Promise<void> {
    if (!authStore.token) {
        errorMessage.value = "Vous devez être connecté."
        return
    }

    respondingQuoteId.value = quoteId
    errorMessage.value = ""
    successMessage.value = ""

    try {
        const updatedQuote = await respondToQuote(
            quoteId,
            status,
            authStore.token
        )

        const index = quotes.value.findIndex(
            (quote) => quote.id === quoteId
        )

        if (index !== -1) {
            quotes.value[index] = updatedQuote
        }

        successMessage.value = status === "ACCEPTED"
            ? "Vous avez accepté le devis."
            : "Vous avez refusé le devis."
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de répondre au devis."
    } finally {
        respondingQuoteId.value = null
    }
}

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("fr-FR")
}

function getStatusLabel(status: Quote["status"]): string {
    switch (status) {
        case "PENDING":
            return "En attente"
        case "ACCEPTED":
            return "Accepté"
        case "REFUSED":
            return "Refusé"
    }
}

onMounted(loadQuotes)
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] p-6 md:p-10">
        <h1 class="font-heading text-4xl text-[#244C38]">
            Espace client
        </h1>

        <p class="mt-4 text-[#3D3329]">
            Bienvenue dans votre espace Rustine.
        </p>

        <section class="mt-10">
            <h2 class="font-heading text-2xl text-[#244C38]">
                Mes devis
            </h2>

            <p v-if="isLoading" class="mt-4 text-[#3D3329]">
                Chargement des devis...
            </p>

            <p v-if="errorMessage" class="mt-4 text-red-700">
                {{ errorMessage }}
            </p>

            <p v-if="successMessage" class="mt-4 text-green-700">
                {{ successMessage }}
            </p>

            <p v-if="!isLoading && !errorMessage && quotes.length === 0" class="mt-4 text-[#3D3329]">
                Vous n'avez pas encore de devis.
            </p>

            <div v-if="!isLoading && quotes.length > 0" class="mt-6 grid gap-4">
                <article
                    v-for="quote in quotes"
                    :key="quote.id"
                    class="rounded-xl bg-white p-6 shadow-sm"
                >
                    <div class="flex flex-wrap items-start justify-between gap-4">
                        <h3 class="font-semibold text-lg text-[#244C38]">
                            Devis de réparation
                        </h3>

                        <span
                            class="rounded-full px-3 py-1 text-sm"
                            :class="{
                                'bg-amber-100 text-amber-800': quote.status === 'PENDING',
                                'bg-green-100 text-green-800': quote.status === 'ACCEPTED',
                                'bg-red-100 text-red-800': quote.status === 'REFUSED'
                            }"
                        >
                            {{ getStatusLabel(quote.status) }}
                        </span>
                    </div>

                    <p class="mt-4 text-[#3D3329]">
                        {{ quote.description }}
                    </p>

                    <p class="mt-4 text-xl font-bold text-[#244C38]">
                        {{ quote.amount.toFixed(2) }} €
                    </p>

                    <p class="mt-2 text-sm text-gray-500">
                        Créé le {{ formatDate(quote.createdAt) }}
                    </p>

                    <div
                        v-if="quote.status === 'PENDING'"
                        class="mt-6 flex flex-wrap gap-3"
                    >
                        <button
                            type="button"
                            :disabled="respondingQuoteId === quote.id"
                            class="rounded-lg bg-[#244C38] px-5 py-2 text-white hover:bg-[#193728] disabled:opacity-50"
                            @click="handleQuoteResponse(quote.id, 'ACCEPTED')"
                        >
                            {{ respondingQuoteId === quote.id ? "Traitement..." : "Accepter" }}
                        </button>

                        <button
                            type="button"
                            :disabled="respondingQuoteId === quote.id"
                            class="rounded-lg bg-red-700 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50"
                            @click="handleQuoteResponse(quote.id, 'REFUSED')"
                        >
                            Refuser
                        </button>
                    </div>
                </article>
            </div>
        </section>
    </main>
</template>
