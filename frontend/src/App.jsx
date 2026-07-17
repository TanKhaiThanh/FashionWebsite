import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { ToastProvider } from './context/ToastContext'
import ErrorBoundary from './components/ErrorBoundary'
import ProtectedRoute from './components/layout/ProtectedRoute'
import GuestRoute from './components/layout/GuestRoute'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import ToastContainer from './components/ui/Toast'

// Public Pages
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import Collection from './pages/Collection'
import Products from './pages/Products'
import Wishlist from './pages/Wishlist'
import Sale from './pages/Sale'
import About from './pages/About'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import OrderHistory from './pages/OrderHistory'
import PaymentResult from './pages/PaymentResult'

// Dashboard Layout & Pages (Code Splitting)
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'))
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'))
const AdminInventory = lazy(() => import('./pages/admin/AdminInventory'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const AdminReturnRequests = lazy(() => import('./pages/admin/AdminReturnRequests'))
const AdminPromotions = lazy(() => import('./pages/admin/AdminPromotions'))
const StaffDashboard = lazy(() => import('./pages/staff/StaffDashboard'))
const StaffOrders = lazy(() => import('./pages/staff/StaffOrders'))
const StaffReturns = lazy(() => import('./pages/staff/StaffReturns'))
const ShipperDashboard = lazy(() => import('./pages/shipper/ShipperDashboard'))
const ShipperDeliveries = lazy(() => import('./pages/shipper/ShipperDeliveries'))

// Suspense Loader cho Dashboard
const SuspenseLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="flex flex-col items-center">
      <div className="w-10 h-10 border-4 border-teal-brand border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-text-muted text-sm">Đang tải...</p>
    </div>
  </div>
)

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function ClientLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ErrorBoundary>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <ToastContainer />
                  <Routes>
                    {/* === CLIENT ROUTES (Có Header & Footer) === */}
                    <Route element={<ClientLayout />}>
                      {/* Public Routes */}
                      <Route path="/" element={<Home />} />
                      <Route path="/sale" element={<Sale />} />
                      <Route path="/bo-suu-tap" element={<Collection />} />
                      <Route path="/san-pham" element={<Products />} />
                      <Route path="/san-pham/:id" element={<ProductDetail />} />
                      <Route path="/ve-chung-toi" element={<About />} />
                      <Route path="/yeu-thich" element={<Wishlist />} />
                      <Route path="/gio-hang" element={<Cart />} />

                      {/* Guest Only Routes */}
                      <Route element={<GuestRoute />}>
                        <Route path="/dang-nhap" element={<Login />} />
                        <Route path="/dang-ky" element={<Register />} />
                      </Route>

                      {/* Protected User Routes */}
                      <Route element={<ProtectedRoute />}>
                        <Route path="/thanh-toan" element={<Checkout />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/don-hang" element={<OrderHistory />} />
                        <Route path="/payment-result" element={<PaymentResult />} />
                      </Route>

                      {/* Catch-all Not Found Route (cho client) */}
                      <Route path="*" element={<NotFound />} />
                    </Route>

                    {/* === ADMIN DASHBOARD ROUTES === */}
                    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                      <Route element={<Suspense fallback={<SuspenseLoader />}><AdminLayout role="admin" /></Suspense>}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/san-pham" element={<AdminProducts />} />
                        <Route path="/admin/danh-muc" element={<AdminCategories />} />
                        <Route path="/admin/don-hang" element={<AdminOrders />} />
                        <Route path="/admin/users" element={<AdminUsers />} />
                        <Route path="/admin/inventory" element={<AdminInventory />} />
                        <Route path="/admin/return-requests" element={<AdminReturnRequests />} />
                        <Route path="/admin/promotions" element={<AdminPromotions />} />
                      </Route>
                    </Route>

                    {/* === STAFF DASHBOARD ROUTES === */}
                    <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
                      <Route element={<Suspense fallback={<SuspenseLoader />}><AdminLayout role="staff" /></Suspense>}>
                        <Route path="/staff" element={<StaffDashboard />} />
                        <Route path="/staff/don-hang" element={<StaffOrders />} />
                        <Route path="/staff/hoan-tra" element={<StaffReturns />} />
                      </Route>
                    </Route>

                    {/* === SHIPPER DASHBOARD ROUTES === */}
                    <Route element={<ProtectedRoute allowedRoles={['admin', 'shipper']} />}>
                      <Route element={<Suspense fallback={<SuspenseLoader />}><AdminLayout role="shipper" /></Suspense>}>
                        <Route path="/shipper" element={<ShipperDashboard />} />
                        <Route path="/shipper/giao-hang" element={<ShipperDeliveries />} />
                      </Route>
                    </Route>
                  </Routes>
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </ErrorBoundary>
      </BrowserRouter>
    </HelmetProvider>
  )
}
