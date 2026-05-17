import { createRouter, createWebHistory } from 'vue-router'
import {useAuthStore} from "@/store/auth.ts";
import LoginView from "@/views/LoginView.vue";
import TodoView from "@/views/TodoView.vue";

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            name: 'login',
            component: LoginView,
            beforeEnter: (to, from, next) => {
                const auth = useAuthStore()
                auth.user ? next('/todos') : next()
            }
        },
        {
            path: '/todos',
            name: 'todos',
            component: TodoView,
            beforeEnter: (to, from, next) => {
                const auth = useAuthStore()
                auth.user ? next() : next('/')
            },
        }
    ]
})