// Navigation between sections
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all sections
    initializeNavigation();
    initializeTryOnSection();
    initializeImageToVideoSection();
    initializeTextToImageSection();
    initializeVoiceToImageSection();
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

// ===== TRY-ON SECTION FUNCTIONS =====
function initializeTryOnSection() {
    // OPEN FILE PICKERS
    document.getElementById("modelBox").addEventListener("click", function () {
        document.getElementById("modelInput").click();
    });

    document.getElementById("productBox").addEventListener("click", function () {
        document.getElementById("productInput").click();
    });

    // SHOW FILE NAMES
    document.getElementById("modelInput").addEventListener("change", function () {
        if (this.files.length > 0) {
            document.getElementById("modelFileName").textContent = this.files[0].name;
        }
    });

    document.getElementById("productInput").addEventListener("change", function () {
        if (this.files.length > 0) {
            document.getElementById("productFileName").textContent = this.files[0].name;
        }
    });

    // TRY ON SIMULATION
    document.getElementById("tryOnBtn").addEventListener("click", function () {
        const result = document.getElementById("resultContainer");
        const modelFile = document.getElementById("modelInput").files[0];
        const productFile = document.getElementById("productInput").files[0];

        if (!modelFile || !productFile) {
            result.innerHTML = "<p style='color: #ef4444;'>Please upload both model and garment images first!</p>";
            return;
        }

        result.innerHTML = "<div class='processing'><i class='fas fa-spinner fa-spin fa-3x'></i><p>Processing virtual try-on...</p></div>";

        // Simulate processing delay
        setTimeout(() => {
            result.innerHTML = `
                <div class="result-success">
                    <i class="fas fa-check-circle fa-3x" style="color: #10b981; margin-bottom: 20px;"></i>
                    <h3 style="color: #ffffff; margin-bottom: 10px;">Try-On Successful!</h3>
                    <p style="color: #94a3b8;">Your virtual try-on result has been generated.</p>
                    <div class="result-image">
                        <img src="https://via.placeholder.com/400x300/1e293b/60a5fa?text=Try-On+Result" 
                             alt="Try-On Result" 
                             style="width: 100%; max-width: 400px; border-radius: 12px; margin-top: 20px;">
                    </div>
                    <button class="download-btn" onclick="downloadResult('tryon')">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            `;
        }, 2000);
    });
}

// ===== IMAGE TO VIDEO SECTION FUNCTIONS =====
function initializeImageToVideoSection() {
    const imageVideoUpload = document.getElementById("imageVideoUpload");
    const imageVideoInput = document.getElementById("imageVideoInput");
    const sendImageVideoBtn = document.getElementById("sendImageVideo");
    const imageVideoPrompt = document.getElementById("imageVideoPrompt");
    const imageVideoResult = document.getElementById("imageVideoResult");
    const imageVideoFileName = document.getElementById("imageVideoFileName");

    // Handle image upload
    imageVideoUpload.addEventListener("click", function() {
        imageVideoInput.click();
    });

    imageVideoInput.addEventListener("change", function() {
        if (this.files.length > 0) {
            imageVideoFileName.textContent = this.files[0].name;
        }
    });

    // Handle generate button click
    sendImageVideoBtn.addEventListener("click", function() {
        const prompt = imageVideoPrompt.value.trim();
        const file = imageVideoInput.files[0];

        if (!file) {
            alert("Please upload an image first!");
            return;
        }

        if (!prompt) {
            alert("Please describe what kind of video you want to create!");
            return;
        }

        // Show processing
        imageVideoResult.innerHTML = `
            <div class="processing">
                <i class="fas fa-spinner fa-spin fa-3x"></i>
                <p>Creating video based on your description...</p>
            </div>
        `;

        // Simulate video generation
        setTimeout(() => {
            imageVideoResult.innerHTML = `
                <div class="video-result">
                    <i class="fas fa-video fa-3x" style="color: #10b981; margin-bottom: 20px;"></i>
                    <h3 style="color: #ffffff; margin-bottom: 10px;">Video Generated!</h3>
                    <p style="color: #94a3b8; margin-bottom: 20px;">Based on: "${prompt}"</p>
                    <div class="video-preview">
                        <div class="video-placeholder" style="width: 100%; height: 200px; background: linear-gradient(135deg, #6c63ff, #8b5cf6); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                            <i class="fas fa-play-circle fa-3x" style="color: white;"></i>
                        </div>
                    </div>
                    <button class="download-btn" onclick="downloadResult('image-video')">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            `;
        }, 2000);
    });

    // Allow pressing Enter to send message
    imageVideoPrompt.addEventListener("keypress", function(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendImageVideoBtn.click();
        }
    });
}

// ===== TEXT TO IMAGE/VIDEO SECTION FUNCTIONS =====
function initializeTextToImageSection() {
    const textGenerationPrompt = document.getElementById("textGenerationPrompt");
    const textGenerationResult = document.getElementById("textGenerationResult");
    const optionButtons = document.querySelectorAll('.option-btn');
    let generationType = 'image';

    // Handle generation type selection
    optionButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            optionButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            generationType = this.getAttribute('data-type');

            // Trigger generation when option is clicked and there's text
            if (textGenerationPrompt.value.trim()) {
                generateFromText();
            }
        });
    });

    // Handle text generation when typing
    textGenerationPrompt.addEventListener("input", function() {
        const prompt = textGenerationPrompt.value.trim();
        if (prompt.length > 10) {
            // Auto-generate after a short delay
            clearTimeout(window.textGenerationTimeout);
            window.textGenerationTimeout = setTimeout(generateFromText, 1500);
        }
    });

    function generateFromText() {
        const prompt = textGenerationPrompt.value.trim();

        if (!prompt) {
            return;
        }

        // Show processing
        textGenerationResult.innerHTML = `
            <div class="processing">
                <i class="fas fa-spinner fa-spin fa-3x"></i>
                <p>Generating ${generationType}...</p>
            </div>
        `;

        // Simulate generation
        setTimeout(() => {
            if (generationType === 'image') {
                textGenerationResult.innerHTML = `
                    <div class="generation-success">
                        <i class="fas fa-image fa-3x" style="color: #10b981; margin-bottom: 20px;"></i>
                        <h3 style="color: #ffffff; margin-bottom: 10px;">Image Generated!</h3>
                        <p style="color: #94a3b8; margin-bottom: 20px;">"${prompt}"</p>
                        <div class="image-preview">
                            <img src="https://via.placeholder.com/400x300/1e293b/8b5cf6?text=Fashion+AI+Generated+Image" 
                                 alt="Generated Image" 
                                 style="width: 100%; max-width: 400px; border-radius: 12px;">
                        </div>
                        <button class="download-btn" onclick="downloadResult('text-image')">
                            <i class="fas fa-download"></i> Download
                        </button>
                    </div>
                `;
            } else {
                textGenerationResult.innerHTML = `
                    <div class="generation-success">
                        <i class="fas fa-video fa-3x" style="color: #10b981; margin-bottom: 20px;"></i>
                        <h3 style="color: #ffffff; margin-bottom: 10px;">Video Generated!</h3>
                        <p style="color: #94a3b8; margin-bottom: 20px;">"${prompt}"</p>
                        <div class="video-preview">
                            <div class="video-placeholder" style="width: 100%; height: 200px; background: linear-gradient(135deg, #6c63ff, #8b5cf6); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-play-circle fa-3x" style="color: white;"></i>
                            </div>
                        </div>
                        <button class="download-btn" onclick="downloadResult('text-video')">
                            <i class="fas fa-download"></i> Download
                        </button>
                    </div>
                `;
            }
        }, 2000);
    }
}

// ===== VOICE TO IMAGE/VIDEO SECTION FUNCTIONS =====
function initializeVoiceToImageSection() {
    const startRecordingBtn = document.getElementById("startRecording");
    const voiceStatus = document.getElementById("voiceStatus");
    const transcriptionText = document.getElementById("transcriptionText");
    const voiceGenerationResult = document.getElementById("voiceGenerationResult");
    const typeButtons = document.querySelectorAll('.type-btn');

    let voiceGenerationType = 'image';
    let isRecording = false;
    let recognition = null;

    // Handle generation type selection
    typeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            typeButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            voiceGenerationType = this.getAttribute('data-type');

            // Auto-generate if there's transcription
            if (transcriptionText.textContent.trim() && transcriptionText.textContent !== "Your voice commands will appear here...") {
                generateFromVoice();
            }
        });
    });

    // Voice recognition setup
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = function() {
            isRecording = true;
            startRecordingBtn.innerHTML = '<i class="fas fa-stop"></i><span>Stop Recording</span>';
            voiceStatus.textContent = "Listening... Speak now!";
            startRecordingBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        };

        recognition.onresult = function(event) {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            transcriptionText.textContent = finalTranscript || interimTranscript;

            // Auto-generate when user stops speaking for a moment
            if (finalTranscript) {
                generateFromVoice();
            }
        };

        recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            voiceStatus.textContent = "Error occurred. Please try again.";
            isRecording = false;
            startRecordingBtn.innerHTML = '<i class="fas fa-microphone"></i><span>Start Recording</span>';
            startRecordingBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        };
    } else {
        startRecordingBtn.style.display = 'none';
        voiceStatus.textContent = "Voice recognition not supported in this browser";
    }

    // Handle recording button click
    startRecordingBtn.addEventListener("click", function() {
        if (!recognition) return;

        if (isRecording) {
            recognition.stop();
            isRecording = false;
            startRecordingBtn.innerHTML = '<i class="fas fa-microphone"></i><span>Start Recording</span>';
            voiceStatus.textContent = "Click microphone to start recording";
            startRecordingBtn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        } else {
            recognition.start();
        }
    });

    function generateFromVoice() {
        const transcription = transcriptionText.textContent.trim();

        if (transcription === "Your voice commands will appear here..." || !transcription) {
            return;
        }

        voiceGenerationResult.innerHTML = `
            <div class="processing">
                <i class="fas fa-spinner fa-spin fa-3x"></i>
                <p>Generating ${voiceGenerationType} from your voice command...</p>
            </div>
        `;

        // Simulate generation
        setTimeout(() => {
            if (voiceGenerationType === 'image') {
                voiceGenerationResult.innerHTML = `
                    <div class="generation-success">
                        <i class="fas fa-image fa-3x" style="color: #10b981; margin-bottom: 20px;"></i>
                        <h3 style="color: #ffffff; margin-bottom: 10px;">Image Generated from Voice!</h3>
                        <p style="color: #94a3b8; margin-bottom: 20px;">"${transcription}"</p>
                        <div class="image-preview">
                            <img src="https://via.placeholder.com/400x300/1e293b/ef4444?text=Voice+Generated+Image" 
                                 alt="Voice Generated Image" 
                                 style="width: 100%; max-width: 400px; border-radius: 12px;">
                        </div>
                        <button class="download-btn" onclick="downloadResult('voice-image')">
                            <i class="fas fa-download"></i> Download
                        </button>
                    </div>
                `;
            } else {
                voiceGenerationResult.innerHTML = `
                    <div class="generation-success">
                        <i class="fas fa-video fa-3x" style="color: #10b981; margin-bottom: 20px;"></i>
                        <h3 style="color: #ffffff; margin-bottom: 10px;">Video Generated from Voice!</h3>
                        <p style="color: #94a3b8; margin-bottom: 20px;">"${transcription}"</p>
                        <div class="video-preview">
                            <div class="video-placeholder" style="width: 100%; height: 200px; background: linear-gradient(135deg, #ef4444, #dc2626); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-play-circle fa-3x" style="color: white;"></i>
                            </div>
                        </div>
                        <button class="download-btn" onclick="downloadResult('voice-video')">
                            <i class="fas fa-download"></i> Download
                        </button>
                    </div>
                `;
            }
        }, 2000);
    }
}

// ===== DOWNLOAD FUNCTION =====
function downloadResult(type) {
    let fileName = '';
    let content = '';

    switch(type) {
        case 'tryon':
            fileName = 'try-on-result.png';
            content = 'Try-On Result Image';
            break;
        case 'image-video':
            fileName = 'generated-video.mp4';
            content = 'Image to Video Result';
            break;
        case 'text-image':
            fileName = 'text-to-image.png';
            content = 'Text to Image Result';
            break;
        case 'text-video':
            fileName = 'text-to-video.mp4';
            content = 'Text to Video Result';
            break;
        case 'voice-image':
            fileName = 'voice-to-image.png';
            content = 'Voice to Image Result';
            break;
        case 'voice-video':
            fileName = 'voice-to-video.mp4';
            content = 'Voice to Video Result';
            break;
        default:
            fileName = 'ai-fashion-result.png';
            content = 'AI Fashion Result';
    }

    // Create a temporary link for download
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', fileName);

    element.style.display = 'none';
    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);

    // Show download success message
    alert(`Downloading ${fileName}... (Simulated - In a real app, this would download the actual file)`);
}