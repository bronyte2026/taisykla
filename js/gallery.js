let projects = [];

let filteredProjects = [];

let activeIndex = 0;

/* =====================================================
   ELEMENTS
===================================================== */

const projectsContainer =
    document.getElementById("projects-container");

const previewStage =
    document.getElementById("previewStage");

const projectCount =
    document.getElementById("projectCount");

const sidebarList =
    document.getElementById("projectSidebarList");

const filterRow =
    document.querySelector(".filter-row");

/* =====================================================
   INIT
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    init
);

async function init() {

    await loadProjects();

    renderFilters();

    renderSidebar();

    renderProjects();

    updateProjectCount();

    if (filteredProjects.length > 0) {

        openProject(0);

    }

}

/* =====================================================
   LOAD PROJECTS
===================================================== */

async function loadProjects() {

    try {

        const response =
            await fetch("get-projects.php");

        projects =
            await response.json();

        filteredProjects =
            [...projects];

    } catch (error) {

        console.error(
            "Nepavyko užkrauti projektų:",
            error
        );

    }

}

/* =====================================================
   PROJECT COUNT
===================================================== */

function updateProjectCount() {

    projectCount.textContent =
        `${filteredProjects.length} projektai`;

}

/* =====================================================
   FILTERS
===================================================== */

function renderFilters() {

    if (!filterRow) return;

    const categories = [

        "Visi",

        ...new Set(
            projects.map(
                project =>
                    project.category
            )
        )

    ];

    filterRow.innerHTML = "";

    categories.forEach(category => {

        const pill =
            document.createElement("div");

        pill.className =
            "filter-pill";

        if (category === "Visi") {

            pill.classList.add("active");

        }

        pill.textContent =
            category;

        pill.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".filter-pill"
                    )
                    .forEach(pill => {

                        pill.classList.remove(
                            "active"
                        );

                    });

                pill.classList.add(
                    "active"
                );

                filterProjects(category);

            }
        );

        filterRow.appendChild(pill);

    });

}

/* =====================================================
   FILTER PROJECTS
===================================================== */

function filterProjects(category) {

    if (category === "Visi") {

        filteredProjects =
            [...projects];

    } else {

        filteredProjects =
            projects.filter(
                project =>
                    project.category ===
                    category
            );

    }

    renderProjects();

    updateProjectCount();

    if (filteredProjects.length > 0) {

        openProject(0);

    }

}

/* =====================================================
   SIDEBAR
===================================================== */

function renderSidebar() {

    sidebarList.innerHTML = "";

    projects.forEach((project, index) => {

        const item =
            document.createElement("div");

        item.className =
            "sidebar-project";

        item.innerHTML = `
            <span>${project.title}</span>
        `;

        item.addEventListener(
            "click",
            () => {

                const realIndex =
                    filteredProjects.findIndex(
                        p =>
                            p.title ===
                            project.title
                    );

                openProject(realIndex);

            }
        );

        sidebarList.appendChild(item);

    });

}

/* =====================================================
   GRID
===================================================== */

function renderProjects() {

    projectsContainer.innerHTML = "";

    filteredProjects.forEach(
        (project, index) => {

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "image-card";

            const cover =
                project.cover ||
                project.after?.[0] ||
                project.before?.[0];

            card.innerHTML = `

                <div class="project-thumb-wrap">

                    <img
                        src="${cover}"
                        alt="${project.title}"
                        loading="lazy"
                    >

                    <div class="project-overlay">

                        <span>
                            Atidaryti projektą
                        </span>

                    </div>

                </div>

                <div class="project-meta">

                    <h3>
                        ${project.title}
                    </h3>

                    <p>
                        ${project.category}
                    </p>

                </div>

            `;

            card.addEventListener(
                "click",
                () => {

                    openProject(index);

                }
            );

            projectsContainer.appendChild(
                card
            );

        }
    );

}

/* =====================================================
   OPEN PROJECT
===================================================== */

function openProject(index) {

    activeIndex = index;

    const project =
        filteredProjects[index];

    if (!project) return;

    const beforeImages =
        project.before || [];

    const afterImages =
        project.after || [];

    previewStage.innerHTML = `

        <div class="live-preview">

            <!-- TOP -->

            <div class="preview-top">

                <div>

                    <div class="preview-kicker">
                        ${project.category}
                    </div>

                    <h2>
                        ${project.title}
                    </h2>

                    <p class="preview-description">
                        ${project.description || ""}
                    </p>

                </div>

                <div class="preview-actions">

                    <button
                        class="preview-btn"
                        id="prevBtn"
                    >
                        ←
                    </button>

                    <button
                        class="preview-btn"
                        id="nextBtn"
                    >
                        →
                    </button>

                </div>

            </div>

            <!-- COMPARE -->

            <div class="compare-stage">

                <!-- BEFORE -->

                <div class="compare-block">

                    <div class="compare-label">
                        PRIEŠ
                    </div>

                    <div class="compare-gallery">

                        ${beforeImages.map(image => `

                            <img
                                src="${image}"
                                alt=""
                                loading="lazy"
                            >

                        `).join("")}

                    </div>

                </div>

                <!-- AFTER -->

                <div class="compare-block">

                    <div class="compare-label">
                        PO
                    </div>

                    <div class="compare-gallery">

                        ${afterImages.map(image => `

                            <img
                                src="${image}"
                                alt=""
                                loading="lazy"
                            >

                        `).join("")}

                    </div>

                </div>

            </div>

        </div>

    `;

    updateActiveStates();

    bindPreviewButtons();

}

/* =====================================================
   ACTIVE STATES
===================================================== */

function updateActiveStates() {

    document
        .querySelectorAll(".image-card")
        .forEach((card, index) => {

            card.classList.toggle(
                "active",
                index === activeIndex
            );

        });

}

/* =====================================================
   BUTTONS
===================================================== */

function bindPreviewButtons() {

    document
        .getElementById("prevBtn")
        ?.addEventListener(
            "click",
            prevProject
        );

    document
        .getElementById("nextBtn")
        ?.addEventListener(
            "click",
            nextProject
        );

}

/* =====================================================
   NAVIGATION
===================================================== */

function prevProject() {

    activeIndex--;

    if (activeIndex < 0) {

        activeIndex =
            filteredProjects.length - 1;

    }

    openProject(activeIndex);

}

function nextProject() {

    activeIndex++;

    if (
        activeIndex >=
        filteredProjects.length
    ) {

        activeIndex = 0;

    }

    openProject(activeIndex);

}

/* =====================================================
   KEYBOARD NAVIGATION
===================================================== */

document.addEventListener(
    "keydown",
    (e) => {

        if (e.key === "ArrowLeft") {

            prevProject();

        }

        if (e.key === "ArrowRight") {

            nextProject();

        }

    }
);