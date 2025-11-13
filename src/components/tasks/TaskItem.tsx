import { useState, useRef } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { 
  CheckCircleIcon,
  ClockIcon,
  FlagIcon,
  TrashIcon,
  PencilIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CalendarIcon,
  TagIcon,
  EllipsisHorizontalIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { 
  CheckCircleIcon as CheckCircleSolidIcon
} from '@heroicons/react/24/solid';
import { useAppStore } from '../../stores/appStore';
import { Task } from '../../types';
import { formatDate, isOverdue, isToday } from '../../utils';

interface TaskItemProps {
  task: Task;
  isSelected?: boolean;
  isDragging?: boolean;
}

export default function TaskItem({ task, isSelected, isDragging }: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const taskRef = useRef<HTMLDivElement>(null);
  const [isSwiping, setIsSwiping] = useState(false);
  
  const { 
    toggleTaskComplete, 
    deleteTask, 
    updateTask, 
    addSubtask, 
    toggleSubtask,
    deleteSubtask,
    addNotification 
  } = useAppStore();

  const handleToggleComplete = () => {
    toggleTaskComplete(task.id);
    addNotification({
      type: 'success',
      title: task.completed ? 'Task Reopened' : 'Task Completed',
      message: `"${task.title}" has been ${task.completed ? 'reopened' : 'completed'}`,
      duration: 2000,
      action: task.completed ? {
        label: 'Undo',
        onClick: () => toggleTaskComplete(task.id)
      } : undefined
    });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
      addNotification({
        type: 'info',
        title: 'Task Deleted',
        message: `"${task.title}" has been deleted`,
        duration: 3000,
        action: {
          label: 'Undo',
          onClick: () => {
            // This would require a more complex undo system
            addNotification({
              type: 'warning',
              title: 'Undo Not Available',
              message: 'Task deletion cannot be undone',
              duration: 2000
            });
          }
        }
      });
    }
  };

  const handleEditSave = () => {
    if (editTitle.trim() && editTitle !== task.title) {
      updateTask(task.id, { title: editTitle.trim() });
      addNotification({
        type: 'success',
        title: 'Task Updated',
        message: 'Task title has been updated',
        duration: 2000
      });
    }
    setIsEditing(false);
  };

  const handleAddSubtask = () => {
    const title = prompt('Enter subtask title:');
    if (title?.trim()) {
      addSubtask(task.id, title.trim());
      setIsExpanded(true);
    }
  };

  const getDueDateColor = () => {
    if (!task.dueDate) return 'text-gray-500';
    if (task.completed) return 'text-green-600';
    if (isOverdue(task.dueDate)) return 'text-red-600';
    if (isToday(task.dueDate)) return 'text-orange-600';
    return 'text-blue-600';
  };

  const getDueDateIcon = () => {
    if (task.completed) return CheckCircleSolidIcon;
    if (isOverdue(task.dueDate)) return ClockIcon;
    return CalendarIcon;
  };

  // Handle swipe gestures for mobile actions
  const handleDragStart = () => {
    setIsSwiping(true);
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsSwiping(false);
    
    // Swipe left to show actions on mobile
    if (window.innerWidth < 768 && info.offset.x < -50) {
      setShowMobileMenu(true);
    }
    // Swipe right to hide actions
    else if (window.innerWidth < 768 && info.offset.x > 50) {
      setShowMobileMenu(false);
    }
  };

  return (
    <motion.div
      ref={taskRef}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.1}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 transition-all duration-200 relative overflow-hidden ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      } ${
        isDragging ? 'shadow-2xl rotate-2' : 'hover:shadow-lg'
      } ${
        task.completed ? 'opacity-75' : ''
      } ${
        isSwiping ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      role="article"
      aria-label={`Task: ${task.title}${task.completed ? ' (completed)' : ''}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggleComplete();
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          handleDelete();
        } else if (e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          setIsEditing(true);
        }
      }}
    >
      <div className="flex items-start space-x-3">
        {/* Checkbox */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleToggleComplete}
          className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
            task.completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 dark:border-gray-600 hover:border-green-500'
          }`}
          aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
          role="checkbox"
          aria-checked={task.completed}
          tabIndex={0}
        >
          <AnimatePresence>
            {task.completed && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <CheckCircleIcon className="w-3 h-3" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={handleEditSave}
                    onKeyPress={(e) => e.key === 'Enter' && handleEditSave()}
                    className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    autoFocus
                  />
                </div>
              ) : (
                <h3 className={`text-lg font-medium text-gray-900 dark:text-white break-words ${
                  task.completed ? 'line-through text-gray-500' : ''
                }`}>
                  {task.title}
                </h3>
              )}
              
              {task.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 break-words">
                  {task.description}
                </p>
              )}
            </div>
            
            {/* Priority Badge */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
                task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              }`}
            >
              <FlagIcon className="w-3 h-3" />
              <span className="capitalize">{task.priority}</span>
            </motion.div>
          </div>

          {/* Category and Tags */}
          <div className="flex items-center flex-wrap gap-2 mt-3">
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: task.category.color }}
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {task.category.name}
              </span>
            </div>
            
            {task.tags.length > 0 && (
              <div className="flex items-center space-x-1">
                <TagIcon className="w-3 h-3 text-gray-400" />
                {task.tags.slice(0, 2).map((tag) => (
                  <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">
                    {tag}
                  </span>
                ))}
                {task.tags.length > 2 && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    +{task.tags.length - 2}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Due Date */}
          {task.dueDate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`flex items-center space-x-1 mt-2 text-sm ${getDueDateColor()}`}
            >
              {(() => {
                const Icon = getDueDateIcon();
                return <Icon className="w-4 h-4" />;
              })()}
              <span>
                {isToday(task.dueDate) ? 'Today' : formatDate(task.dueDate)}
              </span>
              {isOverdue(task.dueDate) && !task.completed && (
                <span className="text-red-600 font-medium">(Overdue)</span>
              )}
            </motion.div>
          )}

          {/* Subtasks Preview */}
          {task.subtasks.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center space-x-1 mt-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors duration-200"
            >
              {isExpanded ? (
                <ChevronDownIcon className="w-4 h-4" />
              ) : (
                <ChevronRightIcon className="w-4 h-4" />
              )}
              <span>
                {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} subtasks completed
              </span>
            </motion.button>
          )}

          {/* Expanded Subtasks */}
          <AnimatePresence>
            {isExpanded && task.subtasks.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-3 space-y-2 border-t border-gray-200 dark:border-gray-700 pt-3"
              >
                {task.subtasks.map((subtask) => (
                  <motion.div
                    key={subtask.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center space-x-2 group"
                  >
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleSubtask(task.id, subtask.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-all duration-200 ${
                        subtask.completed
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-green-500'
                      }`}
                    >
                      {subtask.completed && (
                        <CheckCircleIcon className="w-2 h-2" />
                      )}
                    </motion.button>
                    <span className={`text-sm flex-1 ${
                      subtask.completed ? 'line-through text-gray-500' : 'text-gray-700 dark:text-gray-300'
                    }`}>
                      {subtask.title}
                    </span>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => deleteSubtask(task.id, subtask.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-all duration-200"
                    >
                      <TrashIcon className="w-3 h-3" />
                    </motion.button>
                  </motion.div>
                ))}
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddSubtask}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors duration-200 flex items-center space-x-1"
                >
                  <PlusIcon className="w-3 h-3" />
                  <span>Add subtask</span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 ml-auto">
          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsEditing(true)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
              aria-label="Edit task"
            >
              <PencilIcon className="w-4 h-4" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleDelete}
              className="p-1 text-gray-400 hover:text-red-600 transition-colors duration-200"
              aria-label="Delete task"
            >
              <TrashIcon className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              setShowMobileMenu(!showMobileMenu);
            }}
            className="sm:hidden p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            aria-label="More options"
          >
            <EllipsisHorizontalIcon className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Mobile Action Menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="sm:hidden absolute top-full right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-1">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setShowMobileMenu(false);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-150"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    handleDelete();
                    setShowMobileMenu(false);
                  }}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors duration-150"
                >
                  <TrashIcon className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}