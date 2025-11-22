// Create and inject the control panel
function createControls() {
    const container = document.createElement('div');
    container.id = 'skribbl-overlay-controls';

    container.innerHTML = `
        <h3>Overlay Controls</h3>
        <input type="text" id="skribbl-overlay-url" placeholder="Paste Image URL here...">
        <div class="slider-container">
            <label for="skribbl-overlay-opacity">Opacity:</label>
            <input type="range" id="skribbl-overlay-opacity" min="0" max="1" step="0.05" value="0.3">
        </div>
        <button id="skribbl-overlay-toggle">Toggle Visibility</button>
        <button id="skribbl-overlay-move">Enable Move/Resize</button>
        <div style="font-size: 10px; color: #aaa; margin-top: 5px;">
            Tip: Use scroll wheel to resize image when Move mode is enabled.
        </div>
    `;

    document.body.appendChild(container);

    // Create the image element
    const img = document.createElement('img');
    img.id = 'skribbl-overlay-image';

    // Try to append to the game container so it moves with it, or body if not found
    const canvasGame = document.getElementById('canvasGame');
    if (canvasGame) {
        canvasGame.parentNode.insertBefore(img, canvasGame.nextSibling);
        canvasGame.parentNode.style.position = 'relative';
    } else {
        document.body.appendChild(img);
    }

    // Event Listeners
    const urlInput = document.getElementById('skribbl-overlay-url');
    const opacitySlider = document.getElementById('skribbl-overlay-opacity');
    const toggleBtn = document.getElementById('skribbl-overlay-toggle');
    const moveBtn = document.getElementById('skribbl-overlay-move');

    urlInput.addEventListener('input', (e) => {
        const url = e.target.value;
        if (url) {
            img.src = url;
            img.style.display = 'block';
        } else {
            img.style.display = 'none';
        }
    });

    opacitySlider.addEventListener('input', (e) => {
        img.style.opacity = e.target.value;
    });

    toggleBtn.addEventListener('click', () => {
        if (img.style.display === 'none') {
            if (img.src) img.style.display = 'block';
        } else {
            img.style.display = 'none';
        }
    });

    // Move Mode Logic
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    moveBtn.addEventListener('click', () => {
        img.classList.toggle('draggable');
        moveBtn.classList.toggle('active');

        if (img.classList.contains('draggable')) {
            moveBtn.textContent = "Disable Move/Resize";
        } else {
            moveBtn.textContent = "Enable Move/Resize";
        }
    });

    img.addEventListener('mousedown', (e) => {
        if (!img.classList.contains('draggable')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;

        const rect = img.getBoundingClientRect();
        const parentRect = img.offsetParent.getBoundingClientRect();

        // Fix position to absolute values to start dragging smoothly
        img.style.transform = 'none';
        img.style.left = (rect.left - parentRect.left) + 'px';
        img.style.top = (rect.top - parentRect.top) + 'px';

        // Ensure width is set to pixel value for resizing to work reliably
        if (!img.style.width) {
            img.style.width = rect.width + 'px';
        }

        initialLeft = parseFloat(img.style.left);
        initialTop = parseFloat(img.style.top);

        e.preventDefault();
    });

    // Resize with Scroll Wheel
    img.addEventListener('wheel', (e) => {
        if (!img.classList.contains('draggable')) return;
        e.preventDefault();

        const scaleAmount = 0.1;
        const currentWidth = img.offsetWidth;
        // Determine direction: scroll up (negative deltaY) -> increase size
        const delta = e.deltaY > 0 ? -1 : 1;

        let newWidth = currentWidth + (delta * currentWidth * scaleAmount);

        // Min/Max limits
        if (newWidth < 50) newWidth = 50;
        if (newWidth > 3000) newWidth = 3000;

        img.style.width = newWidth + 'px';
        img.style.maxWidth = 'none'; // Remove max-width constraint
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        img.style.left = (initialLeft + dx) + 'px';
        img.style.top = (initialTop + dy) + 'px';
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createControls);
} else {
    createControls();
}
