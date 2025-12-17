// ===== TECHTATVA NEON CYBERPUNK INTERFACE =====

// Configuration
const CONFIG = {
    typingSpeed: 40,
    lineDelay: 200,
    particleCount: 80,
    particleColor: '#00f3ff'
};

// State
let userName = '';
let currentSection = null;

// DOM Elements
const output = document.getElementById('output');
const inputLine = document.getElementById('inputLine');
const userInput = document.getElementById('userInput');
const contentSections = document.getElementById('contentSections');
const terminalInterface = document.getElementById('terminal');

// ===== BACKGROUND PARTICLES =====
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
        ctx.fillStyle = CONFIG.particleColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < CONFIG.particleCount; i++) {
        particles.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
    ctx.lineWidth = 0.5;

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
});

// ===== TERMINAL LOGIC =====

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function addOutputLine(text, className = '', isTyped = false) {
    const line = document.createElement('div');
    line.className = `output-line ${className}`;

    if (isTyped) {
        line.innerHTML = '<span class="typing-text"></span>';
        output.appendChild(line);
        return typeText(line.querySelector('.typing-text'), text);
    } else {
        line.textContent = text;
        output.appendChild(line);
        scrollToBottom();
        return Promise.resolve();
    }
}

async function typeText(element, text, speed = CONFIG.typingSpeed) {
    for (let i = 0; i < text.length; i++) {
        element.textContent += text[i];
        scrollToBottom();
        await sleep(speed);
    }
    element.classList.remove('typing-text');
}

function scrollToBottom() {
    // Scroll the holoscreen container instead of just terminal body
    const container = document.querySelector('.holoscreen');
    container.scrollTop = container.scrollHeight;
}

function showInput(promptText = 'guest@techtatva:~$') {
    const prompt = inputLine.querySelector('.prompt');
    prompt.textContent = promptText;
    inputLine.style.display = 'flex';
    userInput.value = '';
    userInput.focus();
    scrollToBottom();
}

function hideInput() {
    inputLine.style.display = 'none';
}

// ===== BOOT SEQUENCE =====

async function bootSequence() {
    // Initialize background
    resizeCanvas();
    initParticles();
    animateParticles();

    await addOutputLine('INITIALIZING_SYSTEM_CORE...', 'system', true);
    await sleep(CONFIG.lineDelay);

    await addOutputLine('[SUCCESS] NEURAL_LINK_ESTABLISHED', 'success');
    await sleep(100);
    await addOutputLine('[SUCCESS] LOADING_HOLOGRAPHIC_INTERFACE', 'success');
    await sleep(100);
    await addOutputLine('[WARNING] SECURITY_PROTOCOL_ACTIVE', 'warning');
    await sleep(CONFIG.lineDelay);

    // Display Neon Logo
    const logoDiv = document.createElement('div');
    logoDiv.className = 'terminal-logo';
    logoDiv.textContent = 'TECHTATVA';
    output.appendChild(logoDiv);
    scrollToBottom();

    await sleep(CONFIG.lineDelay * 2);

    await addOutputLine('WELCOME_TO_TECHTATVA_V2.0', 'system', true);
    await sleep(300);
    await addOutputLine('THE_PURSUIT_OF_DATA_EXCELLENCE', 'warning');
    await sleep(500);

    await addOutputLine('IDENTIFY_YOURSELF:', 'system');
    showInput('login@techtatva:~$');

    userInput.onkeydown = handleUsernameInput;
}

// ===== INPUT HANDLERS =====

async function handleUsernameInput(event) {
    if (event.key === 'Enter') {
        const name = userInput.value.trim();

        if (name === '') {
            await addOutputLine('[ERROR] IDENTITY_REQUIRED', 'error');
            userInput.value = '';
            return;
        }

        userName = name;
        hideInput();

        await addOutputLine(`login@techtatva:~$ ${name}`, '');
        await sleep(300);

        await addOutputLine(`[ACCESS_GRANTED] WELCOME_OPERATIVE_${userName.toUpperCase()}`, 'success', true);
        await sleep(500);

        await showNavigationMenu();
    }
}

async function showNavigationMenu() {
    await sleep(300);
    await addOutputLine('', '');
    await addOutputLine('SELECT_DESTINATION_MODULE:', 'system');

    const menuContainer = document.createElement('div');
    menuContainer.className = 'dir-menu';

    const directories = [
        { name: 'event_flow', desc: 'TIMELINE_DATA' },
        { name: 'info', desc: 'MISSION_BRIEF' },
        { name: 'contacts', desc: 'COMMS_LINK' },
        { name: 'theme', desc: 'CORE_THEME' }
    ];

    directories.forEach(dir => {
        const item = document.createElement('div');
        item.className = 'dir-item';
        item.innerHTML = `[ /${dir.name.toUpperCase()} ]<br><span style="font-size:12px; opacity:0.7">${dir.desc}</span>`;
        item.onclick = () => navigateToSection(dir.name);
        menuContainer.appendChild(item);
    });

    output.appendChild(menuContainer);
    scrollToBottom();

    await sleep(300);
    showInput(`${userName}@techtatva:~$`);
    userInput.onkeydown = handleNavigationInput;
}

async function handleNavigationInput(event) {
    if (event.key === 'Enter') {
        const command = userInput.value.trim().toLowerCase().replace('/', '');
        hideInput();

        await addOutputLine(`${userName}@techtatva:~$ ${command}`, '');

        const validDirs = ['event_flow', 'info', 'contacts', 'theme'];

        if (validDirs.includes(command)) {
            await navigateToSection(command);
        } else if (command === 'clear') {
            output.innerHTML = '';
            await showNavigationMenu();
        } else {
            await addOutputLine(`[ERROR] MODULE_${command.toUpperCase()}_NOT_FOUND`, 'error');
            showInput(`${userName}@techtatva:~$`);
            userInput.onkeydown = handleNavigationInput;
        }
    }
}

// ===== SECTION NAVIGATION =====

async function navigateToSection(sectionName) {
    hideInput();

    // Hide terminal interface temporarily
    terminalInterface.style.display = 'none';

    // Show content sections
    contentSections.style.display = 'block';

    // Activate specific section
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const section = document.getElementById(sectionName);

    if (section) {
        section.classList.add('active');
        currentSection = sectionName;
    }
}

function goBack() {
    // Hide sections
    contentSections.style.display = 'none';
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));

    // Show terminal again
    terminalInterface.style.display = 'block';
    currentSection = null;

    // Reset input
    addOutputLine('', '');
    addOutputLine('[INFO] RETURNING_TO_ROOT', 'system');
    showNavigationMenu();
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    bootSequence();
});

// Focus input on keypress
document.addEventListener('keydown', (e) => {
    if (inputLine.style.display !== 'none' && !currentSection) {
        userInput.focus();
    }
    if (e.key === 'Escape' && currentSection) {
        goBack();
    }
});
