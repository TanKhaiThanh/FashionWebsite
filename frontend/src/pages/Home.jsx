import { Link } from 'react-router-dom'
import { formatPrice, getImageUrl } from '../utils/format'
import { useEffect, useState } from 'react'
import { catalogService } from '../services/catalogService'
import ProductSkeleton from '../components/ui/ProductSkeleton'

const collections = [
    {
        title: 'Thu Đông 2026',
        subtitle: 'Bộ sưu tập mới',
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
        span: 'large',
    },
    {
        title: 'Quiet Luxury',
        subtitle: 'Sang trọng thầm lặng',
        image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80',
        span: 'small',
    },
    {
        title: 'Essential',
        subtitle: 'Tối giản thiết yếu',
        image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&q=80',
        span: 'small',
    },
]


export default function Home() {
    const [featured, setFeatured] = useState(() => {
        try {
            const cached = localStorage.getItem('home_featured_cache');
            return cached ? JSON.parse(cached) : [];
        } catch { return []; }
    });
    const [loading, setLoading] = useState(featured.length === 0);

    useEffect(() => {
        catalogService.getProducts({ limit: 4 })
            .then(res => {
                const data = Array.isArray(res) ? res : (res.data || [])
                if (data && data.length > 0) {
                    const top4 = data.slice(0, 4);
                    setFeatured(top4);
                    localStorage.setItem('home_featured_cache', JSON.stringify(top4));
                }
            })
            .catch(err => console.error("Error fetching homepage products:", err))
            .finally(() => setLoading(false));
    }, [])

    return (
        <main>
            {/* ===== HERO SECTION ===== */}
            <section className="relative h-[90vh] min-h-[600px] overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&q=80"
                    alt="ASMAW Hero - Fashion Lookbook"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20" />
                <div className="relative z-10 h-full flex flex-col justify-end pb-20 px-6 lg:px-16 max-w-7xl mx-auto">
                    <div className="max-w-lg">
                        <p className="text-xs tracking-[0.3em] text-white/80 mb-4 font-medium">
                            BỘ SƯU TẬP MỚI NHẤT 2026
                        </p>
                        <h2 className="text-4xl lg:text-6xl font-light text-white leading-tight mb-6">
                            Phong Cách
                            <br />
                            <span className="font-semibold">Tối Giản</span>
                        </h2>
                        <p className="text-sm text-white/70 mb-8 leading-relaxed max-w-md">
                            Khám phá bộ sưu tập Thu Đông 2026 với những thiết kế tinh tế,
                            chất liệu cao cấp và phom dáng hiện đại.
                        </p>
                        <Link
                            to="/bo-suu-tap"
                            className="inline-block bg-teal-brand text-white text-xs tracking-[0.2em] font-medium px-10 py-4 hover:bg-teal-brand-dark transition-colors duration-300"
                        >
                            KHÁM PHÁ NGAY
                        </Link>
                    </div>
                </div>
            </section>

            {/* ===== CURATED COLLECTION - ASYMMETRIC GRID ===== */}
            <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
                <div className="text-center mb-14">
                    <p className="text-xs tracking-[0.3em] text-text-muted mb-3 font-medium">
                        TUYỂN CHỌN
                    </p>
                    <h2 className="text-3xl lg:text-4xl font-light text-text-primary">
                        Bộ Sưu Tập Nổi Bật
                    </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                    {/* Large Image */}
                    <div className="group relative overflow-hidden aspect-[4/5] lg:row-span-2 cursor-pointer">
                        <img
                            src={collections[0].image}
                            alt={collections[0].title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-all duration-500" />
                        <div className="absolute bottom-8 left-8">
                            <p className="text-xs tracking-[0.2em] text-white/80 mb-2">{collections[0].subtitle}</p>
                            <h3 className="text-2xl font-semibold text-white">{collections[0].title}</h3>
                        </div>
                    </div>

                    {/* Two Smaller Images */}
                    {collections.slice(1).map((col, i) => (
                        <div key={i} className="group relative overflow-hidden aspect-[5/3] cursor-pointer">
                            <img
                                src={col.image}
                                alt={col.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-all duration-500" />
                            <div className="absolute bottom-8 left-8">
                                <p className="text-xs tracking-[0.2em] text-white/80 mb-2">{col.subtitle}</p>
                                <h3 className="text-xl font-semibold text-white">{col.title}</h3>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ===== FEATURED PRODUCTS - 4 COLUMNS ===== */}
            <section className="bg-ivory">
                <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
                    <div className="flex items-end justify-between mb-14">
                        <div>
                            <p className="text-xs tracking-[0.3em] text-text-muted mb-3 font-medium">
                                NỔI BẬT
                            </p>
                            <h2 className="text-3xl lg:text-4xl font-light text-text-primary">
                                Thiết Kế Mới Nhất
                            </h2>
                        </div>
                        <Link
                            to="/san-pham"
                            className="hidden md:inline-block text-xs tracking-[0.15em] font-medium text-teal-brand hover:text-teal-brand-dark transition-colors border-b border-teal-brand pb-1"
                        >
                            XEM TẤT CẢ
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                        {loading && featured.length === 0 ? (
                            Array.from({ length: 4 }).map((_, idx) => <ProductSkeleton key={idx} />)
                        ) : featured.map((product) => (
                            <Link
                                key={product.id}
                                to={`/san-pham/${product.id}`}
                                className="group"
                            >
                                <div className="relative overflow-hidden aspect-[3/4] mb-4 bg-warm-gray">
                                    <img
                                        src={getImageUrl(product.image || (product.images && product.images[0])) || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80'}
                                        alt={product.name}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
                                </div>
                                <p className="text-[10px] tracking-[0.2em] text-text-muted mb-1 uppercase">
                                    {product.category?.name || product.category || 'MỚI'}
                                </p>
                                <h3 className="text-sm font-medium text-text-primary mb-2 group-hover:text-teal-brand transition-colors">
                                    {product.name}
                                </h3>
                                <p className="text-sm font-semibold text-teal-brand">
                                    {formatPrice(product.price)}
                                </p>
                            </Link>
                        ))}
                    </div>

                    <div className="md:hidden text-center mt-10">
                        <Link
                            to="/san-pham"
                            className="inline-block text-xs tracking-[0.15em] font-medium text-teal-brand border-b border-teal-brand pb-1"
                        >
                            XEM TẤT CẢ
                        </Link>
                    </div>
                </div>
            </section>

            {/* ===== BRAND STORY BANNER ===== */}
            <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                    <div className="aspect-[4/5] overflow-hidden">
                        <img
                            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
                            alt="ASMAW Brand Story"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="lg:pr-8">
                        <p className="text-xs tracking-[0.3em] text-text-muted mb-4 font-medium">
                            CÂU CHUYỆN THƯƠNG HIỆU
                        </p>
                        <h2 className="text-3xl lg:text-4xl font-light text-text-primary mb-6 leading-snug">
                            Sự Tinh Tế
                            <br />
                            Trong Từng Chi Tiết
                        </h2>
                        <p className="text-sm text-text-secondary leading-relaxed mb-8">
                            ASMAW ra đời với sứ mệnh mang đến cho phụ nữ Việt Nam những thiết kế
                            thời trang tối giản nhưng đầy tinh tế. Mỗi sản phẩm đều được chăm chút
                            tỉ mỉ từ chất liệu, đường may đến phom dáng, tạo nên vẻ đẹp sang trọng
                            thầm lặng — đúng tinh thần Quiet Luxury.
                        </p>
                        <Link
                            to="/ve-chung-toi"
                            className="inline-block text-xs tracking-[0.2em] font-medium text-teal-brand hover:text-teal-brand-dark transition-colors border-b border-teal-brand pb-1"
                        >
                            TÌM HIỂU THÊM
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    )
}
