import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAppStore } from '../../stores/appStore';

export default function NotificationContainer() {
  const { notifications, removeNotification } = useAppStore();

  if (notifications.notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2" role="region" aria-label="Notifications" aria-live="polite" aria-atomic="false">
      <AnimatePresence>
        {notifications.notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className={`w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border-l-4 p-4 flex items-start space-x-3 ${
              notification.type === 'success' ? 'border-green-500' :
              notification.type === 'error' ? 'border-red-500' :
              notification.type === 'warning' ? 'border-yellow-500' :
              'border-blue-500'
            }`}
          >
            <div className="flex-shrink-0">
              {notification.type === 'success' && (
                <CheckCircleIcon className="w-5 h-5 text-green-500" aria-hidden="true" />
              )}
              {notification.type === 'error' && (
                <ExclamationCircleIcon className="w-5 h-5 text-red-500" aria-hidden="true" />
              )}
              {notification.type === 'warning' && (
                <ExclamationCircleIcon className="w-5 h-5 text-yellow-500" aria-hidden="true" />
              )}
              {notification.type === 'info' && (
                <InformationCircleIcon className="w-5 h-5 text-blue-500" aria-hidden="true" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className={`text-sm font-medium ${
                notification.type === 'success' ? 'text-green-800 dark:text-green-200' :
                notification.type === 'error' ? 'text-red-800 dark:text-red-200' :
                notification.type === 'warning' ? 'text-yellow-800 dark:text-yellow-200' :
                'text-blue-800 dark:text-blue-200'
              }`}>
                {notification.title}
              </h4>
              <p className={`mt-1 text-sm ${
                notification.type === 'success' ? 'text-green-700 dark:text-green-300' :
                notification.type === 'error' ? 'text-red-700 dark:text-red-300' :
                notification.type === 'warning' ? 'text-yellow-700 dark:text-yellow-300' :
                'text-blue-700 dark:text-blue-300'
              }`}>
                {notification.message}
              </p>
              
              {notification.action && (
                <button
                  onClick={() => {
                    notification.action?.onClick();
                    removeNotification(notification.id);
                  }}
                  className={`mt-2 text-sm font-medium ${
                    notification.type === 'success' ? 'text-green-600 hover:text-green-800 dark:hover:text-green-400' :
                    notification.type === 'error' ? 'text-red-600 hover:text-red-800 dark:hover:text-red-400' :
                    notification.type === 'warning' ? 'text-yellow-600 hover:text-yellow-800 dark:hover:text-yellow-400' :
                    'text-blue-600 hover:text-blue-800 dark:hover:text-blue-400'
                  } transition-colors duration-200`}
                >
                  {notification.action.label}
                </button>
              )}
            </div>
            
            <button
              onClick={() => removeNotification(notification.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  removeNotification(notification.id);
                }
              }}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded"
              aria-label={`Close notification: ${notification.title}`}
              tabIndex={0}
            >
              <XMarkIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}