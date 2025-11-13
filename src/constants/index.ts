import { Category, Priority } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Personal', color: '#3B82F6', icon: 'user', order: 1 },
  { id: '2', name: 'Work', color: '#EF4444', icon: 'briefcase', order: 2 },
  { id: '3', name: 'Shopping', color: '#10B981', icon: 'shopping-cart', order: 3 },
  { id: '4', name: 'Health', color: '#F59E0B', icon: 'heart', order: 4 },
  { id: '5', name: 'Education', color: '#8B5CF6', icon: 'book', order: 5 },
];

export const PRIORITY_COLORS = {
  [Priority.LOW]: '#10B981',
  [Priority.MEDIUM]: '#F59E0B', 
  [Priority.HIGH]: '#EF4444'
};

export const PRIORITY_ICONS = {
  [Priority.LOW]: 'arrow-down',
  [Priority.MEDIUM]: 'minus',
  [Priority.HIGH]: 'arrow-up'
};

export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500
};

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280
};

export const STORAGE_KEYS = {
  TASKS: 'taskmaster-tasks',
  CATEGORIES: 'taskmaster-categories',
  USER: 'taskmaster-user',
  THEME: 'taskmaster-theme',
  ONBOARDING: 'taskmaster-onboarding'
};

export const NOTIFICATION_DURATION = {
  SUCCESS: 3000,
  ERROR: 5000,
  WARNING: 4000,
  INFO: 3000
};

export const DRAG_DROP_TYPES = {
  TASK: 'task',
  CATEGORY: 'category'
};

export const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to TaskMaster Pro!',
    description: 'Your powerful task management companion',
    target: 'app-header'
  },
  {
    id: 'add-task',
    title: 'Add Your First Task',
    description: 'Click the + button to create a new task',
    target: 'add-task-button'
  },
  {
    id: 'categories',
    title: 'Organize with Categories',
    description: 'Use categories to keep your tasks organized',
    target: 'categories-section'
  },
  {
    id: 'priority',
    title: 'Set Priorities',
    description: 'Assign priority levels to focus on what matters most',
    target: 'priority-filter'
  },
  {
    id: 'theme',
    title: 'Customize Your Experience',
    description: 'Switch between light and dark themes',
    target: 'theme-toggle'
  }
];