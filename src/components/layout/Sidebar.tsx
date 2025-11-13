import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { 
  PlusIcon,
  CalendarIcon,
  FlagIcon,
  CheckCircleIcon,
  ClockIcon,
  TrashIcon,
  Bars3Icon
} from '@heroicons/react/24/outline';
import { useAppStore } from '../../stores/appStore';
import { Priority } from '../../types';
import { PRIORITY_COLORS } from '../../constants';

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { 
    tasks, 
    setFilter, 
    clearFilters, 
    addTask,
    addNotification 
  } = useAppStore();

  const stats = {
    total: tasks.filteredTasks.length,
    completed: tasks.filteredTasks.filter(t => t.completed).length,
    overdue: tasks.filteredTasks.filter(t => t.dueDate && new Date() > t.dueDate && !t.completed).length,
    today: tasks.filteredTasks.filter(t => {
      if (!t.dueDate) return false;
      const today = new Date();
      return t.dueDate.toDateString() === today.toDateString();
    }).length,
  };

  const handleQuickAdd = () => {
    const title = prompt('Enter task title:');
    if (title?.trim()) {
      addTask({
        title: title.trim(),
        description: '',
        completed: false,
        priority: Priority.MEDIUM,
        category: tasks.categories[0],
        subtasks: [],
        tags: [],
        userId: 'user-1',
        order: tasks.tasks.length,
      });
      
      addNotification({
        type: 'success',
        title: 'Task Added',
        message: `Added task: ${title.trim()}`,
        duration: 2000,
      });
    }
  };

  // Handle swipe gestures for mobile
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (window.innerWidth < 768) {
      if (info.offset.x > 100) {
        setIsMobileOpen(false);
      }
    }
  };



  // Listen for mobile sidebar toggle events
  useEffect(() => {
    const handleToggleMobileSidebar = () => {
      setIsMobileOpen(!isMobileOpen);
    };

    window.addEventListener('toggleMobileSidebar', handleToggleMobileSidebar);
    return () => window.removeEventListener('toggleMobileSidebar', handleToggleMobileSidebar);
  }, [isMobileOpen]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobileOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setIsMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileOpen]);

  const menuItems = [
    {
      id: 'today',
      title: 'Today',
      icon: CalendarIcon,
      count: stats.today,
      color: 'text-blue-600',
      onClick: () => {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        setFilter('dueDate', { start: today, end: tomorrow });
      },
    },
    {
      id: 'priority',
      title: 'Priority',
      icon: FlagIcon,
      count: tasks.filteredTasks.filter(t => t.priority === 'high').length,
      color: 'text-red-600',
      onClick: () => setFilter('priority', 'high'),
    },
    {
      id: 'completed',
      title: 'Completed',
      icon: CheckCircleIcon,
      count: stats.completed,
      color: 'text-green-600',
      onClick: () => setFilter('completed', true),
    },
    {
      id: 'overdue',
      title: 'Overdue',
      icon: ClockIcon,
      count: stats.overdue,
      color: 'text-orange-600',
      onClick: () => {
        const now = new Date();
        setFilter('dueDate', { start: new Date(0), end: now });
        setFilter('completed', false);
      },
    },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside 
        ref={sidebarRef}
        role="navigation"
        aria-label="Main navigation"
        aria-hidden={!isMobileOpen && window.innerWidth < 768}
        className={`fixed left-0 top-16 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-40 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
        onDragEnd={handleDragEnd}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
      >
        <div className="p-4">
        {/* Quick Add Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleQuickAdd}
          id="add-task-button"
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 mb-6"
        >
          <PlusIcon className="w-5 h-5" />
          {!isCollapsed && <span>Quick Add</span>}
        </motion.button>

        {/* Stats */}
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
          >
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Overview
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Total</span>
                <span className="font-medium text-gray-900 dark:text-white">{stats.total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Completed</span>
                <span className="font-medium text-green-600">{stats.completed}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Progress</span>
                <span className="font-medium text-blue-600">
                  {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Filters */}
        <nav className="space-y-2 mb-6" role="navigation" aria-label="Quick filters">
          {!isCollapsed && (
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Quick Filters
            </h3>
          )}
          {menuItems.map((item) => (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={item.onClick}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
                  tasks.filters[item.id as keyof typeof tasks.filters] 
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
            >
              <item.icon className={`w-5 h-5 ${item.color}`} />
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm font-medium">{item.title}</span>
                  {item.count > 0 && (
                    <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                      {item.count}
                    </span>
                  )}
                </div>
              )}
            </motion.button>
          ))}
        </nav>

        {/* Categories */}
        <div id="categories-section" className="mb-6">
          {!isCollapsed && (
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Categories
            </h3>
          )}
          <div className="space-y-1">
            {tasks.categories.map((category) => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFilter('category', category.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
                  tasks.filters.category === category.id 
                    ? 'bg-gray-100 dark:bg-gray-700' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {!isCollapsed && (
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {category.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {tasks.filteredTasks.filter(t => t.category.id === category.id).length}
                    </span>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div id="priority-filter" className="mb-6">
          {!isCollapsed && (
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Priority
            </h3>
          )}
          <div className="space-y-1">
            {['high', 'medium', 'low'].map((priority) => (
              <motion.button
                key={priority}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFilter('priority', priority)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
                  tasks.filters.priority === priority 
                    ? 'bg-gray-100 dark:bg-gray-700' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] }} />
                {!isCollapsed && (
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                      {priority}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {tasks.filteredTasks.filter(t => t.priority === priority).length}
                    </span>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={clearFilters}
            className="w-full flex items-center justify-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 px-3 py-2 rounded-lg transition-colors duration-200"
          >
            <TrashIcon className="w-4 h-4" />
            {!isCollapsed && <span className="text-sm">Clear Filters</span>}
          </motion.button>
        </div>
      </div>

      {/* Collapse Toggle */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-1/2 transform -translate-y-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full p-1 shadow-lg hover:shadow-xl transition-shadow duration-200"
      >
        <Bars3Icon className={`w-4 h-4 text-gray-600 dark:text-gray-300 transition-transform duration-200 ${
          isCollapsed ? 'rotate-180' : ''
        }`} />
      </motion.button>
      </motion.aside>
    </>
  );
}