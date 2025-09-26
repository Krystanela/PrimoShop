// XML data with inline DTD
const xmlData = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE products [
    <!ELEMENT products (info, categories)>
    <!ELEMENT info (company, description, lastUpdated)>
    <!ELEMENT company (#PCDATA)>
    <!ELEMENT description (#PCDATA)>
    <!ELEMENT lastUpdated (#PCDATA)>
    <!ELEMENT categories (category+)>
    <!ELEMENT category (name, products)>
    <!ELEMENT name (#PCDATA)>
    <!ELEMENT products (product+)>
    <!ELEMENT product (name, category, description, price, tag, image)>
    <!ELEMENT category (#PCDATA)>
    <!ELEMENT price (#PCDATA)>
    <!ELEMENT tag (#PCDATA)>
    <!ELEMENT image (#PCDATA)>
    <!ATTLIST product id ID #REQUIRED>
]>
<products>
    <info>
        <company>Primo Shop</company>
        <description>Premium beauty and skincare products</description>
        <lastUpdated>2023-10-15</lastUpdated>
    </info>
    <categories>
        <category>
            <name>Makeup Kits</name>
            <products>
                <product id="makeup1">
                    <name>Complete Makeup Pro Kit</name>
                    <category>Makeup Kits</category>
                    <description>Professional makeup kit with 12 essential products</description>
                    <price>$89.99</price>
                    <tag>Best Seller</tag>
                    <image>https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop</image>
                </product>
                <product id="makeup2">
                    <name>Luxury Makeup Collection</name>
                    <category>Makeup Kits</category>
                    <description>Premium makeup set with high-end cosmetics</description>
                    <price>$129.99</price>
                    <tag>Luxury</tag>
                    <image>https://images.unsplash.com/photo-1556228577-2f9d0e4b7c9a?w=400&h=300&fit=crop</image>
                </product>
            </products>
        </category>
        <category>
            <name>Skincare</name>
            <products>
                <product id="skin1">
                    <name>Rose Water Toner</name>
                    <category>Skincare</category>
                    <description>Natural rose water toner for hydration</description>
                    <price>$24.99</price>
                    <tag>Organic</tag>
                    <image>https://images.unsplash.com/photo-1556228578-6dde15d8655f?w=400&h=300&fit=crop</image>
                </product>
                <product id="skin2">
                    <name>Vitamin C Serum</name>
                    <category>Skincare</category>
                    <description>Brightening serum with vitamin C</description>
                    <price>$32.99</price>
                    <tag>Anti-Aging</tag>
                    <image>https://images.unsplash.com/photo-1556228577-1d19c6cf2a75?w=400&h=300&fit=crop</image>
                </product>
            </products>
        </category>
    </categories>
</products>`;

// Shopping cart
let cart = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Display XML and JSON data
    document.getElementById('xml-display').textContent = xmlData;
    updateJsonDisplay();

    // Load products
    displayProducts();

    // Setup event listeners
    setupEventListeners();

    // Start dynamic pricing
    startDynamicPricing();

    // Initialize typing animation
    initTypingAnimation();

    // Add floating animation to category cards
    initFloatingAnimation();
});

// Typing animation
function initTypingAnimation() {
    const typedTextSpan = document.querySelector(".typed-text");
    const cursorSpan = document.querySelector(".cursor");
    
    const textArray = ["Makeup Kits", "Skincare", "Beauty Products", "Premium Collections"];
    const typingDelay = 200;
    const erasingDelay = 100;
    const newTextDelay = 2000;
    let textArrayIndex = 0;
    let charIndex = 0;
    
    function type() {
        if (charIndex < textArray[textArrayIndex].length) {
            if(!cursorSpan.classList.contains("typing")) cursorSpan.classList.add("typing");
            typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
            charIndex++;
            setTimeout(type, typingDelay);
        } else {
            cursorSpan.classList.remove("typing");
            setTimeout(erase, newTextDelay);
        }
    }
    
    function erase() {
        if (charIndex > 0) {
            if(!cursorSpan.classList.contains("typing")) cursorSpan.classList.add("typing");
            typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex-1);
            charIndex--;
            setTimeout(erase, erasingDelay);
        } else {
            cursorSpan.classList.remove("typing");
            textArrayIndex++;
            if(textArrayIndex>=textArray.length) textArrayIndex=0;
            setTimeout(type, typingDelay + 1100);
        }
    }
    
    setTimeout(type, newTextDelay + 250);
}

// Floating animation for category cards
function initFloatingAnimation() {
    const cards = document.querySelectorAll('.category-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.2}s`;
        card.style.animation = `float 3s ease-in-out infinite`;
    });
}

// Display products
function displayProducts(category = 'all') {
    const container = document.getElementById('products-container');
    container.innerHTML = '';
    
    // Get products from JSON data
    const products = getAllProducts();
    
    products.forEach(product => {
        if (category === 'all' || category === product.category.toLowerCase().replace(' ', '')) {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.setAttribute('data-category', product.category.toLowerCase().replace(' ', ''));
            productCard.innerHTML = `
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&auto=format'">
                    <span class="product-tag">${product.tag}</span>
                </div>
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-category">${product.category}</p>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">
                        <span class="price">$${product.price.toFixed(2)}</span>
                        <span class="price-change ${product.price >= product.originalPrice ? 'price-up' : 'price-down'}">
                            ${product.price >= product.originalPrice ? '↗' : '↘'}
                        </span>
                    </div>
                    <button class="add-to-cart" onclick="addToCart('${product.id}')">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            `;
            container.appendChild(productCard);
        }
    });
}

// Setup event listeners
function setupEventListeners() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            const category = this.getAttribute('data-filter');
            displayProducts(category);
        });
    });

    // Category cards
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-filter') === category) {
                    btn.classList.add('active');
                }
            });
            displayProducts(category);
            scrollToSection('products');
        });
    });

    // Cart icon
    document.getElementById('cart-icon').addEventListener('click', function() {
        document.getElementById('cart-sidebar').classList.add('active');
    });

    // Close cart
    document.getElementById('close-cart').addEventListener('click', function() {
        document.getElementById('cart-sidebar').classList.remove('active');
    });

    // Dark mode toggle
    document.querySelector('.dark-mode-toggle').addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        const icon = this.querySelector('i');
        if (document.body.classList.contains('dark-mode')) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
            localStorage.setItem('darkMode', 'enabled');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
            localStorage.setItem('darkMode', 'disabled');
        }
    });

    // Hamburger menu
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Close cart when clicking outside
    document.addEventListener('click', function(e) {
        const cartSidebar = document.getElementById('cart-sidebar');
        const cartIcon = document.getElementById('cart-icon');
        
        if (cartSidebar.classList.contains('active') && 
            !cartSidebar.contains(e.target) && 
            !cartIcon.contains(e.target)) {
            cartSidebar.classList.remove('active');
        }
    });

    // Check for saved dark mode preference
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        document.querySelector('.dark-mode-toggle i').classList.remove('fa-moon');
        document.querySelector('.dark-mode-toggle i').classList.add('fa-sun');
    }
}

// Scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Dynamic pricing simulation
function startDynamicPricing() {
    setInterval(() => {
        // Randomly update prices
        const products = getAllProducts();
        products.forEach(product => {
            // Random price change between -5% and +5%
            const changePercent = (Math.random() - 0.5) * 0.1;
            const newPrice = product.originalPrice * (1 + changePercent);
            product.price = Math.max(product.originalPrice * 0.5, Math.round(newPrice * 100) / 100);
        });
        
        // Update displayed prices
        updateDisplayedPrices();
        
        // Update JSON display
        updateJsonDisplay();
    }, 5000); // Update every 5 seconds
}

// Update displayed prices
function updateDisplayedPrices() {
    document.querySelectorAll('.product-card').forEach(card => {
        const addToCartBtn = card.querySelector('.add-to-cart');
        if (addToCartBtn) {
            const productId = addToCartBtn.getAttribute('onclick').split("'")[1];
            const product = findProductById(productId);
            
            if (product) {
                const priceElement = card.querySelector('.price');
                const changeElement = card.querySelector('.price-change');
                
                priceElement.textContent = `$${product.price.toFixed(2)}`;
                changeElement.className = `price-change ${product.price >= product.originalPrice ? 'price-up' : 'price-down'}`;
                changeElement.innerHTML = product.price >= product.originalPrice ? '↗' : '↘';
                
                // Add animation effect
                priceElement.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    priceElement.style.transform = 'scale(1)';
                }, 300);
            }
        }
    });
}

// Update JSON display
function updateJsonDisplay() {
    document.getElementById('json-display').textContent = JSON.stringify({
        info: {
            company: "Primo Shop",
            description: "Premium beauty and skincare products",
            lastUpdated: new Date().toISOString()
        },
        products: getAllProducts()
    }, null, 2);
}

// Get all products from all categories
function getAllProducts() {
    return [
        // Makeup Kits
        {
            "id": "makeup1",
            "name": "Complete Makeup Pro Kit",
            "category": "Makeup Kits",
            "description": "Professional makeup kit with 12 essential products including foundation, concealer, eyeshadow palette, lipsticks, and brushes",
            "price": 89.99,
            "originalPrice": 89.99,
            "tag": "Best Seller",
            "image": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop"
        },
        {
            "id": "makeup2",
            "name": "Luxury Makeup Collection",
            "category": "Makeup Kits",
            "description": "Premium makeup set with high-end cosmetics and professional tools",
            "price": 129.99,
            "originalPrice": 129.99,
            "tag": "Luxury",
            "image": "https://i.pinimg.com/originals/15/a3/2d/15a32ddbfdf89e0ba1014caa1ef6686e.jpg"
        },
        {
            "id": "makeup3",
            "name": "Everyday Beauty Kit",
            "category": "Makeup Kits",
            "description": "Perfect for daily use with natural-looking products",
            "price": 59.99,
            "originalPrice": 59.99,
            "tag": "Everyday",
            "image": "https://th.bing.com/th/id/R.f2928247fa9f37c885c8a5e13e97652f?rik=RPQBPxAhVVgnVA&riu=http%3a%2f%2falldolledup.co.za%2fwp-content%2fuploads%2f2014%2f08%2fmy_makeup_4.jpg&ehk=KYr4h1UbuKQUEnJMdaMN1KoDzJ%2bqVNSXlF6VBJgmFVU%3d&risl=&pid=ImgRaw&r=0"
        },
        {
            "id": "makeup4",
            "name": "Bridal Makeup Collection",
            "category": "Makeup Kits",
            "description": "Special collection for bridal makeup with long-lasting formulas",
            "price": 149.99,
            "originalPrice": 149.99,
            "tag": "Bridal",
            "image": "https://cdn.shopify.com/s/files/1/0009/6623/0076/products/Bridal_Kit_web_f6fb8a97-ddee-4a96-910d-020b6e1d201e_1024x1024.jpg?v=1554142137"
        },
        {
            "id": "makeup5",
            "name": "Travel Makeup Set",
            "category": "Makeup Kits",
            "description": "Compact makeup kit perfect for travel",
            "price": 45.99,
            "originalPrice": 45.99,
            "tag": "Travel",
            "image": "https://tse2.mm.bing.net/th/id/OIP.intW4YU2tA58Noqkh0P8gwHaGT?rs=1&pid=ImgDetMain&o=7&rm=3"
        },
        {
            "id": "makeup6",
            "name": "Mineral Makeup Kit",
            "category": "Makeup Kits",
            "description": "Natural mineral-based makeup for sensitive skin",
            "price": 79.99,
            "originalPrice": 79.99,
            "tag": "Natural",
            "image": "https://img0.etsystatic.com/063/0/5974194/il_fullxfull.760924436_iq1v.jpg"
        },
        // Skincare
        {
            "id": "skin1",
            "name": "Rose Water Toner",
            "category": "Skincare",
            "description": "Natural rose water toner for hydration and refreshing the skin",
            "price": 24.99,
            "originalPrice": 24.99,
            "tag": "Organic",
            "image": "https://www.traderjoes.com/content/dam/trjo/context-images/61905-rose-water-toner-pdp.jpg"
        },
        {
            "id": "skin2",
            "name": "Vitamin C Serum",
            "category": "Skincare",
            "description": "Brightening serum with vitamin C for radiant skin",
            "price": 32.99,
            "originalPrice": 32.99,
            "tag": "Anti-Aging",
            "image": "https://tse4.mm.bing.net/th/id/OIP.2Ck476f2dnNK4vd03jjwJgHaHa?rs=1&pid=ImgDetMain&o=7&rm=3"
        },
        {
            "id": "skin3",
            "name": "Hyaluronic Acid Moisturizer",
            "category": "Skincare",
            "description": "Deep hydration moisturizer with hyaluronic acid",
            "price": 28.99,
            "originalPrice": 28.99,
            "tag": "Hydration",
            "image": "https://m.media-amazon.com/images/I/61pTyy0RnLS.jpg"
        },
        {
            "id": "skin4",
            "name": "Retinol Night Cream",
            "category": "Skincare",
            "description": "Anti-aging night cream with retinol complex",
            "price": 42.99,
            "originalPrice": 42.99,
            "tag": "Anti-Aging",
            "image": "https://tse2.mm.bing.net/th/id/OIP.wbDhgC7xlzLmTCpF8PWRIgHaHa?rs=1&pid=ImgDetMain&o=7&rm=3"
        },
        {
            "id": "skin5",
            "name": "Clay Mask Set",
            "category": "Skincare",
            "description": "Set of 3 natural clay masks for different skin types",
            "price": 36.99,
            "originalPrice": 36.99,
            "tag": "Set",
            "image": "https://m.media-amazon.com/images/I/51MTBYPFdwL._SL500_.jpg"
        },
        {
            "id": "skin6",
            "name": "Sunscreen SPF 50",
            "category": "Skincare",
            "description": "Lightweight sunscreen with broad spectrum protection",
            "price": 22.99,
            "originalPrice": 22.99,
            "tag": "Protection",
            "image": "https://trilogyproducts.com.au/cdn/shop/files/SPFTintedAll_MAIN_1.jpg?v=1727732687&width=2000"
        }
    ];
}

// Find product by ID
function findProductById(productId) {
    const products = getAllProducts();
    return products.find(p => p.id === productId);
}

// Shopping cart functions
function addToCart(productId) {
    const product = findProductById(productId);
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }
        updateCart();
        showNotification(`${product.name} added to cart!`);
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartCount = document.querySelector('.cart-count');
    
    // Update cart items
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        total += item.price * item.quantity;
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&auto=format'">
            </div>
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItems.appendChild(cartItem);
    });
    
    // Update total and count
    cartTotal.textContent = total.toFixed(2);
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Show empty cart message
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart" style="text-align: center; padding: 2rem; color: var(--text-light);">Your cart is empty</div>';
    }
}

// Notification system
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.add('active');
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 400);
    }, 3000);
}