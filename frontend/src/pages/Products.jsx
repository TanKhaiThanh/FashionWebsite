import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { formatPrice } from '../utils/format'
import { catalogService } from '../services/catalogService'
import ProductSkeleton from '../components/ui/ProductSkeleton'
import Pagination from '../components/ui/Pagination'
import { useWishlist } from '../context/WishlistContext'


export default function Products() {
    const { toggleWishlist, isInWishlist } = useWishlist()
    const [selectedSize, setSelectedSize] = useState('S')
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchParams] = useSearchParams()
    const searchQuery = searchParams.get('search') || ''

    // Pagination state
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 })

    const fetchProducts = async (page = 1) => {
        setLoading(true)
        try {
            const params = { page }
            if (searchQuery) params.search = searchQuery

            const res = await catalogService.getProducts(params)

            const items = Array.isArray(res) ? res : (res.data || [])
            setProducts(items)

            if (res.meta) {
                setPagination({ currentPage: res.meta.current_page, totalPages: res.meta.last_page })
            }
        } catch (error) {
            console.error("Failed to fetch products:", error)
        } finally {
            setLoading(false)
        }
    }

    // Load khi search thay đổi
    useEffect(() => {
        fetchProducts(1) // reset về trang 1
    }, [searchQuery])

    return (
        <main className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10">
            <div className="flex flex-col lg:flex-row gap-10">

                {/* Sidebar */}
                <aside className="w-full lg:w-60 flex-shrink-0">
                    <h1 className="text-2xl font-medium text-text-primary mb-10">Sản phẩm</h1>

                    {/* DANH MỤC */}
                    <div className="mb-6 border-b border-border-light pb-6">
                        <div className="flex justify-between items-center mb-4 cursor-pointer">
                            <h3 className="text-xs font-bold tracking-wider text-text-primary uppercase">Danh Mục</h3>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 text-teal-brand bg-white border-border-light focus:ring-teal-brand accent-teal-brand" />
                                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">Áo Khoác</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" defaultChecked className="w-4 h-4 text-teal-brand bg-white border-border-light focus:ring-teal-brand accent-teal-brand" />
                                <span className="text-sm text-text-primary font-medium transition-colors">Đồ Len</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 text-teal-brand bg-white border-border-light focus:ring-teal-brand accent-teal-brand" />
                                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">Đồ May Đo</span>
                            </label>
                        </div>
                    </div>

                    {/* KÍCH CỠ */}
                    <div className="mb-6 border-b border-border-light pb-6">
                        <div className="flex justify-between items-center mb-4 cursor-pointer">
                            <h3 className="text-xs font-bold tracking-wider text-text-primary uppercase">Kích Cỡ</h3>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {['XS', 'S', 'M', 'L', 'XL'].map((size) => (
                                <button
                                    key={size}
                                    onClick={() => setSelectedSize(size)}
                                    className={`w-9 h-9 flex items-center justify-center text-xs font-medium border ${selectedSize === size
                                        ? 'bg-teal-brand text-white border-teal-brand'
                                        : 'bg-white text-text-secondary border-border-light hover:border-text-primary'
                                        } transition-colors`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* MÀU SẮC */}
                    <div className="mb-6 border-b border-border-light pb-6">
                        <div className="flex justify-between items-center mb-4 cursor-pointer">
                            <h3 className="text-xs font-bold tracking-wider text-text-primary uppercase">Màu Sắc</h3>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="w-6 h-6 rounded-full bg-[#111111] border border-transparent"></button>
                            <button className="w-6 h-6 rounded-full bg-white border border-border-light hover:border-text-primary"></button>
                            <div className="w-6 h-6 rounded-full border-[1.5px] border-teal-brand flex items-center justify-center cursor-pointer p-[2px]">
                                <div className="w-full h-full rounded-full bg-teal-brand"></div>
                            </div>
                            <button className="w-6 h-6 rounded-full bg-[#e5e5e5] border border-transparent hover:border-text-primary"></button>
                        </div>
                    </div>

                    {/* GIÁ CẢ */}
                    <div className="mb-6 border-border-light pb-6">
                        <div className="flex justify-between items-center mb-6 cursor-pointer">
                            <h3 className="text-xs font-bold tracking-wider text-text-primary uppercase">Giá Cả</h3>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <div className="relative w-full h-1 bg-[#e5e5e5] rounded-full mb-4">
                            <div className="absolute left-[0%] right-[60%] h-full bg-teal-brand rounded-full"></div>
                            <div className="absolute left-[40%] top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-teal-brand rounded-full shadow-sm cursor-grab"></div>
                        </div>
                        <div className="flex justify-between items-center text-xs text-text-secondary font-medium">
                            <span>$0</span>
                            <span>$2000+</span>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex-1">
                    {/* Top Filter Bar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 pt-10">
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span className="text-text-secondary">{products.length} Kết quả {searchQuery ? `cho "${searchQuery}"` : ''}</span>
                            <span className="text-border-light hidden md:inline">|</span>

                            {/* Active Tags */}
                            <div className="flex items-center gap-2">
                                <span className="bg-[#f2f2f2] text-text-primary px-3 py-1.5 text-xs font-medium rounded-full flex items-center gap-2">
                                    Đồ Len
                                    <button className="hover:text-text-secondary">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                                <span className="bg-[#f2f2f2] text-text-primary px-3 py-1.5 text-xs font-medium rounded-full flex items-center gap-2">
                                    Size S
                                    <button className="hover:text-text-secondary">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            </div>
                            <button className="text-xs text-text-secondary underline hover:text-text-primary underline-offset-2 ml-1">
                                Xóa Tất Cả
                            </button>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-text-primary">
                            <span className="font-semibold text-text-secondary text-xs">Sắp Xếp Theo</span>
                            <button className="flex items-center gap-1 font-medium hover:text-teal-brand transition-colors">
                                Đề Xuất
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Grid Layout */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                        {loading ? (
                            Array.from({ length: 6 }).map((_, idx) => <ProductSkeleton key={idx} />)
                        ) : (products.length > 0 ? products : []).map((product) => (
                            <Link key={product.id} to={`/san-pham/${product.id}`} className="group block">
                                <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-warm-gray">
                                    {product.isNew && (
                                        <span className="absolute top-3 left-3 bg-white px-2 py-1 text-[10px] font-bold tracking-widest text-text-primary uppercase z-10 shadow-sm">
                                            MỚI
                                        </span>
                                    )}
                                    <img
                                        src={product.image || (product.images && product.images[0]) || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80'}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                    />
                                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    <button
                                        onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
                                        className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/90 rounded-full z-20 text-text-muted hover:text-red-500 transition-all shadow-sm lg:opacity-0 lg:group-hover:opacity-100 ${isInWishlist(product.id) ? 'text-red-500 lg:opacity-100' : ''}`}
                                        aria-label="Yêu thích"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill={isInWishlist(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="flex justify-between items-start gap-4 mb-1">
                                    <h3 className="text-sm font-medium text-text-primary leading-tight group-hover:text-teal-brand transition-colors">
                                        {product.name}
                                    </h3>
                                    <span className="text-sm font-medium text-teal-brand">
                                        {formatPrice(product.price)}
                                    </span>
                                </div>
                                <p className="text-[11px] font-medium text-text-muted">
                                    {product.subtitle || product.category?.name || product.category || ''}
                                </p>
                            </Link>
                        ))}
                    </div>

                    {/* Pagination */}
                    {products.length === 0 && !loading ? (
                        <div className="py-20 text-center">
                            <p className="text-text-muted">Không tìm thấy sản phẩm nào.</p>
                        </div>
                    ) : (
                        <div className="mt-12 mb-8">
                            <Pagination
                                currentPage={pagination.currentPage}
                                totalPages={pagination.totalPages}
                                onPageChange={fetchProducts}
                            />
                        </div>
                    )}

                </div>
            </div>
        </main>
    )
}
