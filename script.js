const languageBtn = document.getElementById("language-btn");
let currentLanguage = "en";

languageBtn.addEventListener("click", function() {
    const elements = document.querySelectorAll("[data-en]");

    if (currentLanguage === "en") {
        currentLanguage = "fr";
        languageBtn.textContent = "EN";
    } else {
        currentLanguage = "en";
        languageBtn.textContent = "FR";
    }

    elements.forEach(function(element) {
        element.textContent = element.getAttribute("data-" + currentLanguage);
    });

    document.documentElement.lang = currentLanguage;
});
const GITHUB_USERNAME = "saad-0081";

const projectsContainer = document.getElementById("projects-container");
const projectsLoading = document.getElementById("projects-loading");
const projectsError = document.getElementById("projects-error");
const projectsRetry = document.getElementById("projects-retry");

async function getProjects() {
    projectsLoading.hidden = false;
    projectsError.hidden = true;
    projectsRetry.hidden = true;

    try {
        const response = await fetch(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
        );

        if (!response.ok) {
            throw new Error(response.status);
        }

        const repos = await response.json();

        const projects = repos
            .filter(function(repo) {
                return !repo.fork;
            })
            .sort(function(a, b) {
                return new Date(b.updated_at) - new Date(a.updated_at);
            });

        displayProjects(projects);

    } catch (error) {
        projectsContainer.replaceChildren();
        projectsError.hidden = false;
        projectsRetry.hidden = false;

        if (error.message === "403") {
            projectsError.textContent = "GitHub API rate limit exceeded. Try again later.";
        } else {
            projectsError.textContent = "Unable to load GitHub projects.";
        }

    } finally {
        projectsLoading.hidden = true;
    }
}

function displayProjects(projects) {
    projectsContainer.replaceChildren();

    if (projects.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No projects found.";
        message.className = "text-gray-400";
        projectsContainer.appendChild(message);
        return;
    }

    projects.forEach(function(repo) {
        const card = document.createElement("article");
        card.className = "project-card";

        const title = document.createElement("h3");
        title.className = "text-2xl font-bold mb-4";
        title.textContent = repo.name;

        const description = document.createElement("p");
        description.className = "text-gray-400 leading-7 mb-6";
        description.textContent = repo.description || "No description available.";

        const language = document.createElement("p");
        language.className = "text-sm text-purple-400 mb-4";
        language.textContent = repo.language || "Not specified";

        const stats = document.createElement("p");
        stats.className = "text-sm text-gray-500 mb-6";
        stats.textContent = "★ " + repo.stargazers_count + "   Forks: " + repo.forks_count;

        const link = document.createElement("a");
        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "text-purple-400 hover:text-purple-300";
        link.textContent = "View on GitHub ↗";

        card.append(title, description, language, stats, link);
        projectsContainer.appendChild(card);
    });
}

projectsRetry.addEventListener("click", getProjects);

getProjects();