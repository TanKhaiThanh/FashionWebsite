import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const redirectParam = new URLSearchParams(location.search).get('redirect');
    const { login } = useAuth();

    // Sát thủ giấu mặt: Đánh thức hệ thống xác thực khi khách hàng đang loay hoay gõ phím
    useEffect(() => {
        // Khởi động sẵn luồng dữ liệu TCP của API Gateway để phá băng (Warm up)
        api.post('/auth/login', { email: 'wakeup@backend.com' }).catch(() => { });
        api.get('/cart/items').catch(() => { });
    }, []);

    const [formData, setFormData] = useState({ email: '', password: '' })
    const [errorMsg, setErrorMsg] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setErrorMsg('')
        setIsLoading(true)

        try {
            // Thực hiện chuyển kết nối qua cầu nối api.js để ngăn Request bị vướng IPv6 Resolve (Gây treo 15s)
            const data = await api.post('/auth/login', formData);

            // Nếu thành công và có access_token trả về
            if (data && data.access_token) {
                // Giả định backend trả về payload data.user chứa thông tin (như role). Nếu không, lấy role trực tiếp từ object data.
                const userObj = data.user || { email: formData.email, role: data.role || 'customer', name: data.user?.name || data.name };

                // Lưu vào hệ thống Global Context
                login(userObj, data.access_token);

                // --- Xử lý Gộp Giỏ Hàng (Merge Offline Carts) ---
                const guestCartStr = localStorage.getItem('guest_cart');
                if (guestCartStr) {
                    try {
                        const guestCart = JSON.parse(guestCartStr);
                        if (Array.isArray(guestCart) && guestCart.length > 0) {
                            // Gọi gộp giỏ tự động bằng class ảo api
                            Promise.all(guestCart.map(item =>
                                api.post('/cart/items', {
                                    product_id: item.product_id,
                                    quantity: item.quantity,
                                    product_variant_id: item.variant_id
                                })
                            )).then(() => {
                                localStorage.removeItem('guest_cart');
                            }).catch((e) => console.error(e));
                        }
                    } catch (e) {
                        console.error('Lỗi trong quá trình gộp giỏ hàng:', e);
                    }
                }

                // Kiểm tra Redirect theo Query Params trước, nếu rỗng thì xét tới Role
                if (redirectParam) {
                    navigate(redirectParam);
                } else {
                    const role = userObj.role;
                    if (role === 'admin') navigate('/admin');
                    else if (role === 'staff') navigate('/staff');
                    else if (role === 'shipper') navigate('/shipper');
                    else navigate('/');
                }
            } else {
                setErrorMsg(data.message || data.error || 'Sai thông tin đăng nhập.');
            }
        } catch (error) {
            // Fetch wrapper (api.js) tự động reject Error có chứa message từ Backend
            setErrorMsg(error.message || 'Lỗi kết nối máy chủ. Xin vui lòng thử lại.');
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className="min-h-[80vh] flex items-center justify-center px-6 py-16">
            <div className="w-full max-w-md">
                <h1 className="text-3xl font-light text-text-primary text-center mb-3">
                    Đăng Nhập
                </h1>
                <p className="text-sm text-text-muted text-center mb-8">
                    Chào mừng bạn quay trở lại ASMAW
                </p>

                {errorMsg && (
                    <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 text-sm" role="alert">
                        <p>{errorMsg}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div>
                        <label className="text-xs text-text-muted mb-2 block">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            disabled={isLoading}
                            className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent disabled:opacity-50"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-text-muted mb-2 block">Mật khẩu</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                                className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent disabled:opacity-50 pr-8"
                            />
                            <button
                                type="button"
                                className="absolute right-0 top-1/2 -translate-y-1/2 text-text-muted hover:text-teal-brand transition-colors"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                        <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM22.676 12.553a11.249 11.249 0 01-2.631 4.31l-3.099-3.099a5.25 5.25 0 00-6.71-6.71L7.759 4.577a11.217 11.217 0 014.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113z" />
                                        <path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0115.75 12zM12.53 15.713l-4.243-4.244a3.75 3.75 0 004.243 4.243z" />
                                        <path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 00-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.704 7.69 10.675 7.69 1.5 0 2.933-.294 4.242-.827l-2.477-2.477A3.75 3.75 0 0112 15.75 3.75 3.75 0 018.25 12z" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                        <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                                        <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button type="button" className="text-xs text-text-muted hover:text-teal-brand transition-colors">
                            Quên mật khẩu?
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full text-white text-xs tracking-[0.2em] font-medium py-4 transition-colors duration-300 ${isLoading ? 'bg-zinc-400 cursor-not-allowed' : 'bg-teal-brand hover:bg-teal-brand-dark'}`}
                    >
                        {isLoading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
                    </button>
                </form>

                <p className="text-center text-xs text-text-muted mt-8">
                    Chưa có tài khoản?{' '}
                    <Link
                        to="/dang-ky"
                        className="text-teal-brand hover:text-teal-brand-dark transition-colors font-medium"
                    >
                        Đăng ký ngay
                    </Link>
                </p>
            </div>
        </main>
    )
}
