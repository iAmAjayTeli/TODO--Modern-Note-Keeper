export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category: Category;
  dueDate?: Date;
  reminder?: Date;
  subtasks: Subtask[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  order: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
  order: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface TaskState {
  tasks: Task[];
  categories: Category[];
  filteredTasks: Task[];
  isLoading: boolean;
  error: string | null;
  filters: TaskFilters;
  sortBy: SortOption;
}

export interface TaskFilters {
  category: string | null;
  priority: Priority | null;
  completed: boolean | null;
  dueDate: DateRange | null;
  search: string;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export enum SortOption {
  CREATED_AT = 'createdAt',
  DUE_DATE = 'dueDate',
  PRIORITY = 'priority',
  TITLE = 'title',
  CUSTOM = 'custom'
}

export interface ThemeState {
  isDark: boolean;
  isAnimating: boolean;
}

export interface NotificationState {
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  action?: NotificationAction;
  read?: boolean;
}

export interface NotificationAction {
  label: string;
  onClick: () => void;
}

export interface OnboardingState {
  currentStep: number;
  isActive: boolean;
  completedSteps: string[];
}

export interface DragDropState {
  draggedItem: Task | Category | null;
  dragOverItem: Task | Category | null;
  isDragging: boolean;
}

export interface AppState {
  auth: AuthState;
  tasks: TaskState;
  theme: ThemeState;
  notifications: NotificationState;
  onboarding: OnboardingState;
  dragDrop: DragDropState;
}