import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatPrice, getImageUrl } from '../utils/format'
import { useCart } from '../context/CartContext'
import { orderService } from '../services/orderService'
import { paymentService } from '../services/paymentService'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

export default function Checkout() {
    const navigate = useNavigate()
    const { user } = useAuth()
    const { cart, clearCart } = useCart()
    const [loading, setLoading] = useState(false)
    const toast = useToast()
    // Kích hoạt máy chủ ngầm lúc khách hàng đang mải điền form
    useEffect(() => {
        orderService.getOrderHistory().catch(() => { });
        paymentService.createPaymentUrl({}).catch(() => { });
    }, []);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        district: '',
        note: '',
        paymentMethod: 'cod',
    })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!cart?.items?.length) {
            toast.error('Giỏ hàng của bạn đang trống!')
            return
        }

        setLoading(true)
        try {
            const orderPayload = {
                user_id: user?.id || 1, // Fallback cho demo nếu chưa đăng nhập
                subtotal: subtotal,
                total_amount: total,
                shipping_address: `${formData.address}, ${formData.district}, ${formData.city}`,
                payment_method: formData.paymentMethod.toUpperCase(),
                items: cart.items.map(item => ({
                    product_id: item.product_id || item.id,
                    product_name: item.name || 'Sản phẩm',
                    price: item.price,
                    quantity: item.quantity
                }))
            }

            // Giải quyết nhanh 0s cho COD (Vì chỉ cần ghi sổ DB)
            if (formData.paymentMethod === 'cod') {
                orderService.createOrder(orderPayload).catch(e => console.error(e));
                clearCart();
                navigate('/payment-result?status=success');
                return;
            }

            // Với thanh toán bên thứ 3 (VNPay) & Ngân hàng thì phải chờ API xác nhận
            const res = await orderService.createOrder(orderPayload)
            const orderData = res.data || res

            if (formData.paymentMethod === 'vnpay') {
                toast.info('Đang chuyển hướng ra cổng thanh toán VNPay...')
                try {
                    const paymentRes = await paymentService.createPaymentUrl({
                        order_id: orderData.id,
                        amount: orderData.total_amount || total,
                        order_desc: `Thanh toan don hang ${orderData.id}`
                    })
                    const payUrl = paymentRes?.data?.payment_url || paymentRes?.payment_url
                    if (payUrl) {
                        window.location.href = payUrl
                        return
                    }
                } catch (err) {
                    console.error('Không tạo được VNPay URL', err)
                    toast.error('Cổng thanh toán đang bảo trì, vui lòng chọn COD.')
                    setLoading(false)
                    return
                }
            }

            // Fallback thành công nếu là COD, Bank hoặc VNPay URL fail
            navigate('/payment-result?status=success')
        } catch (error) {
            console.error("Order creation failed", error)
            toast.error('Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại.')
        } finally {
            setLoading(false)
        }
    }

    const orderItems = cart?.items || []
    const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0)
    const shipping = subtotal >= 1000000 ? 0 : 50000
    const total = subtotal + shipping

    return (
        <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-text-muted mb-10">
                <Link to="/" className="hover:text-teal-brand transition-colors">Trang chủ</Link>
                <span>/</span>
                <Link to="/gio-hang" className="hover:text-teal-brand transition-colors">Giỏ hàng</Link>
                <span>/</span>
                <span className="text-text-primary">Thanh toán</span>
            </nav>

            <h1 className="text-3xl lg:text-4xl font-light text-text-primary mb-12">
                Thanh Toán
            </h1>

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
                    {/* ===== LEFT: Shipping Info ===== */}
                    <div className="lg:col-span-2 space-y-10">
                        {/* Contact */}
                        <div>
                            <h2 className="text-xs tracking-[0.2em] font-semibold text-text-primary mb-6">
                                THÔNG TIN LIÊN HỆ
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <div>
                                    <label className="text-xs text-text-muted mb-2 block">Họ và tên *</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted mb-2 block">Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted mb-2 block">Số điện thoại *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                            <h2 className="text-xs tracking-[0.2em] font-semibold text-text-primary mb-6">
                                ĐỊA CHỈ GIAO HÀNG
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <div className="md:col-span-2">
                                    <label className="text-xs text-text-muted mb-2 block">Địa chỉ *</label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        required
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted mb-2 block">Tỉnh / Thành phố *</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        required
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted mb-2 block">Phường / Xã *</label>
                                    <input
                                        type="text"
                                        name="district"
                                        value={formData.district}
                                        onChange={handleChange}
                                        required
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs text-text-muted mb-2 block">Ghi chú</label>
                                    <input
                                        type="text"
                                        name="note"
                                        value={formData.note}
                                        onChange={handleChange}
                                        placeholder="Ghi chú thêm cho đơn hàng..."
                                        className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent placeholder:text-text-muted"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div>
                            <h2 className="text-xs tracking-[0.2em] font-semibold text-text-primary mb-6">
                                PHƯƠNG THỨC THANH TOÁN
                            </h2>
                            <div className="space-y-4">
                                {[
                                    { value: 'cod', label: 'Thanh toán khi nhận hàng (COD)' },
                                    { value: 'bank', label: 'Chuyển khoản ngân hàng' },
                                    { value: 'vnpay', label: 'Ví VNPAY' },
                                ].map((method) => (
                                    <label
                                        key={method.value}
                                        className={`flex items-center gap-4 p-4 border cursor-pointer transition-colors ${formData.paymentMethod === method.value
                                            ? 'border-teal-brand bg-teal-brand-light'
                                            : 'border-border-light hover:border-text-muted'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value={method.value}
                                            checked={formData.paymentMethod === method.value}
                                            onChange={handleChange}
                                            className="accent-teal-brand w-4 h-4"
                                        />
                                        <span className="text-sm text-text-primary">{method.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ===== RIGHT: Order Summary ===== */}
                    <div>
                        <div className="bg-warm-gray p-8 lg:p-10 sticky top-28">
                            <h2 className="text-xs tracking-[0.2em] font-semibold text-text-primary mb-8">
                                ĐƠN HÀNG CỦA BẠN
                            </h2>

                            <div className="space-y-5 mb-8">
                                {orderItems.map((item, i) => (
                                    <div key={i} className="flex justify-between gap-4">
                                        <div className="flex gap-4 items-center">
                                            <div className="w-16 h-20 flex-shrink-0 bg-warm-gray overflow-hidden">
                                                <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-text-primary mb-1">{item.name}</p>
                                                <p className="text-xs text-text-muted">
                                                    {item.color || item.size ? `${[item.color, item.size].filter(Boolean).join(' / ')}` : ''}
                                                </p>
                                                <p className="text-xs text-text-muted mt-0.5">
                                                    Số lượng: {item.quantity}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium text-text-primary whitespace-nowrap pt-2">
                                            {formatPrice(item.price * item.quantity)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3 border-t border-border-light pt-6 mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Tạm tính</span>
                                    <span className="text-text-primary">{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Phí vận chuyển</span>
                                    <span className={shipping === 0 ? "text-teal-brand font-medium" : "text-text-primary font-medium"}>
                                        {shipping === 0 ? 'Miễn phí' : formatPrice(shipping)}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-border-light pt-6 mb-8">
                                <div className="flex justify-between">
                                    <span className="text-sm font-semibold text-text-primary">TỔNG CỘNG</span>
                                    <span className="text-lg font-semibold text-teal-brand">{formatPrice(total)}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || orderItems.length === 0}
                                className={`w-full bg-teal-brand text-white text-xs tracking-[0.2em] font-medium py-4 transition-colors duration-300 ${loading || orderItems.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teal-brand-dark'
                                    }`}
                            >
                                {loading ? 'ĐANG XỬ LÝ...' : 'ĐẶT HÀNG'}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </main>
    )
}
