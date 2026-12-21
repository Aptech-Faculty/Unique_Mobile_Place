import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import AnnouncementBar from '../components/store/AnnouncementBar';
import Header from '../components/store/Header';
import Footer from '../components/store/Footer';
import CartDrawer from '../components/store/CartDrawer';

export default function StoreLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
