<template>
  <div class="base-input">
    <input
        v-model="model"
        :type="type"
        :placeholder="placeholder"
        :inputmode="inputMode"
        class="base-input__field"
    />
    <span class="base-input__error" :class="{ 'show': error }">
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
const model = defineModel<string | null>();

interface Props {
  type?: string;
  placeholder?: string;
  inputMode?: 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  error?: string;
}

withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: '',
  inputMode: 'text',
  error: ''
});
</script>

<style scoped lang="scss">
.base-input {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;

  &__field {
    height: 41px;
    padding: 10px;
    border-radius: 5px;
    border: none;
    outline: none;

    &::placeholder {
      font-weight: 400;
      font-size: 17px;
      line-height: 21px;
      letter-spacing: -0.425px;
      color: $text-dark;
    }
  }

  &__error {
    position: absolute;
    left: 10px;
    bottom: -16px;
    color: $error-color;
    font-size: 12px;
    margin-top: 4px;
    opacity: 0;
    transition: opacity $transition-speed;

    &.show {
      opacity: 1;
    }
  }
}
</style>