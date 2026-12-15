<script setup lang="ts">
import { onMounted, ref } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from "../stores/auth.store"
import { getParts } from "../services/part.api"
import type { Part } from "@/types/parts"

const router = useRouter()
const authStore = useAuthStore()

const parts = ref<Part[]>([])
const isLoading = ref(true)
const errorMessage = ref<string | null>(null)

async function loadParts(): Promise<void> {
    if (!authStore.token) {
        errorMessage.value = "Vous devez être connecté."
        isLoading.value = false
        return
    }

    try {
        parts.value = await getParts(authStore.token)
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de charger le stock."
    } finally {
        isLoading.value = false
    }
}

onMounted(loadParts)
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] p-6 md:p-10">
        <div class="mx-auto max-w-6xl">

            <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 class="font-heading text-4xl text-[#244C38]">
                        Gestion du stock
                    </h1>
                    <p class="mt-2 text-[#3D3329]">
                        Consultez les pièces disponibles dans l'atelier.
                    </p>
                </div>

                <button @click="router.push('/manager/parts/new')"
                    class="rounded-full cursor-pointer bg-[#244C38] px-6 py-3 font-semibold text-[#F7F3E9] transition hover:bg-[#193A2A]">
                    + Ajouter une pièce
                </button>
            </header>

            <div v-if="isLoading" class="mt-10 text-[#3D3329]">
                Chargement du stock...
            </div>

            <div v-else-if="errorMessage" class="mt-10 rounded-lg bg-red-100 p-4 text-red-700">
                {{ errorMessage }}
            </div>

            <div v-else-if="parts.length === 0" class="mt-10 rounded-lg bg-white p-6 text-[#3D3329]">
                Aucune pièce enregistrée dans le stock.
            </div>

            <section v-else class="mt-10 overflow-x-auto rounded-xl bg-white shadow-sm">
                <table class="w-full text-left">
                    <thead class="bg-[#244C38] text-[#F7F3E9]">
                        <tr>
                            <th class="p-4">Pièce</th>
                            <th class="p-4">Quantité</th>
                            <th class="p-4">Prix unitaire</th>
                            <th class="p-4">Seuil minimum</th>
                            <th class="p-4">État du stock</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="part in parts" :key="part.id" class="border-b border-[#E8E1D4] last:border-0">
                            <td class="p-4">
                                <p class="font-semibold text-[#244C38]">
                                    {{ part.name }}
                                </p>
                                <p class="mt-1 text-sm text-[#766B5E]">
                                    {{ part.description }}
                                </p>
                            </td>

                            <td class="p-4 text-[#3D3329]">
                                {{ part.quantity }}
                            </td>

                            <td class="p-4 text-[#3D3329]">
                                {{ part.unitPrice.toFixed(2) }} €
                            </td>

                            <td class="p-4 text-[#3D3329]">
                                {{ part.minimumStock }}
                            </td>

                            <td class="p-4">
                                <span v-if="part.quantity <= part.minimumStock"
                                    class="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                                    Stock faible
                                </span>

                                <span v-else
                                    class="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                                    Disponible
                                </span>
                                <button type="button" @click="router.push(`/manager/parts/${part.id}/edit`)"
                                    class="rounded-lg m-6 bg-[#244C38] px-3 py-2 text-sm text-white hover:bg-[#193A2A]">
                                    Modifier
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </section>

        </div>
    </main>
</template>
