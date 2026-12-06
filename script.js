"use strict";

/* =========================================
   GLOBAL HELPERS
========================================= */

const $ = id => document.getElementById(id);

const make = (tag, className, text) => {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;

};

const normalize = value =>
    String(value ?? "").toLowerCase().trim();

const motion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const behavior = () =>
    motion.matches ? "auto" : "smooth";


/* =========================================
   SAFE URL HANDLING
========================================= */

function safeURL(value) {

    if (typeof value !== "string" || !value.trim()) {
        return null;
    }

    try {

        const url = new URL(value, document.baseURI);

        const allowed =
            ["http:", "https:"].includes(url.protocol) ||
            (
                location.protocol === "file:" &&
                url.protocol === "file:"
            );

        return allowed ? url.href : null;

    } catch {

        return null;

    }

}


/* =========================================
   PAGE LOADING INDICATOR
========================================= */

const pageLoader = $("pageLoader");

function hideLoader() {

    if (pageLoader) {
        pageLoader.hidden = true;
    }

}

if (pageLoader) {

    pageLoader.hidden = false;

    window.addEventListener(
        "load",
        hideLoader,
        { once: true }
    );

    setTimeout(hideLoader, 4000);

}


/* =========================================
   REMOVE UNUSED CONTACT FORM
========================================= */

const contactForm = $("contactForm");

if (contactForm) {
    contactForm.hidden = true;
}


/* =========================================
   REMOVE UNUSED PROJECT SLIDESHOW
========================================= */

const unusedProjectModal = $("projectModal");

if (unusedProjectModal) {
    unusedProjectModal.remove();
}


/* =========================================
   PROJECT ELEMENTS
========================================= */

const projectsGrid = $("projectsGrid");

const projectSearch = $("projectSearch");

const filterStatus = $("filterStatus");

const emptyProjects = $("emptyProjects");

const filterButtons = [
    ...document.querySelectorAll(".filter-button")
];

const skillButtons = [
    ...document.querySelectorAll(".skill-chip")
];

const projectCards = new Map();

let filterType = "category";

let filterValue = "all";


/* =========================================
   UPDATE PROJECT SECTION DESCRIPTION
========================================= */

const projectSummary = document.querySelector(
    "#projects .section-summary"
);

if (projectSummary) {

    projectSummary.textContent =
        "A collection of my academic and personal projects, including my roles and contributions.";

}


/* =========================================
   CREATE PROJECT INFORMATION
========================================= */

function createProjectInformation(label, value) {

    const container = make("div");

    container.style.marginTop = "18px";

    const heading = make(
        "h4",
        "",
        label
    );

    heading.style.margin = "0 0 5px";

    heading.style.color = "var(--accent)";

    heading.style.fontSize = ".75rem";

    heading.style.fontWeight = "800";

    heading.style.letterSpacing = ".08em";

    heading.style.textTransform = "uppercase";

    const content = make(
        "p",
        "",
        value || "Details to be added."
    );

    content.style.margin = "0";

    content.style.color = "var(--muted)";

    content.style.fontSize = ".92rem";

    container.append(
        heading,
        content
    );

    return container;

}


/* =========================================
   AUTOMATIC TEXT-ONLY PROJECT CARDS
========================================= */

function createProjectCards() {

    if (!projectsGrid) {
        return;
    }

    projectsGrid.replaceChildren();

    projectCards.clear();

    projectData.forEach(project => {

        const card = make(
            "article",
            "project-card"
        );

        card.dataset.projectId = project.id;

        card.dataset.category = project.category;

        const body = make(
            "div",
            "project-body"
        );


        /* PROJECT TITLE */

        const title = make(
            "h3",
            "",
            project.title
        );

        title.style.marginTop = "0";


        /* PROJECT DESCRIPTION */

        const description = make(
            "p",
            "",
            project.description
        );

        description.style.minHeight = "0";

        description.style.marginBottom = "18px";


        /* DIVIDER */

        const divider = make("hr");

        divider.style.border = "0";

        divider.style.borderTop =
            "1px solid var(--border)";

        divider.style.margin = "20px 0";


        /* PROJECT ROLE */

        const role = createProjectInformation(

            "My Role",

            project.role

        );


        /* PROJECT CONTRIBUTION */

        const contribution = createProjectInformation(

            "My Contribution",

            project.contribution

        );


        /* BUILD PROJECT CARD */

        body.append(

            title,

            description,

            divider,

            role,

            contribution

        );

        card.append(body);

        projectsGrid.append(card);

        projectCards.set(project.id, {

            project,

            card

        });

    });

}


/* =========================================
   PROJECT SEARCH AND FILTERING
========================================= */

function applyFilters() {

    const query = normalize(
        projectSearch?.value
    );

    let visibleCount = 0;

    for (const { project, card } of projectCards.values()) {

        const technologies = (
            project.technologies || []
        ).map(normalize);


        /* CATEGORY AND SKILL FILTER */

        const matchesFilter =

            filterType === "skill"

                ? technologies.includes(
                    normalize(filterValue)
                )

                : filterValue === "all" ||

                  normalize(project.category) ===
                    normalize(filterValue);


        /* SEARCHABLE PROJECT INFORMATION */

        const searchableText = normalize([

            project.title,

            project.description,

            project.role,

            project.contribution,

            project.category,

            ...technologies

        ].join(" "));

        const matchesSearch = query

            .split(/\s+/)

            .every(word =>
                searchableText.includes(word)
            );

        card.hidden = !(
            matchesFilter && matchesSearch
        );

        if (!card.hidden) {
            visibleCount++;
        }

    }


    /* UPDATE CATEGORY BUTTONS */

    filterButtons.forEach(button => {

        const active =

            filterType === "category" &&

            button.dataset.filter === filterValue;

        button.classList.toggle(
            "active",
            active
        );

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });


    /* UPDATE TECHNICAL SKILL BUTTONS */

    skillButtons.forEach(button => {

        const active =

            filterType === "skill" &&

            normalize(button.dataset.skill) ===
                normalize(filterValue);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

    });


    /* PROJECT COUNTER */

    const projectLabel =

        `${visibleCount} ${
            visibleCount === 1
                ? "project"
                : "projects"
        }`;

    if (filterStatus) {

        if (query) {

            filterStatus.textContent =
                `${projectLabel} matching "${projectSearch.value.trim()}"`;

        } else if (filterType === "skill") {

            filterStatus.textContent =
                `${projectLabel} using ${filterValue}`;

        } else if (filterValue === "all") {

            filterStatus.textContent =
                `Showing all ${projectLabel}`;

        } else {

            filterStatus.textContent =
                `${projectLabel} in ${filterValue}`;

        }

    }


    /* NO PROJECTS FOUND */

    if (emptyProjects) {

        emptyProjects.hidden =
            visibleCount !== 0;

        const emptyTitle = $("emptyProjectsTitle");

        const emptyMessage = $("emptyProjectsMessage");

        if (emptyTitle) {

            emptyTitle.textContent =
                "No matching project found";

        }

        if (emptyMessage) {

            emptyMessage.textContent =

                filterType === "skill" && !query

                    ? `I haven't featured a project using ${filterValue} yet.`

                    : "Try another search or category.";

        }

    }

}


/* =========================================
   CATEGORY FILTER BUTTONS
========================================= */

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterType = "category";

        filterValue = button.dataset.filter;

        applyFilters();

    });

});


/* =========================================
   TECHNICAL SKILL ICONS
========================================= */

const skillIcons = {

    "python": "python",

    "java": "java",

    "javascript": "javascript",

    "c++": "cplusplus",

    "dart": "dart",

    "sql": "sql",

    "flutter": "flutter",

    "mysql": "mysql",

    "firebase": "firebase",

    "git": "git",

    "github": "github",

    "vs code": "vscode",

    "android studio": "androidstudio",

    "html": "html5",

    "css": "css3",

    "ui/ux": "design",

    "responsive design": "responsive"

};


/* =========================================
   CLICKABLE TECHNICAL SKILLS
========================================= */

skillButtons.forEach(button => {

    const name = button.dataset.skill;

    const iconName = skillIcons[normalize(name)];

    const label = make(
        "span",
        "",
        name
    );

    button.replaceChildren();

    if (iconName) {

        const icon = make(
            "img",
            "skill-logo"
        );

        icon.src =
            `assets/icons/${iconName}.svg`;

        icon.alt = "";

        icon.width = 20;

        icon.height = 20;

        icon.loading = "lazy";

        icon.addEventListener("error", () => {

            icon.remove();

        }, { once: true });

        button.append(icon);

    }

    button.append(label);


    /* ACCESSIBILITY */

    button.setAttribute(

        "aria-label",

        `Show projects using ${name}`

    );

    button.setAttribute(

        "aria-controls",

        "projectsGrid"

    );


    /* FILTER RELATED PROJECTS */

    button.addEventListener("click", () => {

        filterType = "skill";

        filterValue = name;

        if (projectSearch) {

            projectSearch.value = "";

        }

        applyFilters();

        $("projects")?.scrollIntoView({

            behavior: behavior()

        });

    });

});


/* =========================================
   SEARCH BAR EVENTS
========================================= */

projectSearch?.addEventListener(

    "input",

    applyFilters

);


$("clearSearch")?.addEventListener(

    "click",

    () => {

        if (projectSearch) {

            projectSearch.value = "";

            projectSearch.focus();

        }

        applyFilters();

    }

);


$("resetFilter")?.addEventListener(

    "click",

    () => {

        filterType = "category";

        filterValue = "all";

        if (projectSearch) {

            projectSearch.value = "";

            projectSearch.focus();

        }

        applyFilters();

    }

);


/* =========================================
   INITIALIZE FEATURED PROJECTS
========================================= */

createProjectCards();

applyFilters();


/* =========================================
   AUTOMATIC PROJECT EXPERIENCE
========================================= */

/* =========================================
   AUTOMATIC PROJECT EXPERIENCE
========================================= */

function updateProjectExperience() {

    const experiencePanel = document.querySelector(
        "#experience .experience-grid > article:first-child"
    );

    if (!experiencePanel) {
        return;
    }

    experiencePanel.querySelectorAll(
        ".timeline-entry"
    ).forEach(entry => entry.remove());

    const note = experiencePanel.querySelector(
        ".experience-note"
    );

    projectData.forEach(project => {

        const entry = make(
            "div",
            "timeline-entry"
        );

        const category = project.id === "portfolio"

            ? "Website · Personal"

            : "Web & Mobile Application · Academic Project";

        const type = make(
            "span",
            "timeline-year",
            category
        );

        const details = make("div");

        details.append(

            make(
                "strong",
                "",
                project.title
            ),

            make(
                "p",
                "",
                project.role
            )

        );

        entry.append(
            type,
            details
        );

        experiencePanel.insertBefore(
            entry,
            note || null
        );

    });

}

updateProjectExperience();


/* =========================================
   CERTIFICATION ELEMENTS
========================================= */

const certificateDialog = $("certificateDialog");

const certificateGrid = $("certificateGrid");

let certificateTrigger = null;


/* =========================================
   GENERATE CERTIFICATE CARDS
========================================= */

function renderCertificates() {

    if (!certificateGrid) {
        return;
    }

    certificateGrid.replaceChildren();

    certificateData.forEach(cert => {

        const url = safeURL(cert.file);

        if (!url || !cert.title) {
            return;
        }

        const card = make(
            "article",
            "panel certificate-card"
        );

        const isPDF =
            /\.pdf(?:[?#]|$)/i.test(url);


        /* CERTIFICATE PREVIEW IMAGE */

        if (isPDF) {

            card.append(

                make(

                    "div",

                    "certificate-pdf-label",

                    "PDF Certificate"

                )

            );

        } else {

            const image = make(

                "img",

                "certificate-cover"

            );

            image.src = url;

            image.alt = cert.title;

            image.loading = "lazy";

            image.decoding = "async";

            image.addEventListener("error", () => {

                image.hidden = true;

            }, { once: true });

            card.append(image);

        }


        /* CERTIFICATE INFORMATION */

        const title = make(
            "h3",
            "",
            cert.title
        );

        const information = make(

            "p",

            "",

            [cert.issuer, cert.date]
                .filter(Boolean)
                .join(" · ")

        );


        /* PREVIEW BUTTON */

        const button = make(

            "button",

            "button button-secondary",

            "Preview certificate ↗"

        );

        button.type = "button";

        button.setAttribute(
            "aria-haspopup",
            "dialog"
        );

        button.addEventListener("click", () => {

            openCertificate(
                cert,
                url,
                button
            );

        });

        card.append(

            title,

            information,

            button

        );

        certificateGrid.append(card);

    });

    const hasCertificates =
        certificateGrid.children.length > 0;

    certificateGrid.hidden =
        !hasCertificates;

    if ($("certificateEmpty")) {

        $("certificateEmpty").hidden =
            hasCertificates;

    }

}


/* =========================================
   OPEN CERTIFICATE PREVIEW
========================================= */

function openCertificate(cert, url, button) {

    if (!certificateDialog) {
        return;
    }

    certificateTrigger = button;

    $("certificateTitle").textContent =
        cert.title;

    $("certificateMeta").textContent =

        [cert.issuer, cert.date]

            .filter(Boolean)

            .join(" · ");

    $("certificateOpen").href = url;

    $("certificateStatus").textContent = "";

    const image = $("certificateImage");

    const frame = $("certificatePdf");

    const isPDF =
        /\.pdf(?:[?#]|$)/i.test(url);

    image.hidden = isPDF;

    frame.hidden = !isPDF;

    if (isPDF) {

        image.removeAttribute("src");

        frame.src = url;

        $("certificateStatus").textContent =
            "Use Open original if your browser cannot preview the PDF.";

    } else {

        frame.removeAttribute("src");

        image.src = url;

        image.alt = cert.title;

    }

    certificateDialog.showModal();

    document.body.classList.add(
        "modal-open"
    );

    $("closeCertificate")?.focus();

}


/* =========================================
   CERTIFICATE PREVIEW EVENTS
========================================= */

$("certificateImage")?.addEventListener(

    "error",

    () => {

        if (certificateDialog?.open) {

            $("certificateImage").hidden = true;

            $("certificateStatus").textContent =
                "Certificate image unavailable.";

        }

    }

);


$("closeCertificate")?.addEventListener(

    "click",

    () => {

        certificateDialog?.close();

    }

);


certificateDialog?.addEventListener(

    "click",

    event => {

        if (event.target === certificateDialog) {

            certificateDialog.close();

        }

    }

);


certificateDialog?.addEventListener(

    "close",

    () => {

        $("certificateImage")?.removeAttribute("src");

        $("certificatePdf")?.removeAttribute("src");

        document.body.classList.remove(
            "modal-open"
        );

        if (certificateTrigger?.isConnected) {

            certificateTrigger.focus();

        }

        certificateTrigger = null;

    }

);

renderCertificates();


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = $("menuToggle");

const nav = $("navLinks");

const navLinks = [

    ...document.querySelectorAll(
        "#navLinks a[href^='#']"
    )

];

const sections = navLinks

    .map(link => $(link.hash.slice(1)))

    .filter(Boolean);


function setMenu(open) {

    if (!menuToggle || !nav) {
        return;
    }

    nav.classList.toggle(
        "is-open",
        open
    );

    menuToggle.setAttribute(

        "aria-expanded",

        String(open)

    );

    menuToggle.setAttribute(

        "aria-label",

        open

            ? "Close navigation menu"

            : "Open navigation menu"

    );

    const icon =
        menuToggle.querySelector("span");

    if (icon) {

        icon.textContent =
            open ? "×" : "☰";

    }

}


/* MOBILE MENU BUTTON */

menuToggle?.addEventListener(

    "click",

    () => {

        setMenu(

            !nav.classList.contains("is-open")

        );

    }

);


/* NAVIGATION LINKS */

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        setMenu(false);

        if (

            window.matchMedia(
                "(max-width: 1120px)"
            ).matches

        ) {

            $(link.hash.slice(1))?.focus({

                preventScroll: true

            });

        }

    });

});


sections.forEach(section => {

    section.setAttribute(
        "tabindex",
        "-1"
    );

});


/* CLOSE MENU USING ESCAPE */

document.addEventListener(

    "keydown",

    event => {

        if (

            event.key === "Escape" &&

            nav?.classList.contains("is-open") &&

            !certificateDialog?.open

        ) {

            setMenu(false);

            menuToggle?.focus();

        }

    }

);


/* CLOSE MENU WHEN CLICKING OUTSIDE */

document.addEventListener(

    "click",

    event => {

        if (

            !event.target.closest(".site-header") &&

            nav?.classList.contains("is-open")

        ) {

            setMenu(false);

        }

    }

);


/* CLOSE MENU ON DESKTOP */

window.addEventListener(

    "resize",

    () => {

        if (window.innerWidth > 1120) {

            setMenu(false);

        }

    }

);


/* =========================================
   SCROLL PROGRESS INDICATOR
========================================= */

let scrollPending = false;

function updateScrollUI() {

    scrollPending = false;

    const maximum =

        document.documentElement.scrollHeight -

        window.innerHeight;

    const progress =

        maximum > 0

            ? Math.min(

                1,

                Math.max(
                    0,
                    window.scrollY / maximum
                )

            )

            : 0;

    const scrollProgress = $("scrollProgress");

    if (scrollProgress) {

        scrollProgress.style.transform =
            `scaleX(${progress})`;

    }


    /* BACK TO TOP BUTTON */

    $("backToTop")?.classList.toggle(

        "show",

        window.scrollY > 450

    );


    /* ACTIVE NAVIGATION SECTION */

    const headerHeight =

        $("top")?.getBoundingClientRect().height || 0;

    const marker =

        headerHeight +

        Math.min(
            180,
            window.innerHeight * .25
        );

    let active = sections[0];

    for (const section of sections) {

        if (

            section.getBoundingClientRect().top <=
                marker

        ) {

            active = section;

        }

    }

    if (

        maximum > 0 &&

        window.scrollY >= maximum - 4

    ) {

        active =
            sections[sections.length - 1];

    }


    /* HIGHLIGHT CURRENT NAVIGATION */

    navLinks.forEach(link => {

        const selected =

            link.hash === `#${active?.id}`;

        link.classList.toggle(
            "active",
            selected
        );

        if (selected) {

            link.setAttribute(

                "aria-current",

                "location"

            );

        } else {

            link.removeAttribute(
                "aria-current"
            );

        }

    });

}


/* OPTIMIZED SCROLL EVENTS */

function requestScrollUpdate() {

    if (scrollPending) {
        return;
    }

    scrollPending = true;

    requestAnimationFrame(
        updateScrollUI
    );

}

window.addEventListener(

    "scroll",

    requestScrollUpdate,

    { passive: true }

);

window.addEventListener(

    "resize",

    requestScrollUpdate

);

if ("ResizeObserver" in window) {

    new ResizeObserver(

        requestScrollUpdate

    ).observe(document.body);

}

updateScrollUI();


/* =========================================
   BACK TO TOP
========================================= */

$("backToTop")?.addEventListener(

    "click",

    () => {

        window.scrollTo({

            top: 0,

            behavior: behavior()

        });

    }

);


/* =========================================
   LIGHT AND DARK MODE
========================================= */

const themeToggle = $("themeToggle");

const systemTheme = window.matchMedia(

    "(prefers-color-scheme: dark)"

);

let storedTheme = null;

try {

    storedTheme = localStorage.getItem(

        "portfolio-theme"

    );

} catch {

    storedTheme = null;

}

if (

    !["light", "dark"].includes(storedTheme)

) {

    storedTheme = null;

}


/* APPLY THEME */

function setTheme(theme) {

    const dark =
        theme === "dark";

    document.documentElement.dataset.theme =
        theme;

    if (themeToggle) {

        const icon =
            themeToggle.querySelector("span");

        if (icon) {

            icon.textContent =
                dark ? "☀" : "☾";

        }

        themeToggle.setAttribute(

            "aria-label",

            dark

                ? "Switch to light theme"

                : "Switch to dark theme"

        );

        themeToggle.setAttribute(

            "aria-pressed",

            String(dark)

        );

    }

    const themeColor = document.querySelector(

        'meta[name="theme-color"]'

    );

    if (themeColor) {

        themeColor.content =

            dark

                ? "#101a18"

                : "#f7f8f5";

    }

}


/* INITIAL THEME */

setTheme(

    storedTheme ||

    (
        systemTheme.matches

            ? "dark"

            : "light"
    )

);


/* MANUAL THEME TOGGLE */

themeToggle?.addEventListener(

    "click",

    () => {

        storedTheme =

            document.documentElement.dataset.theme === "dark"

                ? "light"

                : "dark";

        setTheme(storedTheme);

        try {

            localStorage.setItem(

                "portfolio-theme",

                storedTheme

            );

        } catch {

            console.warn(
                "Unable to save theme preference."
            );

        }

    }

);


/* AUTOMATIC SYSTEM THEME */

systemTheme.addEventListener?.(

    "change",

    event => {

        if (!storedTheme) {

            setTheme(

                event.matches

                    ? "dark"

                    : "light"

            );

        }

    }

);


/* =========================================
   ENTRANCE ANIMATIONS
========================================= */

if (

    "IntersectionObserver" in window &&

    !motion.matches

) {

    const revealObserver = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(

                        "enter-view"

                    );

                    revealObserver.unobserve(

                        entry.target

                    );

                }

            });

        },

        {
            threshold: .08
        }

    );

    document.querySelectorAll(

        ".hero-copy, " +

        ".hero-visual, " +

        ".section-heading, " +

        ".panel, " +

        ".technical-group, " +

        ".project-card"

    ).forEach(element => {

        revealObserver.observe(element);

    });

}


/* =========================================
   PROFILE PICTURE
========================================= */

const portrait = $("profilePhoto");

if (portrait) {

    const frame = portrait.closest(
        ".portrait-frame"
    );

    function updatePortrait() {

        frame?.classList.toggle(

            "image-missing",

            !portrait.naturalWidth

        );

    }

    portrait.addEventListener(

        "load",

        updatePortrait

    );

    portrait.addEventListener(

        "error",

        updatePortrait

    );

    if (portrait.complete) {

        updatePortrait();

    }

}


/* =========================================
   AUTOMATIC FOOTER YEAR
========================================= */

if ($("currentYear")) {

    $("currentYear").textContent =
        new Date().getFullYear();

}


/* =========================================
   FINISH INITIALIZATION
========================================= */

requestAnimationFrame(

    hideLoader

);