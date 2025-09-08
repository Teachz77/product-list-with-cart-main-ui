//STATE MANAGEMENT//
let cart = [];

//API & DATA FETCHING//
const fetchData = async () => {
    const url = '/data.json';
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to retrieve data: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data; 
    } catch (error) {
        console.error('There was an error fetching the data:', error);
        return null; 
    }
};

//UI ELEMENT CREATION//
const createProductCard = (product) => {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card';
    cardDiv.dataset.productName = product.name;

    cardDiv.innerHTML = `
        <div class="card-image-container">
        <picture>
            <source media="(min-width: 1000px)" srcset="${product.image.desktop}">
            <source media="(min-width: 700px)" srcset="${product.image.tablet}">
            <img src="${product.image.mobile}" alt="${product.name}">
        </picture>
        </div>
        <div class="btn-container">
            <button class="add-to-cart-btn">
                <img src="/assets/images/icon-add-to-cart.svg" alt="Add to cart icon">
                <p>Add to Cart</p>
            </button>
            <div class="quantity-control hidden"> 
                <button class="decrease-btn"><img src="/assets/images/icon-decrement-quantity.svg"></button>
                <p class="quantity-num">1</p>
                <button class="increase-btn"><img src="/assets/images/icon-increment-quantity.svg"></button>
            </div>
        </div>
        <div class="product-info">
            <p>${product.category}</p>
            <h2>${product.name}</h2>
            <h3>$${product.price.toFixed(2)}</h3> 
        </div>
    `;

    const addToCartButton = cardDiv.querySelector('.add-to-cart-btn');
    const quantityControl = cardDiv.querySelector('.quantity-control');
    const decreaseBtn = cardDiv.querySelector('.decrease-btn');
    const increaseBtn = cardDiv.querySelector('.increase-btn');

    addToCartButton.addEventListener('click', () => {
        addToCart(product);
        addToCartButton.classList.add('hidden');
        quantityControl.classList.remove('hidden');
        cardDiv.classList.add('in-cart')
    });

    decreaseBtn.addEventListener('click', () => {
        updateCartItemQuantity(product.name, -1);
    });

    increaseBtn.addEventListener('click', () => {
        updateCartItemQuantity(product.name, 1);
    });

    return cardDiv; 
};


//ADD TO CART
const addToCart = (product) => {
    const existingItem = cart.find(item => item.name === product.name);
    if (!existingItem){
        cart.push({...product, quantity: 1});
    }
    renderCart();
}


//UPDATE CART ITEM
const updateCartItemQuantity = (productName, change) => {
    const itemIndex = cart.findIndex(item => item.name === productName);

    if(itemIndex > -1) {
        cart[itemIndex].quantity += change;

        if(cart[itemIndex].quantity <= 0){
            cart.splice(itemIndex, 1);

            const cardElement = document.querySelector(`.card[data-product-name = "${productName}"]`);
            if (cardElement){
                cardElement.querySelector('.add-to-cart-btn').classList.remove('hidden');
                cardElement.querySelector('.quantity-control').classList.add('hidden');
                cardElement.classList.remove('in-cart');
            }
        }

    }
    renderCart();
}


//RENDER CART
const renderCart = () => {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartEmptyView = document.getElementById('cart-empty');
    const cartTotalView = document.getElementById('cart-total');
    const totalPriceEl = document.getElementById('total-price');
    const amountCartEl = document.getElementById('amount-cart');
    const carbonNeutral = document.getElementById('carbon-neutral');
    const confirmOrderBtn = document.getElementById('confirm-order-btn');
    const orderConfirmed = document.getElementById('modal');

    cartItemsContainer.innerHTML = ''; 

    if(cart.length === 0){
        cartEmptyView.style.display = 'block';
        cartItemsContainer.classList.add('hidden');
        cartTotalView.classList.add('hidden');
        carbonNeutral.classList.add('hidden');
        confirmOrderBtn.classList.add('hidden');
    } else {
        cartEmptyView.style.display = 'none';
        cartItemsContainer.classList.remove('hidden');
        cartTotalView.classList.remove('hidden');
        carbonNeutral.classList.remove('hidden');
        confirmOrderBtn.classList.remove('hidden');

        let totalPrice = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;
            const cartItemEl = document.createElement('div');
            cartItemEl.className = 'cart-item';
            cartItemEl.innerHTML = `
                <div class="cart-item-details">
                    <p class="item-name">${item.name}</p>
                    <p><span class="item-quantity">${item.quantity}x</span> @ $${item.price.toFixed(2)} <span class="item-total">$${itemTotal.toFixed(2)}</span></p>
                </div>
                <button class="remove-item-btn" data-product-name="${item.name}"><img src="/assets/images/icon-remove-item.svg" alt="Remove item"></button>
            `;
            cartItemsContainer.appendChild(cartItemEl);

            const cardElement = document.querySelector(`.card[data-product-name="${item.name}"]`);
            if (cardElement) {
                 cardElement.querySelector('.quantity-num').textContent = item.quantity;
            }
        });
        totalPriceEl.textContent = `$${totalPrice.toFixed(2)}`;
    }

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    amountCartEl.textContent = `(${totalItems})`;

    document.querySelectorAll('.remove-item-btn').forEach(button => {
        button.onclick = (e) => {
            const productName = e.currentTarget.dataset.productName;
            updateCartItemQuantity(productName, -Infinity);
        };
    });

    confirmOrderBtn.addEventListener('click', () => {
        populateOrderConfirmation();
        orderConfirmed.style.display = "flex";
    });
 
};

//ORDER CONFIRMATION//
const populateOrderConfirmation = () => {
    const orderListContainer = document.getElementById('order-list-modal');
    const orderTotalContainer = document.getElementById('order-total-modal');
    orderListContainer.innerHTML = '';
    orderTotalContainer.innerHTML = '';

    let finalTotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        finalTotal += itemTotal;

        const orderItem = document.createElement('div');
        orderItem.className = 'order-item-modal';
        orderItem.innerHTML = `
            <img src="${item.image.thumbnail}" alt="${item.name}">
            <div class="order-item-details-modal">
                <p class="item-name-modal">${item.name}</p>
                <p>
                    <span class="item-quantity-modal">${item.quantity}x</span> 
                    <span class="item-price-per-modal">@ $${item.price.toFixed(2)}</span>
                </p>
            </div>
            <p class="item-total-price-modal">$${itemTotal.toFixed(2)}</p>
        `;
        orderListContainer.appendChild(orderItem);
    });

    orderTotalContainer.innerHTML = `
        <p>Order Total</p>
        <h3>$${finalTotal.toFixed(2)}</h3>
    `;
};


//APP INITIALIZATION//
const initializeApp = async () => {
    const productListContainer = document.getElementById('product-list');
    const productListData = await fetchData();

    if (productListData && productListData.length > 0) {
        const fragment = document.createDocumentFragment();

        productListData.forEach(product => {
            const cardElement = createProductCard(product);
            fragment.appendChild(cardElement);
        });

        productListContainer.appendChild(fragment);
    } else {
        productListContainer.innerHTML = '<p>Sorry, the products could not be loaded at this time.</p>';
    }
    renderCart();

    const startNewOrderBtn = document.getElementById('start-new-order-btn');
        const modal = document.getElementById('modal');

        startNewOrderBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            cart = [];
            document.querySelectorAll('.card.in-cart').forEach(card => {
                card.classList.remove('in-cart');
                card.querySelector('.add-to-cart-btn').classList.remove('hidden');
                card.querySelector('.quantity-control').classList.add('hidden');
            });
            renderCart();
        });
};
initializeApp();