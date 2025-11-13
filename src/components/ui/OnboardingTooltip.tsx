import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useAppStore } from '../../stores/appStore';
import { ONBOARDING_STEPS } from '../../constants';

export default function OnboardingTooltip() {
  const { onboarding, completeOnboardingStep, skipOnboarding } = useAppStore();
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (onboarding.isActive && onboarding.currentStep < ONBOARDING_STEPS.length) {
      const step = ONBOARDING_STEPS[onboarding.currentStep];
      const element = document.getElementById(step.target);
      setTargetElement(element);
    } else {
      setTargetElement(null);
    }
  }, [onboarding.isActive, onboarding.currentStep]);

  if (!onboarding.isActive || onboarding.currentStep >= ONBOARDING_STEPS.length) {
    return null;
  }

  const currentStep = ONBOARDING_STEPS[onboarding.currentStep];
  const isLastStep = onboarding.currentStep === ONBOARDING_STEPS.length - 1;

  const getTooltipPosition = () => {
    if (!targetElement) return { top: '50%', left: '50%' };

    const rect = targetElement.getBoundingClientRect();
    const tooltipWidth = 320;
    const tooltipHeight = 200;
    
    let top = rect.bottom + 10;
    let left = rect.left + rect.width / 2 - tooltipWidth / 2;

    // Adjust if tooltip would go off screen
    if (left < 10) left = 10;
    if (left + tooltipWidth > window.innerWidth - 10) {
      left = window.innerWidth - tooltipWidth - 10;
    }
    if (top + tooltipHeight > window.innerHeight - 10) {
      top = rect.top - tooltipHeight - 10;
    }

    return { top: `${top}px`, left: `${left}px` };
  };

  const handleNext = () => {
    completeOnboardingStep(currentStep.id);
  };

  const handleSkip = () => {
    skipOnboarding();
  };

  return (
    <AnimatePresence>
      {onboarding.isActive && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={handleSkip}
          />

          {/* Highlight */}
          {targetElement && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed z-50 pointer-events-none"
              style={{
                top: targetElement.getBoundingClientRect().top - 4,
                left: targetElement.getBoundingClientRect().left - 4,
                width: targetElement.getBoundingClientRect().width + 8,
                height: targetElement.getBoundingClientRect().height + 8,
              }}
            >
              <div className="w-full h-full border-2 border-blue-400 rounded-lg animate-pulse" />
            </motion.div>
          )}

          {/* Tooltip */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed z-50 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 w-80"
            style={getTooltipPosition()}
          >
            {/* Progress */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Step {onboarding.currentStep + 1} of {ONBOARDING_STEPS.length}</span>
                <button
                  onClick={handleSkip}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                  aria-label="Skip onboarding"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${((onboarding.currentStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                />
              </div>
            </div>

            {/* Content */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {currentStep.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {currentStep.description}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={handleSkip}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 text-sm font-medium transition-colors duration-200"
              >
                Skip tour
              </button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
              >
                <span>{isLastStep ? 'Finish' : 'Next'}</span>
                <ChevronRightIcon className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}