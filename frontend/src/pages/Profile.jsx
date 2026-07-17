import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/authService'
import { Link } from 'react-router-dom'

export default function Profile() {
    const { user, login } = useAuth()
    const [profileData, setProfileData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await authService.getProfile()
                const data = res.data || res
                setProfileData(data)
                // Sync with auth context if needed
                login(data)
            } catch (err) {
                console.error("Failed to load profile", err)
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [])

    if (loading) {
        return <div className="text-center py-20">Đang tải thông tin...</div>
    }

    return (
        <main className="max-w-4xl mx-auto px-6 py-16">
            <h1 className="text-3xl font-light text-text-primary mb-10 border-b border-border-light pb-4">
                Hồ Sơ Của Bạn
            </h1>

            <div className="bg-warm-gray p-8 rounded-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <p className="text-xs text-text-muted mb-1 tracking-wider uppercase">Họ và tên</p>
                        <p className="text-base text-text-primary font-medium">{profileData?.name || user?.name || 'Chưa cập nhật'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-text-muted mb-1 tracking-wider uppercase">Email</p>
                        <p className="text-base text-text-primary font-medium">{profileData?.email || user?.email}</p>
                    </div>
                    <div>
                        <p className="text-xs text-text-muted mb-1 tracking-wider uppercase">Số điện thoại</p>
                        <p className="text-base text-text-primary font-medium">{profileData?.phone || 'Chưa cập nhật'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-text-muted mb-1 tracking-wider uppercase">Vai trò</p>
                        <p className="inline-block bg-teal-brand text-white text-[10px] px-2 py-1 uppercase rounded-sm tracking-widest font-bold">
                            {profileData?.role || user?.role}
                        </p>
                    </div>
                </div>

                <div className="mt-10 flex gap-4">
                    <button className="bg-teal-brand text-white text-xs px-8 py-3 tracking-wider font-medium hover:bg-teal-brand-dark transition-colors">
                        CẬP NHẬT THÔNG TIN
                    </button>
                    <Link to="/don-hang" className="border border-border-light text-text-primary text-xs px-8 py-3 tracking-wider font-medium hover:border-text-primary transition-colors">
                        XEM ĐƠN HÀNG
                    </Link>
                </div>
            </div>
        </main>
    )
}
