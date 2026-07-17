import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { paymentService } from '../services/paymentService'
import { useCart } from '../context/CartContext'

export default function PaymentResult() {
    const location = useLocation()
    const { clearCart } = useCart()
    const [status, setStatus] = useState('loading') // loading, success, error
    const [message, setMessage] = useState('Đang xử lý kết quả thanh toán...')

    useEffect(() => {
        const verify = async () => {
            const queryParams = new URLSearchParams(location.search)

            // Nếu có mã vnp_ResponseCode từ VNPay
            if (queryParams.has('vnp_ResponseCode')) {
                const responseCode = queryParams.get('vnp_ResponseCode')
                if (responseCode === '00') {
                    // Thanh toán trực tuyến thành công
                    setStatus('success')
                    setMessage('Thanh toán thành công! Đơn hàng của bạn đang được xử lý.')
                    clearCart() // Xóa giỏ hàng khi thành công
                    // TODO: call API verifyPayment to update database stat (if not handled by webhook)
                    try {
                        await paymentService.verifyPayment(location.search)
                    } catch (e) {
                        console.error('Verify payment error:', e)
                    }
                } else {
                    setStatus('error')
                    setMessage('Thanh toán thất bại hoặc đã bị huỷ. Vui lòng thử lại.')
                }
            } else if (queryParams.get('status') === 'success') {
                // Đặt hàng COD/Bank thành công (không qua VNPay redirect)
                setStatus('success')
                setMessage('Đặt hàng thành công! Chúng tôi sẽ sớm liên hệ với bạn.')
                clearCart()
            } else {
                setStatus('error')
                setMessage('Không tìm thấy thông tin đơn hàng.')
            }
        }

        verify()
    }, [location.search, clearCart])

    return (
        <main className="max-w-2xl mx-auto px-6 py-20 min-h-[60vh] flex flex-col items-center justify-center text-center">
            {status === 'loading' && (
                <>
                    <div className="w-16 h-16 border-4 border-teal-brand border-t-transparent rounded-full animate-spin mb-6"></div>
                    <h1 className="text-2xl text-text-primary mb-2">Đang xử lý</h1>
                    <p className="text-text-secondary">{message}</p>
                </>
            )}

            {status === 'success' && (
                <>
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                        <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-light text-text-primary mb-4">Cảm ơn bạn!</h1>
                    <p className="text-text-secondary mb-10">{message}</p>

                    <div className="flex gap-4">
                        <Link to="/don-hang" className="bg-teal-brand text-white text-xs tracking-wider px-8 py-3 font-medium hover:bg-teal-brand-dark transition-colors">
                            XEM ĐƠN HÀNG
                        </Link>
                        <Link to="/" className="border border-border-light text-text-primary text-xs tracking-wider px-8 py-3 font-medium hover:border-text-primary transition-colors">
                            MUA SẮM TIẾP
                        </Link>
                    </div>
                </>
            )}

            {status === 'error' && (
                <>
                    <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                        <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-light text-text-primary mb-4">Lỗi giao dịch</h1>
                    <p className="text-text-secondary mb-10">{message}</p>

                    <div className="flex gap-4">
                        <Link to="/gio-hang" className="bg-teal-brand text-white text-xs tracking-wider px-8 py-3 font-medium hover:bg-teal-brand-dark transition-colors">
                            HƯỚNG DẪN LẠI
                        </Link>
                        <Link to="/lien-he" className="border border-border-light text-text-primary text-xs tracking-wider px-8 py-3 font-medium hover:border-text-primary transition-colors">
                            LIÊN HỆ HỖ TRỢ
                        </Link>
                    </div>
                </>
            )}
        </main>
    )
}
