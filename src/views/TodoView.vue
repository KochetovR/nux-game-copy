<script setup lang="ts">
import {ref, reactive, computed, onMounted, watch} from 'vue'
import api from '@/api/instance';
import type {Todo} from "@/types";
import BaseInput from "@/components/ui/BaseInput.vue";
import BaseSelect from "@/components/ui/BaseSelect.vue";
import BaseButton from "@/components/ui/BaseButton.vue";

const todos = ref<Todo[]>([])
const favorites = ref<number[]>(JSON.parse(localStorage.getItem('favorites') || '[]'))
const searchQuery = ref('')
const statusFilter = ref('all')
const userFilter = ref<string | number>('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)

const newTodo = reactive({
  userId: null as number | null,
  title: '',
})

onMounted(async() => {
  const { data } = await api.get('/todos')
  todos.value = data
})

const uniqueUserIds = computed(() => {
  return [...new Set(todos.value.map(t => t.userId))].sort((a, b) => a - b)
})

const statusOptions = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Completed', value: 'completed' },
  { label: 'Uncompleted', value: 'uncompleted' },
  { label: 'Favorites', value: 'favorites' }
];

const userOptions = computed(() => [
  { label: 'All Users', value: 'all' },
  ...uniqueUserIds.value.map(id => ({ label: `User ID: ${id}`, value: id }))
]);

const filterMap = {
  completed: (t: Todo) => t.completed,
  uncompleted: (t: Todo) => !t.completed,
  favorites: (t: Todo) => favorites.value.includes(t.id),
  all: () => true
}

const filteredTodos = computed(() => {
  return todos.value.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesUser = userFilter.value === 'all' || t.userId === +userFilter.value

    const matchesStatus = filterMap[statusFilter.value as keyof typeof filterMap](t)

    return matchesSearch && matchesUser && matchesStatus
  })
})

const createUserOptions = computed(() =>
    uniqueUserIds.value.map(id => ({ label: `User ID: ${id}`, value: id }))
);

const toggleFavorite = (id: number) => {
  const index = favorites.value.indexOf(id)
  if (index > -1) favorites.value.splice(index, 1)
  else favorites.value.push(id)

  localStorage.setItem('favorites', JSON.stringify(favorites.value))
}

const isFavorite = (id: number) => favorites.value.includes(id)

const addNewTodo = async () => {
  if (!newTodo.title || !newTodo.userId) return

  const res = await api.post('/todos', {
    title: newTodo.title,
    userId: +newTodo.userId,
    completed: false,
  })

  if (res.status === 201) {
    todos.value.unshift(res.data)
    newTodo.title = ''
    newTodo.userId = null
    currentPage.value = 1
    console.log('The todo has been added successfully.')
  }
}

const totalPages = computed(() => {
  return Math.ceil(filteredTodos.value.length / itemsPerPage.value)
})

const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  const maxButtons = 6;

  if (total <= maxButtons) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: number[] = [];

  pages.push(1);

  let start = Math.max(2, current - 1);
  let end = Math.min(total - 1, current + 1);

  if (current <= 3) {
    end = 4;
  } else if (current >= total - 2) {
    start = total - 3;
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (total > 1) pages.push(total)

  return [...new Set(pages)].sort((a, b) => a - b)
});

const paginatedTodos = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredTodos.value.slice(start, end)
})

watch([searchQuery, statusFilter, userFilter], () => {
  currentPage.value = 1
})

</script>

<template>
  <div class="todo-page">
    <section class="create-todo">
      <h2 class="create-todo__title">Create New Task</h2>
      <div class="create-todo__form">
        <BaseSelect
            v-model="newTodo.userId"
            :options="createUserOptions"
            placeholder="User ID"
        />
        <BaseInput
            v-model="newTodo.title"
            placeholder="Title"
        />
        <BaseButton @click="addNewTodo">Add</BaseButton>
      </div>
    </section>

    <div class="filters">
      <BaseInput
          class="search-input"
          v-model="searchQuery"
          placeholder="Search by title..."
      />
    </div>

    <div class="selects">
      <BaseSelect
          v-model="statusFilter"
          :options="statusOptions"
      />

      <BaseSelect
          v-model="userFilter"
          :options="userOptions"
      />
    </div>

    <div class="todo-grid">
      <div v-for="todo in paginatedTodos" :key="todo.id" class="todo-card">
        <h3 class="todo-card__title">{{ todo.title }}</h3>
        <p>Status: {{ todo.completed ? '✅' : '❌' }}</p>
        <p>User ID: {{ todo.userId }}</p>
        <button @click="toggleFavorite(todo.id)" class="todo-card__favorite-button">
          {{ isFavorite(todo.id) ? '★' : '☆' }}
        </button>
      </div>
    </div>

    <div class="pagination" v-if="totalPages > 1">
      <button
          :disabled="currentPage === 1"
          @click="currentPage--"
          class="pagination__btn"
      >
        Prev
      </button>

      <div class="pagination__pages">
        <template v-for="(page, index) in visiblePages" :key="page">
          <span
              v-if="index > 0 && page -(visiblePages[index - 1] ?? 0) > 1"
              class="pagination__dots"
          >...</span>
          <button
              :class="['pagination__page', { 'is-active': page === currentPage }]"
              @click="currentPage = page"
          >
            {{ page }}
          </button>
        </template>
      </div>

      <button
          :disabled="currentPage === totalPages"
          @click="currentPage++"
          class="pagination__btn"
      >
        Next
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.todo-page {
  padding: 20px;
  color: $text-color;
}

.create-todo {
  //background-color: lighten($header-footer-bg, 5%);
  padding: 24px;
  border-radius: 12px;
  margin-bottom: 32px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  &__title {
    color: $white;
    font-size: 17px;
    margin-bottom: 16px;
    font-weight: 500;
  }

  &__form {
    display: flex;
    gap: 12px;
    align-items: flex-start;

    @media (max-width: 576px) {
      flex-direction: column;
      & > * { width: 100% !important; }
    }
  }
}

.todo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.todo-card {
  background: $white;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid $light-gray;

  &__title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__favorite-button {
    font-size: 32px;
  }
}

.filters {
  display: flex;
  justify-content: flex-end;
}

.search-input {
  max-width: calc(50% - 8px);

  @media screen and (max-width: 600px) {
    max-width: 100%;
  }
}

.selects {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 10px;
  margin-bottom: 20px;
}

.pagination {
  margin-top: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;

  &__pages {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    &::-webkit-scrollbar {
      display: none;
    }
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  &__btn, &__page {
    flex-shrink: 0;
    min-width: 35px;
    height: 35px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 5px;
    background: $white;
    border: 1px solid $light-gray;
    border-radius: 4px;
    cursor: pointer;
    transition: all $transition-speed;

    &:hover:not(:disabled) {
      background: transparent;
      border-color: $primary-color;
      color: $white;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  &__page {
    &.is-active {
      background: $primary-color;
      color: $white;
      border-color: $primary-color;
    }
  }

  &__dots {
    color: $white;
    font-size: 24px;
  }
}
</style>