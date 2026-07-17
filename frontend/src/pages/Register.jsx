import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'

export default function Register() {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
        setError('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (formData.password !== formData.confirmPassword) {
            setError('Mật khẩu xác nhận không khớp!')
            return
        }

        setLoading(true)
        setError('')
        try {
            await authService.register(formData)
            alert('Đăng ký thành công! Vui lòng đăng nhập.')
            navigate('/dang-nhap')
        } catch (err) {
            setError(err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-[80vh] flex items-center justify-center px-6 py-16">
            <div className="w-full max-w-md">
                <h1 className="text-3xl font-light text-text-primary text-center mb-3">
                    Đăng Ký
                </h1>
                <p className="text-sm text-text-muted text-center mb-12">
                    Tạo tài khoản để trải nghiệm mua sắm cùng ASMAW
                </p>

                {error && (
                    <div className="bg-red-50 text-red-500 p-3 mb-6 text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div>
                        <label className="text-xs text-text-muted mb-2 block">Họ và tên</label>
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
                        <label className="text-xs text-text-muted mb-2 block">Email</label>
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
                        <label className="text-xs text-text-muted mb-2 block">Số điện thoại</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-text-muted mb-2 block">Mật khẩu</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-text-muted mb-2 block">Xác nhận mật khẩu</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            className="w-full text-sm py-2 border-b border-border-light focus:border-teal-brand outline-none bg-transparent"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-teal-brand text-white text-xs tracking-[0.2em] font-medium py-4 transition-colors duration-300 ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-teal-brand-dark'
                            }`}
                    >
                        {loading ? 'ĐANG XỬ LÝ...' : 'ĐĂNG KÝ'}
                    </button>
                </form>

                <p className="text-center text-xs text-text-muted mt-8">
                    Đã có tài khoản?{' '}
                    <Link
                        to="/dang-nhap"
                        className="text-teal-brand hover:text-teal-brand-dark transition-colors font-medium"
                    >
                        Đăng nhập
                    </Link>
                </p>
            </div>
        </main>
    )
}
