import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  XMarkIcon,
  CalendarIcon,
  FlagIcon,
  TagIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { useAppStore } from '../../stores/appStore';
import { Task, Priority } from '../../types';
import { formatDate } from '../../utils';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  priority: z.nativeEnum(Priority),
  categoryId: z.string().min(1, 'Category is required'),
  dueDate: z.string().optional(),
  tags: z.array(z.string()).max(5, 'Maximum 5 tags allowed').optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  task?: Task;
  onClose: () => void;
  onTaskAdded?: () => void;
}

export default function TaskForm({ task, onClose, onTaskAdded }: TaskFormProps) {
  const [newTag, setNewTag] = useState('');
  const [tags, setTags] = useState<string[]>(task?.tags || []);
  
  const { 
    tasks, 
    addTask, 
    updateTask, 
    addNotification 
  } = useAppStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      priority: task?.priority || Priority.MEDIUM,
      categoryId: task?.category.id || tasks.categories[0]?.id || '',
      dueDate: task?.dueDate ? formatDate(task.dueDate) : '',
      tags: task?.tags || [],
    },
  });

  const selectedPriority = watch('priority');

  const handleAddTag = () => {
    const trimmedTag = newTag.trim();
    if (trimmedTag && !tags.includes(trimmedTag) && tags.length < 5) {
      const newTags = [...tags, trimmedTag];
      setTags(newTags);
      setValue('tags', newTags);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    setValue('tags', newTags);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const onSubmit = async (data: TaskFormData) => {
    try {
      const category = tasks.categories.find(cat => cat.id === data.categoryId);
      if (!category) {
        addNotification({
          type: 'error',
          title: 'Error',
          message: 'Please select a valid category',
          duration: 3000,
        });
        return;
      }

      const taskData = {
        title: data.title,
        description: data.description,
        completed: false,
        priority: data.priority,
        category,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        reminder: undefined,
        subtasks: [],
        tags: data.tags || [],
        userId: 'user-1',
        order: tasks.tasks.length,
      };

      if (task) {
        updateTask(task.id, taskData);
        addNotification({
          type: 'success',
          title: 'Task Updated',
          message: 'Your task has been updated successfully',
          duration: 3000,
        });
      } else {
        addTask(taskData);
        addNotification({
          type: 'success',
          title: 'Task Created',
          message: 'Your new task has been created successfully',
          duration: 3000,
        });
      }

      onTaskAdded?.();
      onClose();
    } catch {
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to save task. Please try again.',
        duration: 3000,
      });
    }
  };

  const priorityOptions = [
    { value: Priority.LOW, label: 'Low', color: 'text-green-600', bgColor: 'bg-green-100' },
    { value: Priority.MEDIUM, label: 'Medium', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    { value: Priority.HIGH, label: 'High', color: 'text-red-600', bgColor: 'bg-red-100' },
  ];

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
          {task ? 'Edit Task' : 'Create New Task'}
        </h2>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClose}
          className="p-1 sm:p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
          aria-label="Close"
        >
          <XMarkIcon className="w-5 sm:w-6 h-5 sm:h-6" />
        </motion.button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
            Task Title *
          </label>
          <input
            {...register('title')}
            type="text"
            id="title"
            className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
              errors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            }`}
            placeholder="Enter task title"
          />
          {errors.title && (
            <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 dark:text-red-400">{errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
            Description
          </label>
          <textarea
            {...register('description')}
            id="description"
            rows={3}
            className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
              errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
            }`}
            placeholder="Enter task description (optional)"
          />
          {errors.description && (
            <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 dark:text-red-400">{errors.description.message}</p>
          )}
        </div>

        {/* Priority and Category Row */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
              Priority
            </label>
            <div className="grid grid-cols-3 gap-1 sm:gap-2">
              {priorityOptions.map((option) => (
                <motion.button
                  key={option.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setValue('priority', option.value)}
                  className={`p-2 sm:p-3 rounded-lg border-2 transition-all duration-200 flex items-center justify-center space-x-1 sm:space-x-2 text-xs sm:text-sm ${
                    selectedPriority === option.value
                      ? `${option.bgColor} border-current ${option.color}`
                      : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                >
                  <FlagIcon className="w-3 sm:w-4 h-3 sm:h-4" />
                  <span className="font-medium">{option.label}</span>
                </motion.button>
              ))}
            </div>
            {errors.priority && (
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 dark:text-red-400">{errors.priority.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
              Category *
            </label>
            <select
              {...register('categoryId')}
              id="categoryId"
              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                errors.categoryId ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
            >
              <option value="">Select a category</option>
              {tasks.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 dark:text-red-400">{errors.categoryId.message}</p>
            )}
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
            Due Date
          </label>
          <div className="relative">
            <input
              {...register('dueDate')}
              type="date"
              id="dueDate"
              className={`w-full px-3 sm:px-4 py-2 sm:py-3 pr-8 sm:pr-10 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                errors.dueDate ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
            />
            <CalendarIcon className="absolute right-2 sm:right-3 top-2 sm:top-3 w-4 sm:w-5 h-4 sm:h-5 text-gray-400 pointer-events-none" />
          </div>
          {errors.dueDate && (
            <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-600 dark:text-red-400">{errors.dueDate.message}</p>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 sm:mb-2">
            Tags
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 mb-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a tag"
                className="w-full px-3 sm:px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 border-gray-300 dark:border-gray-600 text-sm sm:text-base"
                maxLength={20}
              />
              <TagIcon className="absolute right-2 sm:right-3 top-2 sm:top-2.5 w-3 sm:w-4 h-3 sm:h-4 text-gray-400 pointer-events-none" />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleAddTag}
              disabled={!newTag.trim() || tags.length >= 5}
              className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center space-x-1 sm:space-x-2 text-sm sm:text-base"
            >
              <PlusIcon className="w-3 sm:w-4 h-3 sm:h-4" />
              <span>Add</span>
            </motion.button>
          </div>
          
          <AnimatePresence>
            {tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-2"
              >
                {tags.map((tag) => (
                  <motion.span
                    key={tag}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors duration-200"
                      aria-label={`Remove ${tag} tag`}
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </button>
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {tags.length}/5 tags added
          </p>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 sm:py-3 px-4 rounded-lg font-semibold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center space-x-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-4 sm:w-5 h-4 sm:h-5 border-2 border-white border-t-transparent rounded-full"
              />
              <span className="text-sm sm:text-base">Saving...</span>
            </span>
          ) : (
            <span className="text-sm sm:text-base">{task ? 'Update Task' : 'Create Task'}</span>
          )}
        </motion.button>
      </form>
    </div>
  );
}