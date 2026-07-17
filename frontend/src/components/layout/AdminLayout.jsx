import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Prefetch map: khi hover lên menu item, tải trước chunk JS
const prefetchMap = {
    '/admin/san-pham': () => import('../../pages/admin/AdminProducts'),
    '/admin/danh-muc': () => import('../../pages/admin/AdminCategories'),
    '/admin/don-hang': () => import('../../pages/admin/AdminOrders'),
    '/admin/users': () => import('../../pages/admin/AdminUsers'),
    '/admin/inventory': () => import('../../pages/admin/AdminInventory'),
    '/admin/return-requests': () => import('../../pages/admin/AdminReturnRequests'),
    '/admin/promotions': () => import('../../pages/admin/AdminPromotions'),
}
const prefetched = new Set()
const prefetch = (path) => {
    if (prefetched.has(path)) return
    const loader = prefetchMap[path]
    if (loader) {
        prefetched.add(path)
        loader() // trigger download nhưng không cần await
    }
}

const menuConfig = {
    admin: [
        { path: '/admin', label: 'Tổng quan', icon: '📊' },
        { path: '/admin/san-pham', label: 'Sản phẩm', icon: '👕' },
        { path: '/admin/danh-muc', label: 'Danh mục', icon: '📂' },
        { path: '/admin/don-hang', label: 'Đơn hàng', icon: '📦' },
        { path: '/admin/users', label: 'Người dùng', icon: '👥' },
        { path: '/admin/promotions', label: 'Khuyến mãi', icon: '🎟️' },
        { path: '/admin/inventory', label: 'Kho hàng', icon: '📦' },
        { path: '/admin/return-requests', label: 'Đơn hoàn trả', icon: '🔄' },
    ],
    staff: [
        { path: '/staff', label: 'Tổng quan', icon: '📊' },
        { path: '/staff/don-hang', label: 'Đơn hàng', icon: '📦' },
        { path: '/staff/hoan-tra', label: 'Hoàn trả', icon: '↩️' },
    ],
    shipper: [
        { path: '/shipper', label: 'Tổng quan', icon: '📊' },
        { path: '/shipper/giao-hang', label: 'Giao hàng', icon: '🚚' },
    ]
}

const roleLabels = { admin: 'Quản trị viên', staff: 'Nhân viên', shipper: 'Giao vận' }

export default function AdminLayout({ role }) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const { user, logout } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()
    const menu = menuConfig[role] || []

    const handleLogout = () => {
        logout()
        navigate('/dang-nhap')
    }

    const isActive = (path) => {
        if (path === `/${role}`) return location.pathname === path
        return location.pathname.startsWith(path)
    }

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo */}
                <div className="h-16 flex items-center px-6 border-b border-gray-100">
                    <Link to="/" className="text-xl font-light tracking-[0.2em] text-text-primary">
                        ASMAW
                    </Link>
                    <span className="ml-2 text-[10px] font-semibold text-teal-brand bg-teal-brand-light px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {roleLabels[role]}
                    </span>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                    {menu.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            onMouseEnter={() => prefetch(item.path)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive(item.path)
                                ? 'bg-teal-brand-light text-teal-brand'
                                : 'text-text-secondary hover:bg-gray-50 hover:text-text-primary'
                                }`}
                        >
                            <span className="text-base">{item.icon}</span>
                            {item.label}
                        </Link>
                    ))}
                </nav>

                {/* User section */}
                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-teal-brand text-white flex items-center justify-center text-sm font-semibold">
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary truncate">{user?.name || 'User'}</p>
                            <p className="text-xs text-text-muted truncate">{user?.email}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Link
                            to="/"
                            className="flex-1 text-center py-2 text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            Về trang chủ
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="flex-1 py-2 text-xs font-medium text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top navbar */}
                <header className="h-16 bg-white border-b border-gray-100 flex items-center px-4 lg:px-6 gap-4">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-text-secondary"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <div className="flex-1" />
                    <span className="text-xs text-text-muted hidden sm:inline">
                        {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
