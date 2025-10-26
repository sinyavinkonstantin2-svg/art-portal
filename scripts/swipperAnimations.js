let swiper = new Swiper(".swiper", {
    slidesPerView: 3,
    spaceBetween: 10,
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },
    effect: "coverflow",
    grabCursor: true,
    centeredSlides: true,
    coverflowEffect: {
        rotate: 5,
        stretch: 0,
        depth: 100,
        modifier: 1,
        slideShadows: true,
    },
});

// Добавление слайдов
let i = 0
    document.querySelector(".swiper-button-next").addEventListener("click", function (e) {
        i++;
        if (i >= 6) {
            e.preventDefault();
            swiper.appendSlide([
                `<div class="swiper-slide" id="swiper-slide-${i+2}"` + "</div>",
            ]);
            if (i >= 9) {
                swiper.removeSlide(i-9);
            }
        }
});
