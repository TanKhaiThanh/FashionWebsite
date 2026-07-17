import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatPrice, getImageUrl } from '../utils/format'
import { catalogService } from '../services/catalogService'
import { useToast } from '../context/ToastContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import SEO from '../components/ui/SEO'

/* ===== Sẽ load trực tiếp từ API ===== */

function Accordion({ title, content, isOpen, onToggle }) {
    return (
        <div className="border-t border-border-light">
            <button
                className="w-full flex items-center justify-between py-5 text-left"
                onClick={onToggle}
            >
                <span className="text-sm font-medium text-text-primary tracking-wide">
                    {title}
                </span>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`w-4 h-4 text-text-muted transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                        }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
            </button>
            <div
                className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-60 pb-5' : 'max-h-0'
                    }`}
            >
                <p className="text-sm text-text-secondary leading-relaxed">{content}</p>
            </div>
        </div>
    )
}

export default function ProductDetail() {
    const { id } = useParams()
    const { addToCart } = useCart()
    const { toggleWishlist, isInWishlist } = useWishlist()
    const getInitialProduct = () => {
        try {
            const cachedDetail = localStorage.getItem('product_' + id);
            if (cachedDetail) return JSON.parse(cachedDetail);

            const homeCache = JSON.parse(localStorage.getItem('home_featured_cache') || '[]');
            const inHome = homeCache.find(p => p.id == id);
            if (inHome) return inHome;
        } catch { }
        return null;
    }

    const [product, setProduct] = useState(getInitialProduct())
    const [loading, setLoading] = useState(product === null)
    const [addingToCart, setAddingToCart] = useState(false)

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                if (getInitialProduct() === null) {
                    setLoading(true)
                }
                const res = await catalogService.getProductById(id)
                const fetched = res.data || res
                if (fetched && fetched.id) {
                    setProduct(fetched)
                    localStorage.setItem('product_' + id, JSON.stringify(fetched))
                }
            } catch (err) {
                console.error("Failed to load product detail:", err)
            } finally {
                setLoading(false)
            }
        }
        if (id) fetchDetail()
    }, [id])

    const [selectedImage, setSelectedImage] = useState(0)
    const [selectedColor, setSelectedColor] = useState(0)
    const [selectedSize, setSelectedSize] = useState(0)
    const [quantity, setQuantity] = useState(1)
    const [openAccordion, setOpenAccordion] = useState(0)

    const handleAddToCart = async () => {
        if (addingToCart || !product) return
        setAddingToCart(true)
        try {
            const validVariants = product.variants || [];
            const uniqueColors = Array.from(new Set(validVariants.map(v => v.color).filter(Boolean)));
            const uniqueSizes = Array.from(new Set(validVariants.map(v => v.size).filter(Boolean)));

            const currentColors = uniqueColors.length > 0 ? uniqueColors : ['Mặc định'];
            const currentSizes = uniqueSizes.length > 0 ? uniqueSizes : ['Freesize'];

            const selectedColorName = currentColors[selectedColor];
            const selectedSizeName = currentSizes[selectedSize];

            let matchedVariant = null;
            if (validVariants.length > 0) {
                matchedVariant = validVariants.find(v =>
                    (v.color === selectedColorName || (!v.color && selectedColorName === 'Mặc định')) &&
                    (v.size === selectedSizeName || (!v.size && selectedSizeName === 'Freesize'))
                );
                if (!matchedVariant) matchedVariant = validVariants[0];
            }

            // Gửi dữ liệu giả để giao diện cập nhật ngay tốc độ 0ms
            addToCart({
                product_id: product.id,
                product_variant_id: matchedVariant ? matchedVariant.id : null,
                quantity: quantity,
                size: selectedSizeName !== 'Freesize' ? selectedSizeName : null, // Backend không nhận string nhưng có thể giữ nguyên
                color: selectedColorName !== 'Mặc định' ? selectedColorName : null,
            }, {
                name: product.name,
                price: (parseFloat(product.price) || 0) + (matchedVariant && matchedVariant.price_modifier ? parseFloat(matchedVariant.price_modifier) : 0),
                image: (matchedVariant && matchedVariant.image) || product.image || (product.images && product.images[0]) || null,
                size: selectedSizeName,
                color: selectedColorName,
            }).catch(() => {
                toast.error('Có lỗi xảy ra kết nối mạng. Vui lòng thử lại!');
            });

            toast.success('Đã thêm vào giỏ hàng!')
        } catch (err) {
            console.error('Lỗi thêm giỏ hàng:', err)
            toast.error('Không thể thêm vào giỏ hàng. Vui lòng thử lại.')
        } finally {
            setAddingToCart(false)
        }
    }

    if (loading) {
        return <div className="text-center py-40 text-text-muted">Đang tải thông tin sản phẩm...</div>
    }

    if (!product) {
        return <div className="text-center py-40 text-text-primary text-xl">Sản phẩm không tồn tại hoặc đã bị xóa.</div>
    }

    const validVariants = product.variants || [];
    const uniqueColors = Array.from(new Set(validVariants.map(v => v.color).filter(Boolean)));
    const uniqueSizes = Array.from(new Set(validVariants.map(v => v.size).filter(Boolean)));

    const COLOR_MAP = {
        'Trắng': '#FFFFFF',
        'Đen': '#222222',
        'Kem': '#F3E5D8',
        'Xám': '#9E9E9E',
        'Nâu': '#795548',
        'Be': '#F5F5DC',
        'Đỏ': '#D32F2F',
        'Hồng': '#F06292',
        'Cam': '#FF9800',
        'Vàng': '#FBC02D',
        'Tím': '#7B1FA2',
        'Xanh dương': '#1976D2',
        'Xanh lá': '#388E3C',
        'Xanh biển': '#0288D1',
        'Xanh mint': '#A5D6A7',
        'Xanh': '#4CAF50',
    };

    const colors = uniqueColors.length > 0
        ? uniqueColors.map(c => {
            const clower = c.toLowerCase();
            const match = Object.keys(COLOR_MAP).find(k => {
                const klower = k.toLowerCase();
                return clower === klower || clower.includes(klower) || klower.includes(clower);
            });
            return { name: c, hex: match ? COLOR_MAP[match] : '#e5e7eb' };
        })
        : [{ name: 'Mặc định', hex: '#222222' }];

    // Tính toán mảng hình ảnh hiển thị dựa trên Màu sắc đang được chọn
    const baseImages = product.images?.length > 0 ? product.images : [product.image].filter(Boolean);
    if (baseImages.length === 0) baseImages.push('https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80');

    // Lọc ra các hình ảnh thuộc riêng về màu đang được chọn
    const activeColorName = colors[selectedColor]?.name;
    const activeVariantImages = validVariants
        .filter(v => v.color === activeColorName && v.image)
        .map(v => v.image);

    // Nếu biến thể màu đó có hình ảnh riêng, CHỈ hiển thị ảnh của nó.
    // Nếu biến thể đó không có ảnh, lúc này mới fallback về hiển thị những ảnh gốc của sản phẩm.
    const preImages = activeVariantImages.length > 0
        ? Array.from(new Set(activeVariantImages))
        : Array.from(new Set(baseImages));
    const images = preImages.map(img => getImageUrl(img));

    const handleColorSelect = (i) => {
        setSelectedColor(i);
        setSelectedImage(0); // Luôn trượt View về hình đầu tiên của dải ảnh mới
    };

    const sizes = uniqueSizes.length > 0 ? uniqueSizes : ['Freesize'];

    const details = product.details || [
        { title: 'Mô tả chi tiết', content: product.description || 'Chưa có thông tin mô tả chi tiết cho sản phẩm.' },
        { title: 'Hướng dẫn bảo quản', content: 'Lộn trái sản phẩm khi giặt máy ở chế độ nhẹ nhàng. Tránh sử dụng chất tẩy mạnh. Sấy khô ở nhiệt độ thấp hoặc phơi tự nhiên trong bóng mát.' },
        { title: 'Chính sách mua hàng & Đổi trả', content: 'Miễn phí giao hàng cho đơn từ 500,000đ. Đổi trả trong vòng 14 ngày kể từ khi nhận hàng. Hỗ trợ thu hồi đổi size tận nhà nếu không vừa.' }
    ]

    return (
        <main className="max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16">
            <SEO
                title={product.name}
                description={product.description}
                image={images[0]}
            />
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-text-muted mb-10">
                <Link to="/" className="hover:text-teal-brand transition-colors">
                    Trang chủ
                </Link>
                <span>/</span>
                <Link to="/san-pham" className="hover:text-teal-brand transition-colors">
                    Sản phẩm
                </Link>
                <span>/</span>
                <span className="text-text-primary truncate max-w-xs">{product.name}</span>
            </nav>

            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16`}>
                {/* ===== LEFT: Image Gallery ===== */}
                <div className="flex gap-4">
                    {/* Thumbnails */}
                    <div className="hidden md:flex flex-col gap-3 w-20 flex-shrink-0">
                        {images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setSelectedImage(i)}
                                className={`aspect-[3/4] overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-teal-brand' : 'border-transparent'
                                    }`}
                            >
                                <img
                                    src={img}
                                    alt={`${product.name} ${i + 1}`}
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ))}
                    </div>

                    {/* Main Image */}
                    <div className="flex-1 aspect-[3/4] overflow-hidden bg-warm-gray">
                        <img
                            src={images[selectedImage]}
                            alt={product.name}
                            className="w-full h-full object-cover transition-all duration-500"
                        />
                    </div>
                </div>

                {/* ===== RIGHT: Product Info ===== */}
                <div className="lg:py-4">
                    <p className="text-xs tracking-[0.2em] text-text-muted mb-3 uppercase">
                        Áo khoác
                    </p>
                    <h1 className="text-2xl lg:text-3xl font-light text-text-primary mb-4">
                        {product.name}
                    </h1>
                    <p className="text-xl font-semibold text-teal-brand mb-6">
                        {formatPrice(product.price)}
                    </p>
                    <p className="text-sm text-text-secondary leading-relaxed mb-8">
                        {product.description}
                    </p>

                    {/* Color Selector */}
                    <div className="mb-8">
                        <p className="text-xs tracking-[0.15em] font-medium text-text-primary mb-4">
                            MÀU SẮC: <span className="font-normal text-text-secondary">{colors[selectedColor]?.name || ''}</span>
                        </p>
                        <div className="flex gap-3">
                            {colors.map((color, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleColorSelect(i)}
                                    className={`w-9 h-9 rounded-full border-2 transition-all ${selectedColor === i
                                        ? 'border-teal-brand scale-110'
                                        : 'border-border-light hover:border-text-muted'
                                        }`}
                                    style={{ backgroundColor: color.hex || '#ccc' }}
                                    aria-label={color.name}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Size Selector */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs tracking-[0.15em] font-medium text-text-primary">
                                KÍCH CỠ
                            </p>
                            <button className="text-xs text-text-muted hover:text-teal-brand transition-colors underline">
                                Hướng dẫn chọn size
                            </button>
                        </div>
                        <div className="flex gap-3">
                            {sizes.map((size, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedSize(i)}
                                    className={`w-14 h-12 border text-sm font-medium transition-all ${selectedSize === i
                                        ? 'bg-teal-brand text-white border-teal-brand'
                                        : 'border-border-light text-text-primary hover:border-teal-brand'
                                        }`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quantity & Add to Cart */}
                    <div className="flex gap-4 mb-10">
                        {/* Quantity */}
                        <div className="flex items-center border border-border-light">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-12 h-12 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
                            >
                                −
                            </button>
                            <span className="w-12 h-12 flex items-center justify-center text-sm font-medium border-x border-border-light">
                                {quantity}
                            </span>
                            <button
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-12 h-12 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
                            >
                                +
                            </button>
                        </div>

                        {/* Add to Cart */}
                        <div className="flex-1 flex gap-3">
                            <button
                                onClick={handleAddToCart}
                                disabled={addingToCart}
                                className={`flex-1 text-white text-xs tracking-[0.2em] font-medium transition-colors duration-300 ${addingToCart ? 'bg-gray-400 cursor-not-allowed' : 'bg-teal-brand hover:bg-teal-brand-dark'}`}
                            >
                                {addingToCart ? 'ĐANG THÊM...' : 'THÊM VÀO GIỎ HÀNG'}
                            </button>

                            <button
                                onClick={() => toggleWishlist(product)}
                                className={`w-12 h-12 flex items-center justify-center border transition-colors ${isInWishlist(product.id) ? 'border-red-500 bg-red-50 text-red-500' : 'border-border-light text-text-muted hover:border-red-500 hover:text-red-500'}`}
                                aria-label="Yêu thích"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={isInWishlist(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Accordion Info */}
                    <div className="border-b border-border-light">
                        {details.map((detail, i) => (
                            <Accordion
                                key={i}
                                title={detail.title}
                                content={detail.content}
                                isOpen={openAccordion === i}
                                onToggle={() =>
                                    setOpenAccordion(openAccordion === i ? -1 : i)
                                }
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Preload array for lightning fast variant switching */}
            <div className="hidden">
                {Array.from(new Set(validVariants.map(v => v.image).filter(Boolean))).map((img, i) => (
                    <img key={`preload-${i}`} src={getImageUrl(img)} alt="preload" />
                ))}
            </div>
        </main>
    )
}
