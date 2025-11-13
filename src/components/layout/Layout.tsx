import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Header from './Header';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import NotificationContainer from '../ui/NotificationContainer';
import OnboardingTooltip from '../ui/OnboardingTooltip';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Header />
      <MobileNav />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 md:ml-64 pt-16 min-h-screen transition-all duration-300">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 sm:p-6 lg:p-8"
          >
            {children}
          </motion.div>
        </main>
      </div>
      <NotificationContainer />
      <OnboardingTooltip />
    </div>
  );
}