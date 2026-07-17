import { Helmet } from 'react-helmet-async';

export default function SEO({ title, description, image, url }) {
    const defaultTitle = "ASMAW - Thương hiệu thời trang cao cấp";
    const defaultDescription = "ASMAW mang đến những thiết kế thời trang tối giản, sang trọng và thanh lịch dành cho phái đẹp Việt Nam.";
    const defaultImage = "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=1200&q=80"; // Cover image
    const defaultUrl = "https://asmaw.vn";

    const seo = {
        title: title ? `${title} | ASMAW` : defaultTitle,
        description: description || defaultDescription,
        image: image || defaultImage,
        url: url || defaultUrl,
    };

    return (
        <Helmet>
            {/* Standard metadata */}
            <title>{seo.title}</title>
            <meta name="description" content={seo.description} />
            <meta name="image" content={seo.image} />

            {/* Open Graph metadata */}
            <meta property="og:title" content={seo.title} />
            <meta property="og:description" content={seo.description} />
            <meta property="og:image" content={seo.image} />
            <meta property="og:url" content={seo.url} />
            <meta property="og:type" content="website" />

            {/* Twitter/X metadata */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={seo.title} />
            <meta name="twitter:description" content={seo.description} />
            <meta name="twitter:image" content={seo.image} />
        </Helmet>
    );
}
