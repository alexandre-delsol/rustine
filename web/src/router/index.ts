
import { createRouter, createWebHistory } from "vue-router"
import HomeView from "../views/HomeView.vue"
import RegisterView from "../views/RegisterView.vue"
import LoginView from "../views/LoginView.vue"
import ClientDashboardView from "../views/ClientDashboardView.vue"
import MechanicDashboardView from "../views/MechanicDashboardView.vue"
import ManagerDashboardView from "../views/ManagerDashboardView.vue"
import { useAuthStore } from "../stores/auth.store"
import ServiceCatalogView from "../views/ServiceCatalogView.vue"
const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView
  },
  {
    path: "/register",
    name: "register",
    component: RegisterView
  },
  {
    path: "/login",
    name: "login",
    component: LoginView
  },
  {
    path: "/client/dashboard",
    name: "client-dashboard",
    component: ClientDashboardView,
    meta: { requiresAuth: true, role: "CLIENT" }
  },
  {
    path: "/mechanic/dashboard",
    name: "mechanic-dashboard",
    component: MechanicDashboardView,
    meta: { requiresAuth: true, role: "MECHANIC" }
  },
  {
    path: "/manager/dashboard",
    name: "manager-dashboard",
    component: ManagerDashboardView,
    meta: { requiresAuth: true, role: "MANAGER" }
  },
  {
    path: "/services",
    name: "service-catalog",
    component: ServiceCatalogView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: "login" }
  }

  if (to.meta.role && authStore.user?.role !== to.meta.role) {
    return { name: "home" }
  }
})

export default router
