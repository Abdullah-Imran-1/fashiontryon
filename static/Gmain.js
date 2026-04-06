// Navigation between sections
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all sections
    initializeNavigation();
    initializeTryOnSection();

});

// ===== NAVIGATION FUNCTIONS =====
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');

    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all nav items and sections
            navItems.forEach(nav => nav.classList.remove('active'));
            contentSections.forEach(section => section.classList.remove('active'));

            // Add active class to clicked nav item
            this.classList.add('active');

            // Show corresponding section
            const sectionId = this.getAttribute('data-section') + '-section';
            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

// ===== TRY-ON SECTION (CONNECTED TO BACKEND) =====
function initializeTryOnSection() {
    const modelBox = document.getElementById("modelBox");
    const productBox = document.getElementById("productBox");
    const modelInput = document.getElementById("modelInput");
    const productInput = document.getElementById("productInput");

    // Click triggers
    modelBox.addEventListener("click", () => modelInput.click());
    productBox.addEventListener("click", () => productInput.click());

    // Model Preview Logic
    modelInput.addEventListener("change", function () {
        if (this.files && this.files[0]) {
            document.getElementById("modelFileName").textContent = this.files[0].name;
            const reader = new FileReader();
            reader.onload = (e) => {
                modelBox.style.backgroundImage = `url(${e.target.result})`;
                modelBox.style.backgroundSize = "cover";
                modelBox.style.backgroundRepeat = "no-repeat";
                modelBox.style.backgroundPosition = "center";
                // FIX: Clear interior so text doesn't overlap
                modelBox.innerHTML = '';
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

    // Garment Preview Logic
    productInput.addEventListener("change", function () {
        if (this.files && this.files[0]) {
            document.getElementById("productFileName").textContent = this.files[0].name;
            const reader = new FileReader();
            reader.onload = (e) => {
                // FIXED: Changed from modelBox to productBox
                productBox.style.backgroundImage = `url(${e.target.result})`;
                productBox.style.backgroundSize = "cover";
                productBox.style.backgroundRepeat = "no-repeat";
                productBox.style.backgroundPosition = "center";
                // FIX: Clear interior so text doesn't overlap
                productBox.innerHTML = '';
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

    // Try-On Action
    document.getElementById("tryOnBtn").addEventListener("click", function () {
        const result = document.getElementById("resultContainer");
        const modelFile = modelInput.files[0];
        const productFile = productInput.files[0];

        if (!modelFile || !productFile) {
            result.innerHTML = "<p style='color:#ef4444;'>Please upload both images!</p>";
            return;
        }

        result.innerHTML = `
            <div class="processing">
                <i class="fas fa-spinner fa-spin fa-3x"></i>
                <p>Processing virtual try-on...</p>
            </div>
        `;

        const formData = new FormData();
        formData.append("model", modelFile);
        formData.append("garment", productFile);

        fetch("/api/tryon", {
            method: "POST",
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const timestamp = new Date().getTime();
                const imageUrl = `${data.result_image}?t=${timestamp}`;

                result.innerHTML = `
                    <div class="result-success">
                        <img src="${imageUrl}" style="max-width:100%; border-radius:12px; box-shadow: 0 4px 15px rgba(0,0,0,0.3);" id="finalTryOnImage">
                        <p style="margin-top:10px;color:#10b981; font-weight:bold;">Try-on completed successfully</p>
                        <button class="download-btn" onclick="downloadResult('tryon')">
                            <i class="fas fa-download"></i> Download Result
                        </button>
                    </div>
                `;
            } else {
                result.innerHTML = `<p style="color:red;">${data.message}</p>`;
            }
        })
        .catch(() => {
            result.innerHTML = "<p style='color:red;'>Server error. Check if backend is running.</p>";
        });
    });
}

// ===== VIDEO DOWNLOAD FUNCTION =====
function downloadVideo(videoUrl, filename) {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = filename || 'generated_video.mp4';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function playVideo() {
    const videoElement = document.getElementById('generatedVideo');
    if (videoElement) {
        videoElement.play();
    }
}


// ===== DOWNLOAD FUNCTION =====
async function downloadResult(type) {
    // 1. Target the actual image displayed on the screen
    const resultImg = document.querySelector("#resultContainer img");

    if (!resultImg || !resultImg.src) {
        alert("No image found to download!");
        return;
    }

    const imageUrl = resultImg.src;
    const fileName = `fashion_${type}_${Date.now()}.png`;

    try {
        // 2. Fetch the actual binary data from your server
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error("Network response was not ok");
        const blob = await response.blob();

        // 3. Create a temporary URL for the blob data
        const blobUrl = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();

        // 4. Cleanup to free memory
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
        console.error("Download failed:", error);
        alert("Download failed. Please try right-clicking the image and choosing 'Save Image As'.");
    }
}
