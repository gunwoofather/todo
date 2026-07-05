import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Todo, TodoFormData, FilterType, Priority } from '@/types/todo';

const generateId = () => crypto.randomUUID();

interface TodoStore {
  todos: Todo[];
  filter: FilterType;
  priorityFilter: Priority | 'all';
  categoryFilter: string;
  searchQuery: string;

  addTodo: (data: TodoFormData) => void;
  updateTodo: (id: string, data: Partial<TodoFormData>) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  clearCompleted: () => void;

  setFilter: (filter: FilterType) => void;
  setPriorityFilter: (priority: Priority | 'all') => void;
  setCategoryFilter: (category: string) => void;
  setSearchQuery: (query: string) => void;

  getFilteredTodos: () => Todo[];
  getCategories: () => string[];
  getStats: () => { total: number; completed: number; active: number };
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: 'all',
      priorityFilter: 'all',
      categoryFilter: 'all',
      searchQuery: '',

      addTodo: (data) => {
        const now = new Date().toISOString();
        const newTodo: Todo = {
          id: generateId(),
          ...data,
          completed: false,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ todos: [newTodo, ...state.todos] }));
      },

      updateTodo: (id, data) => {
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id
              ? { ...todo, ...data, updatedAt: new Date().toISOString() }
              : todo
          ),
        }));
      },

      deleteTodo: (id) => {
        set((state) => ({
          todos: state.todos.filter((todo) => todo.id !== id),
        }));
      },

      toggleTodo: (id) => {
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id
              ? {
                  ...todo,
                  completed: !todo.completed,
                  updatedAt: new Date().toISOString(),
                }
              : todo
          ),
        }));
      },

      clearCompleted: () => {
        set((state) => ({
          todos: state.todos.filter((todo) => !todo.completed),
        }));
      },

      setFilter: (filter) => set({ filter }),
      setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
      setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      getFilteredTodos: () => {
        const { todos, filter, priorityFilter, categoryFilter, searchQuery } = get();

        return todos.filter((todo) => {
          if (filter === 'active' && todo.completed) return false;
          if (filter === 'completed' && !todo.completed) return false;
          if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;
          if (categoryFilter !== 'all' && todo.category !== categoryFilter) return false;
          if (
            searchQuery &&
            !todo.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !todo.description?.toLowerCase().includes(searchQuery.toLowerCase())
          )
            return false;
          return true;
        });
      },

      getCategories: () => {
        const { todos } = get();
        const categories = new Set(todos.map((todo) => todo.category));
        return Array.from(categories).filter(Boolean);
      },

      getStats: () => {
        const { todos } = get();
        const total = todos.length;
        const completed = todos.filter((todo) => todo.completed).length;
        return { total, completed, active: total - completed };
      },
    }),
    {
      name: 'todo-storage',
    }
  )
);
