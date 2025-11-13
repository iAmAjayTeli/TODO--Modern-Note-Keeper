import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { AppState, User, Task, Category, SortOption, DateRange } from '../types';
import { DEFAULT_CATEGORIES } from '../constants';
import { storage } from '../utils/storage';
import { generateId } from '../utils';

interface AppStore extends AppState {
  // Auth actions
  login: (email: string) => Promise<void>;
  signup: (name: string, email: string) => Promise<void>;
  logout: () => void;
  clearAuthError: () => void;

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  setTaskOrder: (taskIds: string[]) => void;

  // Category actions
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setCategoryOrder: (categoryIds: string[]) => void;

  // Filter actions
  setFilter: (filterType: keyof AppState['tasks']['filters'], value: string | boolean | DateRange | null) => void;
  clearFilters: () => void;
  setSortBy: (sortBy: SortOption) => void;
  searchTasks: (query: string) => void;
  filterTasks: () => void;

  // Theme actions
  toggleTheme: () => void;
  setTheme: (isDark: boolean) => void;

  // Notification actions
  addNotification: (notification: Omit<AppState['notifications']['notifications'][0], 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Onboarding actions
  startOnboarding: () => void;
  completeOnboardingStep: (stepId: string) => void;
  skipOnboarding: () => void;

  // Drag & Drop actions
  setDraggedItem: (item: Task | Category | null) => void;
  setDragOverItem: (item: Task | Category | null) => void;
  setIsDragging: (isDragging: boolean) => void;

  // Utility actions
  initializeApp: () => void;
  exportData: () => string;
  importData: (data: string) => boolean;
}

const initialState: AppState = {
  auth: {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  },
  tasks: {
    tasks: [],
    categories: DEFAULT_CATEGORIES,
    filteredTasks: [],
    isLoading: false,
    error: null,
    filters: {
      category: null,
      priority: null,
      completed: null,
      dueDate: null,
      search: '',
    },
    sortBy: SortOption.CREATED_AT,
  },
  theme: {
    isDark: false,
    isAnimating: false,
  },
  notifications: {
    notifications: [],
  },
  onboarding: {
    currentStep: 0,
    isActive: false,
    completedSteps: [],
  },
  dragDrop: {
    draggedItem: null,
    dragOverItem: null,
    isDragging: false,
  },
};

export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Auth actions
        login: async (email: string) => {
          set((state) => ({
            auth: { ...state.auth, isLoading: true, error: null },
          }));

          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));

          const user: User = {
            id: generateId(),
            email,
            name: email.split('@')[0],
            createdAt: new Date(),
          };

          storage.setUser(user);
          set((state) => ({
            auth: {
              ...state.auth,
              user,
              isAuthenticated: true,
              isLoading: false,
            },
          }));
        },

        signup: async (name: string, email: string) => {
          set((state) => ({
            auth: { ...state.auth, isLoading: true, error: null },
          }));

          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1000));

          const user: User = {
            id: generateId(),
            email,
            name,
            createdAt: new Date(),
          };

          storage.setUser(user);
          set((state) => ({
            auth: {
              ...state.auth,
              user,
              isAuthenticated: true,
              isLoading: false,
            },
          }));
        },

        logout: () => {
          storage.setUser(null);
          set((state) => ({
            auth: {
              ...state.auth,
              user: null,
              isAuthenticated: false,
            },
          }));
        },

        clearAuthError: () => {
          set((state) => ({
            auth: { ...state.auth, error: null },
          }));
        },

        // Task actions
        addTask: (taskData) => {
          const newTask: Task = {
            ...taskData,
            id: generateId(),
            createdAt: new Date(),
            updatedAt: new Date(),
            order: get().tasks.tasks.length,
          };

          const newTasks = [...get().tasks.tasks, newTask];
          storage.setTasks(newTasks);
          
          set((state) => ({
            tasks: {
              ...state.tasks,
              tasks: newTasks,
            },
          }));

          get().filterTasks();
        },

        updateTask: (id, updates) => {
          const updatedTasks = get().tasks.tasks.map(task =>
            task.id === id
              ? { ...task, ...updates, updatedAt: new Date() }
              : task
          );

          storage.setTasks(updatedTasks);
          set((state) => ({
            tasks: {
              ...state.tasks,
              tasks: updatedTasks,
            },
          }));

          get().filterTasks();
        },

        deleteTask: (id) => {
          const filteredTasks = get().tasks.tasks.filter(task => task.id !== id);
          storage.setTasks(filteredTasks);
          
          set((state) => ({
            tasks: {
              ...state.tasks,
              tasks: filteredTasks,
            },
          }));

          get().filterTasks();
        },

        toggleTaskComplete: (id) => {
          const task = get().tasks.tasks.find(t => t.id === id);
          if (task) {
            get().updateTask(id, { completed: !task.completed });
          }
        },

        addSubtask: (taskId, title) => {
          const task = get().tasks.tasks.find(t => t.id === taskId);
          if (task) {
            const newSubtask = {
              id: generateId(),
              title,
              completed: false,
              order: task.subtasks.length,
            };

            get().updateTask(taskId, {
              subtasks: [...task.subtasks, newSubtask],
            });
          }
        },

        toggleSubtask: (taskId, subtaskId) => {
          const task = get().tasks.tasks.find(t => t.id === taskId);
          if (task) {
            const updatedSubtasks = task.subtasks.map(subtask =>
              subtask.id === subtaskId
                ? { ...subtask, completed: !subtask.completed }
                : subtask
            );

            get().updateTask(taskId, { subtasks: updatedSubtasks });
          }
        },

        deleteSubtask: (taskId, subtaskId) => {
          const task = get().tasks.tasks.find(t => t.id === taskId);
          if (task) {
            const updatedSubtasks = task.subtasks.filter(s => s.id !== subtaskId);
            get().updateTask(taskId, { subtasks: updatedSubtasks });
          }
        },

        setTaskOrder: (taskIds) => {
          const tasks = get().tasks.tasks;
          const orderedTasks = taskIds.map((id, index) => {
            const task = tasks.find(t => t.id === id);
            return task ? { ...task, order: index } : null;
          }).filter(Boolean) as Task[];

          storage.setTasks(orderedTasks);
          set((state) => ({
            tasks: {
              ...state.tasks,
              tasks: orderedTasks,
            },
          }));
        },

        // Category actions
        addCategory: (categoryData) => {
          const newCategory: Category = {
            ...categoryData,
            id: generateId(),
          };

          const newCategories = [...get().tasks.categories, newCategory];
          storage.setCategories(newCategories);
          
          set((state) => ({
            tasks: {
              ...state.tasks,
              categories: newCategories,
            },
          }));
        },

        updateCategory: (id, updates) => {
          const updatedCategories = get().tasks.categories.map(category =>
            category.id === id ? { ...category, ...updates } : category
          );

          storage.setCategories(updatedCategories);
          set((state) => ({
            tasks: {
              ...state.tasks,
              categories: updatedCategories,
            },
          }));
        },

        deleteCategory: (id) => {
          const filteredCategories = get().tasks.categories.filter(cat => cat.id !== id);
          storage.setCategories(filteredCategories);
          
          set((state) => ({
            tasks: {
              ...state.tasks,
              categories: filteredCategories,
            },
          }));
        },

        setCategoryOrder: (categoryIds) => {
          const categories = get().tasks.categories;
          const orderedCategories = categoryIds.map((id, index) => {
            const category = categories.find(c => c.id === id);
            return category ? { ...category, order: index } : null;
          }).filter(Boolean) as Category[];

          storage.setCategories(orderedCategories);
          set((state) => ({
            tasks: {
              ...state.tasks,
              categories: orderedCategories,
            },
          }));
        },

        // Filter actions
        setFilter: (filterType, value) => {
          set((state) => ({
            tasks: {
              ...state.tasks,
              filters: {
                ...state.tasks.filters,
                [filterType]: value,
              },
            },
          }));
          get().filterTasks();
        },

        clearFilters: () => {
          set((state) => ({
            tasks: {
              ...state.tasks,
              filters: initialState.tasks.filters,
            },
          }));
          get().filterTasks();
        },

        setSortBy: (sortBy) => {
          set((state) => ({
            tasks: {
              ...state.tasks,
              sortBy,
            },
          }));
          get().filterTasks();
        },

        searchTasks: (query) => {
          get().setFilter('search', query);
        },

        filterTasks: () => {
          const { tasks, filters, sortBy } = get().tasks;
          let filtered = [...tasks];

          // Apply filters
          if (filters.category) {
            filtered = filtered.filter(task => task.category.id === filters.category);
          }

          if (filters.priority) {
            filtered = filtered.filter(task => task.priority === filters.priority);
          }

          if (filters.completed !== null) {
            filtered = filtered.filter(task => task.completed === filters.completed);
          }

          if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(task =>
              task.title.toLowerCase().includes(searchLower) ||
              task.description?.toLowerCase().includes(searchLower) ||
              task.tags.some(tag => tag.toLowerCase().includes(searchLower))
            );
          }

          // Apply sorting
          filtered.sort((a, b) => {
            switch (sortBy) {
              case SortOption.CREATED_AT:
                return b.createdAt.getTime() - a.createdAt.getTime();
              case SortOption.DUE_DATE:
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return a.dueDate.getTime() - b.dueDate.getTime();
              case SortOption.PRIORITY: {
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
              }
              case SortOption.TITLE:
                return a.title.localeCompare(b.title);
              case SortOption.CUSTOM:
              default:
                return a.order - b.order;
            }
          });

          set((state) => ({
            tasks: {
              ...state.tasks,
              filteredTasks: filtered,
            },
          }));
        },

        // Theme actions
        toggleTheme: () => {
          const newTheme = !get().theme.isDark;
          storage.setTheme(newTheme);
          set((state) => ({
            theme: {
              ...state.theme,
              isDark: newTheme,
              isAnimating: true,
            },
          }));

          // Reset animation state after animation completes
          setTimeout(() => {
            set((state) => ({
              theme: {
                ...state.theme,
                isAnimating: false,
              },
            }));
          }, 300);
        },

        setTheme: (isDark) => {
          storage.setTheme(isDark);
          set((state) => ({
            theme: {
              ...state.theme,
              isDark,
            },
          }));
        },

        // Notification actions
        addNotification: (notification) => {
          const newNotification = {
            ...notification,
            id: generateId(),
          };

          set((state) => ({
            notifications: {
              notifications: [...state.notifications.notifications, newNotification],
            },
          }));

          // Auto-remove notification after duration
          if (notification.duration !== 0) {
            setTimeout(() => {
              get().removeNotification(newNotification.id);
            }, notification.duration || 3000);
          }
        },

        removeNotification: (id) => {
          set((state) => ({
            notifications: {
              notifications: state.notifications.notifications.filter(n => n.id !== id),
            },
          }));
        },

        clearNotifications: () => {
          set(() => ({
            notifications: {
              notifications: [],
            },
          }));
        },

        // Onboarding actions
        startOnboarding: () => {
          set((state) => ({
            onboarding: {
              ...state.onboarding,
              isActive: true,
              currentStep: 0,
            },
          }));
        },

        completeOnboardingStep: (stepId) => {
          const completedSteps = [...get().onboarding.completedSteps, stepId];
          storage.setOnboarding(completedSteps);
          
          set((state) => ({
            onboarding: {
              ...state.onboarding,
              completedSteps,
              currentStep: state.onboarding.currentStep + 1,
            },
          }));
        },

        skipOnboarding: () => {
          storage.setOnboarding(['all']);
          set((state) => ({
            onboarding: {
              ...state.onboarding,
              isActive: false,
              completedSteps: ['all'],
            },
          }));
        },

        // Drag & Drop actions
        setDraggedItem: (item) => {
          set((state) => ({
            dragDrop: {
              ...state.dragDrop,
              draggedItem: item,
            },
          }));
        },

        setDragOverItem: (item) => {
          set((state) => ({
            dragDrop: {
              ...state.dragDrop,
              dragOverItem: item,
            },
          }));
        },

        setIsDragging: (isDragging) => {
          set((state) => ({
            dragDrop: {
              ...state.dragDrop,
              isDragging,
            },
          }));
        },

        // Utility actions
        initializeApp: () => {
          const user = storage.getUser();
          const tasks = storage.getTasks();
          const categories = storage.getCategories();
          const theme = storage.getTheme();
          const onboarding = storage.getOnboarding();

          set((state) => ({
            auth: {
              ...state.auth,
              user,
              isAuthenticated: !!user,
            },
            tasks: {
              ...state.tasks,
              tasks,
              categories: categories.length > 0 ? categories : DEFAULT_CATEGORIES,
            },
            theme: {
              ...state.theme,
              isDark: theme,
            },
            onboarding: {
              ...state.onboarding,
              completedSteps: onboarding,
              isActive: onboarding.length === 0,
            },
          }));

          get().filterTasks();
        },

        exportData: () => {
          return storage.exportData();
        },

        importData: (data) => {
          return storage.importData(data);
        },
      }),
      {
        name: 'taskmaster-store',
        partialize: (state) => ({
          theme: state.theme,
          onboarding: state.onboarding,
        }),
      }
    )
  )
);