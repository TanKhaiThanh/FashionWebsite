import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { catalogService } from '../services/catalogService';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const productCache = {};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState({ items: [] });
    const [loading, setLoading] = useState(true);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const res = await cartService.getCart();
            const cartData = res.data || res || { items: [] };
            const items = cartData.items || [];

            // Enrich: bổ sung name, price, image từ Catalog API
            const enrichedItems = await Promise.all(
                items.map(async (item) => {
                    let product = productCache[item.product_id];
                    if (!product) {
                        try {
                            const res = await catalogService.getProductById(item.product_id);
                            product = res.data || res;
                            productCache[item.product_id] = product;
                        } catch {
                            product = null;
                        }
                    }

                    if (product) {
                        let variantPriceModifier = 0;
                        let variantImage = null;
                        let size = null;
                        let color = null;

                        if (item.product_variant_id && product.variants) {
                            const variant = product.variants.find(v => v.id === item.product_variant_id);
                            if (variant) {
                                size = variant.size;
                                color = variant.color;
                                if (variant.price_modifier) variantPriceModifier = parseFloat(variant.price_modifier);
                                if (variant.image) variantImage = variant.image;
                            }
                        }

                        // Nếu database cũ chưa update hoặc không có phân loại thì lấy fallback
                        const displaySize = size || item.size || 'Freesize';
                        const displayColor = color || item.color || 'Mặc định';

                        return {
                            ...item,
                            name: product.name || 'Sản phẩm',
                            price: (parseFloat(product.price) || 0) + variantPriceModifier,
                            image: variantImage || product.image || (product.images && product.images[0]) || null,
                            size: displaySize,
                            color: displayColor,
                        };
                    } else {
                        return { ...item, name: 'Sản phẩm', price: 0, image: null };
                    }
                })
            );

            setCart({ ...cartData, items: enrichedItems });
        } catch (error) {
            console.error("Lỗi lấy giỏ hàng:", error);
            setCart({ items: [] });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const addToCart = async (item, optimisticDetails = null) => {
        const previousCart = { ...cart }; // Lưu trạng thái để dự phòng

        // OPTIMISTIC UI: Cộng chay vào giỏ ngay 0 giây
        if (optimisticDetails) {
            setCart((prev) => {
                const existing = prev.items.find(i =>
                    i.product_id === item.product_id && i.product_variant_id === item.product_variant_id
                );
                if (existing) {
                    return {
                        ...prev,
                        items: prev.items.map(i =>
                            i.id === existing.id ? { ...i, quantity: i.quantity + item.quantity } : i
                        )
                    };
                } else {
                    return {
                        ...prev,
                        items: [...prev.items, {
                            id: 'temp-' + Date.now(),
                            ...item,
                            name: optimisticDetails.name,
                            price: optimisticDetails.price,
                            image: optimisticDetails.image,
                            size: optimisticDetails.size,
                            color: optimisticDetails.color,
                        }]
                    };
                }
            });
        }

        try {
            await cartService.addItem(item);
            fetchCart(); // Chạy ngầm, không await để tránh nghẽn chờ đợi
        } catch (error) {
            console.error("Lỗi thêm vào giỏ hàng:", error);
            if (optimisticDetails) setCart(previousCart); // Nếu lỗi thì trả lại cũ
            throw error;
        }
    };

    const updateQuantity = async (id, quantity) => {
        const previousCart = { ...cart }; // Lưu trạng thái
        setCart((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
                item.id === id ? { ...item, quantity } : item
            ),
        }));
        try {
            await cartService.updateItem(id, quantity);
        } catch (error) {
            console.error("Lỗi cập nhật giỏ hàng:", error);
            setCart(previousCart); // Hoàn tác nếu lỗi
            throw error;
        }
    };

    const removeItem = async (id) => {
        const previousCart = { ...cart }; // Lưu trạng thái
        setCart((prev) => ({
            ...prev,
            items: prev.items.filter((item) => item.id !== id),
        }));
        try {
            await cartService.removeItem(id);
        } catch (error) {
            console.error("Lỗi xóa sản phẩm UI:", error);
            setCart(previousCart); // Hoàn tác nếu lỗi
            throw error;
        }
    };

    const clearCart = () => {
        setCart({ items: [] });
    };

    return (
        <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
            {children}
        </CartContext.Provider>
    );
};
