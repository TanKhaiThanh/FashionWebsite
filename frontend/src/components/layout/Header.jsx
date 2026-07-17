import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'

const navLinks = [
    { path: '/sale', label: 'SALE' },
    { path: '/bo-suu-tap', label: 'BỘ SƯU TẬP' },
    { path: '/san-pham', label: 'SẢN PHẨM' },
    { path: '/ve-chung-toi', label: 'VỀ CHÚNG TÔI' },
]

export default function Header() {
    const [mobileOpen, setMobileOpen] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const location = useLocation()
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const { cart, clearCart, fetchCart } = useCart()
    const cartCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border-light">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
                <div className="flex items-center justify-between h-20">

                    {/* Logo */}
                    <Link to="/" className="flex-shrink-0">
                        <h1 className="text-2xl font-semibold tracking-[0.15em] text-text-primary">
                            ASMAW
                        </h1>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-10">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`text-xs tracking-[0.2em] font-medium transition-colors duration-300 hover:text-teal-brand ${location.pathname === link.path
                                    ? 'text-teal-brand'
                                    : 'text-text-secondary'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Right Icons */}
                    <div className="flex items-center gap-5">
                        {/* Search */}
                        <div className="flex items-center">
                            <div className={`overflow-hidden transition-all duration-300 ${isSearchOpen ? 'w-48 opacity-100 mr-2' : 'w-0 opacity-0 mr-0'}`}>
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && searchQuery.trim()) {
                                            navigate(`/san-pham?search=${encodeURIComponent(searchQuery.trim())}`)
                                            setIsSearchOpen(false)
                                            setSearchQuery('')
                                        }
                                    }}
                                    className="w-full text-sm py-1 border-b border-border-light focus:border-teal-brand outline-none bg-transparent text-text-primary placeholder:text-text-muted transition-colors delay-100"
                                    autoFocus={isSearchOpen}
                                />
                            </div>
                            <button
                                className={`hover:text-teal-brand transition-colors ${isSearchOpen ? 'text-teal-brand' : 'text-text-primary'}`}
                                onClick={() => setIsSearchOpen(!isSearchOpen)}
                                aria-label="Tìm kiếm"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    {isSearchOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                                    )}
                                </svg>
                            </button>
                        </div>

                        {/* Wishlist */}
                        <Link to="/yeu-thich" className="text-text-primary hover:text-teal-brand transition-colors" aria-label="Yêu thích">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                        </Link>

                        {/* Cart */}
                        <Link to="/gio-hang" className="relative text-text-primary hover:text-teal-brand transition-colors" aria-label="Giỏ hàng">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                            </svg>
                            {cartCount > 0 && (
                                <span className="absolute -top-1.5 -right-2 bg-teal-brand text-white text-[10px] font-medium rounded-full w-4 h-4 flex items-center justify-center">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Account */}
                        {!user ? (
                            <Link to="/dang-nhap" className="text-text-primary hover:text-teal-brand transition-colors" aria-label="Tài khoản">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                </svg>
                            </Link>
                        ) : (
                            <div className="relative">
                                <button
                                    className="flex items-center text-text-primary hover:text-teal-brand transition-colors"
                                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                                >
                                    <div className="w-6 h-6 rounded-full bg-teal-brand text-white flex items-center justify-center text-xs font-semibold uppercase">
                                        {user.email ? user.email.charAt(0) : 'U'}
                                    </div>
                                </button>

                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-3 w-52 bg-white border border-border-light shadow-lg py-2 z-50">
                                        <div className="px-4 py-2 border-b border-border-light mb-2">
                                            <p className="text-sm font-medium text-text-primary truncate">{user.name || user.email}</p>
                                            <p className="text-[10px] text-teal-brand uppercase font-bold tracking-wider mt-1">{user.role}</p>
                                        </div>

                                        <Link to="/profile" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2 text-sm text-text-secondary hover:bg-gray-50 hover:text-teal-brand transition-colors">Hồ sơ</Link>
                                        <Link to="/don-hang" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2 text-sm text-text-secondary hover:bg-gray-50 hover:text-teal-brand transition-colors">Đơn hàng</Link>

                                        {/* Dynamic Role Navigation */}
                                        {user.role === 'admin' && (
                                            <Link to="/admin" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2 text-sm text-teal-brand bg-teal-50 hover:bg-teal-100 transition-colors mt-2 font-medium">Bảng điều khiển Admin</Link>
                                        )}
                                        {user.role === 'staff' && (
                                            <Link to="/staff" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2 text-sm text-teal-brand bg-teal-50 hover:bg-teal-100 transition-colors mt-2 font-medium">Quản lý Cửa Hàng</Link>
                                        )}
                                        {user.role === 'shipper' && (
                                            <Link to="/shipper" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2 text-sm text-teal-brand bg-teal-50 hover:bg-teal-100 transition-colors mt-2 font-medium">Quản lý Giao Vận</Link>
                                        )}

                                        <div className="border-t border-border-light mt-2 pt-2">
                                            <button
                                                onClick={() => {
                                                    logout();
                                                    localStorage.removeItem('guest_id');
                                                    clearCart();
                                                    fetchCart();
                                                    setIsProfileOpen(false);
                                                }}
                                                className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                                            >
                                                Đăng xuất
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Mobile Menu Toggle */}
                        <button
                            className="md:hidden text-text-primary"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            aria-label="Menu"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                {mobileOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Nav */}
            {mobileOpen && (
                <div className="md:hidden bg-white border-t border-border-light animate-in slide-in-from-top">
                    <nav className="flex flex-col px-6 py-6 gap-5">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`text-sm tracking-[0.15em] font-medium ${location.pathname === link.path
                                    ? 'text-teal-brand'
                                    : 'text-text-secondary'
                                    }`}
                                onClick={() => setMobileOpen(false)}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            )}
        </header>
    )
}
