/* ===================================================
   BREAST CANCER DETECTION SYSTEM — Application Logic
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ============ NAVIGATION ============
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const navLinkEls = document.querySelectorAll('.nav-link');

    // Scroll state for navbar
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    });

    // Mobile toggle
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('open');
        navLinks.classList.toggle('open');
    });

    // Close mobile nav on link click
    navLinkEls.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('open');
            navLinks.classList.remove('open');
        });
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    const observerNavOptions = { rootMargin: '-40% 0px -60% 0px' };
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinkEls.forEach(l => l.classList.remove('active'));
                const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    }, observerNavOptions);
    sections.forEach(sec => navObserver.observe(sec));

    // ============ COUNTER ANIMATION ============
    function animateCounter(el, target, duration = 2000) {
        const isDecimal = String(target).includes('.');
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out quad
            const eased = 1 - (1 - progress) * (1 - progress);
            const current = start + (target - start) * eased;

            if (isDecimal) {
                el.textContent = current.toFixed(1);
            } else {
                el.textContent = Math.floor(current).toLocaleString();
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    }

    // Observe stat cards
    const statNumbers = document.querySelectorAll('.stat-number');
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseFloat(entry.target.dataset.target);
                animateCounter(entry.target, target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    statNumbers.forEach(num => counterObserver.observe(num));

    // ============ FILE UPLOAD & DRAG-DROP ============
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const uploadPreview = document.getElementById('uploadPreview');
    const previewImage = document.getElementById('previewImage');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    const removeImage = document.getElementById('removeImage');
    const analyzeBtn = document.getElementById('analyzeBtn');

    let uploadedFile = null;

    uploadZone.addEventListener('click', () => fileInput.click());

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
            handleFile(fileInput.files[0]);
        }
    });

    function handleFile(file) {
        // Validate
        const validTypes = ['image/png', 'image/jpeg', 'image/tiff', 'image/webp', 'application/dicom'];
        // Allow all image types for demo
        if (!file.type.startsWith('image/') && !file.name.endsWith('.dcm')) {
            alert('Please upload a valid medical image file.');
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            alert('File size exceeds 50MB limit.');
            return;
        }

        uploadedFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            fileName.textContent = file.name;
            fileSize.textContent = formatFileSize(file.size);
            uploadZone.style.display = 'none';
            uploadPreview.style.display = 'block';
            analyzeBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    removeImage.addEventListener('click', () => {
        uploadedFile = null;
        previewImage.src = '';
        fileInput.value = '';
        uploadZone.style.display = '';
        uploadPreview.style.display = 'none';
        analyzeBtn.disabled = true;
        resetAnalysis();
    });

    // ============ ANALYSIS SIMULATION ============
    const analysisProgress = document.getElementById('analysisProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const stages = document.querySelectorAll('.stage');
    const resultsEmpty = document.getElementById('resultsEmpty');
    const resultsContent = document.getElementById('resultsContent');

    function resetAnalysis() {
        stages.forEach(s => { s.classList.remove('active', 'completed'); });
        analysisProgress.style.display = 'none';
        progressFill.style.width = '0%';
        resultsEmpty.style.display = '';
        resultsContent.style.display = 'none';
    }

    analyzeBtn.addEventListener('click', () => {
        if (!uploadedFile) return;
        startAnalysis();
    });

    function startAnalysis() {
        analyzeBtn.classList.add('loading');
        analyzeBtn.disabled = true;
        analysisProgress.style.display = 'block';
        stages.forEach(s => s.classList.remove('active', 'completed'));

        const stageMessages = [
            'Preprocessing image...',
            'Extracting features with deep learning model...',
            'Running classification neural network...',
            'Generating diagnostic report...'
        ];

        let currentStage = 0;
        const totalDuration = 4000; // 4 seconds
        const stageInterval = totalDuration / 4;

        function advanceStage() {
            if (currentStage < 4) {
                // Mark previous as completed
                if (currentStage > 0) {
                    stages[currentStage - 1].classList.remove('active');
                    stages[currentStage - 1].classList.add('completed');
                }
                stages[currentStage].classList.add('active');
                progressText.textContent = stageMessages[currentStage];
                progressFill.style.width = ((currentStage + 1) / 4 * 100) + '%';
                currentStage++;
                setTimeout(advanceStage, stageInterval);
            } else {
                // Mark last stage as completed
                stages[3].classList.remove('active');
                stages[3].classList.add('completed');
                progressFill.style.width = '100%';
                progressText.textContent = 'Analysis complete!';
                analyzeBtn.classList.remove('loading');

                // Show results
                setTimeout(showResults, 500);
            }
        }

        advanceStage();
    }

    function showResults() {
        // Generate random-ish results for demo
        const isBenign = Math.random() > 0.35;
        const confidence = isBenign
            ? (92 + Math.random() * 6).toFixed(1)
            : (85 + Math.random() * 10).toFixed(1);

        // Update classification
        const badge = document.getElementById('resultBadge');
        const classIcon = document.getElementById('classificationIcon');
        const classLabel = document.getElementById('classLabel');
        const confValue = document.getElementById('confidenceValue');
        const confFill = document.getElementById('confidenceFill');
        const gaugeValue = document.getElementById('gaugeValue');
        const reportBirads = document.getElementById('reportBirads');
        const reportRec = document.getElementById('reportRec');
        const reportDate = document.getElementById('reportDate');
        const reportScanId = document.getElementById('reportScanId');

        if (isBenign) {
            badge.textContent = 'Benign';
            badge.className = 'result-badge benign';
            classIcon.className = 'classification-icon benign';
            classLabel.textContent = 'Benign Tissue Detected';
            document.querySelector('.classification-sub').textContent = 'No malignant indicators found in the analyzed region';
            gaugeValue.textContent = 'Low Risk';
            gaugeValue.style.color = 'var(--benign)';
            reportBirads.textContent = 'Category 2 — Benign';
            reportRec.textContent = 'Routine screening in 12 months';
        } else {
            badge.textContent = 'Malignant';
            badge.className = 'result-badge malignant';
            classIcon.className = 'classification-icon malignant';
            classIcon.innerHTML = `<svg viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="2"/>
                <path d="M20 20l24 24M44 20L20 44" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
            </svg>`;
            classLabel.textContent = 'Malignant Indicators Detected';
            document.querySelector('.classification-sub').textContent = 'Suspicious patterns identified — clinical consultation recommended';
            gaugeValue.textContent = 'High Risk';
            gaugeValue.style.color = 'var(--malignant)';
            reportBirads.textContent = 'Category 4 — Suspicious';
            reportRec.textContent = 'Immediate clinical follow-up recommended';
        }

        confValue.textContent = confidence + '%';
        confFill.style.width = confidence + '%';

        // Date
        const now = new Date();
        reportDate.textContent = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        // Scan ID
        const scanId = 'MG-' + now.getFullYear() + '-' + String(Math.floor(Math.random() * 99999)).padStart(5, '0');
        reportScanId.textContent = scanId;

        // Animate gauge
        animateGauge(isBenign ? 20 : 150);

        // Show results
        resultsEmpty.style.display = 'none';
        resultsContent.style.display = 'block';

        // Scroll to results
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });

        // Re-enable button
        analyzeBtn.disabled = false;
    }

    function animateGauge(angle) {
        const gaugeArc = document.getElementById('gaugeArc');
        const gaugeLine = document.getElementById('gaugeLine');

        // Arc animation
        const totalArcLength = 251;
        const fraction = angle / 180;
        const dashOffset = totalArcLength - (totalArcLength * fraction);
        gaugeArc.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)';
        gaugeArc.setAttribute('stroke-dashoffset', dashOffset);

        // Needle rotation: 0deg = left (low), 180deg = right (high)
        gaugeLine.style.transition = 'transform 1.5s cubic-bezier(0.16, 1, 0.3, 1)';
        gaugeLine.setAttribute('transform', `rotate(${angle - 180}, 100, 100)`);
    }

    // ============ DOWNLOAD REPORT ============
    document.getElementById('downloadReport').addEventListener('click', () => {
        // For demo purposes, show alert
        alert('PDF Report generation is available in the production version.\n\nA comprehensive diagnostic report would be downloaded including:\n• Classification results\n• Confidence scores\n• Feature analysis\n• Clinical recommendations');
    });

    // ============ INFO TABS ============
    const infoTabs = document.querySelectorAll('.info-tab');
    const infoPanels = document.querySelectorAll('.info-panel');

    infoTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            infoTabs.forEach(t => t.classList.remove('active'));
            infoPanels.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`panel-${target}`).classList.add('active');
        });
    });

    // ============ SCROLL ANIMATIONS ============
    // Add animate-on-scroll class to cards dynamically
    const animateTargets = document.querySelectorAll(
        '.stat-card, .info-card, .info-stat-card, .prevention-card, .result-card, .symptom-item, .timeline-item'
    );
    animateTargets.forEach((el, i) => {
        el.classList.add('animate-on-scroll');
        el.style.transitionDelay = `${i % 6 * 0.08}s`;
    });

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                scrollObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.animate-on-scroll').forEach(el => scrollObserver.observe(el));

    // ============ SMOOTH START ANALYSIS BUTTON ============
    document.getElementById('startAnalysisBtn').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('analysis').scrollIntoView({ behavior: 'smooth' });
    });

});
