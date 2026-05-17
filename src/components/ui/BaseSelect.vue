<template>
  <div class="base-select">
    <select v-model="model" class="base-select__field">
      <option v-if="placeholder" value="null" disabled selected>
        {{ placeholder }}
      </option>

      <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
const model = defineModel<number | string | null>();

interface Option {
  label: string;
  value: string | number;
}

interface Props {
  options: Option[];
  placeholder?: string;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
.base-select {
  position: relative;
  width: 100%;
  min-width: 130px;

  &__field {
    width: 100%;
    padding: 10px 15px;
    background-color: $white;
    border: 1px solid $light-gray;
    border-radius: 4px;
    appearance: none;
    cursor: pointer;
    font-family: inherit;
    color: $text-color;
    transition: border-color $transition-speed;

    &:focus {
      outline: none;
      border-color: $primary-color;
    }
  }

  &::after {
    content: "▼";
    font-size: 10px;
    position: absolute;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: $bg-color;
  }
}
</style>