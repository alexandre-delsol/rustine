
<template>
    <main class="min-h-screen bg-[#F7F3E9] px-6 py-10 md:px-10">
        <div class="mx-auto max-w-7xl">

            <!-- Header -->
            <header class="mb-12">
                <p class="mb-3 text-sm font-semibold uppercase tracking-widest text-[#9A7855]">
                    Administration Rustine
                </p>

                <h1 class="font-heading text-4xl font-bold text-[#244C38] md:text-5xl">
                    Espace responsable
                </h1>

                <p class="mt-4 max-w-2xl text-[#766B5E]">
                    Bienvenue dans votre espace de gestion.
                    Retrouvez ici les outils nécessaires au bon fonctionnement
                    de l'atelier.
                </p>
            </header>

            <!-- Main management -->
            <section>
                <div class="mb-6">
                    <h2 class="font-heading text-2xl font-bold text-[#244C38]">
                        Gestion de l'atelier
                    </h2>

                    <p class="mt-2 text-sm text-[#766B5E]">
                        Accédez aux différentes fonctionnalités de votre atelier.
                    </p>
                </div>

                <div class="grid gap-6 md:grid-cols-2">

                    <!-- Appointments -->
                    <article class="rounded-2xl border border-[#E5DDCE] bg-white p-6 shadow-sm">
                        <div class="mb-5 flex items-center justify-between">
                            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFE8] text-2xl">
                                📅
                            </div>

                            <span class="rounded-full bg-[#F2EBDD] px-3 py-1 text-xs font-semibold text-[#8A6B43]">
                                À développer
                            </span>
                        </div>

                        <h3 class="font-heading text-xl font-bold text-[#244C38]">
                            Rendez-vous
                        </h3>

                        <p class="mt-3 min-h-12 text-sm leading-6 text-[#766B5E]">
                            Consultez les réservations, gérez les disponibilités
                            et organisez le planning de l'atelier.
                        </p>

                        <ul class="mt-5 space-y-2 text-sm text-[#3D3329]">
                            <li>• Consultation des réservations</li>
                            <li>• Gestion des créneaux disponibles</li>
                            <li>• Organisation du planning</li>
                        </ul>
                    </article>

                    <!-- Repairs -->
                    <article class="rounded-2xl border border-[#E5DDCE] bg-white p-6 shadow-sm">
                        <div class="mb-5 flex items-center justify-between">
                            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFE8] text-2xl">
                                🔧
                            </div>

                            <span class="rounded-full bg-[#F2EBDD] px-3 py-1 text-xs font-semibold text-[#8A6B43]">
                                À développer
                            </span>
                        </div>

                        <h3 class="font-heading text-xl font-bold text-[#244C38]">
                            Suivi des réparations
                        </h3>

                        <p class="mt-3 min-h-12 text-sm leading-6 text-[#766B5E]">
                            Suivez chaque intervention, du diagnostic initial
                            jusqu'à la restitution du vélo.
                        </p>

                        <ul class="mt-5 space-y-2 text-sm text-[#3D3329]">
                            <li>• Gestion des diagnostics</li>
                            <li>• Création et suivi des devis</li>
                            <li>• Suivi de l'avancement des réparations</li>
                        </ul>
                    </article>

                    <!-- Stock -->
                    <article class="rounded-2xl border-2 border-[#244C38] bg-white p-6 shadow-sm">
                        <div class="mb-5 flex items-center justify-between">
                            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFE8] text-2xl">
                                📦
                            </div>

                            <span class="rounded-full bg-[#E4EFE5] px-3 py-1 text-xs font-semibold text-[#244C38]">
                                Disponible
                            </span>
                        </div>

                        <h3 class="font-heading text-xl font-bold text-[#244C38]">
                            Gestion du stock
                        </h3>

                        <p class="mt-3 min-h-12 text-sm leading-6 text-[#766B5E]">
                            Gérez les pièces détachées nécessaires aux
                            réparations et surveillez les niveaux de stock.
                        </p>

                        <ul class="mt-5 space-y-2 text-sm text-[#3D3329]">
                            <li>• Consultation des pièces</li>
                            <li>• Ajout de nouvelles pièces</li>
                            <li>• Identification des stocks faibles</li>
                        </ul>

                        <div class="mt-6 flex flex-wrap gap-3">
                            <RouterLink
                                to="/manager/parts"
                                class="rounded-full bg-[#244C38] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#193A2A]"
                            >
                                Consulter le stock
                            </RouterLink>

                            <RouterLink
                                to="/manager/parts/new"
                                class="rounded-full border border-[#244C38] px-5 py-3 text-sm font-semibold text-[#244C38] transition hover:bg-[#E8EFE8]"
                            >
                                Ajouter une pièce
                            </RouterLink>
                        </div>
                    </article>

                    <!-- Mechanics -->
                    <article class="rounded-2xl border border-[#E5DDCE] bg-white p-6 shadow-sm">
                        <div class="mb-5 flex items-center justify-between">
                            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFE8] text-2xl">
                                👥
                            </div>

                            <span class="rounded-full bg-[#F2EBDD] px-3 py-1 text-xs font-semibold text-[#8A6B43]">
                                À développer
                            </span>
                        </div>

                        <h3 class="font-heading text-xl font-bold text-[#244C38]">
                            Équipe et mécaniciens
                        </h3>

                        <p class="mt-3 min-h-12 text-sm leading-6 text-[#766B5E]">
                            Consultez les membres de l'équipe et organisez
                            la répartition des interventions.
                        </p>

                        <ul class="mt-5 space-y-2 text-sm text-[#3D3329]">
                            <li>• Consultation des mécaniciens</li>
                            <li>• Affectation des réparations</li>
                            <li>• Organisation des postes de travail</li>
                        </ul>
                    </article>

                </div>
            </section>

            <!-- Future features -->
            <section class="mt-12 rounded-2xl border border-[#E5DDCE] bg-[#EFE9DC] p-6 md:p-8">
                <div class="flex items-start gap-4">
                    <div class="text-3xl">🚀</div>

                    <div>
                        <h2 class="font-heading text-2xl font-bold text-[#244C38]">
                            Prochainement sur Rustine
                        </h2>

                        <p class="mt-2 text-sm leading-6 text-[#766B5E]">
                            De nouvelles fonctionnalités viendront enrichir
                            votre espace responsable au fur et à mesure du
                            développement de l'application.
                        </p>

                        <div class="mt-6 grid gap-4 sm:grid-cols-2">
                            <div class="rounded-xl bg-white/70 p-4">
                                <h3 class="font-semibold text-[#244C38]">
                                    Tableau de bord statistique
                                </h3>
                                <p class="mt-1 text-sm text-[#766B5E]">
                                    Activité de l'atelier, réparations réalisées
                                    et suivi des prestations.
                                </p>
                            </div>

                            <div class="rounded-xl bg-white/70 p-4">
                                <h3 class="font-semibold text-[#244C38]">
                                    Gestion des utilisateurs
                                </h3>
                                <p class="mt-1 text-sm text-[#766B5E]">
                                    Consultation et administration des comptes
                                    clients et mécaniciens.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <footer class="mt-12 border-t border-[#E5DDCE] pt-6 text-center text-sm text-[#766B5E]">
                Rustine · Gestion de l'atelier
            </footer>

        </div>
    </main>
</template>
