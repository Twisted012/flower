// Category Filtering Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Secret code to reveal chronic category
    let secretCode = [];
    const secretSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    
    document.addEventListener('keydown', function(e) {
        secretCode.push(e.key);
        secretCode = secretCode.slice(-10); // Keep only last 10 keys
        
        if (JSON.stringify(secretCode) === JSON.stringify(secretSequence)) {
            revealChronicCategory();
            showNotification('🌿 Secret category unlocked!', 'success');
        }
    });
    
    // Alternative: Double-click on logo to reveal
    const headerLogo = document.querySelector('header h1');
    if (headerLogo) {
        let clickCount = 0;
        headerLogo.addEventListener('click', function() {
            clickCount++;
            if (clickCount === 3) {
                revealChronicCategory();
                showNotification('🌿 Secret category unlocked!', 'success');
                clickCount = 0;
            }
            setTimeout(() => { clickCount = 0; }, 2000);
        });
    }
    
    function revealChronicCategory() {
        const chronicLink = document.querySelector('.chronic-link');
        const chronicSection = document.querySelector('[data-category="chronic"]');
        
        if (chronicLink) {
            chronicLink.style.display = 'block';
            chronicLink.style.animation = 'fadeIn 0.5s ease';
        }
        
        if (chronicSection) {
            chronicSection.style.display = 'block';
        }
    }
    
    // Enhanced smooth scrolling function
    function scrollToCategory(categoryName) {
        const categorySection = document.querySelector(`[data-category="${categoryName}"]`);
        if (categorySection) {
            // Calculate offset for sticky header
            const headerHeight = document.querySelector('header').offsetHeight;
            const navHeight = document.querySelector('nav').offsetHeight;
            const offset = headerHeight + navHeight + 20; // 20px extra padding
            
            // Get the position of the category section
            const sectionPosition = categorySection.getBoundingClientRect().top + window.pageYOffset;
            
            // Smooth scroll to the section
            window.scrollTo({
                top: sectionPosition - offset,
                behavior: 'smooth'
            });
        }
    }
    
    // Get all category links and sections
    const categoryLinks = document.querySelectorAll('.category-link');
    const categorySections = document.querySelectorAll('.category-section');
    
    // Show all categories initially (except chronic)
    showCategory('all');
    
    // Add click event listeners to category links with enhanced navigation
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get the category from data attribute
            const category = this.getAttribute('data-category');
            
            // Update active states
            updateActiveCategory(this);
            
            // Show the selected category
            showCategory(category);
            
            // Smooth scroll to category section
            scrollToCategory(category);
        });
        
        // Add hover effects for better UX
        link.addEventListener('mouseenter', function() {
            if (!this.classList.contains('active')) {
                this.style.transform = 'translateX(8px) scale(1.02)';
            }
        });
        
        link.addEventListener('mouseleave', function() {
            if (!this.classList.contains('active')) {
                this.style.transform = 'translateX(0) scale(1)';
            }
        });
    });
    
    // Function to update active category link
    function updateActiveCategory(activeLink) {
        // Remove active class from all links
        categoryLinks.forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to clicked link
        activeLink.classList.add('active');
    }
    
    // Function to show category sections
    function showCategory(category) {
        categorySections.forEach(section => {
            if (category === 'all') {
                // Show all sections except chronic
                const sectionCategory = section.getAttribute('data-category');
                if (sectionCategory !== 'chronic') {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            } else {
                // Show only matching category
                const sectionCategory = section.getAttribute('data-category');
                if (sectionCategory === category) {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            }
        });
    }
    
    // Add keyboard navigation
    let currentFocus = 0;
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            
            // Remove focus from current
            if (categoryLinks[currentFocus]) {
                categoryLinks[currentFocus].style.outline = 'none';
            }
            
            // Calculate new focus
            if (e.key === 'ArrowDown') {
                currentFocus = (currentFocus + 1) % categoryLinks.length;
            } else {
                currentFocus = (currentFocus - 1 + categoryLinks.length) % categoryLinks.length;
            }
            
            // Focus new item
            if (categoryLinks[currentFocus]) {
                categoryLinks[currentFocus].focus();
                categoryLinks[currentFocus].style.outline = '2px solid #4caf50';
                categoryLinks[currentFocus].style.outlineOffset = '2px';
            }
        }
        
        if (e.key === 'Enter' && document.activeElement.classList.contains('category-link')) {
            document.activeElement.click();
        }
    });
    
    // Add search functionality (bonus feature)
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search flowers...';
    searchInput.style.cssText = `
        width: 90%;
        margin: 10px auto;
        padding: 10px;
        border: 2px solid #4caf50;
        border-radius: 20px;
        font-size: 14px;
        display: block;
        outline: none;
        transition: all 0.3s ease;
    `;
    
    // Insert search input after menu header
    const menuHeader = document.querySelector('.menu-header');
    if (menuHeader) {
        menuHeader.parentNode.insertBefore(searchInput, menuHeader.nextSibling);
        
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const allFlowers = document.querySelectorAll('.flower');
            
            allFlowers.forEach(flower => {
                const title = flower.querySelector('h3').textContent.toLowerCase();
                const description = flower.querySelector('.description').textContent.toLowerCase();
                
                if (title.includes(searchTerm) || description.includes(searchTerm)) {
                    flower.style.display = 'block';
                    flower.style.animation = 'fadeIn 0.5s ease';
                } else {
                    flower.style.display = 'none';
                }
            });
            
            // Show all sections if searching
            if (searchTerm) {
                categorySections.forEach(section => {
                    section.classList.add('active');
                });
                
                // Remove active from all category links when searching
                categoryLinks.forEach(link => {
                    link.classList.remove('active');
                });
            } else {
                // Return to previous state when search is cleared
                const activeLink = document.querySelector('.category-link.active');
                if (activeLink) {
                    const category = activeLink.getAttribute('data-category');
                    showCategory(category);
                }
            }
        });
        
        searchInput.addEventListener('focus', function() {
            this.style.borderColor = '#66bb6a';
            this.style.boxShadow = '0 0 10px rgba(76, 175, 80, 0.3)';
        });
        
        searchInput.addEventListener('blur', function() {
            this.style.borderColor = '#4caf50';
            this.style.boxShadow = 'none';
        });
    }
    
    // Add smooth scroll behavior for better navigation
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Add scroll spy for active category highlighting
    window.addEventListener('scroll', function() {
        const headerHeight = document.querySelector('header').offsetHeight;
        const navHeight = document.querySelector('nav').offsetHeight;
        const scrollPosition = window.pageYOffset + headerHeight + navHeight + 50;
        
        categorySections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;
            const category = section.getAttribute('data-category');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                // Find corresponding category link
                const categoryLink = document.querySelector(`[data-category="${category}"]`);
                if (categoryLink && !categoryLink.classList.contains('active')) {
                    updateActiveCategory(categoryLink);
                }
            }
        });
    });
});

// Add fade in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);
