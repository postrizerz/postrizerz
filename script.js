const sizeButtons = document.querySelectorAll('.size-btn');
const colorButtons = document.querySelectorAll('.color-btn');
const priceDisplay = document.getElementById('price-display');
const imageUpload = document.getElementById('image-upload');
const userImage = document.getElementById('user-image');
const imagePlaceholder = document.getElementById('image-placeholder');
const frameOverlay = document.getElementById('frame-overlay');

function updatePressedState(buttons, selectedButton) {
    buttons.forEach(button => {
        const isSelected = button === selectedButton;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
}

sizeButtons.forEach(button => {
    button.addEventListener('click', () => {
        updatePressedState(sizeButtons, button);

        if (!priceDisplay) return;

        const newPrice = button.getAttribute('data-price');
        priceDisplay.style.opacity = '0';
        priceDisplay.style.transform = 'translateY(5px)';

        setTimeout(() => {
            priceDisplay.textContent = newPrice;
            priceDisplay.style.opacity = '1';
            priceDisplay.style.transform = 'translateY(0)';
        }, 250);
    });
});

colorButtons.forEach(button => {
    button.addEventListener('click', () => {
        updatePressedState(colorButtons, button);

        if (!frameOverlay) return;
        frameOverlay.style.borderColor = button.dataset.color === 'white' ? '#f5f5f5' : '#000000';
    });
});

if (imageUpload && userImage) {
    imageUpload.addEventListener('change', event => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.addEventListener('load', loadEvent => {
            userImage.style.opacity = '0';
            userImage.alt = 'Customer image preview';
            userImage.onload = () => {
                userImage.hidden = false;
                if (imagePlaceholder) imagePlaceholder.hidden = true;
                requestAnimationFrame(() => {
                    userImage.style.opacity = '1';
                });
            };
            userImage.onerror = () => {
                userImage.hidden = true;
                if (imagePlaceholder) imagePlaceholder.hidden = false;
                alert('That file could not be displayed as an image. Please choose another one.');
            };
            userImage.src = loadEvent.target.result;
        });
        reader.addEventListener('error', () => {
            alert('We could not read that image. Please choose another file.');
        });
        reader.readAsDataURL(file);
    });
}

const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach(item => {
    const questionButton = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!questionButton || !answer) return;

    questionButton.addEventListener('click', () => {
        const willOpen = !item.classList.contains('active');

        faqItems.forEach(otherItem => {
            otherItem.classList.remove('active');
            const otherButton = otherItem.querySelector('.faq-question');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
            if (otherAnswer) otherAnswer.style.maxHeight = null;
        });

        if (willOpen) {
            item.classList.add('active');
            questionButton.setAttribute('aria-expanded', 'true');
            answer.style.maxHeight = `${answer.scrollHeight}px`;
        }
    });
});

const galleryContainer = document.getElementById('dynamic-gallery');
function renderGallery() {
    if (!galleryContainer || !Array.isArray(postersData)) return;

    const fragment = document.createDocumentFragment();
    postersData.forEach(poster => {
        const card = document.createElement('a');
        card.href = `product.html?title=${encodeURIComponent(poster.title)}&img=${encodeURIComponent(poster.image)}`;
        card.className = 'poster-card';
        card.dataset.category = poster.category;

        const imageWrapper = document.createElement('div');
        imageWrapper.className = 'card-img-wrapper';
        const image = document.createElement('img');
        image.src = poster.image;
        image.alt = `${poster.title} poster`;
        image.loading = 'lazy';
        image.decoding = 'async';
        imageWrapper.append(image);

        const cardInfo = document.createElement('div');
        cardInfo.className = 'card-info';
        const title = document.createElement('h4');
        title.textContent = poster.title;
        const price = document.createElement('span');
        price.textContent = `From EGP ${poster.price}`;
        cardInfo.append(title, price);
        card.append(imageWrapper, cardInfo);
        fragment.append(card);
    });

    galleryContainer.replaceChildren(fragment);
}
renderGallery();

const filterButtons = document.querySelectorAll('.filter-btn');
const posterCards = document.querySelectorAll('.poster-card');
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(filterButton => {
            const isSelected = filterButton === button;
            filterButton.classList.toggle('active', isSelected);
            filterButton.setAttribute('aria-pressed', String(isSelected));
        });

        const filterValue = button.dataset.filter;
        posterCards.forEach(card => {
            const isVisible = filterValue === 'all' || filterValue === card.dataset.category;
            card.classList.toggle('hidden', !isVisible);
            card.style.opacity = isVisible ? '1' : '0';
            card.style.transform = isVisible ? 'scale(1) translateY(0)' : 'scale(0.8) translateY(20px)';
        });
    });
});

const customOrderForm = document.getElementById('custom-order-form');
const customOrderButton = document.getElementById('custom-order-btn');
if (customOrderForm && customOrderButton) {
    customOrderForm.addEventListener('submit', event => {
        event.preventDefault();

        const name = document.getElementById('custom-name').value.trim();
        const phone = document.getElementById('custom-phone').value.trim();
        const address = document.getElementById('custom-address').value.trim();
        const imageUploadInput = document.getElementById('image-upload');
        const uploadedImage = imageUploadInput ? imageUploadInput.files[0] : null;
        const totalPriceNum = Number.parseInt(priceDisplay.textContent, 10);
        const depositAmount = totalPriceNum / 2;
        const selectedSizeButton = document.querySelector('.right-controls .size-btn.active');
        const selectedColorButton = document.querySelector('.right-controls .color-btn.active');

        if (!name || !phone || !address || !selectedSizeButton || !selectedColorButton) {
            alert('Please fill in all the shipping details first.');
            return;
        }

        const orderData = {
            posterTitle: 'Custom Design (customer image)',
            size: selectedSizeButton.textContent.trim(),
            color: selectedColorButton.dataset.color,
            totalPrice: totalPriceNum,
            deposit: depositAmount,
            name,
            phone,
            address,
            imgUrl: uploadedImage ? 'Customer will send the image via WhatsApp' : 'No image uploaded (customer will send it via WhatsApp)'
        };

        const originalText = customOrderButton.textContent;
        customOrderButton.textContent = 'Sending your order...';
        customOrderButton.disabled = true;

        const googleScriptUrl = 'https://script.google.com/macros/s/AKfycbwJ1OgO6eRZCKzrLhDxpXJq4NlH-jGYRvO58mf3NUcpGbMi2Pm9iSSahUVMlQ5O2IeZ/exec';
        fetch(googleScriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            body: JSON.stringify(orderData)
        })
            .then(() => {
                document.getElementById('deposit-amount-custom').textContent = depositAmount;
                const paymentPopup = document.getElementById('payment-popup-custom');
                paymentPopup.style.display = 'flex';
                document.getElementById('close-popup-custom').focus();
            })
            .catch(error => {
                console.error('Order request failed:', error);
                alert("We couldn't send your order. Please try again.");
            })
            .finally(() => {
                customOrderButton.textContent = originalText;
                customOrderButton.disabled = false;
            });
    });

    const closePopupButton = document.getElementById('close-popup-custom');
    if (closePopupButton) {
        closePopupButton.addEventListener('click', () => {
            document.getElementById('payment-popup-custom').style.display = 'none';
            customOrderButton.focus();
        });
    }
}
