import { motion } from 'framer-motion';
import { useAppStore } from '../../stores/appStore';
import { Priority } from '../../types';
import { PRIORITY_COLORS } from '../../constants';

export default function TaskFilters() {
  const { tasks, setFilter, clearFilters } = useAppStore();

  const handlePriorityFilter = (priority: Priority | null) => {
    setFilter('priority', tasks.filters.priority === priority ? null : priority);
  };

  const handleStatusFilter = (status: boolean | null) => {
    setFilter('completed', tasks.filters.completed === status ? null : status);
  };

  const handleCategoryFilter = (categoryId: string | null) => {
    setFilter('category', tasks.filters.category === categoryId ? null : categoryId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
    >
      <div className="grid md:grid-cols-3 gap-6">
        {/* Status Filter */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Status
          </h3>
          <div className="space-y-2">
            {[
              { value: null, label: 'All Tasks' },
              { value: false, label: 'Active' },
              { value: true, label: 'Completed' },
            ].map((option) => (
              <motion.button
                key={String(option.value)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleStatusFilter(option.value)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  tasks.filters.completed === option.value
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {option.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Priority
          </h3>
          <div className="space-y-2">
            {[
              { value: null, label: 'All Priorities' },
              { value: Priority.HIGH, label: 'High', color: PRIORITY_COLORS[Priority.HIGH] },
              { value: Priority.MEDIUM, label: 'Medium', color: PRIORITY_COLORS[Priority.MEDIUM] },
              { value: Priority.LOW, label: 'Low', color: PRIORITY_COLORS[Priority.LOW] },
            ].map((option) => (
              <motion.button
                key={String(option.value)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handlePriorityFilter(option.value)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 flex items-center space-x-2 ${
                  tasks.filters.priority === option.value
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {option.color && (
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: option.color }}
                  />
                )}
                <span>{option.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
            Category
          </h3>
          <div className="space-y-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryFilter(null)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                tasks.filters.category === null
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              All Categories
            </motion.button>
            {tasks.categories.map((category) => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCategoryFilter(category.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 flex items-center space-x-2 ${
                tasks.filters.category === category.id
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              >
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                <span>{category.name}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
                  ({tasks.filteredTasks.filter(t => t.category.id === category.id).length})
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={clearFilters}
          className="w-full px-4 py-2 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-lg text-sm font-medium hover:bg-red-200 dark:hover:bg-red-800 transition-all duration-200"
        >
          Clear All Filters
        </motion.button>
      </div>
    </motion.div>
  );
}