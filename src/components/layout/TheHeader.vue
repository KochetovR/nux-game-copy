<script setup lang="ts">
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = () => {
  authStore.logout();
  router.push('/');
};
</script>

<template>
  <header class="header">
    <div class="header__container">
      <div class="header__logo">Todo App</div>

      <div v-if="authStore.user" class="header__user-info">
        <span class="header__username">{{ authStore.user.name }}</span>
        <button class="header__logout" @click="handleLogout">Logout</button>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.header {
  height: 60px;
  background-color: $header-footer-bg;

  &__container {
    max-width: 1200px;
    height: 100%;
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__logo {
    font-weight: bold;
    font-size: 18px;
    color: $white;
  }

  &__user-info {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  &__username {
    font-size: 16px;
    color: $white;
  }

  &__logout {
    background: transparent;
    border: 1px solid $error-color;
    color: $error-color;
    padding: 6px 12px;
    border-radius: 4px;
    outline: none;
    cursor: pointer;
    transition: all $transition-speed;

    &:hover {
      @media (hover: hover) {
        color: $white;
        background: $error-color;
      }
    }
  }
}
</style>