import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/format'
import { promotionService } from '../services/promotionService'
import { useWishlist } from '../context/WishlistContext'

const mockSaleProducts = [
    { id: 10, name: 'Áo Len Vặn Thừng Cashmere', originalPrice: 1250, price: 850, subtitle: 'Trắng Kem', image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80', isNew: false, discount: '-32%' },
    { id: 11, name: 'Quần Linen Xếp Ly', originalPrice: 900, price: 450, subtitle: 'Màu Cát', image: 'https://images.unsplash.com/photo-1594883501710-184f475f4585?w=600&q=80', isNew: false, discount: '-50%' },
    { id: 12, name: 'Áo Sơ Mi Poplin Oversized', originalPrice: 500, price: 295, subtitle: 'Trắng Optic', image: 'https://images.unsplash.com/photo-1604695573706-53170668f6a6?w=600&q=80', isNew: false, discount: '-41%' },
    { id: 13, name: 'Áo Thun Pha Lụa Essential', originalPrice: 400, price: 220, subtitle: 'Màu Obsidian', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', isNew: false, discount: '-45%' },
    { id: 14, name: 'Áo Khoác Dạ Dáng Đứng', originalPrice: 1500, price: 1200, subtitle: 'Màu Charcoal', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80', isNew: false, discount: '-20%' },
]


export default function Sale() {
    const [selectedSize, setSelectedSize] = useState('All')
    const [coupons, setCoupons] = useState([])
    const { toggleWishlist, isInWishlist } = useWishlist()

    useEffect(() => {
        const fetchCoupons = async () => {
            try {
                const res = await promotionService.getCoupons()
                setCoupons(Array.isArray(res) ? res : (res.data || []))
            } catch (err) {
                console.error("Failed to load coupons", err)
            }
        }
        fetchCoupons()
    }, [])

    return (
        <main className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10">
            {/* Sale Banner */}
            <div className="bg-[#5a1a1a] text-white flex flex-col items-center justify-center p-12 lg:p-20 mb-12 text-center">
                <h1 className="text-3xl lg:text-5xl font-light tracking-[0.2em] uppercase mb-4">End of Season Sale</h1>
                <p className="text-sm font-medium tracking-widest text-white/80">ƯU ĐÃI LÊN ĐẾN 50% - ITEMS THIẾT YẾU MÙA NÀY</p>
            </div>

            {/* Coupons Section */}
            {coupons.length > 0 && (
                <div className="mb-12">
                    <h2 className="text-xl font-medium text-text-primary mb-6">Mã Giảm Giá Của Bạn</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {coupons.map(coupon => (
                            <div key={coupon.id} className="border border-border-light border-dashed p-6 bg-warm-gray relative overflow-hidden group hover:border-[#5a1a1a] transition-colors">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-[#5a1a1a] text-white rotate-45 translate-x-8 -translate-y-8 flex items-end justify-center pb-2 text-[10px] font-bold tracking-widest uppercase">
                                    HOT
                                </div>
                                <h3 className="text-lg font-bold text-[#5a1a1a] mb-2">{coupon.code}</h3>
                                <p className="text-sm text-text-secondary mb-4">{coupon.description || `Giảm ${coupon.discount_percent}% cho các đơn hàng`}</p>
                                <button className="text-xs font-semibold tracking-wider text-text-primary border-b border-text-primary uppercase pb-1 hover:text-[#5a1a1a] hover:border-[#5a1a1a] transition-colors">
                                    SAO CHÉP MÃ
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-10">

                {/* Sidebar Mini */}
                <aside className="w-full lg:w-60 flex-shrink-0">
                    <h2 className="text-2xl font-medium text-text-primary mb-10">Lọc Khuyến Mãi</h2>

                    {/* MỨC GIẢM */}
                    <div className="mb-6 border-b border-border-light pb-6">
                        <h3 className="text-xs font-bold tracking-wider text-text-primary uppercase mb-4">Mức Giảm</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" defaultChecked className="w-4 h-4 text-[#5a1a1a] bg-white border-border-light focus:ring-[#5a1a1a] accent-[#5a1a1a]" />
                                <span className="text-sm font-medium text-text-primary transition-colors">70% - 50%</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" defaultChecked className="w-4 h-4 text-[#5a1a1a] bg-white border-border-light focus:ring-[#5a1a1a] accent-[#5a1a1a]" />
                                <span className="text-sm font-medium text-text-primary transition-colors">40% - 30%</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 text-[#5a1a1a] bg-white border-border-light focus:ring-[#5a1a1a] accent-[#5a1a1a]" />
                                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">Dưới 30%</span>
                            </label>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex-1">
                    {/* Top Filter Bar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-border-light pb-4">
                        <div className="text-sm text-text-secondary font-medium">
                            Hiển thị <span className="text-text-primary">{mockSaleProducts.length}</span> sản phẩm Sale
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-primary">
                            <span className="font-semibold text-text-secondary text-xs">Sắp Xếp Theo</span>
                            <button className="flex items-center gap-1 font-medium hover:text-[#5a1a1a] transition-colors">
                                Mức Giảm Cao Nhất
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Grid Layout Sale */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                        {mockSaleProducts.map((product) => (
                            <Link key={product.id} to={`/san-pham/${product.id}`} className="group block">
                                <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-warm-gray">
                                    {/* Discount Badge */}
                                    <span className="absolute top-3 left-3 bg-[#5a1a1a] text-white px-2.5 py-1 text-[11px] font-bold tracking-widest text-text-primary z-10 shadow-sm">
                                        {product.discount}
                                    </span>
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                    />
                                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    <button
                                        onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
                                        className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/90 rounded-full z-20 text-text-muted hover:text-red-500 transition-all shadow-sm opacity-0 group-hover:opacity-100 ${isInWishlist(product.id) ? 'text-red-500 opacity-100' : ''}`}
                                        aria-label="Yêu thích"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill={isInWishlist(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="flex justify-between items-start gap-4 mb-1">
                                    <h3 className="text-sm font-medium text-text-primary leading-tight group-hover:text-[#5a1a1a] transition-colors">
                                        {product.name}
                                    </h3>
                                    <div className="text-right flex flex-col items-end">
                                        <span className="text-sm font-bold text-[#5a1a1a]">
                                            {formatPrice(product.price)}
                                        </span>
                                        <span className="text-xs text-text-muted line-through">
                                            {formatPrice(product.originalPrice)}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-[11px] font-medium text-text-muted mt-1">
                                    {product.subtitle}
                                </p>
                            </Link>
                        ))}
                    </div>

                    {/* Load More */}
                    <div className="flex justify-center mt-16 mb-8">
                        <button className="border border-[#5a1a1a] text-[#5a1a1a] text-xs font-semibold tracking-[0.2em] px-10 py-3 uppercase hover:bg-[#5a1a1a] hover:text-white transition-colors duration-300">
                            TẢI THÊM 24 SẢN PHẨM KHÁC
                        </button>
                    </div>

                </div>
            </div>
        </main>
    )
}
