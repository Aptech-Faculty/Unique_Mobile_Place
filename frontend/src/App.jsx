import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PageLoader } from './components/common/Loaders';
import ScrollToTop from './components/common/ScrollToTop';
import StoreLayout from './layouts/StoreLayout';
import AccountLayout from './layouts/AccountLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

// Storefront
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import WishlistPage from './pages/WishlistPage';
import BrandsPage from './pages/BrandsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import NotFoundPage from './pages/NotFoundPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Account
import AccountOverview from './pages/AccountOverview';
import AccountProfile from './pages/AccountProfile';
import AccountOrders from './pages/AccountOrders';
import AccountOrderDetails from './pages/AccountOrderDetails';
import AccountWishlist from './pages/AccountWishlist';
import AccountAddresses from './pages/AccountAddresses';
import AccountPassword from './pages/AccountPassword';

// Admin (lazy loaded)
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./admin/AdminProducts'));
const AdminProductForm = lazy(() => import('./admin/AdminProductForm'));
const AdminBrands = lazy(() => import('./admin/AdminBrands'));
const AdminCategories = lazy(() => import('./admin/AdminCategories'));
const AdminOrders = lazy(() => import('./admin/AdminOrders'));
const AdminOrderDetails = lazy(() => import('./admin/AdminOrderDetails'));
const AdminCustomers = lazy(() => import('./admin/AdminCustomers'));
const AdminReviews = lazy(() => import('./admin/AdminReviews'));
const AdminCoupons = lazy(() => import('./admin/AdminCoupons'));
const AdminContent = lazy(() => import('./admin/AdminContent'));
const AdminSubscribers = lazy(() => import('./admin/AdminSubscribers'));
const AdminSettings = lazy(() => import('./admin/AdminSettings'));

function Lazy({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/order-confirmation/:id" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route path="/account" element={<ProtectedRoute><AccountLayout /></ProtectedRoute>}>
            <Route index element={<AccountOverview />} />
            <Route path="profile" element={<AccountProfile />} />
            <Route path="orders" element={<AccountOrders />} />
            <Route path="orders/:id" element={<AccountOrderDetails />} />
            <Route path="wishlist" element={<AccountWishlist />} />
            <Route path="addresses" element={<AccountAddresses />} />
            <Route path="password" element={<AccountPassword />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<Lazy><AdminDashboard /></Lazy>} />
          <Route path="products" element={<Lazy><AdminProducts /></Lazy>} />
          <Route path="products/new" element={<Lazy><AdminProductForm /></Lazy>} />
          <Route path="products/:id/edit" element={<Lazy><AdminProductForm /></Lazy>} />
          <Route path="brands" element={<Lazy><AdminBrands /></Lazy>} />
          <Route path="categories" element={<Lazy><AdminCategories /></Lazy>} />
          <Route path="orders" element={<Lazy><AdminOrders /></Lazy>} />
          <Route path="orders/:id" element={<Lazy><AdminOrderDetails /></Lazy>} />
          <Route path="customers" element={<Lazy><AdminCustomers /></Lazy>} />
          <Route path="reviews" element={<Lazy><AdminReviews /></Lazy>} />
          <Route path="coupons" element={<Lazy><AdminCoupons /></Lazy>} />
          <Route path="content" element={<Lazy><AdminContent /></Lazy>} />
          <Route path="subscribers" element={<Lazy><AdminSubscribers /></Lazy>} />
          <Route path="settings" element={<Lazy><AdminSettings /></Lazy>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </>
  );
}
