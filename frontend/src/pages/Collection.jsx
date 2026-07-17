import { Link } from 'react-router-dom'

const collections = [
    {
        id: 1,
        title: 'Thu Đông 2026',
        subtitle: 'Warm & Elegant',
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1200&q=80',
        description: 'Mang những dải màu ấm áp của mùa thu và tĩnh lặng của mùa đông vào các thiết kế cắt may sắc sảo.'
    },
    {
        id: 2,
        title: 'Quiet Luxury',
        subtitle: 'Sang trọng thầm lặng',
        image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80',
        description: 'Chất liệu cao cấp không cần điểm nhấn logo, sự sang trọng được toát ra từ chính form dáng.'
    },
    {
        id: 3,
        title: 'Essential',
        subtitle: 'Tối giản thiết yếu',
        image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=1200&q=80',
        description: 'Những mảnh ghép không thể thiếu trong tủ đồ của quý cô thanh lịch hiện đại.'
    },
]

export default function Collection() {
    return (
        <main className="pb-20">
            {/* Hero Header */}
            <section className="bg-ivory py-16 lg:py-24 px-6 text-center">
                <h1 className="text-3xl lg:text-5xl font-light text-text-primary mb-4">Bộ Sưu Tập</h1>
                <p className="text-sm text-text-secondary max-w-lg mx-auto">
                    Tối giản không có nghĩa là đơn điệu. Mỗi bộ sưu tập của ASMAW là một câu chuyện riêng,
                    tôn vinh kĩ thuật cắt may và vẻ đẹp tiềm ẩn.
                </p>
            </section>

            {/* Collection List */}
            <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-16 space-y-24">
                {collections.map((col, idx) => (
                    <div key={col.id} className={`grid grid-cols-1 lg:grid-cols-2 gap-10 items-center ${idx % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
                        {/* Image Box */}
                        <Link to="/san-pham" className={`group overflow-hidden relative aspect-[4/3] ${idx % 2 !== 0 ? 'lg:order-2' : ''}`}>
                            <img
                                src={col.image}
                                alt={col.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors" />
                        </Link>

                        {/* Text Box */}
                        <div className={`flex flex-col justify-center px-4 lg:px-16 ${idx % 2 !== 0 ? 'lg:order-1 lg:text-right text-left' : ''}`}>
                            <p className="text-xs tracking-[0.2em] text-text-muted mb-3 font-medium uppercase">
                                {col.subtitle}
                            </p>
                            <h2 className="text-3xl lg:text-4xl font-light text-text-primary mb-6">
                                {col.title}
                            </h2>
                            <p className="text-sm text-text-secondary leading-relaxed mb-8">
                                {col.description}
                            </p>
                            <div>
                                <Link
                                    to="/san-pham"
                                    className="inline-block text-xs font-medium tracking-[0.15em] text-teal-brand hover:text-teal-brand-dark transition-colors border-b border-teal-brand pb-1"
                                >
                                    XEM SẢN PHẨM
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </section>
        </main>
    )
}
