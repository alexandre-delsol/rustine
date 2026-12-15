
<script setup lang="ts">
import { onMounted, reactive, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useAuthStore } from "../stores/auth.store"
import { getParts, updatePart } from "../services/part.api"
import type { CreatePartInput } from "../types/create-part-input"

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const partId = String(route.params.id)

const form = reactive<CreatePartInput>({
    name: "",
    description: "",
    quantity: 0,
    unitPrice: 0,
    minimumStock: 0
})

const isLoading = ref(true)
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)

async function loadPart(): Promise<void> {
    if (!authStore.token) {
        errorMessage.value = "Vous devez être connecté."
        isLoading.value = false
        return
    }

    try {
        const parts = await getParts(authStore.token)
        const part = parts.find((item) => item.id === partId)

        if (!part) {
            errorMessage.value = "Pièce introuvable."
            return
        }

        form.name = part.name
        form.description = part.description
        form.quantity = part.quantity
        form.unitPrice = part.unitPrice
        form.minimumStock = part.minimumStock
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Impossible de charger la pièce."
    } finally {
        isLoading.value = false
    }
}

async function handleSubmit(): Promise<void> {
    errorMessage.value = null
    successMessage.value = null

    if (!authStore.token) {
        errorMessage.value = "Vous devez être connecté."
        return
    }

    isSubmitting.value = true

    try {
        await updatePart(partId, { ...form }, authStore.token)
        successMessage.value = "La pièce a été modifiée."

        await router.push("/manager/parts")
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Une erreur est survenue."
    } finally {
        isSubmitting.value = false
    }
}

onMounted(loadPart)
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] p-6 md:p-10">
        <div class="mx-auto max-w-3xl">
            <h1 class="font-heading text-4xl text-[#244C38]">
                Modifier une pièce
            </h1>

            <p class="mt-3 text-[#766B5E]">
                Modifiez les informations et les quantités du stock.
            </p>

            <div v-if="isLoading" class="mt-8 text-[#3D3329]">
                Chargement de la pièce...
            </div>

            <div
                v-else
                class="mt-8 rounded-xl border border-[#E5DDCE] bg-white p-6 shadow-sm"
            >
                <form @submit.prevent="handleSubmit" class="space-y-5">
                    <div>
                        <label for="name" class="mb-2 block font-medium text-[#3D3329]">
                            Nom de la pièce
                        </label>
                        <input
                            id="name"
                            v-model="form.name"
                            type="text"
                            required
                            maxlength="100"
                            class="w-full rounded-lg border border-[#E5DDCE] p-3"
                        />
                    </div>

                    <div>
                        <label for="description" class="mb-2 block font-medium text-[#3D3329]">
                            Description
                        </label>
                        <textarea
                            id="description"
                            v-model="form.description"
                            required
                            maxlength="500"
                            rows="3"
                            class="w-full rounded-lg border border-[#E5DDCE] p-3"
                        ></textarea>
                    </div>

                    <div class="grid gap-5 md:grid-cols-2">
                        <div>
                            <label for="quantity" class="mb-2 block font-medium text-[#3D3329]">
                                Quantité disponible
                            </label>
                            <input
                                id="quantity"
                                v-model.number="form.quantity"
                                type="number"
                                min="0"
                                step="1"
                                required
                                class="w-full rounded-lg border border-[#E5DDCE] p-3"
                            />
                        </div>

                        <div>
                            <label for="minimumStock" class="mb-2 block font-medium text-[#3D3329]">
                                Seuil de stock minimum
                            </label>
                            <input
                                id="minimumStock"
                                v-model.number="form.minimumStock"
                                type="number"
                                min="0"
                                step="1"
                                required
                                class="w-full rounded-lg border border-[#E5DDCE] p-3"
                            />
                        </div>

                        <div>
                            <label for="unitPrice" class="mb-2 block font-medium text-[#3D3329]">
                                Prix unitaire (€)
                            </label>
                            <input
                                id="unitPrice"
                                v-model.number="form.unitPrice"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                class="w-full rounded-lg border border-[#E5DDCE] p-3"
                            />
                        </div>
                    </div>

                    <p v-if="errorMessage" class="text-red-600">
                        {{ errorMessage }}
                    </p>

                    <p v-if="successMessage" class="text-green-700">
                        {{ successMessage }}
                    </p>

                    <div class="flex flex-wrap gap-3 pt-4">
                        <button
                            type="submit"
                            :disabled="isSubmitting"
                            class="rounded-lg bg-[#244C38] px-6 py-3 font-medium text-white hover:bg-[#193A2A] disabled:opacity-50"
                        >
                            {{ isSubmitting ? "Enregistrement..." : "Enregistrer les modifications" }}
                        </button>

                        <button
                            type="button"
                            @click="router.push('/manager/parts')"
                            class="rounded-lg border border-[#E5DDCE] px-6 py-3 text-[#3D3329] hover:bg-[#F7F3E9]"
                        >
                            Annuler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </main>
</template>
