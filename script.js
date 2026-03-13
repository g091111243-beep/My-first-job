const content = document.getElementById('map-content');
const container = document.getElementById('container');

if (content && container) {
    let scale = 0.7;
    let posX = -1100;
    let posY = -700;
    let isDragging = false;
    let startX, startY;

    function updateTransform() {
        const minX = container.offsetWidth - (content.offsetWidth * scale);
        const minY = container.offsetHeight - (content.offsetHeight * scale);

        if (posX > 0) posX = 0;
        if (posY > 0) posY = 0;
        if (posX < minX) posX = minX;
        if (posY < minY) posY = minY;

        content.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
    }

    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.pageX - posX;
        startY = e.pageY - posY;
        container.style.cursor = 'grabbing';
    });

    container.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) return;
        isDragging = true;
        const touch = e.touches[0];
        startX = touch.clientX - posX;
        startY = touch.clientY - posY;
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        posX = e.pageX - startX;
        posY = e.pageY - startY;
        updateTransform();
    });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        if (e.cancelable) e.preventDefault();
        const touch = e.touches[0];
        posX = touch.clientX - startX;
        posY = touch.clientY - startY;
        updateTransform();
    }, { passive: false });

    window.addEventListener('mouseup', () => {
        isDragging = false;
        container.style.cursor = 'grab';
    });

    window.addEventListener('touchend', () => {
        isDragging = false;
    });

    window.addEventListener('touchcancel', () => {
        isDragging = false;
    });

    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.ctrlKey) {
            scale -= e.deltaY * 0.002;
        } else {
            posX -= e.deltaX;
            posY -= e.deltaY;
        }
        scale = Math.min(Math.max(0.3, scale), 1.5);
        updateTransform();
    }, { passive: false });

    updateTransform();
}

/* FIREFLIES GENERATION */
function createFireflies() {
    const container = document.getElementById('fireflies-container');
    if (!container) return;

    const fireflyCount = 15; // Reduced from 30 for lighter feel

    for (let i = 0; i < fireflyCount; i++) {
        const firefly = document.createElement('div');
        firefly.classList.add('firefly');

        // Random positioning
        const x = Math.random() * 100;
        const y = Math.random() * 100;

        // Random movement variables
        const moveX = (Math.random() - 0.5) * 200 + 'px';
        const moveY = (Math.random() - 0.5) * 200 + 'px';
        const duration = (Math.random() * 10 + 10) + 's';
        const delay = (Math.random() * 5) + 's';

        firefly.style.left = x + '%';
        firefly.style.top = y + '%';
        firefly.style.setProperty('--moveX', moveX);
        firefly.style.setProperty('--moveY', moveY);
        firefly.style.setProperty('--duration', duration);
        firefly.style.animationDelay = delay;

        // Green firefly color
        firefly.style.background = '#adff2f';
        firefly.style.boxShadow = '0 0 10px #adff2f, 0 0 20px #7cfc00';

        container.appendChild(firefly);
    }
}

// Initialize fireflies when DOM is ready
document.addEventListener('DOMContentLoaded', createFireflies);

/* STARS GENERATION */
function createStars() {
    const container = document.getElementById('stars-container');
    if (!container) return;

    const starCount = 50; // Reduced from 100 for lighter feel

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.classList.add('star');

        // Random positioning
        const x = Math.random() * 100;
        const y = Math.random() * 100;

        // Random animation variables
        const duration = (Math.random() * 3 + 2) + 's';
        const delay = (Math.random() * 3) + 's';

        star.style.left = x + '%';
        star.style.top = y + '%';
        star.style.setProperty('--duration', duration);
        star.style.setProperty('--delay', delay);

        container.appendChild(star);
    }
}

// Initialize fireflies when DOM is ready
document.addEventListener('DOMContentLoaded', createFireflies);

/* FALLING LEAVES */
function createLeaves() {
    const container = document.getElementById('leaves-container');
    if (!container) return;

    const leafCount = 15;
    const leafColors = ['#7cb342', '#8bc34a', '#9ccc65', '#aed581', '#c5e1a5'];

    for (let i = 0; i < leafCount; i++) {
        const leaf = document.createElement('div');
        leaf.classList.add('leaf');

        const startX = Math.random() * 100;
        const duration = (Math.random() * 15 + 10) + 's';
        const swayDuration = (Math.random() * 3 + 2) + 's';
        const delay = (Math.random() * 10) + 's';
        const color = leafColors[Math.floor(Math.random() * leafColors.length)];

        leaf.style.setProperty('--start-x', startX + '%');
        leaf.style.setProperty('--duration', duration);
        leaf.style.setProperty('--sway-duration', swayDuration);
        leaf.style.setProperty('--delay', delay);
        leaf.style.setProperty('--leaf-color', color);

        container.appendChild(leaf);
    }
}

/* BUTTERFLIES */
function createButterflies() {
    const container = document.getElementById('butterflies-container');
    if (!container) return;

    const butterflyCount = 5;
    const butterflyEmojis = ['🦋', '🦋'];

    for (let i = 0; i < butterflyCount; i++) {
        const butterfly = document.createElement('div');
        butterfly.classList.add('butterfly');
        butterfly.textContent = butterflyEmojis[Math.floor(Math.random() * butterflyEmojis.length)];

        const startY = Math.random() * 60 + 10;
        const duration = (Math.random() * 20 + 15) + 's';
        const delay = (Math.random() * 10) + 's';

        butterfly.style.setProperty('--start-y', startY + '%');
        butterfly.style.setProperty('--duration', duration);
        butterfly.style.setProperty('--delay', delay);

        container.appendChild(butterfly);
    }
}

/* GRASS BLADES */
function createGrass() {
    const container = document.querySelector('.grass-layer');
    if (!container) return;

    const grassCount = 300;

    for (let i = 0; i < grassCount; i++) {
        const blade = document.createElement('div');
        blade.classList.add('grass-blade');

        const height = Math.random() * 40 + 20;
        const duration = (Math.random() * 2 + 2) + 's';
        const delay = (Math.random() * 2) + 's';

        blade.style.setProperty('--height', height + 'px');
        blade.style.setProperty('--duration', duration);
        blade.style.setProperty('--delay', delay);

        container.appendChild(blade);
    }
}

/* FLOWER PETALS */
function createPetals() {
    const container = document.getElementById('petals-container');
    if (!container) return;

    const petalCount = 10;
    const petalColors = ['#ffb3ba', '#ffdfba', '#ffffba', '#baffc9', '#bae1ff'];

    for (let i = 0; i < petalCount; i++) {
        const petal = document.createElement('div');
        petal.classList.add('petal');

        const startX = Math.random() * 100;
        const drift = (Math.random() - 0.5) * 100;
        const duration = (Math.random() * 12 + 8) + 's';
        const rotateDuration = (Math.random() * 3 + 2) + 's';
        const delay = (Math.random() * 8) + 's';
        const color = petalColors[Math.floor(Math.random() * petalColors.length)];

        petal.style.setProperty('--start-x', startX + '%');
        petal.style.setProperty('--drift', drift + 'px');
        petal.style.setProperty('--duration', duration);
        petal.style.setProperty('--rotate-duration', rotateDuration);
        petal.style.setProperty('--delay', delay);
        petal.style.setProperty('--petal-color', color);

        container.appendChild(petal);
    }
}

/* CLOUDS IN HEADER */
function createClouds() {
    const container = document.getElementById('clouds-container');
    if (!container) return;

    const cloudCount = 15;

    for (let i = 0; i < cloudCount; i++) {
        const cloud = document.createElement('div');
        cloud.classList.add('cloud');

        const width = Math.random() * 80 + 60;
        const height = width * 0.6;
        const top = Math.random() * 80;
        const duration = (Math.random() * 15 + 10) + 's';
        const delay = '0s';

        // Random position across the entire header
        const initialLeft = Math.random() * 100;

        cloud.style.width = width + 'px';
        cloud.style.height = height + 'px';
        cloud.style.top = top + '%';
        cloud.style.left = initialLeft + '%';
        cloud.style.setProperty('--duration', duration);
        cloud.style.setProperty('--delay', delay);

        container.appendChild(cloud);
    }
}

// Initialize all nature elements
document.addEventListener('DOMContentLoaded', () => {
    createLeaves();
    createButterflies();
    createPetals();
    createClouds();

    // Check progress
    if (localStorage.getItem('dendro_solved') === 'true') {
        const dendroZone = document.getElementById('zone-dendro');
        if (dendroZone) {
            dendroZone.classList.add('unlocked');
            const lockBtn = dendroZone.querySelector('.lock-btn');
            if (lockBtn) {
                lockBtn.textContent = '🔓';
                lockBtn.href = 'dendro-game.html?info=true';
            }
        }
    }

    if (localStorage.getItem('lori_solved') === 'true') {
        const loriZone = document.getElementById('zone-lori');
        if (loriZone) {
            loriZone.classList.add('unlocked');
            const lockBtn = loriZone.querySelector('.lock-btn');
            if (lockBtn) {
                lockBtn.textContent = '🔓';
                lockBtn.href = 'lori-game.html?info=true';
            }
        }
    }

    if (localStorage.getItem('church_solved') === 'true') {
        const churchZone = document.getElementById('zone-church');
        if (churchZone) {
            churchZone.classList.add('unlocked');
            const lockBtn = churchZone.querySelector('.lock-btn');
            if (lockBtn) {
                lockBtn.textContent = '🔓';
                lockBtn.href = 'church-game.html?info=true';
            }
        }
    }

    if (localStorage.getItem('museum_solved') === 'true') {
        const museumZone = document.getElementById('zone-museum');
        if (museumZone) {
            museumZone.classList.add('unlocked');
            const lockBtn = museumZone.querySelector('.lock-btn');
            if (lockBtn) {
                lockBtn.textContent = '🔓';
                lockBtn.href = 'museum-game.html?info=true';
            }
        }
    }
});

/* PARTICLE TRAIL AROUND MAP */
function createParticleTrail() {
    const mapFrame = document.querySelector('.window-frame');
    if (!mapFrame) return;

    const particleCount = 20;
    const rect = mapFrame.getBoundingClientRect();
    const perimeter = 2 * (rect.width + rect.height);

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle-trail');

        const duration = (Math.random() * 5 + 8) + 's';
        const delay = (i / particleCount * 8) + 's';

        particle.style.setProperty('--duration', duration);
        particle.style.setProperty('--delay', delay);

        // Position particles along the border path
        const position = (i / particleCount) * perimeter;

        if (position < rect.width) {
            // Top edge
            particle.style.left = position + 'px';
            particle.style.top = '-3px';
        } else if (position < rect.width + rect.height) {
            // Right edge
            particle.style.left = rect.width + 'px';
            particle.style.top = (position - rect.width) + 'px';
        } else if (position < 2 * rect.width + rect.height) {
            // Bottom edge
            particle.style.left = (rect.width - (position - rect.width - rect.height)) + 'px';
            particle.style.top = rect.height + 'px';
        } else {
            // Left edge
            particle.style.left = '-3px';
            particle.style.top = (rect.height - (position - 2 * rect.width - rect.height)) + 'px';
        }

        mapFrame.appendChild(particle);
    }
}

/* AUDIO SYSTEM */
class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3; // Low volume for aesthetics
        this.masterGain.connect(this.ctx.destination);
    }

    playTone(freq, type, duration, startTime = 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

        gain.gain.setValueAtTime(0, this.ctx.currentTime + startTime);
        gain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(this.ctx.currentTime + startTime);
        osc.stop(this.ctx.currentTime + startTime + duration);
    }

    playCorrect() {
        // Soft bright chime
        this.playTone(523.25, 'sine', 1.5, 0); // C5
        this.playTone(659.25, 'sine', 1.5, 0.1); // E5
        this.playTone(783.99, 'sine', 2.0, 0.2); // G5
    }

    playWin() {
        // Victory flourish
        this.playTone(523.25, 'triangle', 0.5, 0); // C5
        this.playTone(659.25, 'triangle', 0.5, 0.1); // E5
        this.playTone(783.99, 'triangle', 0.5, 0.2); // G5
        this.playTone(1046.50, 'triangle', 1.5, 0.4); // C6
    }

    startAmbientMusic() {
        if (this.isMusicPlaying) return;
        this.isMusicPlaying = true;
        this.nextNoteTime = this.ctx.currentTime;
        this.scheduleNote();
    }

    scheduleNote() {
        if (!this.isMusicPlaying) return;

        const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
        const randomNote = notes[Math.floor(Math.random() * notes.length)];
        const duration = Math.random() * 3 + 3;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.value = randomNote;
        osc.type = 'sine';

        const startTime = Math.max(this.ctx.currentTime, this.nextNoteTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.05, startTime + 2);
        gain.gain.linearRampToValueAtTime(0, startTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startTime);
        osc.stop(startTime + duration);

        this.nextNoteTime = startTime + (Math.random() * 2 + 1);

        setTimeout(() => this.scheduleNote(), 1000);
    }
}

const soundManager = new SoundManager();

/* INTRO ANIMATION & 3D TILT */
document.addEventListener('DOMContentLoaded', () => {
    // 1. INTRO
    const introClouds = document.getElementById('intro-clouds');
    const mainFrame = document.getElementById('main-frame');

    // Start intro sequence after a short delay
    setTimeout(() => {
        if (introClouds) introClouds.classList.add('parted');
    }, 500);

    // 2. 3D TILT EFFECT - REVERTED
    // The user requested to remove the tilt effect.
    if (mainFrame) {
        // Ensure it is reset
        mainFrame.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }

    // Initialize other effects
    // createParticleTrail();

    // Sync Header Chips with Progress
    const syncHeaderChips = () => {
        const zones = {
            'museum': { chipId: 'chip-museum', url: 'museum-game.html?info=true' },
            'dendro': { chipId: 'chip-dendro', url: 'dendro-game.html?info=true' },
            'church': { chipId: 'chip-church', url: 'church-game.html?info=true' },
            'lori': { chipId: 'chip-lori', url: 'lori-game.html?info=true' }
        };

        Object.keys(zones).forEach(key => {
            if (localStorage.getItem(`${key}_solved`) === 'true') {
                const chip = document.getElementById(zones[key].chipId);
                if (chip) {
                    chip.classList.add('unlocked');
                    chip.style.cursor = 'pointer';
                    chip.onclick = () => window.location.href = zones[key].url;

                    const tooltip = chip.querySelector('.header-tooltip');
                    if (tooltip) {
                        tooltip.textContent = 'Սեղմիր՝ նյութը կարդալու համար';
                    }
                }
            }
        });
    };

    syncHeaderChips();

    // Resume Audio Context on ANY interaction (more robust than just click)
    const resumeAudio = () => {
        if (soundManager.ctx.state === 'suspended') {
            soundManager.ctx.resume().then(() => {
                console.log('AudioContext resumed successfully');
                soundManager.startAmbientMusic();
            }).catch(e => console.error('AudioContext resume failed', e));
        } else {
            soundManager.startAmbientMusic();
        }
    };

    ['click', 'keydown', 'touchstart', 'mousedown'].forEach(event => {
        document.addEventListener(event, resumeAudio, { once: true });
    });
});