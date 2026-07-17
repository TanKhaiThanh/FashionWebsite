import { Link } from 'react-router-dom'

export default function NotFound() {
    return (
        <main className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-[120px] lg:text-[180px] font-light text-text-primary leading-none mb-2">
                404
            </h1>
            <p className="text-xs tracking-[0.3em] font-medium text-text-muted uppercase mb-10">
                TRANG KHÔNG TỒN TẠI
            </p>
            <p className="text-sm text-text-secondary max-w-md mx-auto mb-12">
                Trang bạn đang tìm kiếm có thể đã bị xóa, thay đổi tên hoặc tạm thời không khả dụng.
                Vui lòng kiểm tra lại đường dẫn.
            </p>
            <Link
                to="/"
                className="bg-teal-brand text-white text-xs font-semibold tracking-[0.2em] px-10 py-4 uppercase hover:bg-teal-brand-dark transition-colors duration-300"
            >
                VỀ TRANG CHỦ
            </Link>
        </main>
    )
}
