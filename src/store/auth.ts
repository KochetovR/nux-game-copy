import { defineStore } from 'pinia'
import api from '@/api/instance';
import type {User} from "@/types/user";


export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user') || 'null') as User | null,
        loading: false,
        error: null as string | null
    }),

    actions: {
        async login(username: string, phone: string) {
            this.loading = true
            this.error = null

            try {
                const { data: users } = await api.get('/users')

                const foundUser = users.find((u: any) => u.username === username && u.phone === phone)

                if (foundUser) {
                    this.user = foundUser
                    localStorage.setItem('user', JSON.stringify(foundUser))
                    return true
                } else {
                    this.error = 'login error'
                    return false
                }
            } catch (e) {
                this.error = 'Server error'
                return false
            } finally {
                this.loading = false
            }
        },

        logout() {
            this.user = null
            localStorage.removeItem('user')
        }
    }
})