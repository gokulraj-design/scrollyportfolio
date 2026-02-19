const html = document.documentElement;
const canvas = document.getElementById("hero-hero");
const context = canvas.getContext("2d");
const loader = document.querySelector(".loader");
const loaderText = document.querySelector(".loader-text");

// Config
const frameCount = 130; // Matches roughly the number of files we have
const currentFrame = index => (
  `sequence/frame_${index.toString().padStart(3, '0')}.png`
);

// State
let images = [];
let progress = 0;

// 1. Preload Images
const preloadImages = () => {
    let imagesLoaded = 0;
    
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        
        img.onload = () => {
            imagesLoaded++;
            progress = Math.round((imagesLoaded / frameCount) * 100);
            loaderText.innerText = `${progress}%`;
            
            if (imagesLoaded === frameCount) {
                // All loaded
                console.log("All images loaded");
                startApp();
            }
        };

        img.onerror = () => {
             // Continue even if one fails, but log it
             console.error(`Failed to load frame ${i}`);
             imagesLoaded++;
             if (imagesLoaded === frameCount) startApp();
        }

        images.push(img);
    }
};

const startApp = () => {
    // Hide loader
    loader.style.opacity = '0';
    setTimeout(() => {
        loader.style.display = 'none';
    }, 500);

    // Initial draw
    resizeCanvas();
    requestAnimationFrame(() => updateImage(0));
};

// 2. Canvas Logic with Object Fit Cover
const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Redraw current frame on resize
    const scrollTop = html.scrollTop;
    const maxScrollTop = 4 * window.innerHeight; // Approx match to 500vh container
    const scrollFraction = scrollTop / maxScrollTop;
    const frameIndex = Math.min(
        frameCount - 1,
        Math.ceil(scrollFraction * frameCount)
    );
    
    // Safety check if images ready
    if (images.length > 0) {
        requestAnimationFrame(() => updateImage(frameIndex));
    }
};

window.addEventListener('resize', resizeCanvas);

const updateImage = index => {
    const img = images[index];
    if (!img) return;

    // Simulate object-fit: cover
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        // Canvas is wider than image -> fit width, crop height
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        // Canvas is taller than image -> fit height, crop width
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
};

// 3. Scroll Listener
window.addEventListener('scroll', () => {  
    const scrollTop = html.scrollTop;
    
    // We want the scroll animation to happen over the 'scroll-track' height
    // minus the viewport height (standard scrollable area calculation)
    const scrollTrack = document.querySelector('.scroll-track');
    const maxScroll = scrollTrack.clientHeight - window.innerHeight;
    
    // Clamp fraction between 0 and 1
    const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScroll));
    
    const frameIndex = Math.min(
        frameCount - 1,
        Math.floor(scrollFraction * frameCount)
    );

    requestAnimationFrame(() => updateImage(frameIndex));
    
    updateOverlay(scrollFraction);
});

// 4. Overlay Animation Logic
// Defines when text appearing/disappearing based on scroll %
const sections = document.querySelectorAll('.overlay-section');

const updateOverlay = (scrollFraction) => {
    sections.forEach(section => {
        // Get trigger point from data attribute
        const trigger = parseFloat(section.dataset.trigger);
        
        // Define a "window" of visibility around the trigger
        // e.g. if trigger is 0.1, it's visible from 0.05 to 0.25
        const start = trigger - 0.05;
        const end = trigger + 0.15;
        
        if (scrollFraction >= start && scrollFraction <= end) {
            section.classList.add('active');
            
            // Optional: Add simple parallax translation here if refined control needed
            // But CSS transition covers the fade/slide well.
        } else {
            section.classList.remove('active');
        }
    });
};

// Start
preloadImages();
