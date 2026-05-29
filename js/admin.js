const projectsGrid =
    document.getElementById(
        "projectsGrid"
    );

const categoryFilters =
    document.getElementById(
        "categoryFilters"
    );

const sidebarProjects =
    document.getElementById(
        "sidebarProjects"
    );

const modal =
    document.getElementById(
        "projectModal"
    );

const projectForm =
    document.getElementById(
        "projectForm"
    );

const modalTitle =
    document.getElementById(
        "modalTitle"
    );

const openCreateModal =
    document.getElementById(
        "openCreateModal"
    );

const closeModal =
    document.getElementById(
        "closeModal"
    );

const deleteProjectBtn =
    document.getElementById(
        "deleteProjectBtn"
    );

const categorySelect =
    document.getElementById(
        "category"
    );

const newCategoryInput =
    document.getElementById(
        "newCategory"
    );

const beforeInput =
    document.getElementById(
        "beforeImages"
    );

const afterInput =
    document.getElementById(
        "afterImages"
    );

const beforePreview =
    document.getElementById(
        "beforePreview"
    );

const afterPreview =
    document.getElementById(
        "afterPreview"
    );

const beforeDropzone =
    document.getElementById(
        "beforeDropzone"
    );

const afterDropzone =
    document.getElementById(
        "afterDropzone"
    );

/* =====================================================
   STATE
===================================================== */

let projects = [];

let currentCategory = "Visi";

let editingProject = null;

/* =====================================================
   INIT
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadProjects();

        bindEvents();

        initDropzones();

        initSortable();

    }
);

/* =====================================================
   LOAD PROJECTS
===================================================== */

async function loadProjects() {

    try {

        const response =
            await fetch(
                "get-projects.php"
            );

        projects =
            await response.json();

        renderCategories();

        renderProjects();

        renderSidebar();

    }

    catch (error) {

        console.error(error);

    }

}

/* =====================================================
   RENDER CATEGORIES
===================================================== */

function renderCategories() {

    categoryFilters.innerHTML = "";

    const categories = [

        "Visi",

        ...new Set(
            projects.map(
                p => p.category
            )
        )

    ];

    categories.forEach(category => {

        const item =
            document.createElement(
                "button"
            );

        item.className =
            "category-pill";

        if (
            category === currentCategory
        ) {
            item.classList.add(
                "active"
            );
        }

        item.textContent =
            category;

        item.addEventListener(
            "click",
            () => {

                currentCategory =
                    category;

                renderCategories();

                renderProjects();

            }
        );

        categoryFilters.appendChild(
            item
        );

    });

}

/* =====================================================
   FILTERED
===================================================== */

function getFilteredProjects() {

    if (
        currentCategory === "Visi"
    ) {
        return projects;
    }

    return projects.filter(
        p =>
            p.category ===
            currentCategory
    );

}

/* =====================================================
   PROJECT GRID
===================================================== */

function renderProjects() {

    projectsGrid.innerHTML = "";

    const filtered =
        getFilteredProjects();

    filtered.forEach(project => {

        const card =
            document.createElement(
                "div"
            );

        card.className =
            "project-card";

        const thumb =

            project.afterThumbs?.[0] ||

            project.after?.[0] ||

            "";

        card.innerHTML = `

            <div class="project-thumb">

                <img
                    src="${thumb}"
                    loading="lazy"
                >

            </div>

            <div class="project-card-body">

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
            () => openEditModal(project)
        );

        projectsGrid.appendChild(
            card
        );

    });

}

/* =====================================================
   SIDEBAR
===================================================== */

function renderSidebar() {

    sidebarProjects.innerHTML = "";

    projects.forEach(project => {

        const item =
            document.createElement(
                "div"
            );

        item.className =
            "sidebar-project";

        item.textContent =
            project.title;

        item.addEventListener(
            "click",
            () => openEditModal(project)
        );

        sidebarProjects.appendChild(
            item
        );

    });

}

/* =====================================================
   EVENTS
===================================================== */

function bindEvents() {

    openCreateModal.addEventListener(
        "click",
        openCreate
    );

    closeModal.addEventListener(
        "click",
        closeProjectModal
    );

    projectForm.addEventListener(
        "submit",
        saveProject
    );

    deleteProjectBtn.addEventListener(
        "click",
        deleteProject
    );

    beforeInput.addEventListener(
        "change",
        e => {

            addFilesToPreview(
                e.target.files,
                beforePreview
            );

        }
    );

    afterInput.addEventListener(
        "change",
        e => {

            addFilesToPreview(
                e.target.files,
                afterPreview
            );

        }
    );

}

/* =====================================================
   CREATE
===================================================== */

function openCreate() {

    editingProject = null;

    modalTitle.textContent =
        "Naujas projektas";

    projectForm.reset();

    beforePreview.innerHTML = "";

    afterPreview.innerHTML = "";

    deleteProjectBtn.style.display =
        "none";

    modal.classList.add("active");

}

/* =====================================================
   EDIT
===================================================== */

function openEditModal(project) {

    editingProject = project;

    modalTitle.textContent =
        project.title;

    document.getElementById(
        "title"
    ).value = project.title;

    document.getElementById(
        "description"
    ).value =
        project.description || "";

    categorySelect.value =
        project.category;

    beforePreview.innerHTML = "";

    afterPreview.innerHTML = "";

    renderExistingImages(
        project.before,
        beforePreview
    );

    renderExistingImages(
        project.after,
        afterPreview
    );

    deleteProjectBtn.style.display =
        "flex";

    modal.classList.add("active");

}

/* =====================================================
   RENDER EXISTING
===================================================== */

function renderExistingImages(
    images,
    container
) {

    images.forEach(src => {

        const item =
            document.createElement(
                "div"
            );

        item.className =
            "preview-card";

        item.dataset.image = src;

        item.innerHTML = `

            <div class="drag-handle">
                ↕
            </div>

            <img
                src="${src}"
            >

            <button
                type="button"
                class="remove-image"
            >
                ×
            </button>

        `;

        item.querySelector(
            "img"
        ).addEventListener(
            "click",
            () => {

                openLightbox(src);

            }
        );

        item.querySelector(
            ".remove-image"
        ).addEventListener(
            "click",
            () => {

                item.remove();

            }
        );

        container.appendChild(
            item
        );

    });

}

/* =====================================================
   ADD FILES
===================================================== */

function addFilesToPreview(
    files,
    container
) {

    [...files].forEach(file => {

        const reader =
            new FileReader();

        reader.onload = e => {

            createPreviewCard(
                e.target.result,
                file,
                container
            );

        };

        reader.readAsDataURL(file);

    });

}

/* =====================================================
   PREVIEW CARD
===================================================== */

function createPreviewCard(
    src,
    file,
    container
) {

    const item =
        document.createElement(
            "div"
        );

    item.className =
        "preview-card";

    item.dataset.file =
        file.name;

    item.innerHTML = `

        <div class="drag-handle">
            ↕
        </div>

        <img src="${src}">

        <button
            type="button"
            class="remove-image"
        >
            ×
        </button>

    `;

    item.querySelector(
        "img"
    ).addEventListener(
        "click",
        () => {

            openLightbox(src);

        }
    );

    item.querySelector(
        ".remove-image"
    ).addEventListener(
        "click",
        () => {

            item.remove();

        }
    );

    container.appendChild(
        item
    );

}

/* =====================================================
   DROPZONES
===================================================== */

function initDropzones() {

    setupDropzone(
        beforeDropzone,
        beforeInput,
        beforePreview
    );

    setupDropzone(
        afterDropzone,
        afterInput,
        afterPreview
    );

}

function setupDropzone(
    zone,
    input,
    preview
) {

    zone.addEventListener(
        "click",
        () => input.click()
    );

    zone.addEventListener(
        "dragover",
        e => {

            e.preventDefault();

            zone.classList.add(
                "dragover"
            );

        }
    );

    zone.addEventListener(
        "dragleave",
        () => {

            zone.classList.remove(
                "dragover"
            );

        }
    );

    zone.addEventListener(
        "drop",
        e => {

            e.preventDefault();

            zone.classList.remove(
                "dragover"
            );

            addFilesToPreview(
                e.dataTransfer.files,
                preview
            );

        }
    );

}

/* =====================================================
   SORTABLE
===================================================== */

function initSortable() {

    new Sortable(
        beforePreview,
        {
            animation: 200
        }
    );

    new Sortable(
        afterPreview,
        {
            animation: 200
        }
    );

}

/* =====================================================
   SAVE
===================================================== */

async function saveProject(e) {

    e.preventDefault();

    const formData =
        new FormData();

    formData.append(
        "title",
        document.getElementById(
            "title"
        ).value
    );

    formData.append(
        "description",
        document.getElementById(
            "description"
        ).value
    );

    formData.append(
        "existingCategory",
        categorySelect.value
    );

    formData.append(
        "newCategory",
        newCategoryInput.value
    );

    if (editingProject) {

        formData.append(
            "editSlug",
            editingProject.folder
        );

    }

    beforeInput.files &&
    [...beforeInput.files].forEach(file => {

        formData.append(
            "beforeImages[]",
            file
        );

    });

    afterInput.files &&
    [...afterInput.files].forEach(file => {

        formData.append(
            "afterImages[]",
            file
        );

    });

    const existingBefore = [

        ...beforePreview.querySelectorAll(
            ".preview-card"
        )

    ]

    .map(item =>
        item.dataset.image
    )

    .filter(Boolean);

    const existingAfter = [

        ...afterPreview.querySelectorAll(
            ".preview-card"
        )

    ]

    .map(item =>
        item.dataset.image
    )

    .filter(Boolean);

    formData.append(
        "existingBefore",
        JSON.stringify(existingBefore)
    );

    formData.append(
        "existingAfter",
        JSON.stringify(existingAfter)
    );

    try {

        const response =
            await fetch(
                "upload-project.php",
                {

                    method: "POST",

                    body: formData

                }
            );

        const result =
            await response.json();

        if (result.success) {

            closeProjectModal();

            await loadProjects();

        }

        else {

            alert(
                result.message
            );

        }

    }

    catch (error) {

        console.error(error);

    }

}

/* =====================================================
   DELETE
===================================================== */

async function deleteProject() {

    if (!editingProject) {
        return;
    }

    const confirmDelete =
        confirm(
            "Ar tikrai ištrinti projektą?"
        );

    if (!confirmDelete) {
        return;
    }

    try {

        await fetch(
            "delete-project.php",
            {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    category:
                        editingProject.category,

                    folder:
                        editingProject.folder

                })

            }
        );

        closeProjectModal();

        await loadProjects();

    }

    catch (error) {

        console.error(error);

    }

}

/* =====================================================
   CLOSE
===================================================== */

function closeProjectModal() {

    modal.classList.remove(
        "active"
    );

}

/* =====================================================
   LIGHTBOX
===================================================== */

function openLightbox(src) {

    const lightbox =
        document.getElementById(
            "imageLightbox"
        );

    const image =
        document.getElementById(
            "lightboxImage"
        );

    image.src = src;

    lightbox.classList.add(
        "active"
    );

}