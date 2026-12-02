import { PageFlip } from "./vendor/page-flip.module.js";

const COVER_SRC = "imagenes/Portada.png";
const PAGE_TURN_DURATION = 1300;
const ENHANCED_PAGE_TURN_DURATION = 980;
const PRELOAD_AHEAD = 3;
const MUSIC_PREFS_KEY = "aventuras_music_preferences";
const BOOK_SWIPE_THRESHOLD = 54;
const BOOK_SWIPE_AXIS_RATIO = 1.2;

const memoryCopy = [
    "Aquí comenzó nuestra aventura ❤️",
    "Aquí fue cuando comenzamos a conocernos ✨",
    "Cada momento contigo vale oro 💛",
    "Nadie nunca se preocupó tanto por mí 💭",
    "Amo ese capibara 🫶"
];

const TOTAL_MEMORIES = memoryCopy.length;

const memories = Array.from({ length: TOTAL_MEMORIES }, (_, index) => {
    const pageNumber = index + 1;

    return {
        image: `momentos/${pageNumber}.png`,
        fallbackImages: [
            `momentos/${pageNumber}.jpg`,
            `momentos/${pageNumber}.jpeg`,
            `Momentos/${pageNumber}.png`,
            `Momentos/${pageNumber}.jpg`,
            `Momentos/${pageNumber}.jpeg`
        ],
        text: memoryCopy[index] || `Momento ${pageNumber}`
    };
});

const introScreen = document.getElementById("intro-screen");
const continueAdventureBtn = document.getElementById("continue-adventure-btn");
const music = document.getElementById("bg-music");
const musicBtn = document.getElementById("music-btn");
const musicPanel = document.getElementById("music-panel");
const volumeControl = document.getElementById("volume-control");
const mainContent = document.querySelector(".main");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageIndicator = document.getElementById("page-indicator");
const pageProgress = document.querySelector(".book-progress");
const pageProgressFill = document.getElementById("book-progress-fill");

let currentPageIndex = 0;
let bookPages = [];
let pageFlip = null;
let enhancedBookActive = false;
let resolvedMemoryImages = new Map();
let imageLoadPromises = new Map();
let bookInitialized = false;
let cursorAnimationId = null;
let isPageTurning = false;
let pageTurnTimer = null;
let autoplayFallbackArmed = false;
let bookGesturePointerId = null;
let bookGestureStartX = 0;
let bookGestureStartY = 0;
let bookGestureDeltaX = 0;
let bookGestureDeltaY = 0;
let bookGestureHasDrag = false;
let bookPoseFrame = null;
let pendingBookPose = null;

/* ========== CURSOR GLOW SUAVIZADO ========== */
const cursor = document.getElementById("cursor-glow");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
const pointer = {
    targetX: window.innerWidth / 2,
    targetY: window.innerHeight / 2,
    x: window.innerWidth / 2,
    y: window.innerHeight / 2
};

if (hasFinePointer && !prefersReducedMotion) {
    document.addEventListener("mousemove", (event) => {
        pointer.targetX = event.clientX;
        pointer.targetY = event.clientY;
    });
} else if (cursor) {
    cursor.style.display = "none";
}

function animateCursorGlow() {
    if (!cursor) return;

    pointer.x += (pointer.targetX - pointer.x) * 0.18;
    pointer.y += (pointer.targetY - pointer.y) * 0.18;
    cursor.style.transform = `translate(${pointer.x}px, ${pointer.y}px) translate(-50%, -50%)`;
    cursorAnimationId = requestAnimationFrame(animateCursorGlow);
}

if (hasFinePointer && !prefersReducedMotion) animateCursorGlow();

/* ========== CRONÓMETRO HASTA EL PRÓXIMO 14 ========== */
function getNextFourteenth(fromDate = new Date()) {
    const year = fromDate.getFullYear();
    const month = fromDate.getMonth();
    let next14 = new Date(year, month, 14, 0, 0, 0, 0);

    if (fromDate >= next14) {
        next14 = new Date(year, month + 1, 14, 0, 0, 0, 0);
    }

    return next14;
}

function updateCountdown() {
    const now = new Date();
    const next14 = getNextFourteenth(now);
    const diff = Math.max(0, next14.getTime() - now.getTime());

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    setText("days", days);
    setText("hours", hours);
    setText("minutes", minutes);
    setText("seconds", seconds);
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = String(value).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* ========== FLUJO DE INTRO Y AVENTURA ========== */
if (continueAdventureBtn) {
    continueAdventureBtn.addEventListener("click", startAdventureExperience);
}

function startAdventureExperience() {
    revealMainExperience();
    startMusicExperience();
    document.body.classList.remove("is-intro");
    document.body.classList.add("experience-started");

    if (introScreen) introScreen.setAttribute("aria-hidden", "true");
    if (mainContent) mainContent.removeAttribute("aria-hidden");

    setTimeout(() => {
        mainContent?.scrollIntoView({ block: "start" });
    }, 420);

    createShootingStars();
}

function revealMainExperience() {
    if (musicPanel) musicPanel.classList.add("visible");

    if (!bookInitialized) {
        initializeBook();
        bookInitialized = true;
    }
}

/* ========== MÚSICA ========== */
function startMusicExperience() {
    if (!music || !musicBtn) return;

    const prefs = readMusicPreferences();
    const storedVolume = Number.isFinite(prefs.volume) ? prefs.volume : (volumeControl ? Number(volumeControl.value) / 100 : 0.5);
    const volume = clamp(storedVolume, 0, 1);

    music.volume = clamp(volume, 0, 1);
    if (volumeControl) volumeControl.value = String(Math.round(volume * 100));

    if (prefs.paused) {
        setMusicButtonState(false);
        armAutoplayFallback();
        return;
    }

    playMusic({ armFallback: true });
}

function setMusicButtonState(isPlaying) {
    if (!musicBtn) return;

    musicBtn.classList.toggle("is-playing", isPlaying);
    musicBtn.setAttribute("aria-pressed", String(isPlaying));
    musicBtn.textContent = isPlaying ? "⏸ Pausar" : "🎵 Música";
}

function playMusic(options = {}) {
    if (!music) return;

    return music.play()
        .then(() => {
            setMusicButtonState(true);
            saveMusicPreferences(false);
        })
        .catch(() => {
            setMusicButtonState(false);
            if (options.armFallback) armAutoplayFallback();
        });
}

if (musicBtn) {
    musicBtn.addEventListener("click", () => {
        if (!music) return;

        if (music.paused) {
            playMusic();
        } else {
            music.pause();
            setMusicButtonState(false);
            saveMusicPreferences(true);
        }
    });
}

if (volumeControl && music) {
    volumeControl.addEventListener("input", (event) => {
        music.volume = clamp(Number(event.target.value) / 100, 0, 1);
        saveMusicPreferences(music.paused);
    });
}

if (music) {
    music.addEventListener("play", () => setMusicButtonState(true));
    music.addEventListener("pause", () => {
        setMusicButtonState(false);
        saveMusicPreferences(true);
    });
}

startMusicExperience();

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function readMusicPreferences() {
    try {
        return JSON.parse(localStorage.getItem(MUSIC_PREFS_KEY) || "{}");
    } catch {
        return {};
    }
}

function saveMusicPreferences(paused) {
    if (!music) return;

    try {
        localStorage.setItem(MUSIC_PREFS_KEY, JSON.stringify({
            paused,
            volume: music.volume
        }));
    } catch {
        // localStorage puede estar bloqueado en algunos navegadores privados.
    }
}

function armAutoplayFallback() {
    if (autoplayFallbackArmed || !music) return;
    autoplayFallbackArmed = true;

    const unlockAudio = () => {
        autoplayFallbackArmed = false;
        playMusic();
        document.removeEventListener("pointerdown", unlockAudio);
        document.removeEventListener("keydown", unlockAudio);
    };

    document.addEventListener("pointerdown", unlockAudio, { once: true });
    document.addEventListener("keydown", unlockAudio, { once: true });
}

/* ========== ESTRELLAS FUGACES ========== */
function createShootingStars() {
    if (prefersReducedMotion) return;

    const starCount = 38;

    for (let i = 0; i < starCount; i++) {
        setTimeout(() => {
            const star = document.createElement("span");
            star.className = "shooting-star";

            const startX = Math.random() * window.innerWidth;
            const distanceX = 120 + Math.random() * 280;
            const distanceY = 240 + Math.random() * 360;

            star.style.left = `${startX}px`;
            star.style.setProperty("--end-x", `${distanceX}px`);
            star.style.setProperty("--end-y", `${distanceY}px`);
            document.body.appendChild(star);

            setTimeout(() => star.remove(), 2100);
        }, i * 52);
    }
}

/* ========== LIBRO INTERACTIVO 3D ========== */
function initializeBook() {
    const book = document.getElementById("book");
    if (!book) return;

    if (PageFlip) {
        try {
            initializeEnhancedBook(book);
            return;
        } catch (error) {
            console.warn("Usando libro 3D de respaldo:", error);
        }
    }

    initializeLegacyBook(book);
}

function initializeEnhancedBook(book) {
    if (pageFlip) {
        pageFlip.clear?.();
        pageFlip = null;
    }

    book.innerHTML = "";
    book.classList.remove("is-open", "is-turning", "is-pressing", "is-dragging", "legacy-book");
    book.classList.add("enhanced-book");

    bookPages = [];
    resolvedMemoryImages = new Map();
    imageLoadPromises = new Map();
    currentPageIndex = 0;
    isPageTurning = false;
    enhancedBookActive = true;

    const pages = [createEnhancedCoverPage()];
    memories.forEach((memory, index) => {
        pages.push(createEnhancedMemoryPage(memory, index + 1));
    });

    pages.forEach((page) => book.appendChild(page));
    bookPages = pages;

    pageFlip = new PageFlip(book, {
        width: 390,
        height: 540,
        size: "stretch",
        minWidth: 275,
        maxWidth: 430,
        minHeight: 360,
        maxHeight: 590,
        drawShadow: true,
        flippingTime: prefersReducedMotion ? 240 : ENHANCED_PAGE_TURN_DURATION,
        usePortrait: true,
        startZIndex: 4,
        autoSize: true,
        maxShadowOpacity: 0.46,
        showCover: true,
        mobileScrollSupport: true,
        swipeDistance: 24,
        clickEventForward: false,
        useMouseEvents: true,
        showPageCorners: !prefersReducedMotion,
        disableFlipByClick: false
    });

    pageFlip.on("init", (event) => {
        currentPageIndex = clampPageIndex(event.data?.page || 0);
        updateEnhancedBookState();
    });

    pageFlip.on("flip", (event) => {
        currentPageIndex = clampPageIndex(event.data || 0);
        updateEnhancedBookState();
        preloadMemoriesAround(currentPageIndex || 1);
    });

    pageFlip.on("changeState", (event) => {
        isPageTurning = event.data !== "read";
        updateEnhancedBookState();
    });

    pageFlip.on("changeOrientation", () => {
        updateEnhancedBookState();
    });

    pageFlip.loadFromHTML(pages);
    preloadImagesInBackground();
    updateEnhancedBookState();
}

function createEnhancedCoverPage() {
    const page = document.createElement("article");
    page.className = "flip-page flip-cover";
    page.dataset.density = "hard";
    page.dataset.pageIndex = "0";
    page.appendChild(createCoverContent());
    return page;
}

function createEnhancedMemoryPage(memory, number) {
    const page = document.createElement("article");
    page.className = "flip-page";
    page.dataset.pageIndex = String(number);
    page.appendChild(createEnhancedMemoryContent(memory, number));
    return page;
}

function createEnhancedMemoryContent(memory, number) {
    const wrapper = document.createElement("div");
    wrapper.className = "flip-page-content memory-page";

    const imageWrap = document.createElement("div");
    imageWrap.className = "memory-image-wrap";

    const image = document.createElement("img");
    image.className = "memory-image";
    image.alt = "Momento de nuestra aventura";
    image.loading = number <= 2 ? "eager" : "lazy";
    image.decoding = "async";
    attachImageFallback(image, [memory.image, ...memory.fallbackImages], () => {
        imageWrap.replaceWith(createImagePlaceholder("Imagen no disponible", true));
    });

    const text = document.createElement("p");
    text.className = "memory-text";
    text.textContent = memory.text;

    imageWrap.appendChild(image);
    wrapper.append(imageWrap, text);
    return wrapper;
}

function attachImageFallback(image, sources, onFailure) {
    let sourceIndex = 0;
    const availableSources = sources.filter(Boolean);

    image.addEventListener("error", () => {
        sourceIndex += 1;

        if (sourceIndex < availableSources.length) {
            image.src = availableSources[sourceIndex];
            return;
        }

        onFailure?.();
    });

    image.src = availableSources[sourceIndex] || "";
}

function updateEnhancedBookState() {
    const book = document.getElementById("book");
    if (book) {
        book.classList.toggle("is-open", currentPageIndex > 0);
        book.classList.toggle("is-turning", isPageTurning);
    }

    updateEnhancedNavigationState();
}

function updateEnhancedNavigationState() {
    const totalMemoryPages = TOTAL_MEMORIES;
    const visibleRange = getEnhancedVisibleRange();
    const progress = Math.round((visibleRange.end / totalMemoryPages) * 100);

    if (prevBtn) {
        prevBtn.disabled = isPageTurning || currentPageIndex === 0;
        prevBtn.classList.toggle("is-turn-disabled", isPageTurning);
        prevBtn.setAttribute("aria-label", currentPageIndex <= 1 ? "Volver a la portada" : "Ir al recuerdo anterior");
    }

    if (nextBtn) {
        nextBtn.disabled = isPageTurning || visibleRange.end >= totalMemoryPages;
        nextBtn.classList.toggle("is-turn-disabled", isPageTurning);
        nextBtn.setAttribute("aria-label", "Ir al siguiente recuerdo");
    }

    if (pageProgress && pageProgressFill) {
        pageProgress.setAttribute("aria-valuenow", String(progress));
        pageProgressFill.style.width = `${progress}%`;
    }

    if (!pageIndicator) return;

    if (currentPageIndex === 0) {
        pageIndicator.textContent = "Portada";
    } else if (visibleRange.start === visibleRange.end) {
        pageIndicator.textContent = `Página ${visibleRange.start} de ${totalMemoryPages}`;
    } else {
        pageIndicator.textContent = `Páginas ${visibleRange.start}-${visibleRange.end} de ${totalMemoryPages}`;
    }
}

function getEnhancedVisibleRange() {
    if (currentPageIndex === 0) return { start: 0, end: 0 };

    const orientation = pageFlip?.getOrientation?.();
    const start = clampPageIndex(currentPageIndex);
    const end = orientation === "portrait"
        ? start
        : Math.min(TOTAL_MEMORIES, start + 1);

    return { start, end };
}

function clampPageIndex(pageIndex) {
    return clamp(Number(pageIndex) || 0, 0, TOTAL_MEMORIES);
}

function initializeLegacyBook(book) {
    book.innerHTML = "";
    book.classList.remove("is-open", "is-turning");
    book.classList.remove("enhanced-book");
    book.classList.add("legacy-book");
    bookPages = [];
    resolvedMemoryImages = new Map();
    imageLoadPromises = new Map();
    currentPageIndex = 0;
    enhancedBookActive = false;

    const leftBoard = createBookBoard("left-board", "left-spread");
    const rightBoard = createBookBoard("right-board", "right-spread");
    book.append(leftBoard, rightBoard, createBookSpine());

    const cover = createPage(0, true);
    cover.querySelector(".front").appendChild(createCoverContent());
    book.appendChild(cover);
    bookPages.push(cover);

    memories.slice(0, TOTAL_MEMORIES).forEach((memory, index) => {
        const page = createPage(index + 1, false);
        book.appendChild(page);
        bookPages.push(page);
    });

    book.append(
        createTurnZone("left-zone", "Página anterior", () => goToPage(currentPageIndex - 1)),
        createTurnZone("right-zone", "Página siguiente", () => goToPage(currentPageIndex + 1)),
        createTurnHint("left-hint"),
        createTurnHint("right-hint")
    );
    bindBookGestures(book);

    preloadImagesInBackground();
    updateBookState();
}

function createBookBoard(className, id) {
    const board = document.createElement("div");
    board.className = `book-board ${className}`;
    board.id = id;
    return board;
}

function createBookSpine() {
    const spine = document.createElement("div");
    spine.className = "book-spine";
    return spine;
}

function createTurnZone(className, label, onClick) {
    const zone = document.createElement("button");
    zone.className = `page-turn-zone ${className}`;
    zone.type = "button";
    zone.setAttribute("aria-label", label);
    zone.addEventListener("click", onClick);
    return zone;
}

function createTurnHint(className) {
    const hint = document.createElement("span");
    hint.className = `page-turn-hint ${className}`;
    hint.setAttribute("aria-hidden", "true");
    return hint;
}

function createPage(index, isCover) {
    const page = document.createElement("article");
    page.className = isCover ? "page cover" : "page";
    page.dataset.pageIndex = String(index);

    const front = document.createElement("div");
    front.className = "page-side front";

    const back = document.createElement("div");
    back.className = "page-side back";

    page.append(front, back);
    return page;
}

function createCoverContent() {
    const image = document.createElement("img");
    image.className = "cover-image-full";
    image.src = COVER_SRC;
    image.alt = "Portada del libro";
    image.loading = "eager";
    image.decoding = "async";
    image.addEventListener("error", () => {
        image.replaceWith(createImagePlaceholder("Portada no disponible", true));
    }, { once: true });
    return image;
}

function createMemoryContent(memory, number) {
    const wrapper = document.createElement("div");
    wrapper.className = "memory-page";

    const placeholder = createImagePlaceholder(`Cargando momento ${number}...`, false);
    placeholder.dataset.imageSlot = "true";

    const text = document.createElement("p");
    text.className = "memory-text";
    text.textContent = memory.text;

    wrapper.append(placeholder, text);
    return wrapper;
}

function createImagePlaceholder(label, isError) {
    const placeholder = document.createElement("div");
    placeholder.className = isError ? "image-placeholder is-error" : "image-placeholder";
    placeholder.textContent = label;
    return placeholder;
}

function loadMemoryImage(memory, page) {
    loadImageWithFallback(memory.image, memory.fallbackImages)
        .then((resolvedSrc) => {
            const memoryIndex = memories.indexOf(memory) + 1;
            resolvedMemoryImages.set(memoryIndex, resolvedSrc);
            const slot = page.querySelector("[data-image-slot='true']");
            if (!slot) return;

            const imageWrap = document.createElement("div");
            imageWrap.className = "memory-image-wrap";

            const image = document.createElement("img");
            image.className = "memory-image";
            image.src = resolvedSrc;
            image.alt = "Momento de nuestra aventura";
            image.loading = "lazy";
            image.decoding = "async";

            imageWrap.appendChild(image);
            slot.replaceWith(imageWrap);
            updateSpreadBoards();
        })
        .catch(() => {
            const slot = page.querySelector("[data-image-slot='true']");
            if (slot) slot.replaceWith(createImagePlaceholder("Imagen no disponible", true));
        });
}

function ensureMemoryImage(pageNumber) {
    if (pageNumber < 1 || pageNumber > memories.length) return Promise.resolve(null);
    if (resolvedMemoryImages.has(pageNumber)) return Promise.resolve(resolvedMemoryImages.get(pageNumber));
    if (imageLoadPromises.has(pageNumber)) return imageLoadPromises.get(pageNumber);

    const memory = memories[pageNumber - 1];
    const loadPromise = loadImageWithFallback(memory.image, memory.fallbackImages)
        .then((resolvedSrc) => {
            resolvedMemoryImages.set(pageNumber, resolvedSrc);
            return resolvedSrc;
        })
        .catch(() => {
            resolvedMemoryImages.set(pageNumber, null);
            return null;
        })
        .finally(() => {
            imageLoadPromises.delete(pageNumber);
        });

    imageLoadPromises.set(pageNumber, loadPromise);
    return loadPromise;
}

function loadImageWithFallback(primarySrc, fallbackSrc) {
    const sources = [primarySrc, ...(Array.isArray(fallbackSrc) ? fallbackSrc : [fallbackSrc])].filter(Boolean);

    return sources.reduce((chain, src) => {
        return chain.catch(() => tryLoadImage(src));
    }, Promise.reject());
}

function tryLoadImage(src) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(src);
        image.onerror = reject;
        image.src = src;
    });
}

function updateBookState() {
    const book = document.getElementById("book");
    if (book) book.classList.toggle("is-open", currentPageIndex > 0);

    bookPages.forEach((page, index) => {
        const showClosedCover = currentPageIndex === 0 && index === 0;
        page.classList.toggle("flipped", false);
        page.classList.toggle("front-hidden", false);
        page.style.zIndex = showClosedCover ? "20" : String(index + 1);
    });

    updateSpreadBoards();
    preloadMemoriesAround(currentPageIndex || 1);
    updateNavigationState();
}

function updateSpreadBoards() {
    const leftBoard = document.getElementById("left-spread");
    const rightBoard = document.getElementById("right-spread");
    if (!leftBoard || !rightBoard) return;

    renderSpreadContent(leftBoard, currentPageIndex > 1 ? currentPageIndex - 1 : 0, "");
    renderSpreadContent(rightBoard, currentPageIndex > 0 ? currentPageIndex : 0, "");
}

function renderSpreadContent(board, pageNumber, emptyText) {
    board.querySelector(".spread-content")?.remove();
    board.appendChild(buildSpreadContent(pageNumber, emptyText));
}

function buildSpreadContent(pageNumber, emptyText) {
    const content = document.createElement("div");
    content.className = "spread-content";

    if (!pageNumber) {
        content.classList.add("is-empty");
        content.textContent = emptyText;
        return content;
    }

    const memory = memories[pageNumber - 1];
    if (!memory) {
        content.classList.add("is-empty");
        return content;
    }

    const text = document.createElement("p");
    text.className = "memory-text";
    text.textContent = memory.text;

    const imageWrap = document.createElement("div");
    imageWrap.className = "memory-image-wrap";

    const hasResolvedImage = resolvedMemoryImages.has(pageNumber);
    const imageSrc = resolvedMemoryImages.get(pageNumber);

    if (!hasResolvedImage) {
        const placeholder = createImagePlaceholder(`Cargando momento ${pageNumber}...`, false);
        placeholder.dataset.pageNumber = String(pageNumber);
        content.append(placeholder, text);

        ensureMemoryImage(pageNumber).then(() => {
            if (currentPageIndex === pageNumber || currentPageIndex - 1 === pageNumber) {
                updateSpreadBoards();
            }
        });

        return content;
    }

    if (!imageSrc) {
        content.append(createImagePlaceholder("Imagen no disponible", true), text);
        return content;
    }

    const image = document.createElement("img");
    image.className = "memory-image";
    image.src = imageSrc;
    image.alt = "Momento de nuestra aventura";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
        imageWrap.replaceWith(createImagePlaceholder("Imagen no disponible", true));
    }, { once: true });

    imageWrap.appendChild(image);
    content.append(imageWrap, text);
    return content;
}

function updateNavigationState() {
    const totalMemoryPages = Math.max(1, bookPages.length - 1);
    const progress = Math.round((currentPageIndex / totalMemoryPages) * 100);

    if (prevBtn) {
        prevBtn.disabled = isPageTurning || currentPageIndex === 0;
        prevBtn.classList.toggle("is-turn-disabled", isPageTurning);
        prevBtn.setAttribute("aria-label", currentPageIndex <= 1 ? "Volver a la portada" : `Ir a la página ${currentPageIndex - 1}`);
    }

    if (nextBtn) {
        nextBtn.disabled = isPageTurning || currentPageIndex === bookPages.length - 1;
        nextBtn.classList.toggle("is-turn-disabled", isPageTurning);
        nextBtn.setAttribute("aria-label", `Ir a la página ${Math.min(currentPageIndex + 1, totalMemoryPages)}`);
    }

    if (pageProgress && pageProgressFill) {
        pageProgress.setAttribute("aria-valuenow", String(progress));
        pageProgressFill.style.width = `${progress}%`;
    }

    if (!pageIndicator) return;

    pageIndicator.textContent = currentPageIndex === 0
        ? "Portada"
        : `Página ${currentPageIndex} de ${totalMemoryPages}`;
}

function goToPage(nextIndex) {
    if (enhancedBookActive && pageFlip) {
        goToEnhancedPage(nextIndex);
        return;
    }

    goToLegacyPage(nextIndex);
}

function goToEnhancedPage(nextIndex) {
    if (isPageTurning || nextIndex === currentPageIndex) return;

    const visibleRange = getEnhancedVisibleRange();

    if (nextIndex > currentPageIndex && visibleRange.end < TOTAL_MEMORIES) {
        isPageTurning = true;
        updateEnhancedNavigationState();
        pageFlip.flipNext("bottom");
    } else if (nextIndex < currentPageIndex && currentPageIndex > 0) {
        isPageTurning = true;
        updateEnhancedNavigationState();
        pageFlip.flipPrev("bottom");
    }
}

function goToLegacyPage(nextIndex) {
    if (isPageTurning || nextIndex < 0 || nextIndex >= bookPages.length || nextIndex === currentPageIndex) {
        return;
    }

    const previousIndex = currentPageIndex;
    const direction = nextIndex > previousIndex ? "forward" : "back";
    const book = document.getElementById("book");
    if (!book) return;

    isPageTurning = true;
    resetBookPose(book);
    currentPageIndex = nextIndex;
    updateBookState();

    book.classList.add("is-turning");
    if (nextIndex > 0) book.classList.add("is-open");

    const sheet = createTurningSheet(direction, previousIndex, nextIndex);
    book.appendChild(sheet);

    // Damos un instante al navegador para pintar la hoja inicial antes de girarla.
    window.setTimeout(() => {
        sheet.classList.add("turn");
    }, 24);

    window.clearTimeout(pageTurnTimer);
    pageTurnTimer = window.setTimeout(() => {
        finishPageTurn(sheet, book);
    }, PAGE_TURN_DURATION + 60);
}

function createTurningSheet(direction, previousIndex, nextIndex) {
    const sheet = document.createElement("div");
    sheet.className = `turning-sheet ${direction}`;

    const front = document.createElement("div");
    front.className = "sheet-face sheet-front";

    const back = document.createElement("div");
    back.className = "sheet-face sheet-back";

    if (direction === "forward") {
        front.appendChild(previousIndex === 0 ? buildCoverSheetContent() : buildSpreadContent(previousIndex, ""));
        back.appendChild(buildSpreadContent(nextIndex, ""));
    } else {
        front.appendChild(buildSpreadContent(previousIndex - 1, ""));
        back.appendChild(buildSpreadContent(nextIndex, ""));
    }

    sheet.append(front, back);
    return sheet;
}

function buildCoverSheetContent() {
    const content = document.createElement("div");
    content.className = "cover-sheet-content";

    const image = document.createElement("img");
    image.src = COVER_SRC;
    image.alt = "Portada del libro";
    image.decoding = "async";

    content.appendChild(image);
    return content;
}

function finishPageTurn(sheet, book) {
    sheet.remove();
    if (book) book.classList.remove("is-turning");

    isPageTurning = false;
    updateBookState();
}

function bindBookGestures(book) {
    book.addEventListener("pointerdown", (event) => {
        if (event.button !== undefined && event.button !== 0) return;

        bookGesturePointerId = event.pointerId;
        bookGestureStartX = event.clientX;
        bookGestureStartY = event.clientY;
        bookGestureDeltaX = 0;
        bookGestureDeltaY = 0;
        bookGestureHasDrag = false;

        if (!isPageTurning && !prefersReducedMotion) {
            book.classList.add("is-pressing");
        }

        if (typeof book.setPointerCapture === "function") {
            try {
                book.setPointerCapture(event.pointerId);
            } catch {
                // Some embedded browsers skip capture for synthetic pointer events.
            }
        }
    });

    book.addEventListener("pointermove", (event) => {
        if (isPageTurning) return;

        if (bookGesturePointerId === event.pointerId) {
            previewBookDrag(book, event);
            return;
        }

        previewBookHover(book, event);
    });

    book.addEventListener("pointerup", (event) => finishBookGesture(book, event));
    book.addEventListener("pointercancel", () => resetBookPose(book));
    book.addEventListener("pointerleave", () => {
        if (bookGesturePointerId === null) resetBookPose(book);
    });
}

function previewBookDrag(book, event) {
    bookGestureDeltaX = event.clientX - bookGestureStartX;
    bookGestureDeltaY = event.clientY - bookGestureStartY;

    const mostlyHorizontal = Math.abs(bookGestureDeltaX) > Math.abs(bookGestureDeltaY) * BOOK_SWIPE_AXIS_RATIO;
    if (!mostlyHorizontal || Math.abs(bookGestureDeltaX) < 6) return;

    bookGestureHasDrag = true;
    book.classList.add("is-dragging");

    const rect = book.getBoundingClientRect();
    const maxDrag = Math.max(72, Math.min(132, rect.width * 0.18));
    const drag = clamp(bookGestureDeltaX, -maxDrag, maxDrag);
    const progress = Math.min(1, Math.abs(drag) / maxDrag);

    scheduleBookPose(book, {
        shiftX: drag * 0.035,
        tiltX: 6.4,
        tiltY: clamp(-drag * 0.026, -3.1, 3.1),
        lift: -2 - progress * 3,
        dragProgress: progress
    });
}

function previewBookHover(book, event) {
    if (!hasFinePointer || prefersReducedMotion) return;

    const rect = book.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = ((event.clientX - rect.left) / rect.width) - 0.5;
    const y = ((event.clientY - rect.top) / rect.height) - 0.5;

    scheduleBookPose(book, {
        shiftX: clamp(x * 4, -3, 3),
        tiltX: clamp(7 - y * 1.8, 5.8, 8.2),
        tiltY: clamp(x * 2.8, -2.2, 2.2),
        lift: -2,
        dragProgress: 0
    });
}

function finishBookGesture(book, event) {
    if (bookGesturePointerId !== event.pointerId) return;

    const deltaX = bookGestureDeltaX || (event.clientX - bookGestureStartX);
    const deltaY = bookGestureDeltaY || (event.clientY - bookGestureStartY);
    const shouldTurn = bookGestureHasDrag
        && Math.abs(deltaX) >= BOOK_SWIPE_THRESHOLD
        && Math.abs(deltaX) > Math.abs(deltaY) * BOOK_SWIPE_AXIS_RATIO;

    resetBookPose(book);

    if (!shouldTurn) return;

    if (deltaX < 0) {
        goToPage(currentPageIndex + 1);
    } else {
        goToPage(currentPageIndex - 1);
    }
}

function scheduleBookPose(book, pose) {
    if (prefersReducedMotion) return;

    pendingBookPose = { book, pose };

    if (bookPoseFrame) return;

    bookPoseFrame = requestAnimationFrame(() => {
        const next = pendingBookPose;
        bookPoseFrame = null;
        pendingBookPose = null;

        if (!next || isPageTurning) return;

        next.book.style.setProperty("--book-shift-x", `${next.pose.shiftX}px`);
        next.book.style.setProperty("--book-tilt-x", `${next.pose.tiltX}deg`);
        next.book.style.setProperty("--book-tilt-y", `${next.pose.tiltY}deg`);
        next.book.style.setProperty("--book-lift", `${next.pose.lift}px`);
        next.book.style.setProperty("--drag-progress", String(next.pose.dragProgress || 0));
    });
}

function resetBookPose(book) {
    bookGesturePointerId = null;
    bookGestureStartX = 0;
    bookGestureStartY = 0;
    bookGestureDeltaX = 0;
    bookGestureDeltaY = 0;
    bookGestureHasDrag = false;
    pendingBookPose = null;

    if (bookPoseFrame) {
        cancelAnimationFrame(bookPoseFrame);
        bookPoseFrame = null;
    }

    if (!book) return;

    book.classList.remove("is-pressing", "is-dragging");
    book.style.removeProperty("--book-shift-x");
    book.style.removeProperty("--book-tilt-x");
    book.style.removeProperty("--book-tilt-y");
    book.style.removeProperty("--book-lift");
    book.style.removeProperty("--drag-progress");
}

document.addEventListener("keydown", (event) => {
    if (!bookInitialized || !document.body.classList.contains("experience-started")) return;
    // Si el minijuego está activo en pantalla, las flechas mueven al personaje y no el libro.
    if (document.body.classList.contains("game-active")) return;

    if (event.key === "ArrowRight") {
        event.preventDefault();
        goToPage(currentPageIndex + 1);
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPage(currentPageIndex - 1);
    }
});

if (prevBtn) {
    prevBtn.addEventListener("click", () => {
        goToPage(currentPageIndex - 1);
    });
}

if (nextBtn) {
    nextBtn.addEventListener("click", () => {
        goToPage(currentPageIndex + 1);
    });
}

function preloadImagesInBackground() {
    const coverImage = new Image();
    coverImage.decoding = "async";
    coverImage.src = COVER_SRC;

    preloadMemoriesAround(1);
}

function preloadMemoriesAround(centerPage) {
    const start = Math.max(1, centerPage - 1);
    const end = Math.min(memories.length, centerPage + PRELOAD_AHEAD);

    for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
        ensureMemoryImage(pageNumber);
    }
}

window.addEventListener("beforeunload", () => {
    if (cursorAnimationId) cancelAnimationFrame(cursorAnimationId);
    if (bookPoseFrame) cancelAnimationFrame(bookPoseFrame);
    window.clearTimeout(pageTurnTimer);
});
