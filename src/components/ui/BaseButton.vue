<template>
  <button
      :type="type"
      class="base-button"
      :disabled="disabled || loading"
      @click="$emit('click')"
  >
    <template v-if="loading">
      Loading...
    </template>
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
interface Props {
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
}

withDefaults(defineProps<Props>(), {
  type: 'button',
  disabled: false,
  loading: false
});

defineEmits(['click']);
</script>

<style scoped lang="scss">
.base-button {
  width: 100%;
  padding: 10px;
  background-color: $success-color;
  color: $white;
  outline: none;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: 600;
  transition: opacity $transition-speed ease-in-out;

  &:hover {
    @media (hover: hover) {
      opacity: 0.8;
    }
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}
</style>