import { Link } from 'react-router-dom'

export default function About() {
    return (
        <main className="pb-20 bg-white">
            {/* Hero Full Width */}
            <section className="relative h-[60vh] lg:h-[80vh] flex items-center justify-center overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600&q=80"
                    alt="ASMAW Fashion Store"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40"></div>
                <div className="relative z-10 text-center text-white px-6">
                    <h1 className="text-4xl lg:text-6xl font-light tracking-[0.2em] uppercase mb-4">Về Chúng Tôi</h1>
                    <p className="text-sm tracking-[0.2em] font-medium uppercase text-white/80">Định Hình Tương Lai Của Thời Trang Tối Giản</p>
                </div>
            </section>

            {/* Story Section */}
            <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
                    <div className="order-2 lg:order-1">
                        <h2 className="text-xs font-semibold tracking-[0.2em] text-teal-brand mb-4 uppercase">Câu Chuyện Của ASMAW</h2>
                        <h3 className="text-3xl lg:text-4xl font-light text-text-primary mb-6 leading-tight">Thời trang không chỉ là vẻ ngoài, đó là tuyên ngôn tĩnh tại.</h3>
                        <div className="space-y-4 text-sm text-text-secondary leading-relaxed">
                            <p>
                                Được thành lập vào năm 2026, ASMAW ra đời từ mong muốn đơn giản hóa tủ đồ của người phụ nữ hiện đại mà không làm mất đi vẻ sang trọng tinh tế. Chúng tôi tin rằng "Quiet Luxury" không phải là một xu hướng, mà là một lối sống bền vững.
                            </p>
                            <p>
                                Những thiết kế của chúng tôi loại bỏ những chi tiết rườm rà không cần thiết, nhường chỗ cho kỹ thuật cắt may hoàn hảo, phom dáng cứng cáp và chất liệu thượng hạng.
                            </p>
                        </div>
                    </div>
                    <div className="order-1 lg:order-2">
                        <img
                            src="https://images.unsplash.com/photo-1550614000-4b95d4ebf04c?w=800&q=80"
                            alt="Thiết kế tại studio"
                            className="w-full aspect-[4/5] object-cover bg-warm-gray"
                        />
                    </div>
                </div>
            </section>

            {/* Philosophy Section */}
            <section className="bg-[#fcfcfa] py-20 lg:py-32">
                <div className="max-w-7xl mx-auto px-6 lg:px-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
                        <div>
                            <img
                                src="https://images.unsplash.com/photo-1600862020297-cddafca441c2?w=800&q=80"
                                alt="Chất liệu lụa"
                                className="w-full aspect-square object-cover"
                            />
                        </div>
                        <div>
                            <h2 className="text-xs font-semibold tracking-[0.2em] text-teal-brand mb-4 uppercase">Triết Lý Thiết Kế</h2>
                            <h3 className="text-3xl lg:text-4xl font-light text-text-primary mb-6 leading-tight">Bền Vững Bắt Đầu Từ Chất Lượng</h3>
                            <div className="space-y-4 text-sm text-text-secondary leading-relaxed mb-8">
                                <p>
                                    Mỗi quy trình xử lý vải vóc đều được kiểm nghiệm kỹ càng. Chúng tôi cam kết sử dụng chất liệu tơ tằm hữu cơ, linen từ nguồn thực vật tự nhiên và len lông cừu đạt chuẩn quốc tế.
                                </p>
                                <p>
                                    ASMAW hướng tới việc tạo ra những trang phục vượt thời gian (Timeless pieces), để có thể tự hào song hành cùng bạn qua nhiều mùa, nhiều thập kỷ.
                                </p>
                            </div>
                            <Link to="/san-pham" className="inline-block border-b border-text-primary text-xs font-bold tracking-[0.15em] text-text-primary pb-1 hover:text-teal-brand hover:border-teal-brand transition-colors uppercase">
                                Khám Phá Thiết Kế
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Grid Values */}
            <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32 text-center">
                <h2 className="text-3xl lg:text-4xl font-light text-text-primary mb-16">Giá Trị Cốt Lõi</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div>
                        <div className="w-16 h-16 mx-auto bg-teal-brand/10 text-teal-brand rounded-full flex items-center justify-center mb-6">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25h2.25a2.25 2.25 0 012.25 2.25v2.25A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                            </svg>
                        </div>
                        <h4 className="text-sm font-semibold tracking-widest text-text-primary uppercase mb-2">Tối Giản</h4>
                        <p className="text-sm text-text-muted leading-relaxed">Sự thuần khiết trong cấu trúc và hình thể, nói không với những chi tiết thừa.</p>
                    </div>
                    <div>
                        <div className="w-16 h-16 mx-auto bg-teal-brand/10 text-teal-brand rounded-full flex items-center justify-center mb-6">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                            </svg>
                        </div>
                        <h4 className="text-sm font-semibold tracking-widest text-text-primary uppercase mb-2">Chất Lượng</h4>
                        <p className="text-sm text-text-muted leading-relaxed">Tuyển chọn vật liệu khắt khe, áp dụng công nghệ dệt may tân tiến nhất.</p>
                    </div>
                    <div>
                        <div className="w-16 h-16 mx-auto bg-teal-brand/10 text-teal-brand rounded-full flex items-center justify-center mb-6">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                            </svg>
                        </div>
                        <h4 className="text-sm font-semibold tracking-widest text-text-primary uppercase mb-2">Bền Vững</h4>
                        <p className="text-sm text-text-muted leading-relaxed">Kiến tạo thời trang xanh, song hành cùng hành tinh thông qua quy trình tái chế.</p>
                    </div>
                </div>
            </section>
        </main>
    )
}
