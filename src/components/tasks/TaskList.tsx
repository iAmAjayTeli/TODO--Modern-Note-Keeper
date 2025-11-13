import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../stores/appStore';
import TaskItem from './TaskItem';

export default function TaskList() {
  const { tasks, setTaskOrder, addNotification } = useAppStore();
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = useState('');

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(tasks.filteredTasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const newOrder = items.map(task => task.id);
    setTaskOrder(newOrder);

    // Announce to screen readers
    setAnnouncement(`Task "${reorderedItem.title}" moved to position ${result.destination.index + 1}`);
    
    addNotification({
      type: 'info',
      title: 'Task Reordered',
      message: 'Task position has been updated',
      duration: 2000,
    });
  };

  const handleTaskSelect = (taskId: string) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
    
    // Announce selection to screen readers
    const task = tasks.filteredTasks.find(t => t.id === taskId);
    if (task) {
      const action = newSelected.has(taskId) ? 'selected' : 'deselected';
      setAnnouncement(`Task "${task.title}" ${action}`);
    }
  };

  if (tasks.isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (tasks.filteredTasks.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12"
        role="status"
        aria-live="polite"
      >
        <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4" aria-hidden="true">
          <svg className="w-12 h-12 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No tasks found
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {tasks.tasks.length === 0 
            ? "Get started by creating your first task!" 
            : "Try adjusting your filters to see more tasks."
          }
        </p>
        <div className="sr-only">
          {tasks.tasks.length === 0 
            ? "Welcome to TaskMaster Pro! You have no tasks yet. Press the Add Task button to create your first task." 
            : "No tasks match your current filters. Try clearing or adjusting your filters to see more tasks."
          }
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4" role="region" aria-label="Task list">
      {/* Screen reader announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      
      {/* Bulk Actions */}
      {selectedTasks.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex items-center justify-between"
          role="status"
          aria-live="polite"
        >
          <span className="text-blue-700 dark:text-blue-300 font-medium">
            {selectedTasks.size} task{selectedTasks.size !== 1 ? 's' : ''} selected
          </span>
          <div className="flex space-x-2" role="toolbar" aria-label="Bulk actions">
            <button 
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors duration-200"
              aria-label="Complete all selected tasks"
            >
              Complete All
            </button>
            <button 
              className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors duration-200"
              aria-label="Delete all selected tasks"
            >
              Delete All
            </button>
          </div>
        </motion.div>
      )}

      {/* Task List */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="tasks">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={`space-y-3 transition-colors duration-200 ${
                snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-blue-900/10 rounded-lg p-2' : ''
              }`}
              role="list"
              aria-label="Task list"
              aria-describedby={snapshot.isDraggingOver ? 'drag-instructions' : undefined}
            >
              {/* Drag instructions for screen readers */}
              <div id="drag-instructions" className="sr-only">
                Drag and drop to reorder tasks. Use space bar to lift, arrow keys to move, and space bar to drop.
              </div>
              <AnimatePresence>
                {tasks.filteredTasks.map((task, index) => (
                  <Draggable key={task.id} draggableId={task.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`transition-all duration-200 ${
                          snapshot.isDragging ? 'rotate-2 scale-105' : ''
                        }`}
                        role="listitem"
                        aria-label={`Task: ${task.title}`}
                        aria-describedby={snapshot.isDragging ? `task-${task.id}-dragging` : undefined}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleTaskSelect(task.id);
                          }
                        }}
                      >
                        {snapshot.isDragging && (
                          <div id={`task-${task.id}-dragging`} className="sr-only" aria-live="assertive">
                            Dragging task: {task.title}
                          </div>
                        )}
                        <TaskItem
                          task={task}
                          isSelected={selectedTasks.has(task.id)}
                          isDragging={snapshot.isDragging}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
              </AnimatePresence>
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}