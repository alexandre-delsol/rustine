import { createRouter, createWebHistory } from "vue-router"
import HomeView from "../views/HomeView.vue"
import RegisterView from "../views/RegisterView.vue"
import LoginView from "../views/LoginView.vue"
import ClientDashboardView from "../views/ClientDashboardView.vue"
import MechanicDashboardView from "../views/MechanicDashboardView.vue"
import ManagerDashboardView from "../views/ManagerDashboardView.vue"
import { useAuthStore } from "../stores/auth.store"
import ServiceCatalogView from "../views/ServiceCatalogView.vue"
import AddPartView from "../views/AddPartView.vue"
import PartsStockView from "../views/PartsStockView.vue"
import EditPartView from "../views/EditPartView.vue"
import ManagerAppointmentsView from "../views/ManagerAppointmentsView.vue"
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
  },
  {
    path: "/manager/parts/new",
    name: "add-part",
    component: AddPartView,
    meta: {
      requiresAuth: true,
      roles: ["MANAGER"]
    },
  },
  {
    path: "/manager/parts",
    name: "parts-stock",
    component: PartsStockView,
    meta: {
      requiresAuth: true,
      roles: ["MANAGER"]
    }
  },
  {
    path: "/manager/parts/:id/edit",
    name: "edit-part",
    component: EditPartView,
    meta: {
      requiresAuth: true,
      roles: ["MANAGER"]
    }
  },
  {
    path: "/manager/appointments",
    name: "manager-appointments",
    component: ManagerAppointmentsView,
    meta: {
      requiresAuth: true,
      role: "MANAGER"
    }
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

  const requiredRole = to.meta.role as string | undefined
  const requiredRoles = to.meta.roles as string[] | undefined

  if (requiredRole && authStore.user?.role !== requiredRole) {
    return { name: "home" }
  }

  if (
    requiredRoles &&
    !requiredRoles.includes(authStore.user?.role ?? "")
  ) {
    return { name: "home" }
  }
})

export default router
