import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/format'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function Wishlist() {
    const { wishlist, removeFromWishlist } = useWishlist()
    const { addToCart } = useCart()
    const toast = useToast()

    const handleAddToCart = async (product) => {
        try {
            await addToCart({
                product_id: product.id,
                quantity: 1,
                // Default options because we don't have variants selected here
                size: product.size || 'M',
                color: product.color || 'Trắng'
            })
            toast.success('Đã thêm vào giỏ hàng thành công!')
        } catch (error) {
            console.error('Cannot add to cart', error)
        }
    }
    return (
        <main className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-light text-text-primary mb-4">Sản Phẩm Yêu Thích</h1>
                <p className="text-sm text-text-muted">Bạn đã lưu {wishlist.length} sản phẩm</p>
            </div>

            {wishlist.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
                    {wishlist.map((product) => (
                        <div key={product.id} className="relative group flex flex-col">
                            {/* Delete Button */}
                            <button
                                onClick={() => removeFromWishlist(product.id)}
                                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/90 rounded-full z-10 text-text-muted hover:text-red-500 hover:bg-white transition-all shadow-sm lg:opacity-0 lg:group-hover:opacity-100"
                                aria-label="Xóa"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>

                            <Link to={`/san-pham/${product.id}`} className="block relative overflow-hidden aspect-[3/4] mb-4 bg-warm-gray">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                />
                            </Link>

                            <div className="flex justify-between items-start gap-4 mb-1">
                                <Link to={`/san-pham/${product.id}`} className="text-sm font-medium text-text-primary leading-tight hover:text-teal-brand transition-colors">
                                    {product.name}
                                </Link>
                                <span className="text-sm font-medium text-teal-brand">
                                    {formatPrice(product.price)}
                                </span>
                            </div>
                            <p className="text-[11px] font-medium text-text-muted mb-4 flex-1">
                                {product.category?.name || product.subtitle || ''}
                            </p>

                            <button
                                onClick={() => handleAddToCart(product)}
                                className="w-full border border-teal-brand text-teal-brand text-xs font-semibold tracking-widest py-3 uppercase hover:bg-teal-brand hover:text-white transition-colors duration-300">
                                THÊM VÀO GIỎ
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border-t border-b border-border-light max-w-2xl mx-auto mt-10">
                    <p className="text-text-secondary mb-8">Danh sách yêu thích của bạn đang trống.</p>
                    <Link to="/san-pham" className="inline-block bg-teal-brand text-white text-xs font-semibold tracking-[0.2em] uppercase px-10 py-4 hover:bg-teal-brand-dark transition-colors">
                        Khám phá thiết kế mới
                    </Link>
                </div>
            )}
        </main>
    )
}
