import { Task, Category, User } from '../types';
import { STORAGE_KEYS } from '../constants';

export const storage = {
  // User operations
  getUser: (): User | null => {
    try {
      const userData = localStorage.getItem(STORAGE_KEYS.USER);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user from storage:', error);
      return null;
    }
  },

  setUser: (user: User | null): void => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (error) {
      console.error('Error setting user in storage:', error);
    }
  },

  // Task operations
  getTasks: (): Task[] => {
    try {
      const tasksData = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (tasksData) {
        const tasks = JSON.parse(tasksData);
        // Convert date strings back to Date objects
        return tasks.map((task: Task) => ({
          ...task,
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt),
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
          reminder: task.reminder ? new Date(task.reminder) : undefined,
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting tasks from storage:', error);
      return [];
    }
  },

  setTasks: (tasks: Task[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error setting tasks in storage:', error);
    }
  },

  // Category operations
  getCategories: (): Category[] => {
    try {
      const categoriesData = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return categoriesData ? JSON.parse(categoriesData) : [];
    } catch (error) {
      console.error('Error getting categories from storage:', error);
      return [];
    }
  },

  setCategories: (categories: Category[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (error) {
      console.error('Error setting categories in storage:', error);
    }
  },

  // Theme operations
  getTheme: (): boolean => {
    try {
      const themeData = localStorage.getItem(STORAGE_KEYS.THEME);
      return themeData ? JSON.parse(themeData) : false;
    } catch (error) {
      console.error('Error getting theme from storage:', error);
      return false;
    }
  },

  setTheme: (isDark: boolean): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(isDark));
    } catch (error) {
      console.error('Error setting theme in storage:', error);
    }
  },

  // Onboarding operations
  getOnboarding: (): string[] => {
    try {
      const onboardingData = localStorage.getItem(STORAGE_KEYS.ONBOARDING);
      return onboardingData ? JSON.parse(onboardingData) : [];
    } catch (error) {
      console.error('Error getting onboarding from storage:', error);
      return [];
    }
  },

  setOnboarding: (completedSteps: string[]): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.ONBOARDING, JSON.stringify(completedSteps));
    } catch (error) {
      console.error('Error setting onboarding in storage:', error);
    }
  },

  // Clear all data
  clearAll: (): void => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  },

  // Export/import functionality
  exportData: () => {
    const data = {
      user: storage.getUser(),
      tasks: storage.getTasks(),
      categories: storage.getCategories(),
      theme: storage.getTheme(),
      onboarding: storage.getOnboarding(),
    };
    return JSON.stringify(data, null, 2);
  },

  importData: (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      
      if (data.user) storage.setUser(data.user);
      if (data.tasks) storage.setTasks(data.tasks);
      if (data.categories) storage.setCategories(data.categories);
      if (typeof data.theme === 'boolean') storage.setTheme(data.theme);
      if (data.onboarding) storage.setOnboarding(data.onboarding);
      
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
};