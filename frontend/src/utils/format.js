export const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
};

export const getImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:')) return url;
    const backendUrl = import.meta.env.VITE_MEDIA_URL || 'http://127.0.0.1:8010';
    return `${backendUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};
