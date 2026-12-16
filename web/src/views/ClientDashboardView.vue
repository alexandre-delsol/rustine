<script setup lang="ts">
import { onMounted, ref } from "vue"
import { useAuthStore } from "../stores/auth.store"
import { getMyQuotes } from "../services/quote.api"
import type { Quote } from "../types/quote"

const authStore = useAuthStore()

const quotes = ref<Quote[]>([])
const isLoading = ref(true)
const errorMessage = ref("")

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

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("fr-FR")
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

            <p v-else-if="errorMessage" class="mt-4 text-red-700">
                {{ errorMessage }}
            </p>

            <p v-else-if="quotes.length === 0" class="mt-4 text-[#3D3329]">
                Vous n'avez pas encore de devis.
            </p>

            <div v-else class="mt-6 grid gap-4">
                <article
                    v-for="quote in quotes"
                    :key="quote.id"
                    class="rounded-xl bg-white p-6 shadow-sm"
                >
                    <div class="flex flex-wrap items-start justify-between gap-4">
                        <h3 class="font-semibold text-lg text-[#244C38]">
                            Devis de réparation
                        </h3>

                        <span class="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800">
                            {{ quote.status === "PENDING" ? "En attente" : quote.status }}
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
                </article>
            </div>
        </section>
    </main>
</template>