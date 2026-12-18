// Demo login: the profile belongs to Kari, so a logged out user
// is sent to the home page instead (see js/student-nav.js)
if (localStorage.getItem("demoLoggedOut") === "true") {
    window.location.replace("index.html");
}

document.addEventListener("DOMContentLoaded", async () => {
    const studentId = 1; // Demo student: Kari

    try {
        const response = await fetch("/api/students");

        if (!response.ok) {
            throw new Error("Could not load students");
        }

        const students = await response.json();
        const student = students.find((item) => Number(item.id) === studentId);

        if (!student) {
            throw new Error("Student not found");
        }

        document.getElementById("profile-name").textContent = student.name;

        document.querySelector(".profile-avatar").textContent = student.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join("");
        const consentResponse = await fetch(
            `/api/students/${studentId}/consent`,
        );

        if (!consentResponse.ok) {
            throw new Error("Could not load consent status");
        }

        const consent = await consentResponse.json();

        // Link shown when saving is off, so the student knows how to turn it on again
        const giveConsentHint =
            '<br>To turn it on, <a href="courses.html">start a course</a> and tick the consent box.';

        document.getElementById("profile-consent").innerHTML =
            consent.consent_given
                ? "✓ Progress saving enabled"
                : "Progress saving disabled." + giveConsentHint;

        // Just withdrew consent: show the confirmation once, then forget it
        if (sessionStorage.getItem("consentWithdrawn")) {
            document.getElementById("profile-consent").innerHTML =
                "Consent withdrawn. Your saved progress and notes have been deleted." +
                giveConsentHint;
            sessionStorage.removeItem("consentWithdrawn");
        }
        const withdrawButton = document.getElementById(
            "profile-withdraw-consent",
        );

        const coursesResponse = await fetch(
            `/api/students/${studentId}/courses`,
        );

        if (!coursesResponse.ok) {
            throw new Error("Could not load course progress");
        }

        const courseData = await coursesResponse.json();
        const startedCourses = courseData.courses;

        // Load the student's notes, so we can show them under each course
        const notesResponse = await fetch(`/api/students/${studentId}/notes`);
        const allNotes = notesResponse.ok ? await notesResponse.json() : [];

        const allCoursesResponse = await fetch("/api/courses");

        if (!allCoursesResponse.ok) {
            throw new Error("Could not load recommended courses");
        }

        const allCourses = await allCoursesResponse.json();

        const startedCourseIds = new Set(
            startedCourses.map((course) => Number(course.course_id)),
        );

        const recommendedCourses = allCourses
            .filter((course) => !startedCourseIds.has(Number(course.id)))
            .slice(0, 3);

        const recommendedContainer = document.getElementById(
            "profile-recommended-courses",
        );

        recommendedCourses.forEach((course) => {
            const card = document.createElement("article");
            card.className = "course-card";

            const imagePlaceholder = createCourseImage(course.id);

            const title = document.createElement("h3");
            title.textContent = course.title;

            const level = document.createElement("p");
            level.className = `profile-course-level ${course.level.toLowerCase()}`;
            level.textContent = course.level;

            const duration = document.createElement("span");
            duration.className = "profile-course-duration";
            duration.textContent = `~ ${course.duration}`;

            const description = document.createElement("p");
            description.textContent = course.description;
            description.className = "course-description";

            const link = document.createElement("a");
            link.href = `course-detail.html?course_id=${course.id}`;
            link.textContent = "View course";
            link.className = "course-button";

            const meta = document.createElement("div");
            meta.className = "course-meta";

            level.className = `course-level level-${course.level.toLowerCase()}`;
            duration.className = "course-duration";

            meta.append(level, duration);

            card.append(imagePlaceholder, meta, title, description, link);
            recommendedContainer.appendChild(card);
        });

        const completedCourses = startedCourses.filter(
            (course) => course.progress_percent === 100,
        );

        const completedCoursesContainer = document.getElementById(
            "profile-completed-courses",
        );

        if (completedCourses.length === 0) {
            completedCoursesContainer.textContent = "No completed courses yet.";
        } else {
            completedCourses.forEach((course) => {
                const card = document.createElement("article");
                card.className = "profile-course-card";

                const title = document.createElement("h3");
                title.textContent = course.title;

                const status = document.createElement("p");
                status.textContent = `✓ Completed · ${course.completed_lessons}/${course.total_lessons} lessons`;

                const link = document.createElement("a");
                link.href = `course-detail.html?course_id=${course.course_id}`;
                link.textContent = "View course";

                card.append(
                    title,
                    status,
                    link,
                    createNotesDropdown(course, allNotes),
                );
                completedCoursesContainer.appendChild(card);
            });
        }

        const activeCourses = startedCourses.filter(
            (course) => course.progress_percent < 100,
        );

        const activeCoursesContainer = document.getElementById(
            "profile-active-courses",
        );

        if (activeCourses.length === 0) {
            activeCoursesContainer.innerHTML =
                "<p>No courses in progress yet.</p>";
        } else {
            activeCourses.forEach((course) => {
                const card = document.createElement("article");
                card.className = "profile-course-card";

                const title = document.createElement("h3");
                title.textContent = course.title;

                const progress = document.createElement("p");
                progress.textContent = `${course.completed_lessons}/${course.total_lessons} lessons completed`;

                const progressBar = document.createElement("progress");
                progressBar.max = 100;
                progressBar.value = course.progress_percent;
                progressBar.setAttribute(
                    "aria-label",
                    `${course.title} progress`,
                );

                const link = document.createElement("a");
                link.href = `course-detail.html?course_id=${course.course_id}`;
                link.textContent = "Continue course";

                card.append(
                    title,
                    progress,
                    progressBar,
                    link,
                    createNotesDropdown(course, allNotes),
                );
                activeCoursesContainer.appendChild(card);
            });
        }

        const overallProgress =
            startedCourses.length > 0
                ? Math.round(
                      startedCourses.reduce(
                          (total, course) => total + course.progress_percent,
                          0,
                      ) / startedCourses.length,
                  )
                : 0;

        document.getElementById("profile-overall-progress").textContent =
            `${overallProgress}%`;

        document.getElementById("profile-progress-circle").style.background =
            `conic-gradient(
        var(--brand) 0% ${overallProgress}%,
        var(--surface-band) ${overallProgress}% 100%
    )`;

        // Draw the progress chart using the current theme colours
        function renderProgressChart() {
            // Highcharts failed to load (for example blocked by the browser): skip the chart
            if (typeof Highcharts === "undefined") return;

            const themeColors = getComputedStyle(document.documentElement);

            Highcharts.chart("profile-progress-chart", {
                chart: {
                    type: "column",
                    backgroundColor: "transparent",
                    height: 250,
                },

                title: {
                    text: null,
                },

                credits: {
                    enabled: false,
                },

                legend: {
                    enabled: false,
                },

                xAxis: {
                    categories: startedCourses.map((course) => course.title),
                    lineColor: themeColors
                        .getPropertyValue("--border-strong")
                        .trim(),
                    labels: {
                        style: {
                            fontSize: "12px",
                            color: themeColors.getPropertyValue("--ink").trim(),
                        },
                    },
                },

                yAxis: {
                    min: 0,
                    max: 100,
                    gridLineColor: themeColors
                        .getPropertyValue("--border")
                        .trim(),
                    title: {
                        text: null,
                    },
                    labels: {
                        format: "{value}%",
                        style: {
                            color: themeColors
                                .getPropertyValue("--muted")
                                .trim(),
                        },
                    },
                },

                tooltip: {
                    pointFormat: "<b>{point.y}% completed</b>",
                    backgroundColor: themeColors
                        .getPropertyValue("--surface-card")
                        .trim(),
                    style: {
                        color: themeColors.getPropertyValue("--ink").trim(),
                    },
                },

                plotOptions: {
                    column: {
                        borderRadius: 6,
                        maxPointWidth: 65,
                    },
                },

                series: [
                    {
                        name: "Progress",
                        color: themeColors.getPropertyValue("--brand").trim(),
                        data: startedCourses.map(
                            (course) => course.progress_percent,
                        ),
                    },
                ],
            });
        }

        // Display the chart when the page loads
        renderProgressChart();

        // Redraw the chart when the theme changes
        document.addEventListener("themeChanged", renderProgressChart);
        // Show the withdraw button only when the student has given consent
        withdrawButton.hidden = !consent.consent_given;
        // Withdraw consent: our own dialog instead of the browser's confirm()
        const withdrawDialog = document.getElementById("withdraw-dialog");
        const withdrawCancel = document.getElementById("withdraw-cancel");
        const withdrawConfirm = document.getElementById("withdraw-confirm");
        const withdrawError = document.getElementById("withdraw-error");

        // Open the dialog
        withdrawButton.addEventListener("click", () => {
            withdrawError.textContent = "";
            withdrawDialog.showModal();
        });

        // Close it without doing anything
        withdrawCancel.addEventListener("click", () => {
            withdrawDialog.close();
        });

        // Withdraw consent and delete the data
        withdrawConfirm.addEventListener("click", async () => {
            withdrawConfirm.disabled = true;

            try {
                const response = await fetch(
                    `/api/students/${studentId}/consent`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ consent_given: false }),
                    },
                );

                if (!response.ok) {
                    throw new Error("Could not withdraw consent");
                }

                // Remember the message, so it can be shown again after the reload
                sessionStorage.setItem("consentWithdrawn", "true");
                window.location.reload();
            } catch (error) {
                console.error("Consent withdrawal failed:", error);
                withdrawError.textContent =
                    "Something went wrong. Please try again.";
            } finally {
                withdrawConfirm.disabled = false;
            }
        });
    } catch (error) {
        console.error("Error loading student profile:", error);
    }
});

// Creates a "My notes" dropdown for one course card
function createNotesDropdown(course, allNotes) {
    // Only the notes that belong to this course
    const courseNotes = allNotes.filter(
        (note) => note.course_id === course.course_id,
    );

    // <details> is a built-in HTML dropdown: click the summary to open it
    const dropdown = document.createElement("details");
    dropdown.className = "profile-notes";

    const summary = document.createElement("summary");
    summary.textContent = `My notes (${courseNotes.length})`;
    dropdown.appendChild(summary);

    if (courseNotes.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No notes for this course yet.";
        dropdown.appendChild(empty);
        return dropdown;
    }

    courseNotes.forEach((note) => {
        const item = document.createElement("div");
        item.className = "profile-note";

        const lessonTitle = document.createElement("h4");
        lessonTitle.textContent = note.lesson_title;

        const text = document.createElement("p");
        text.textContent = note.note;

        const link = document.createElement("a");
        link.href = `lesson.html?course_id=${note.course_id}&lesson_id=${note.lesson_id}`;
        link.textContent = "Open lesson";

        item.append(lessonTitle, text, link);
        dropdown.appendChild(item);
    });

    return dropdown;
}
