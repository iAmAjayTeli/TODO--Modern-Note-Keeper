import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusIcon,
  FunnelIcon,
  ArrowsUpDownIcon
} from '@heroicons/react/24/outline';
import { useAppStore } from '../stores/appStore';
import TaskList from '../components/tasks/TaskList';
import TaskForm from '../components/tasks/TaskForm';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskSearch from '../components/tasks/TaskSearch';

export default function Dashboard() {
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const { 
    tasks, 
    clearFilters, 
    addNotification,
    onboarding,
    startOnboarding 
  } = useAppStore();

  useEffect(() => {
    if (!onboarding.completedSteps.includes('all') && !onboarding.isActive) {
      startOnboarding();
    }
  }, [onboarding, startOnboarding]);

  const hasActiveFilters = Object.values(tasks.filters).some(value => 
    value !== null && value !== ''
  );

  const handleAddTask = () => {
    setIsTaskFormOpen(true);
  };

  const handleTaskAdded = () => {
    setIsTaskFormOpen(false);
    addNotification({
      type: 'success',
      title: 'Task Added',
      message: 'Your new task has been created successfully',
      duration: 3000,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              My Tasks
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              {tasks.filteredTasks.length} task{tasks.filteredTasks.length !== 1 ? 's' : ''} found
            </p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddTask}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 text-sm sm:text-base"
          >
            <PlusIcon className="w-4 sm:w-5 h-4 sm:h-5" />
            <span>Add Task</span>
          </motion.button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 mb-6">
          <div className="flex-1">
            <TaskSearch />
          </div>
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 text-sm sm:text-base ${
                isFiltersOpen || hasActiveFilters
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              } border border-gray-200 dark:border-gray-600`}
            >
              <FunnelIcon className="w-3 sm:w-4 h-3 sm:h-4" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="bg-blue-600 text-white text-xs px-1 sm:px-2 py-0.5 sm:py-1 rounded-full">
                  Active
                </span>
              )}
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition-all duration-200 border border-gray-200 dark:border-gray-600 flex items-center space-x-2 text-sm sm:text-base"
            >
              <ArrowsUpDownIcon className="w-3 sm:w-4 h-3 sm:h-4" />
              <span>Sort</span>
            </motion.button>
            
            {hasActiveFilters && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={clearFilters}
                className="px-3 sm:px-4 py-2 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base"
              >
                Clear All
              </motion.button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {isFiltersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-6"
            >
              <TaskFilters />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Task List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <TaskList />
      </motion.div>

      {/* Task Form Modal */}
      <AnimatePresence>
        {isTaskFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50"
            onClick={() => setIsTaskFormOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 100 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 100 }}
              transition={{ type: "spring", damping: 20 }}
              className="bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <TaskForm 
                onClose={() => setIsTaskFormOpen(false)}
                onTaskAdded={handleTaskAdded}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}