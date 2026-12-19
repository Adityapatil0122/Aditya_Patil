"use strict";

// ==========================================
// BASIC SETTINGS
// ==========================================

const $ = selector => document.querySelector(selector);

const all = selector => [
    ...document.querySelectorAll(selector)
];

const reduce = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

const desktop = window.matchMedia(
    "(min-width: 769px)"
);

const hasGSAP = Boolean(
    window.gsap && window.ScrollTrigger
);

let smooth = null;


// ==========================================
// PRELOADER
// ==========================================

const loader = $("#preloader");

if (loader) {

    if (reduce) {
        loader.remove();
    } else {

        loader.addEventListener("animationend", event => {

            if (event.target === loader) {
                loader.remove();
            }

        });

    }

}


// ==========================================
// HERO NAME CHARACTER ANIMATION
// ==========================================

const nameEl = $(".hero-name");

if (nameEl) {

    const nameText = nameEl.textContent.trim();

    nameEl.setAttribute("aria-label", nameText);

    nameEl.textContent = "";

    [...nameText].forEach((character, index) => {

        const span = document.createElement("span");

        span.textContent =
            character === " " ? "\u00A0" : character;

        span.style.animationDelay =
            (2.1 + index * 0.035) + "s";

        nameEl.appendChild(span);

    });

}


// ==========================================
// CUSTOM ROTATING CURSOR
// ==========================================

const cursorEl = $("#custom-cursor");

if (
    cursorEl &&
    window.matchMedia("(pointer: fine)").matches &&
    !reduce
) {

    let posX = 0;
    let posY = 0;

    let lastX = 0;
    let lastY = 0;

    let currentAngle = 0;
    let targetAngle = 0;

    document.addEventListener("mousemove", event => {

        posX = event.clientX;
        posY = event.clientY;

        const dx = posX - lastX;
        const dy = posY - lastY;

        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {

            targetAngle =
                Math.atan2(dy, dx) * (180 / Math.PI) + 90;

        }

        lastX = posX;
        lastY = posY;

        cursorEl.style.display = "block";

        document.body.classList.add("custom-pointer");

    });

    document.addEventListener("mouseleave", () => {

        cursorEl.style.display = "none";

        document.body.classList.remove("custom-pointer");

    });

    function updateCursor() {

        let difference = targetAngle - currentAngle;

        difference =
            ((difference % 360) + 540) % 360 - 180;

        currentAngle += difference * 0.18;

        cursorEl.style.left = (posX - 12) + "px";

        cursorEl.style.top = (posY - 3) + "px";

        cursorEl.style.transform =
            `rotate(${currentAngle}deg)`;

        requestAnimationFrame(updateCursor);

    }

    updateCursor();

}


// ==========================================
// HERO PARTICLE ANIMATION
// ==========================================

function initHeroParticles() {

    const canvas = $("#hero-particles");

    if (!canvas || reduce) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const count = window.innerWidth <= 768 ? 18 : 45;

    const particles = [];

    function resizeCanvas() {

        canvas.width = canvas.offsetWidth;

        canvas.height = canvas.offsetHeight;

    }

    resizeCanvas();

    class Particle {

        constructor() {
            this.reset();
        }

        reset() {

            this.x = Math.random() * canvas.width;

            this.y = Math.random() * canvas.height;

            this.size = Math.random() * 1.5 + 0.4;

            this.speedX = (Math.random() - 0.5) * 0.28;

            this.speedY = (Math.random() - 0.5) * 0.28;

            this.opacity = Math.random() * 0.22 + 0.04;

        }

        update() {

            this.x += this.speedX;

            this.y += this.speedY;

            if (this.x < 0 || this.x > canvas.width) {
                this.speedX *= -1;
            }

            if (this.y < 0 || this.y > canvas.height) {
                this.speedY *= -1;
            }

        }

        draw() {

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(200,255,0,${this.opacity})`;

            ctx.fill();

        }

    }

    for (let i = 0; i < count; i++) {

        particles.push(new Particle());

    }

    window.addEventListener("resize", () => {

        resizeCanvas();

        particles.forEach(particle => particle.reset());

    });

    function animateParticles() {

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        for (let i = 0; i < particles.length; i++) {

            const first = particles[i];

            first.update();

            first.draw();

            for (let j = i + 1; j < particles.length; j++) {

                const second = particles[j];

                const dx = first.x - second.x;

                const dy = first.y - second.y;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                if (distance < 130) {

                    ctx.beginPath();

                    ctx.strokeStyle =
                        `rgba(200,255,0,${0.035 * (1 - distance / 130)})`;

                    ctx.lineWidth = 0.5;

                    ctx.moveTo(first.x, first.y);

                    ctx.lineTo(second.x, second.y);

                    ctx.stroke();

                }

            }

        }

        requestAnimationFrame(animateParticles);

    }

    animateParticles();

}

initHeroParticles();


// ==========================================
// LENIS SMOOTH SCROLLING
// ==========================================

if (!reduce && window.Lenis) {

    smooth = new Lenis({

        duration: 1.2,

        easing: t =>
            Math.min(1, 1.001 - Math.pow(2, -10 * t))

    });

    function scrollFrame(time) {

        smooth.raf(time);

        requestAnimationFrame(scrollFrame);

    }

    requestAnimationFrame(scrollFrame);

}


// ==========================================
// MOBILE HAMBURGER MENU
// ==========================================

const hamburger = $("#hamburger");

const mobileMenu = $("#mobile-menu");

function setMenu(open) {

    hamburger.classList.toggle("active", open);

    mobileMenu.classList.toggle("active", open);

    hamburger.setAttribute(
        "aria-expanded",
        String(open)
    );

    mobileMenu.inert = !open;

    document.body.classList.toggle("menu-open", open);

    if (open) {

        smooth?.stop();

    } else {

        smooth?.start();

    }

}

setMenu(false);

hamburger.addEventListener("click", () => {

    setMenu(
        !mobileMenu.classList.contains("active")
    );

});

desktop.addEventListener("change", () => {

    setMenu(false);

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        setMenu(false);

    }

});


// ==========================================
// SMOOTH NAVIGATION
// ==========================================

all('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", event => {

        const target = document.getElementById(
            anchor.hash.slice(1)
        );

        if (!target) return;

        event.preventDefault();

        setMenu(false);

        if (smooth) {

            smooth.scrollTo(target, {

                offset: -80

            });

        } else {

            window.scrollTo({

                top:
                    target.getBoundingClientRect().top
                    + window.scrollY - 80,

                behavior: reduce ? "instant" : "smooth"

            });

        }

    });

});


// ==========================================
// SCROLL PROGRESS AND ACTIVE NAVIGATION
// ==========================================

const nav = $(".nav");

const navLinks = all(".nav-link");

const progressBar = $("#scroll-progress");

function updateScroll() {

    const maximumScroll =
        document.documentElement.scrollHeight
        - window.innerHeight;

    const percentage =
        window.scrollY / Math.max(1, maximumScroll) * 100;

    progressBar.style.width =
        Math.min(100, Math.max(0, percentage)) + "%";

    nav.classList.toggle(
        "scrolled",
        window.scrollY > 50
    );

    navLinks.forEach(link => {

        const section = $(link.hash);

        if (!section) return;

        const rect = section.getBoundingClientRect();

        const center = window.innerHeight / 2;

        link.classList.toggle(

            "active",

            rect.top <= center && rect.bottom > center

        );

    });

}

window.addEventListener(
    "scroll",
    updateScroll,
    { passive: true }
);

window.addEventListener("resize", updateScroll);

updateScroll();


// ==========================================
// GSAP ANIMATIONS
// ==========================================

const wrapper = $(".projects-h-wrapper");

const track = $(".projects-h-track");

const reveals = all(".section-title, .reveal");

if (!reduce && hasGSAP) {

    gsap.registerPlugin(ScrollTrigger);

    if (smooth) {

        smooth.on("scroll", ScrollTrigger.update);

    }


    // HERO PARALLAX

    gsap.to(".hero-content", {

        y: 100,

        opacity: 0,

        ease: "none",

        scrollTrigger: {

            trigger: ".hero",

            start: "top top",

            end: "bottom top",

            scrub: true

        }

    });


    // HORIZONTAL PROJECT SCROLL

    const media = gsap.matchMedia();

    media.add("(min-width: 769px)", () => {

        if (!wrapper || !track) return;

        const firstCard = track.firstElementChild;

        if (!firstCard) return;

        function calculatePadding() {

            const horizontalPadding = Math.max(

                48,

                (wrapper.clientWidth - firstCard.offsetWidth) / 2

            );

            track.style.paddingInline =
                horizontalPadding + "px";

        }

        calculatePadding();

        function scrollDistance() {

            return Math.max(
                0,
                track.scrollWidth - wrapper.clientWidth
            );

        }

        if (scrollDistance() === 0) return;

        wrapper.classList.add("pinned");

        gsap.to(track, {

            x: () => -scrollDistance(),

            ease: "none",

            scrollTrigger: {

                trigger: wrapper,

                start: "top top",

                end: () => "+=" + scrollDistance(),

                pin: true,

                scrub: 1,

                anticipatePin: 1,

                invalidateOnRefresh: true,

                onRefreshInit: calculatePadding,

                refreshPriority: 1

            }

        });

        return () => {

            track.style.paddingInline = "";

            wrapper.classList.remove("pinned");

        };

    });


    // SECTION TITLES AND SCROLL REVEALS

    reveals.forEach(element => {

        const isTitle =
            element.classList.contains("section-title");

        if (isTitle) {

            const words =
                element.textContent.trim().split(/\s+/);

            element.setAttribute(
                "aria-label",
                words.join(" ")
            );

            element.textContent = "";

            words.forEach(word => {

                const span = document.createElement("span");

                span.textContent = word;

                span.style.display = "inline-block";

                element.append(span, " ");

            });

        }

        gsap.from(

            isTitle ? [...element.children] : element,

            {

                y: isTitle ? 24 : 40,

                opacity: 0,

                duration: isTitle ? 0.55 : 0.8,

                stagger: isTitle ? 0.1 : 0,

                ease: "power3.out",

                clearProps: "transform,opacity",

                scrollTrigger: {

                    trigger: element,

                    start: isTitle ? "top 88%" : "top 85%",

                    once: true

                }

            }

        );

    });


    // MAGNETIC BUTTON EFFECT

    if (window.matchMedia("(pointer: fine)").matches) {

        all(".btn, .contact-link, .nav-link").forEach(element => {

            element.addEventListener("mousemove", event => {

                const rect = element.getBoundingClientRect();

                const x =
                    event.clientX - rect.left - rect.width / 2;

                const y =
                    event.clientY - rect.top - rect.height / 2;

                const strength =
                    element.classList.contains("nav-link")
                        ? 0.22
                        : 0.15;

                gsap.to(element, {

                    x: x * strength,

                    y: y * strength,

                    duration: 0.3,

                    ease: "power2.out",

                    overwrite: "auto"

                });

            });

            element.addEventListener("mouseleave", () => {

                gsap.to(element, {

                    x: 0,

                    y: 0,

                    duration: 0.5,

                    ease: "back.out(2)",

                    overwrite: "auto"

                });

            });

        });

    }

    ScrollTrigger.refresh();

    document.fonts.ready.then(() => {

        ScrollTrigger.refresh();

    });

    window.addEventListener("load", () => {

        ScrollTrigger.refresh();

    });

} else if (!reduce && window.IntersectionObserver) {

    // Native reveal animations if GSAP cannot load

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            entry.target.animate(

                [

                    {
                        opacity: 0,
                        transform: "translateY(40px)"
                    },

                    {
                        opacity: 1,
                        transform: "translateY(0)"
                    }

                ],

                {

                    duration: 800,

                    easing: "ease-out"

                }

            );

            observer.unobserve(entry.target);

        });

    });

    reveals.forEach(element => {

        observer.observe(element);

    });

}


// ==========================================
// RESUME OUTDATED BADGE
// ==========================================

function checkResumeAge() {

    const resume = $(".btn-resume");

    const badge = $("#resume-badge");

    if (!resume || !badge) return;

    const uploadDate = Date.parse(
        resume.dataset.uploadDate
    );

    const ageInDays =
        (Date.now() - uploadDate) / 86400000;

    if (ageInDays > 30) {

        badge.style.display = "inline-block";

    } else {

        badge.style.display = "none";

    }

}

checkResumeAge();


// ==========================================
// HIRE ME CONTACT FORM
// ==========================================

const hireForm = $("#hire");

if (hireForm) {

    hireForm.addEventListener("submit", event => {

        event.preventDefault();

        const data = new FormData(hireForm);

        const fullName = data.get("fullName");

        const email = data.get("email");

        const project = data.get("project");

        const budget = data.get("budget");

        const message = data.get("message");

        const subject =
            "Project inquiry - " + project;

        const body = [

            "Name: " + fullName,

            "Email: " + email,

            "Project Type: " + project,

            "Budget: " + budget,

            "",

            "Message:",

            message

        ].join("\r\n");

        const emailAddress =
            "adityalpatil2004@gmail.com";

        const mailLink =
            "mailto:" + emailAddress
            + "?subject=" + encodeURIComponent(subject)
            + "&body=" + encodeURIComponent(body);

        hireForm.querySelector("small").textContent =
            "Send the draft in your email app. If it did not open, email "
            + emailAddress + ".";

        window.location.href = mailLink;

    });

}


// ==========================================
// KONAMI CODE EASTER EGG
// ==========================================

const konamiCode = [

    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "KeyB",
    "KeyA"

];

let konamiIndex = 0;

document.addEventListener("keydown", event => {

    if (event.target.matches("input, textarea, select")) {
        return;
    }

    if (event.code === konamiCode[konamiIndex]) {

        konamiIndex++;

        if (konamiIndex === konamiCode.length) {

            konamiIndex = 0;

            triggerEasterEgg();

        }

    } else {

        konamiIndex = 0;

    }

});

function triggerEasterEgg() {

    if (reduce) return;

    for (let i = 0; i < 90; i++) {

        const confetti = document.createElement("div");

        const accent = Math.random() > 0.35;

        confetti.style.cssText = `

            position: fixed;
            top: -12px;
            left: ${Math.random() * 100}vw;
            width: ${Math.random() * 9 + 3}px;
            height: ${Math.random() * 9 + 3}px;
            background: ${accent ? "#c8ff00" : "#e8e8e8"};
            z-index: 99999;
            pointer-events: none;
            border-radius: ${Math.random() > 0.5 ? "50%" : "2px"};

        `;

        document.body.appendChild(confetti);

        const x = (Math.random() - 0.5) * 350;

        const y = window.innerHeight + 50;

        const rotation = Math.random() * 720;

        const animation = confetti.animate(

            [

                {
                    transform: "translate(0,0) rotate(0deg)",
                    opacity: 1
                },

                {
                    transform:
                        `translate(${x}px,${y}px) rotate(${rotation}deg)`,

                    opacity: 0
                }

            ],

            {

                duration: Math.random() * 2000 + 1500,

                easing: "ease-in"

            }

        );

        animation.onfinish = () => confetti.remove();

    }

}