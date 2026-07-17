import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function GuestRoute() {
    const { user, token } = useAuth();

    // Nếu ĐÃ đăng nhập mà lại cố truy cập vô khu vực của Guest (Như form Đăng kí / Đăng nhập)
    if (token && user) {
        return <Navigate to="/" replace />; // Đuổi về trang chủ
    }

    // Nếu CHƯA đăng nhập, hợp lệ, cho phép load Outlet
    return <Outlet />;
}
