document.querySelectorAll("[data-project-gallery]").forEach((gallery) => {
  const slides = Array.from(gallery.querySelectorAll("[data-gallery-slide]"));
  const previousButton = gallery.querySelector("[data-gallery-previous]");
  const nextButton = gallery.querySelector("[data-gallery-next]");
  const currentLabel = gallery.querySelector("[data-gallery-current]");
  const totalLabel = gallery.querySelector("[data-gallery-total]");

  if (slides.length === 0 || !previousButton || !nextButton || !currentLabel || !totalLabel) {
    return;
  }

  let currentIndex = 0;
  totalLabel.textContent = String(slides.length);

  const showSlide = (index) => {
    currentIndex = index;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === currentIndex;
      slide.hidden = !isActive;
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    currentLabel.textContent = String(currentIndex + 1);
    previousButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === slides.length - 1;
  };

  previousButton.addEventListener("click", () => {
    if (currentIndex > 0) {
      showSlide(currentIndex - 1);
    }
  });

  nextButton.addEventListener("click", () => {
    if (currentIndex < slides.length - 1) {
      showSlide(currentIndex + 1);
    }
  });

  showSlide(currentIndex);
});