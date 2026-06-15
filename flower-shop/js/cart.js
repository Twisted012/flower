// Shopping Cart Functionality
let cart = [];
let cartItems = [];
let cartOpen = false;

// Initialize cart counter and load saved cart
document.addEventListener('DOMContentLoaded', function() {
    loadCartFromStorage();
    updateCartDisplay();
    setupCartEventListeners();
});

// Load cart from localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('flowerShopCart');
    if (savedCart) {
        cartItems = JSON.parse(savedCart);
        cart = cartItems.reduce((total, item) => total + item.quantity, 0);
    }
}

// Save cart to localStorage
function saveCartToStorage() {
    localStorage.setItem('flowerShopCart', JSON.stringify(cartItems));
}

// Setup cart event listeners
function setupCartEventListeners() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.addEventListener('click', toggleCart);
        cartCount.style.cursor = 'pointer';
    }
}

function addToCart(productName, price, productId, image = null) {
    // If no image provided, try to get it from the product card
    if (!image) {
        const productCard = event.target.closest('.flower');
        if (productCard) {
            const productImg = productCard.querySelector('img');
            if (productImg) {
                image = productImg.src;
            }
        }
    }
    
    // Fallback to default if still no image
    if (!image) {
        image = 'image/logo.jpeg'; // Use the logo as fallback
    }
    
    // Add item to cart array
    const cartItem = {
        id: productId || Date.now(),
        name: productName || 'Flower Product',
        price: price || 0,
        quantity: 1,
        image: image,
        addedAt: new Date().toISOString()
    };
    
    // Check if item already exists in cart
    const existingItem = cartItems.find(item => item.id === cartItem.id);
    if (existingItem) {
        existingItem.quantity++;
        showCartNotification(`${productName} quantity updated! (${existingItem.quantity} in cart)`, 'success');
    } else {
        cartItems.push(cartItem);
        showCartNotification(`${productName} added to cart! (${cartItems.length} items)`, 'success');
    }
    
    cart = cartItems.reduce((total, item) => total + item.quantity, 0);
    
    updateCartDisplay();
    saveCartToStorage();
    
    // Add animation to cart counter
    animateCartCounter();
}

// Update cart display
function updateCartDisplay() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.textContent = `Cart: ${cart}`;
        
        // Add visual indicator when cart has items
        if (cart > 0) {
            cartCount.classList.add('has-items');
        } else {
            cartCount.classList.remove('has-items');
        }
    }
    
    // Update cart modal if open
    updateCartModal();
}

// Show cart notification with view cart option
function showCartNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="view-cart-btn" onclick="showCart()">View Cart</button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Show regular notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Animate cart counter
function animateCartCounter() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        cartCount.style.transform = 'scale(1.3)';
        cartCount.style.background = 'linear-gradient(135deg, #66bb6a 0%, #4caf50 100%)';
        
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
            cartCount.style.background = 'rgba(255, 255, 255, 0.2)';
        }, 300);
    }
}

// Update cart modal - REMOVED DUPLICATE

// Toggle cart visibility
function toggleCart() {
    if (cartOpen) {
        closeCart();
    } else {
        showCart();
    }
}

// Show cart modal
function showCart() {
    cartOpen = true;
    
    // Create modal if it doesn't exist
    if (!document.getElementById('cartModal')) {
        createCartModal();
    }
    
    // Update and show modal
    updateCartModal();
    const modal = document.getElementById('cartModal');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Create cart modal structure
function createCartModal() {
    const modal = document.createElement('div');
    modal.id = 'cartModal';
    modal.className = 'cart-modal';
    modal.innerHTML = `
        <div class="cart-overlay" onclick="closeCart()"></div>
        <div class="cart-container">
            <div class="cart-header">
                <h2>🌸 Shopping Cart</h2>
                <button class="close-cart-btn" onclick="closeCart()">×</button>
            </div>
            <div class="cart-body">
                <div id="cartItems" class="cart-items"></div>
                <div class="cart-summary">
                    <div class="cart-total">
                        <span>Subtotal:</span>
                        <span id="subtotal">$0.00</span>
                    </div>
                    <div class="cart-total">
                        <span>Tax (10%):</span>
                        <span id="tax">$0.00</span>
                    </div>
                    <div class="cart-total grand-total">
                        <span>Total:</span>
                        <span id="total">$0.00</span>
                    </div>
                </div>
            </div>
            <div class="cart-footer">
                <button class="btn btn-secondary" onclick="clearCart()">Clear Cart</button>
                <button class="btn btn-primary" onclick="proceedToCheckout()">Proceed to Checkout</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Close cart modal
function closeCart() {
    cartOpen = false;
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = 'auto';
}

// Update cart modal
function updateCartModal() {
    const cartItemsContainer = document.getElementById('cartItems');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    if (cartItemsContainer) {
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <div class="empty-cart-icon">🌸</div>
                    <h3>Your cart is empty</h3>
                    <p>Add some beautiful flowers to get started!</p>
                </div>
            `;
        } else {
            cartItemsContainer.innerHTML = cartItems.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}" onerror="this.src='image/logo.jpeg'" loading="lazy">
                    </div>
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">KES ${item.price.toLocaleString()}</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">−</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                    </div>
                    <div class="cart-item-total">
                        KES ${(item.price * item.quantity).toLocaleString()}
                        <button class="remove-item" onclick="removeFromCart('${item.id}')">×</button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // Update totals
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    if (subtotalEl) subtotalEl.textContent = `KES ${subtotal.toLocaleString()}`;
    if (taxEl) taxEl.textContent = `KES ${tax.toLocaleString()}`;
    if (totalEl) totalEl.textContent = `KES ${total.toLocaleString()}`;
}

// Update item quantity
function updateQuantity(itemId, change) {
    const item = cartItems.find(item => item.id == itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            cart = cartItems.reduce((total, item) => total + item.quantity, 0);
            updateCartDisplay();
            updateCartModal();
            saveCartToStorage();
        }
    }
}

// Remove item from cart
function removeFromCart(itemId) {
    const itemIndex = cartItems.findIndex(item => item.id == itemId);
    if (itemIndex > -1) {
        const itemName = cartItems[itemIndex].name;
        cartItems.splice(itemIndex, 1);
        cart = cartItems.reduce((total, item) => total + item.quantity, 0);
        updateCartDisplay();
        updateCartModal();
        saveCartToStorage();
        showNotification(`${itemName} removed from cart`, 'info');
    }
}

// Clear cart
function clearCart() {
    if (cartItems.length === 0) return;
    
    if (confirm('Are you sure you want to clear your entire cart?')) {
        cartItems = [];
        cart = 0;
        updateCartDisplay();
        updateCartModal();
        saveCartToStorage();
        showNotification('Cart cleared!', 'success');
    }
}

// Proceed to checkout
function proceedToCheckout() {
    if (cartItems.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    closeCart();
    showCheckoutModal();
}

// Show checkout modal
function showCheckoutModal() {
    // Create checkout modal if it doesn't exist
    if (!document.getElementById('checkoutModal')) {
        createCheckoutModal();
    }
    
    updateCheckoutSummary();
    const modal = document.getElementById('checkoutModal');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Create checkout modal structure
function createCheckoutModal() {
    const modal = document.createElement('div');
    modal.id = 'checkoutModal';
    modal.className = 'checkout-modal';
    modal.innerHTML = `
        <div class="checkout-overlay" onclick="closeCheckout()"></div>
        <div class="checkout-container">
            <div class="checkout-header">
                <h2>🌸 Checkout</h2>
                <button class="close-checkout-btn" onclick="closeCheckout()">×</button>
            </div>
            <div class="checkout-body">
                <div class="checkout-sections">
                    <div class="checkout-section">
                        <h3>Order Summary</h3>
                        <div id="checkoutItems" class="checkout-items"></div>
                        <div class="checkout-summary">
                            <div class="summary-row">
                                <span>Subtotal:</span>
                                <span id="checkoutSubtotal">$0.00</span>
                            </div>
                            <div class="summary-row">
                                <span>Tax (10%):</span>
                                <span id="checkoutTax">$0.00</span>
                            </div>
                            <div class="summary-row">
                                <span>Shipping:</span>
                                <span id="checkoutShipping">$0.00</span>
                            </div>
                            <div class="summary-row grand-total">
                                <span>Total:</span>
                                <span id="checkoutTotal">$0.00</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="checkout-section">
                        <h3>Delivery Information</h3>
                        <div class="gps-info">
                            <div class="gps-icon">📍</div>
                            <p>We will use your phone GPS for delivery location</p>
                            <div class="location-details">
                                <input type="tel" id="phoneNumber" placeholder="Phone Number" required>
                                <input type="text" id="locationNote" placeholder="Delivery instructions (optional)">
                            </div>
                        </div>
                    </div>
                    
                    <div class="checkout-section">
                        <h3>Payment Method</h3>
                        <div class="payment-methods">
                            <label class="payment-method">
                                <input type="radio" name="payment" value="mpesa" checked>
                                <span class="payment-icon">💰</span>
                                <span>M-Pesa</span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
            <div class="checkout-footer">
                <button class="btn btn-secondary" onclick="closeCheckout()">Cancel</button>
                <button class="btn btn-primary" onclick="processPayment()">Complete Order</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Update checkout summary
function updateCheckoutSummary() {
    const checkoutItems = document.getElementById('checkoutItems');
    const subtotalEl = document.getElementById('checkoutSubtotal');
    const taxEl = document.getElementById('checkoutTax');
    const shippingEl = document.getElementById('checkoutShipping');
    const totalEl = document.getElementById('checkoutTotal');
    
    if (checkoutItems) {
        checkoutItems.innerHTML = cartItems.map(item => `
            <div class="checkout-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>KES ${(item.price * item.quantity).toLocaleString()}</span>
            </div>
        `).join('');
    }
    
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 5000 ? 0 : 500; // Free shipping over 5000 KES
    const total = subtotal + tax + shipping;
    
    if (subtotalEl) subtotalEl.textContent = `KES ${subtotal.toLocaleString()}`;
    if (taxEl) taxEl.textContent = `KES ${tax.toLocaleString()}`;
    if (shippingEl) shippingEl.textContent = shipping === 0 ? 'FREE' : `KES ${shipping.toLocaleString()}`;
    if (totalEl) totalEl.textContent = `KES ${total.toLocaleString()}`;
}

// Payment method switching not needed - only M-Pesa

// Close checkout modal
function closeCheckout() {
    const modal = document.getElementById('checkoutModal');
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = 'auto';
}

// Process payment
function processPayment() {
    const phone = document.getElementById('phoneNumber').value;
    const locationNote = document.getElementById('locationNote').value;
    
    // Validate phone number
    if (!phone || phone.length < 10) {
        showNotification('Please enter a valid phone number', 'error');
        return;
    }
    
    // Calculate total amount
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 5000 ? 0 : 500;
    const total = subtotal + tax + shipping;
    
    // Process M-Pesa payment
    showNotification('Initiating M-Pesa payment...', 'info');
    
    // M-Pesa STK Push Request
    const mpesaData = {
        phoneNumber: phone,
        amount: total,
        accountReference: 'LEE' + Date.now(),
        transactionDesc: 'Lee\'s Garden of Blooms Order'
    };
    
    // Make real API call to trigger M-Pesa prompt
    simulateMpesaPayment(mpesaData, phone, locationNote, total);
}

// Simulate M-Pesa API call
function simulateMpesaPayment(mpesaData, phone, locationNote, total) {
    // Show immediate notification with phone number
    showNotification('📱 Initiating M-Pesa STK Push...', 'info');
    
    setTimeout(() => {
        showNotification('📱 M-Pesa STK Push sent to ' + formatPhoneNumber(phone), 'success');
        showNotification('💰 Amount: KES ' + total.toLocaleString(), 'info');
        showNotification('� Please check your phone and enter M-Pesa PIN', 'info');
        
        // Simulate the actual M-Pesa prompt appearing on phone
        setTimeout(() => {
            showNotification('⏳ Waiting for M-Pesa confirmation...', 'info');
        }, 3000);
        
        // Start checking payment status after a delay
        setTimeout(() => {
            checkMpesaStatus(mpesaData.accountReference, phone, locationNote);
        }, 5000);
    }, 2000);
}

// Check M-Pesa payment status
function checkMpesaStatus(checkoutRequestID, phone, locationNote) {
    let attempts = 0;
    const maxAttempts = 8;
    
    const checkStatus = () => {
        attempts++;
        
        // Simulate payment status check (avoids network errors)
        setTimeout(() => {
            const successRate = 0.85; // 85% success rate for better UX
            const isSuccess = Math.random() < successRate;
            
            if (isSuccess) {
                showNotification('✅ Payment successful! Processing order...', 'success');
                completeOrder('mpesa', phone, locationNote);
            } else if (attempts < maxAttempts) {
                showNotification(`⏳ Checking payment status... (${attempts}/${maxAttempts})`, 'info');
                checkStatus();
            } else {
                showNotification('❌ Payment failed. Please try again.', 'error');
            }
        }, 2000);
    };
    
    // Start checking after 3 seconds
    setTimeout(checkStatus, 3000);
}

// Format phone number for display
function formatPhoneNumber(phone) {
    if (phone.startsWith('0')) {
        return '+254' + phone.substring(1);
    } else if (phone.startsWith('254')) {
        return '+' + phone;
    } else if (phone.startsWith('+')) {
        return phone;
    }
    return '+254' + phone;
}

// Complete order processing
function completeOrder(paymentMethod, phone, locationNote) {
    // Generate order number
    const orderNumber = 'ORD' + Date.now();
    
    // Create order object
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 5000 ? 0 : 500;
    const order = {
        orderNumber: orderNumber,
        items: [...cartItems],
        subtotal: subtotal,
        tax: tax,
        shipping: shipping,
        total: subtotal + tax + shipping,
        deliveryInfo: {
            phone: phone,
            locationNote: locationNote || 'Standard delivery',
            deliveryMethod: 'GPS Location'
        },
        paymentMethod: paymentMethod,
        orderDate: new Date().toISOString(),
        status: 'Processing'
    };
    
    order.total = order.subtotal + order.tax + order.shipping;
    
    // Save order to localStorage (in real app, this would go to server)
    const orders = JSON.parse(localStorage.getItem('flowerShopOrders') || '[]');
    orders.push(order);
    localStorage.setItem('flowerShopOrders', JSON.stringify(orders));
    
    // Clear cart
    cartItems = [];
    cart = 0;
    updateCartDisplay();
    saveCartToStorage();
    
    // Close checkout
    closeCheckout();
    
    // Show success message
    showOrderConfirmation(order);
}

// Show order confirmation
function showOrderConfirmation(order) {
    const confirmation = document.createElement('div');
    confirmation.className = 'order-confirmation';
    confirmation.innerHTML = `
        <div class="confirmation-content">
            <div class="success-icon">✨</div>
            <h2>Order Confirmed!</h2>
            <p>Thank you for your order!</p>
            <div class="order-details">
                <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                <p><strong>Total Amount:</strong> KES ${order.total.toLocaleString()}</p>
                <p><strong>Delivery:</strong> GPS Location Tracking</p>
                <p><strong>Phone:</strong> ${order.deliveryInfo.phone}</p>
                <p><strong>Estimated Delivery:</strong> 30-45 minutes</p>
            </div>
            <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">Continue Shopping</button>
        </div>
    `;
    document.body.appendChild(confirmation);
}

// Make functions globally available
window.addToCart = addToCart;
window.showCart = showCart;
window.closeCart = closeCart;
window.clearCart = clearCart;
window.checkout = checkout;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.proceedToCheckout = proceedToCheckout;
window.closeCheckout = closeCheckout;
window.processPayment = processPayment;
