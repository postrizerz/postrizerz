const params = new URLSearchParams(window.location.search);
const posterTitle = params.get('title');
const posterImageUrl = params.get('img');

if (!posterTitle || !posterImageUrl) {
    window.location.replace('index.html');
} else {
    document.getElementById('dynamic-title').textContent = posterTitle;
    document.getElementById('dynamic-image').src = posterImageUrl;
}

const sizeButtons = document.querySelectorAll('.size-btn');
const colorButtons = document.querySelectorAll('.color-btn');
const priceDisplay = document.getElementById('price-display');
const frameOverlay = document.getElementById('frame-overlay');
const orderForm = document.getElementById('product-order-form');
const orderButton = document.getElementById('submit-order-btn');

function setSelected(buttons, selectedButton) {
    buttons.forEach(button => {
        const isSelected = button === selectedButton;
        button.classList.toggle('active', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
}

sizeButtons.forEach(button => {
    button.addEventListener('click', () => {
        setSelected(sizeButtons, button);
        priceDisplay.style.opacity = '0';
        setTimeout(() => {
            priceDisplay.textContent = button.dataset.price;
            priceDisplay.style.opacity = '1';
        }, 200);
    });
});

colorButtons.forEach(button => {
    button.addEventListener('click', () => {
        setSelected(colorButtons, button);
        frameOverlay.style.borderColor = button.dataset.color === 'white' ? '#f5f5f5' : '#000000';
    });
});

orderForm.addEventListener('submit', event => {
    event.preventDefault();

    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    const sizeButton = document.querySelector('.right-controls .size-btn.active');
    const colorButton = document.querySelector('.right-controls .color-btn.active');
    const totalPrice = Number.parseInt(priceDisplay.textContent, 10);

    if (!name || !phone || !address || !sizeButton || !colorButton) {
        alert('Please fill in all the shipping details first.');
        return;
    }

    const orderData = {
        posterTitle,
        size: sizeButton.textContent.trim(),
        color: colorButton.dataset.color,
        totalPrice,
        deposit: totalPrice / 2,
        name,
        phone,
        address,
        imgUrl: posterImageUrl
    };

    const originalButtonText = orderButton.textContent;
    orderButton.textContent = 'Sending your order...';
    orderButton.disabled = true;

    const googleScriptUrl = 'https://script.google.com/macros/s/AKfycbwJ1OgO6eRZCKzrLhDxpXJq4NlH-jGYRvO58mf3NUcpGbMi2Pm9iSSahUVMlQ5O2IeZ/exec';
    fetch(googleScriptUrl, {
        method: 'POST',
        body: JSON.stringify(orderData)
    })
        .then(response => {
            if (!response.ok) throw new Error('The order request was not accepted.');
            return response.json();
        })
        .then(() => {
            document.getElementById('deposit-amount').textContent = totalPrice / 2;
            document.getElementById('payment-popup').style.display = 'flex';
            document.getElementById('close-popup').focus();
        })
        .catch(error => {
            console.error('Order request failed:', error);
            alert("We couldn't connect. Please try again.");
        })
        .finally(() => {
            orderButton.textContent = originalButtonText;
            orderButton.disabled = false;
        });
});

document.getElementById('close-popup').addEventListener('click', () => {
    document.getElementById('payment-popup').style.display = 'none';
    orderButton.focus();
});
