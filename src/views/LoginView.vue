<script setup lang="ts">
import { reactive, computed } from 'vue';
import {useRouter} from 'vue-router';
import {useAuthStore} from "@/store/auth.ts";
import type {LoginForm} from "@/types";
import BaseInput from "@/components/ui/BaseInput.vue";
import BaseButton from "@/components/ui/BaseButton.vue";

const authStore = useAuthStore();
const router = useRouter();

const form = reactive<LoginForm>({
  username: '',
  phone: '',
})

const errors = reactive({
  username: '',
})

const validateUsername = () => {
  const regex = /^[a-zA-Zа-яА-ЯёЁ]*$/;

  if (!regex.test(form.username)) {
    errors.username = 'Only letters allowed'
  } else errors.username = ''
}

const handleLogin = async () => {
  if (!form.username || !form.phone) return;

  const success = await authStore.login(form.username, form.phone);
  if (success) await router.push('/todos');
}

const validatePhone = (): void => {
  const regex = /^[0-9+\-()x\s]*$/;

  if (!regex.test(form.phone || '')) {
    form.phone = (form.phone || '').replace(/[^0-9+\-()x\s]/g, '');
  }
};

const isFormValid = computed(() => {
  const hasData = form.username.trim() !== '' && form.phone !== null && form.phone.trim() !== '';

  const hasNoErrors = errors.username === '';

  return hasData && hasNoErrors && !authStore.loading;
})
</script>

<template>
  <div class="login-page">
    <form class="login-form" @submit.prevent="handleLogin">
      <div class="login-form__header">
        <h1 class="login-form__title">description</h1>
      </div>

      <div class="login-form__content">
        <p class="login-form__content-description">description</p>
        <BaseInput
          v-model="form.username"
          placeholder="Username"
          :error="errors.username"
          @input="validateUsername"
      />

        <BaseInput
            v-model="form.phone"
            class="phone-input"
            placeholder="Phone Number"
            inputmode="tel"
            @input="validatePhone"
        />

        <BaseButton
            type="submit"
            :disabled="!isFormValid"
            :loading="authStore.loading"
        >
          Register
        </BaseButton>

        <p class="error-summary" :class="{'show': authStore.error}">{{ authStore.error }}</p>
      </div>


    </form>
  </div>
</template>

<style scoped lang="scss">
.login-page {
  width: 100%;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-form {
  width: 100%;
  max-width: 447px;
  border-radius: 5px;
  background: #C3C3C3;
  overflow: hidden;

  &__header {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 51px;
    background: #A5A5A5;
  }

  &__title {
    font-size: 17px;
    line-height: 21px;
    font-weight: 400;
    letter-spacing: -0.425px;

    color: #5F5F5F;
  }

  &__content {
    position: relative;
    padding: 15px 25px 30px;
  }

  &__content-description {
    margin-bottom: 14px;

    font-size: 15px;
    line-height: 21px;
    letter-spacing: -0.375px;
    color: $text-dark;
  }
}

.phone-input {
  margin-top: 20px;
  margin-bottom: 25px;
}

.error-summary {
  position: absolute;
  bottom: 6px;
  left: 50%;
  transform: translateX(-50%);
  color: $error-color;
  text-align: center;
  opacity: 0;
  transition: opacity $transition-speed ease-in-out;

  &.show {
    opacity: 1;
  }
}
</style>