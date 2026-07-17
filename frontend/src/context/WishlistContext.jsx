import { createContext, useContext, useState, useEffect } from 'react';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const [wishlist, setWishlist] = useState([])

    // Lấy dữ liệu từ localStorage khi mount
    useEffect(() => {
        const stored = localStorage.getItem('asmaw_wishlist');
        if (stored) {
            try {
                setWishlist(JSON.parse(stored));
            } catch (error) {
                console.error("Lỗi parse wishlist from localStorage", error);
            }
        }
    }, []);

    // Lưu vào localStorage khi wishlist thay đổi
    useEffect(() => {
        localStorage.setItem('asmaw_wishlist', JSON.stringify(wishlist));
    }, [wishlist]);

    const addToWishlist = (product) => {
        if (!wishlist.find(item => item.id === product.id)) {
            setWishlist(prev => [...prev, product]);
        }
    };

    const removeFromWishlist = (id) => {
        setWishlist(prev => prev.filter(item => item.id !== id));
    };

    const toggleWishlist = (product) => {
        if (wishlist.find(item => item.id === product.id)) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    const isInWishlist = (id) => {
        return !!wishlist.find(item => item.id === id);
    };

    return (
        <WishlistContext.Provider value={{
            wishlist,
            addToWishlist,
            removeFromWishlist,
            toggleWishlist,
            isInWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
};
