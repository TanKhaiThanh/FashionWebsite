import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice, getImageUrl } from '../utils/format'
import { useCart } from '../context/CartContext'
import { promotionService } from '../services/promotionService'

export default function Cart() {
    const { cart, loading, updateQuantity, removeItem } = useCart()
    const [couponCode, setCouponCode] = useState('')
    const [discount, setDiscount] = useState(0)
    const [couponError, setCouponError] = useState('')
    const [applyingCoupon, setApplyingCoupon] = useState(false)

    const handleUpdateQuantity = (id, delta, prevQty) => {
        const newQty = Math.max(1, prevQty + delta)
        updateQuantity(id, newQty)
    }

    const cartItems = cart?.items || []
    const subtotal = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    )
    const shipping = subtotal >= 1000000 ? 0 : 50000
    const total = Math.max(0, subtotal + shipping - discount)

    const applyDiscountData = (c) => {
        if (c.type === 'percent') {
            let calcDiscount = (subtotal * c.value) / 100;
            if (c.max_discount_amount && calcDiscount > c.max_discount_amount) {
                calcDiscount = c.max_discount_amount;
            }
            setDiscount(calcDiscount);
        } else {
            setDiscount(c.value);
        }
    }

    const handleApplyCoupon = async () => {
        if (!couponCode) return;
        const code = couponCode.toUpperCase();

        try {
            setCouponError('');

            // Lấy từ Cache để 0 giây
            const cacheKey = `coupon_${code}`;
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                const data = JSON.parse(cached);
                if (data.valid && data.coupon) {
                    applyDiscountData(data.coupon);
                    return;
                }
            }

            setApplyingCoupon(true);
            const res = await promotionService.validateCoupon(code, subtotal);
            const data = res.data || res;
            if (data.valid && data.coupon) {
                localStorage.setItem(cacheKey, JSON.stringify(data));
                applyDiscountData(data.coupon);
            }
        } catch (error) {
            setCouponError(error.response?.data?.message || 'Mã giảm giá không hợp lệ hoặc đã hết hạn.');
            setDiscount(0);
        } finally {
            setApplyingCoupon(false);
        }
    }

    return (
        <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-text-muted mb-10">
                <Link to="/" className="hover:text-teal-brand transition-colors">Trang chủ</Link>
                <span>/</span>
                <span className="text-text-primary">Giỏ hàng</span>
            </nav>

            <h1 className="text-3xl lg:text-4xl font-light text-text-primary mb-12">
                Giỏ Hàng
            </h1>

            {cartItems.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-text-secondary mb-6">Giỏ hàng của bạn đang trống</p>
                    <Link
                        to="/san-pham"
                        className="inline-block bg-teal-brand text-white text-xs tracking-[0.2em] font-medium px-10 py-4 hover:bg-teal-brand-dark transition-colors"
                    >
                        TIẾP TỤC MUA SẮM
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
                    {/* ===== LEFT: Cart Items ===== */}
                    <div className="lg:col-span-2">
                        {/* Table Header */}
                        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 pb-4 border-b border-border-light text-xs tracking-[0.15em] font-medium text-text-muted">
                            <span>SẢN PHẨM</span>
                            <span className="text-center">GIÁ</span>
                            <span className="text-center">SỐ LƯỢNG</span>
                            <span className="text-right">TỔNG</span>
                            <span className="w-8" />
                        </div>

                        {/* Cart Items */}
                        <div className="divide-y divide-border-light">
                            {cartItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 md:gap-4 py-6 items-center"
                                >
                                    {/* Product */}
                                    <div className="flex gap-5">
                                        <Link to={`/san-pham/${item.product_id || item.id}`} className="w-24 h-32 flex-shrink-0 bg-warm-gray overflow-hidden">
                                            <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                                        </Link>
                                        <div className="flex flex-col justify-center">
                                            <Link to={`/san-pham/${item.id}`} className="text-sm font-medium text-text-primary hover:text-teal-brand transition-colors">
                                                {item.name}
                                            </Link>
                                            <div className="flex flex-col gap-0.5 mt-1">
                                                {item.color && (
                                                    <p className="text-xs text-text-muted">Màu: {item.color}</p>
                                                )}
                                                {item.size && (
                                                    <p className="text-xs text-text-muted">Size: {item.size}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <p className="text-sm text-text-secondary text-center hidden md:block">
                                        {formatPrice(item.price)}
                                    </p>

                                    {/* Quantity */}
                                    <div className="flex items-center justify-center">
                                        <div className="flex items-center border border-border-light">
                                            <button
                                                onClick={() => handleUpdateQuantity(item.id, -1, item.quantity)}
                                                className="w-9 h-9 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors text-sm"
                                            >
                                                −
                                            </button>
                                            <span className="w-10 h-9 flex items-center justify-center text-sm font-medium border-x border-border-light">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => handleUpdateQuantity(item.id, 1, item.quantity)}
                                                className="w-9 h-9 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors text-sm"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <p className="text-sm font-semibold text-text-primary text-right hidden md:block">
                                        {formatPrice(item.price * item.quantity)}
                                    </p>

                                    {/* Remove */}
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="w-8 h-8 flex items-center justify-center text-text-muted hover:text-red-500 transition-colors"
                                        aria-label="Xóa"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ===== RIGHT: Order Summary ===== */}
                    <div>
                        <div className="bg-warm-gray p-8 lg:p-10">
                            <h2 className="text-sm tracking-[0.2em] font-semibold text-text-primary mb-8">
                                TÓM TẮT ĐƠN HÀNG
                            </h2>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Tạm tính</span>
                                    <span className="text-text-primary font-medium">{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Phí vận chuyển</span>
                                    <span className="text-text-primary font-medium">
                                        {shipping === 0 ? 'Miễn phí' : formatPrice(shipping)}
                                    </span>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between text-sm mt-4">
                                        <span className="text-teal-brand">Giảm giá</span>
                                        <span className="text-teal-brand font-medium">
                                            -{formatPrice(discount)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Coupon */}
                            <div className="mb-8">
                                <div className="flex border border-gray-200 bg-white shadow-sm focus-within:border-teal-brand focus-within:ring-1 focus-within:ring-teal-brand transition-all overflow-hidden rounded-sm">
                                    <input
                                        type="text"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        placeholder="MÃ GIẢM GIÁ"
                                        className="w-full min-w-0 flex-1 text-sm px-3 md:px-4 py-3 outline-none bg-transparent placeholder:text-text-muted uppercase tracking-wider font-medium"
                                    />
                                    <button
                                        onClick={handleApplyCoupon}
                                        disabled={applyingCoupon}
                                        className={`px-4 md:px-2 py-3 text-[11px] md:text-xs tracking-[0.15em] font-bold text-white bg-teal-brand hover:bg-teal-brand-dark transition-colors whitespace-nowrap ${applyingCoupon ? 'opacity-75 cursor-not-allowed' : ''}`}
                                    >
                                        {applyingCoupon ? 'CHỜ...' : 'ÁP DỤNG'}
                                    </button>
                                </div>
                                {couponError && (
                                    <p className="text-red-500 text-xs mt-2 px-1">{couponError}</p>
                                )}
                            </div>

                            <div className="border-t border-border-light pt-6 mb-8">
                                <div className="flex justify-between">
                                    <span className="text-sm font-semibold text-text-primary tracking-wide">TỔNG CỘNG</span>
                                    <span className="text-lg font-semibold text-teal-brand">{formatPrice(total)}</span>
                                </div>
                            </div>

                            <Link
                                to="/thanh-toan"
                                className="block w-full bg-teal-brand text-white text-center text-xs tracking-[0.2em] font-medium py-4 hover:bg-teal-brand-dark transition-colors duration-300"
                            >
                                TIẾN HÀNH THANH TOÁN
                            </Link>

                            <p className="text-[11px] text-text-muted text-center mt-4 leading-relaxed">
                                Miễn phí giao hàng cho đơn từ 1.000.000đ
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </main>
    )
}
