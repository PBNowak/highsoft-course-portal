// Get the course ID from the page URL
const urlParams = new URLSearchParams(window.location.search);
const courseId = urlParams.get("course_id");
const studentId = 1; // Kari, our demo student

console.log("Selected course ID:", courseId);

// Fetch the selected course from the Flask API
async function loadCourseDetails() {
    try {
        const response = await fetch(`/api/courses/${courseId}`);

        if (!response.ok) {
            throw new Error("Course not found");
        }

        const course = await response.json();

        console.log("Course loaded:", course);
        // Display the course information on the page
        document.getElementById("course-title").textContent = course.title;
        document.getElementById("course-summary").textContent =
            course.description;
        document.getElementById("course-level").textContent = course.level;
        document.getElementById("course-duration").textContent =
            `Duration: ${course.duration}`;
        document.getElementById("course-about-text").textContent =
            course.description;
        document
            .getElementById("course-detail-image")
            .appendChild(createCourseImage(courseId));
    } catch (error) {
        console.error("Could not load course:", error);
    }
}

loadCourseDetails();
async function loadCourseLessons() {
    try {
        const response = await fetch(`/api/courses/${courseId}/lessons`);

        if (!response.ok) {
            throw new Error("Could not load lessons");
        }

        const lessons = await response.json();

        console.log("Lessons loaded:", lessons);
        document.getElementById("course-lesson-count").textContent =
            `${lessons.length} lessons`;
        const lessonsStatus = document.getElementById("lessons-status");

        if (lessons.length > 0) {
            lessonsStatus.hidden = true;
        }
        const startCourseButton = document.getElementById("start-course-btn");
        const consentCheckbox = document.getElementById("course-consent");
        const consentMessage = document.getElementById(
            "course-consent-message",
        );

        // Consent is optional: the course can always be started.
        // Ticking the box gives consent. Withdrawing consent and deleting data
        // only happens on the profile page, so nothing is deleted by accident here.
        function showConsentGiven() {
            consentCheckbox.checked = true;
            consentCheckbox.disabled = true;
            consentMessage.innerHTML =
                'Your progress is being saved. To stop saving or delete your data, go to <a href="profile.html">your profile</a>.';
        }

        // Demo login: when logged out (js/student-nav.js) nothing can be saved,
        // so Kari's preference isn't loaded (the click is handled below)
        const loggedOut = localStorage.getItem("demoLoggedOut") === "true";

        if (!loggedOut) {
            // Load Kari's saved consent preference
            try {
                const response = await fetch(
                    `/api/students/${studentId}/consent`,
                );

                if (!response.ok) {
                    throw new Error("Could not load consent");
                }

                const data = await response.json();

                if (data.consent_given) {
                    showConsentGiven();
                }
            } catch (error) {
                console.error("Consent loading error:", error);
                consentMessage.textContent =
                    "Unable to load your saved preference.";
            }
        }

        // Only giving consent happens here, never withdrawing it
        consentCheckbox.addEventListener("change", async () => {
            consentMessage.classList.remove("message-warning");

            // Logged out: untick the box again and show a yellow warning
            if (loggedOut) {
                consentCheckbox.checked = false;
                consentMessage.textContent =
                    "⚠️ Please log in to save your progress. Use the menu at the top.";
                consentMessage.classList.add("message-warning");
                return;
            }

            if (!consentCheckbox.checked) {
                return;
            }

            consentMessage.textContent = "Saving your preference...";

            try {
                const response = await fetch(
                    `/api/students/${studentId}/consent`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ consent_given: true }),
                    },
                );

                if (!response.ok) {
                    throw new Error("Could not save consent");
                }

                showConsentGiven();
            } catch (error) {
                console.error("Consent error:", error);
                consentCheckbox.checked = false;
                consentMessage.textContent = "Unable to save your preference.";
            }
        });

        // The course can be started with or without consent
        if (lessons.length > 0) {
            startCourseButton.disabled = false;

            startCourseButton.addEventListener("click", () => {
                const firstLesson = lessons[0];

                window.location.href = `lesson.html?course_id=${courseId}&lesson_id=${firstLesson.id}`;
            });
        }

        const lessonList = document.getElementById("lesson-list");
        lessonList.innerHTML = "";

        lessons.forEach((lesson, index) => {
            const listItem = document.createElement("li");
            listItem.innerHTML = `
    <span>${index + 1}. ${lesson.title}</span>
    <span>${lesson.duration}</span>
`;
            lessonList.appendChild(listItem);
        });
    } catch (error) {
        console.error("Error loading lessons:", error);
    }
}
loadCourseLessons();
