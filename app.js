// =======================================
// E-commerce Site - JavaScript
// =======================================

// Custom Modal Confirmation Function
function showConfirmModal(message, title = 'Confirm', onConfirm) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const messageEl = document.getElementById('modal-message');
    const confirmBtn = document.getElementById('modal-confirm-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');

    if (!overlay) return; // Modal not available on this page

    titleEl.textContent = title;
    messageEl.textContent = message;

    // Remove previous event listeners by cloning
    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

    newConfirmBtn.addEventListener('click', () => {
        overlay.classList.remove('active');
        if (onConfirm) onConfirm();
    });

    newCancelBtn.addEventListener('click', () => {
        overlay.classList.remove('active');
    });

    overlay.classList.add('active');
}

// Initialize the app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize common features (all pages)
    initializeNavigation();
    updateCartBadge();

    // Initialize home page features
    if (document.getElementById('filter-buttons')) {
        initializeProductFiltering();
        initializeQuickAddButtons();
    }

    // Initialize cart page features
    if (document.getElementById('cart-content')) {
        initializeCartPage();
    }

    // Initialize product page specific features (if on product page)
    if (document.getElementById('quantity')) {
        initializeQuantitySelector();
        initializeAddToCart();
        initializeThumbnails();
    }
});

// =======================================
// Product Filtering (Home Page)
// =======================================

function initializeProductFiltering() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filterValue = button.getAttribute('data-filter');

            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');

            // Filter products
            productCards.forEach(card => {
                if (filterValue === 'all') {
                    card.style.display = 'block';
                    setTimeout(() => card.classList.add('show'), 0);
                } else {
                    if (card.getAttribute('data-category') === filterValue) {
                        card.style.display = 'block';
                        setTimeout(() => card.classList.add('show'), 0);
                    } else {
                        card.classList.remove('show');
                        setTimeout(() => card.style.display = 'none', 300);
                    }
                }
            });
        });
    });
}

// =======================================
// Quick Add to Cart (Home Page)
// =======================================

function initializeQuickAddButtons() {
    const quickAddButtons = document.querySelectorAll('.quick-add-btn');

    quickAddButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();

            const productId = button.getAttribute('data-product-id');
            const productTitle = button.getAttribute('data-product-title');
            const productPrice = parseInt(button.getAttribute('data-product-price'), 10);

            // Add to cart with default quantity of 1
            addProductToCart({
                id: `product-${productId}`,
                title: productTitle,
                price: productPrice,
                quantity: 1
            });

            // Show feedback
            showQuickAddFeedback(button);
        });
    });
}

function showQuickAddFeedback(button) {
    const originalText = button.textContent;
    const originalBg = button.style.backgroundColor;

    // Change button appearance
    button.textContent = '✓ Added!';
    button.style.backgroundColor = '#00cc00';
    button.disabled = true;

    // Reset after 1.5 seconds
    setTimeout(() => {
        button.textContent = originalText;
        button.style.backgroundColor = originalBg;
        button.disabled = false;
    }, 1500);
}

// =======================================
// Common Functionality - Navigation & Cart
// =======================================

function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Prevent default if it's a hash link
            if (link.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                const target = link.getAttribute('href').substring(1);
                const element = document.getElementById(target);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Cart icon click handler
    const cartIcon = document.querySelector('.cart-icon-wrapper');
    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            showCartSummary();
        });
    }
}

/**
 * Update the cart badge with the current item count
 */
function updateCartBadge() {
    const cartBadge = document.getElementById('cart-badge');
    if (!cartBadge) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Update badge
    cartBadge.textContent = totalItems;

    // Hide badge if no items
    if (totalItems === 0) {
        cartBadge.style.display = 'none';
    } else {
        cartBadge.style.display = 'flex';
    }
}

/**
 * Show a summary of cart items in an alert
 */
function showCartSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (totalItems === 0) {
        // Redirect to cart page if empty
        window.location.href = 'cart.html';
        return;
    }

    // Redirect to cart page
    window.location.href = 'cart.html';
}

// =======================================
// Cart Page Functions
// =======================================

function initializeCartPage() {
    displayCartItems();
    initializeCartActions();
}

function displayCartItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartEmpty = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');
    const cartItemsTbody = document.getElementById('cart-items-tbody');

    if (cart.length === 0) {
        cartEmpty.style.display = 'flex';
        cartContent.style.display = 'none';
        return;
    }

    cartEmpty.style.display = 'none';
    cartContent.style.display = 'grid';

    // Clear existing table rows
    cartItemsTbody.innerHTML = '';

    // Add cart items to table
    cart.forEach((item, index) => {
        const row = document.createElement('tr');
        const subtotal = item.price * item.quantity;

        row.innerHTML = `
            <td>
                <div class="product-info">
                    <div class="product-name">${item.title}</div>
                    ${item.switchVariant ? `<div class="product-variant">Variant: ${item.switchVariant}</div>` : ''}
                </div>
            </td>
            <td><span class="item-price">${item.price} MAD</span></td>
            <td>
                <div class="item-quantity-selector" data-item-index="${index}">
                    <button class="qty-btn qty-decrease" data-index="${index}">−</button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn qty-increase" data-index="${index}">+</button>
                </div>
            </td>
            <td><span class="item-subtotal">${subtotal} MAD</span></td>
            <td>
                <button class="delete-item-btn" data-index="${index}">Delete</button>
            </td>
        `;

        cartItemsTbody.appendChild(row);
    });

    // Update summary
    updateCartSummary();

    // Add event listeners to quantity buttons
    document.querySelectorAll('.qty-decrease').forEach(btn => {
        btn.addEventListener('click', () => decreaseQuantity(parseInt(btn.getAttribute('data-index'))));
    });

    document.querySelectorAll('.qty-increase').forEach(btn => {
        btn.addEventListener('click', () => increaseQuantity(parseInt(btn.getAttribute('data-index'))));
    });

    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-item-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteCartItem(parseInt(btn.getAttribute('data-index'))));
    });
}

function updateCartSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 0; // Free shipping
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = `${subtotal.toLocaleString('fr-MA')} MAD`;
    document.getElementById('shipping').textContent = 'Free';
    document.getElementById('total').textContent = `${total.toLocaleString('fr-MA')} MAD`;
}

function decreaseQuantity(index) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (index >= 0 && index < cart.length) {
        if (cart[index].quantity > 1) {
            cart[index].quantity--;
        } else {
            cart.splice(index, 1);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartBadge();
        displayCartItems();
    }
}

function increaseQuantity(index) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (index >= 0 && index < cart.length) {
        cart[index].quantity++;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartBadge();
        displayCartItems();
    }
}

function deleteCartItem(index) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (index >= 0 && index < cart.length) {
        const itemName = cart[index].title;
        showConfirmModal(`Remove ${itemName} from cart?`, 'Remove Item', () => {
            cart.splice(index, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartBadge();
            displayCartItems();
        });
    }
}

function initializeCartActions() {
    // Continue Shopping button
    const continueShopping = document.getElementById('continue-shopping-btn');
    if (continueShopping) {
        continueShopping.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }

    // Clear Cart button
    const clearCartBtn = document.getElementById('clear-cart-btn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            showConfirmModal('Are you sure you want to clear your entire cart?', 'Clear Cart', () => {
                localStorage.removeItem('cart');
                updateCartBadge();
                displayCartItems();
            });
        });
    }

    // Checkout button
    const checkoutBtn = document.querySelector('.btn-checkout');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            if (cart.length > 0) {
                const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                alert(`Proceeding to checkout...\nTotal: ${total.toLocaleString('fr-MA')} MAD\n\n(This is a demo - checkout not implemented)`);
            }
        });
    }
}

// =======================================
// Quantity Selector Handler (Product Page)
// =======================================

function initializeQuantitySelector() {
    const quantityInput = document.getElementById('quantity');
    const decreaseBtn = document.getElementById('qty-decrease');
    const increaseBtn = document.getElementById('qty-increase');

    if (!quantityInput || !decreaseBtn || !increaseBtn) return;

    // Decrease quantity
    decreaseBtn.addEventListener('click', () => {
        let currentValue = parseInt(quantityInput.value, 10);
        if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
            updateQuantityDisplay();
        }
    });

    // Increase quantity
    increaseBtn.addEventListener('click', () => {
        let currentValue = parseInt(quantityInput.value, 10);
        if (currentValue < 10) {
            quantityInput.value = currentValue + 1;
            updateQuantityDisplay();
        }
    });

    // Handle direct input
    quantityInput.addEventListener('change', () => {
        let value = parseInt(quantityInput.value, 10);

        // Validate input
        if (isNaN(value) || value < 1) {
            quantityInput.value = 1;
        } else if (value > 10) {
            quantityInput.value = 10;
        }

        updateQuantityDisplay();
    });

    // Allow arrow keys to adjust quantity
    quantityInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            increaseBtn.click();
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            decreaseBtn.click();
        }
    });
}

function updateQuantityDisplay() {
    const quantityInput = document.getElementById('quantity');
    const currentValue = parseInt(quantityInput.value, 10);
    quantityInput.value = currentValue;
}

// =======================================
// Add to Cart Handler (Product Page)
// =======================================

function initializeAddToCart() {
    const addToCartBtn = document.getElementById('add-to-cart');

    if (!addToCartBtn) return;

    addToCartBtn.addEventListener('click', addToCart);
}

function addToCart() {
    const switchVariantSelect = document.getElementById('switch-variant');
    const quantityInput = document.getElementById('quantity');

    if (!switchVariantSelect || !quantityInput) return;

    const switchVariant = switchVariantSelect.value;
    const quantity = parseInt(quantityInput.value, 10);

    // Get product details
    const productData = {
        id: 'ergopro-kb',
        title: 'ErgoPro Mechanical Keyboard',
        price: 1200,
        currency: 'MAD',
        switchVariant: switchVariant,
        quantity: quantity,
        timestamp: new Date().toISOString()
    };

    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(
        item => item.id === productData.id && item.switchVariant === productData.switchVariant
    );

    if (existingItemIndex > -1) {
        // Update quantity if item already in cart
        cart[existingItemIndex].quantity += quantity;
    } else {
        // Add new item to cart
        cart.push(productData);
    }

    // Save updated cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));

    // Show success feedback
    showAddToCartFeedback();

    // Update the cart badge
    updateCartBadge();

    // Reset quantity to 1
    quantityInput.value = 1;
}

/**
 * Add a product to cart (used for quick add from home page)
 * @param {object} product - Product object with id, title, price, quantity
 */
function addProductToCart(product) {
    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(item => item.id === product.id);

    if (existingItemIndex > -1) {
        // Update quantity if item already in cart
        cart[existingItemIndex].quantity += product.quantity;
    } else {
        // Add new item to cart
        cart.push({
            ...product,
            timestamp: new Date().toISOString()
        });
    }

    // Save updated cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));

    // Update the cart badge
    updateCartBadge();
}

function showAddToCartFeedback() {
    const addToCartBtn = document.getElementById('add-to-cart');
    const originalText = addToCartBtn.textContent;
    const originalStyle = addToCartBtn.style.cssText;

    // Change button text
    addToCartBtn.textContent = '✓ Added to Cart!';
    addToCartBtn.style.background = 'linear-gradient(135deg, #00cc00 0%, #009900 100%)';

    // Reset after 2 seconds
    setTimeout(() => {
        addToCartBtn.textContent = originalText;
        addToCartBtn.style.background = '';
    }, 2000);

    // Also show a console notification (in production, this could be a toast notification)
    console.log('✓ Item added to cart successfully!');
}

// =======================================
// Thumbnail Gallery Handler (Product Page)
// =======================================

function initializeThumbnails() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.querySelector('.main-image img');

    if (!mainImage || thumbnails.length === 0) return;

    thumbnails.forEach((thumbnail, index) => {
        // Add click event to change main image
        thumbnail.addEventListener('click', () => {
            // Update main image (in a real scenario, you'd use actual image URLs)
            mainImage.src = thumbnail.src;

            // Update active state
            thumbnails.forEach(thumb => thumb.classList.remove('active'));
            thumbnail.classList.add('active');
        });

        // Set first thumbnail as active by default
        if (index === 0) {
            thumbnail.classList.add('active');
        }
    });
}

// =======================================
// Utility Functions
// =======================================

/**
 * Format currency value to MAD format
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
function formatMAD(amount) {
    return new Intl.NumberFormat('fr-MA', {
        style: 'currency',
        currency: 'MAD'
    }).format(amount);
}

/**
 * Get cart summary from localStorage
 * @returns {object} Cart summary with item count and total value
 */
function getCartSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return {
        items: cart,
        itemCount,
        totalValue
    };
}

/**
 * Clear cart from localStorage
 */
function clearCart() {
    localStorage.removeItem('cart');
    console.log('Cart cleared');
}
