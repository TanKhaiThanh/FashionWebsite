import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
    const { user, token } = useAuth();
    const location = useLocation();

    // 1. Kiểm tra trạng thái đăng nhập
    if (!token || !user) {
        // Chủ động lưu trữ đường link bị chặn (VD bị chặn tại /thanh-toan => truyền sang /dang-nhap?redirect=/thanh-toan)
        return <Navigate to={`/dang-nhap?redirect=${encodeURIComponent(location.pathname)}`} replace />;
    }

    // 2. Kiểm tra Role phân quyền
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Nếu role của user không nằm trong list mảng cho phép (ví dụ chỉ allowedRoles=['admin'] mà user 'customer')
        // Đuổi về trang chủ (hoặc có thể trỏ về trang /403)
        return <Navigate to="/" replace />;
    }

    // 3. Nếu hợp lệ, cho phép vẽ các component con bên trong bộ định tuyến (Outlet)
    return <Outlet />;
}
