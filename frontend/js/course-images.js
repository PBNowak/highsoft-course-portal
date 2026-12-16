// Builds the course image for a card or the course page.
// Both a light and a dark version are added, and CSS shows
// the one that matches the current theme (see style.css).
function createCourseImage(courseId) {
    const wrapper = document.createElement("div");
    wrapper.className = "course-image";

    ["light", "dark"].forEach(theme => {
        const img = document.createElement("img");
        img.src = `images/courses/course-${courseId}-${theme}.png`;
        img.alt = "";            // decorative: the course title is shown next to it
        img.loading = "lazy";    // only loaded when the image is about to be shown
        img.className = `img-${theme}`;
        wrapper.appendChild(img);
    });

    return wrapper;
}
