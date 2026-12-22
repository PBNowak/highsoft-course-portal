// AI-assisted (Claude): lesson content rendering (code boxes, chart and
// practice from the database), the Finish course logic and the
// "already completed" warning, December 2026.
// Demo login: "Log out" in the menu only saves demoLoggedOut in localStorage
// (js/student-nav.js). The backend always uses Kari, so we check it here
// and don't save anything when the demo user is logged out.
function isLoggedOut() {
    return localStorage.getItem("demoLoggedOut") === "true";
}

const loggedOutMessage =
    "⚠️ You are logged out. Log in from the menu at the top to save your progress and notes.";

// Message with a link to the course page, where you can turn on progress saving.
// Used when the student hasn't given consent (lesson completion and notes).
function showConsentMessage(element, textBefore, textAfter) {
    const courseId = new URLSearchParams(window.location.search).get(
        "course_id",
    );

    const link = document.createElement("a");
    link.href = `course-detail.html?course_id=${courseId}`;
    link.textContent = "course page";

    element.textContent = textBefore;
    element.append(link, textAfter);
}

document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);

    const courseId = params.get("course_id");
    const lessonId = params.get("lesson_id");
    const backToCourseLink = document.querySelector(
        ".lesson-header .back-link",
    );

    if (backToCourseLink && courseId) {
        backToCourseLink.href = `course-detail.html?course_id=${courseId}`;
    }
    const studentId = 1; // Kari, our demo student
    let completedLessonIds = [];

    const consentCheckbox = document.getElementById(
        "progress-consent-checkbox",
    );
    const saveConsentButton = document.getElementById("save-consent");
    const consentMessage = document.getElementById("consent-message");
    const completeLessonButton = document.getElementById("complete-lesson");
    const completionMessage = document.getElementById("completion-message");

    completeLessonButton.addEventListener("click", async () => {
        completionMessage.classList.remove("message-warning");

        // Logged out: nothing is saved, show a yellow warning
        if (isLoggedOut()) {
            completionMessage.textContent = loggedOutMessage;
            completionMessage.classList.add("message-warning");
            return;
        }

        // Already completed: show a warning instead of saving it again
        if (completedLessonIds.includes(Number(lessonId))) {
            completionMessage.textContent =
                "⚠️ You have already completed this lesson!";
            return;
        }

        completeLessonButton.disabled = true;

        try {
            const response = await fetch(
                `/api/students/${studentId}/lessons/${lessonId}/complete`,
                {
                    method: "POST",
                },
            );

            if (response.status === 403) {
                showConsentMessage(
                    completionMessage,
                    'Your progress isn\'t being saved. Tick "Save my progress" on the ',
                    " if you want to keep track.",
                );
                return;
            }

            if (!response.ok) {
                throw new Error("Could not save lesson completion");
            }

            completionMessage.textContent =
                "Lesson completed! Your progress has been saved.";
            completedLessonIds.push(Number(lessonId));
            const progressResponse = await fetch(
                `/api/students/${studentId}/progress`,
            );

            if (!progressResponse.ok) {
                throw new Error("Could not refresh progress");
            }

            const updatedProgress = await progressResponse.json();

            const updatedCompletedIds = updatedProgress.completed_lessons.map(
                (item) => Number(item.lesson_id),
            );

            const courseLessons = await fetch(
                `/api/courses/${courseId}/lessons`,
            ).then((response) => {
                if (!response.ok) {
                    throw new Error("Could not refresh course lessons");
                }
                return response.json();
            });

            const completedCount = courseLessons.filter((item) =>
                updatedCompletedIds.includes(Number(item.id)),
            ).length;

            const updatedPercent =
                courseLessons.length > 0
                    ? Math.round((completedCount / courseLessons.length) * 100)
                    : 0;

            document.getElementById("lesson-progress").value = updatedPercent;

            document
                .getElementById("lesson-progress")
                .setAttribute(
                    "aria-label",
                    `Course progress: ${updatedPercent}%`,
                );

            document.getElementById("progress-percentage").textContent =
                `${updatedPercent}%`;
            // All lessons are done: tell the learner how to finish the course
            if (
                courseLessons.length > 0 &&
                completedCount === courseLessons.length
            ) {
                const lastLessonId = Number(
                    courseLessons[courseLessons.length - 1].id,
                );

                if (Number(lessonId) === lastLessonId) {
                    completionMessage.textContent =
                        "All lessons completed! Click Finish course to finish.";
                } else {
                    completionMessage.textContent =
                        "All lessons completed! Go to the last lesson and click Finish course.";
                }
            }
        } catch (error) {
            console.error("Completion error:", error);
            completionMessage.textContent = "Unable to save lesson completion.";
        } finally {
            completeLessonButton.disabled = false;
        }
    });
    saveConsentButton.addEventListener("click", async () => {
        saveConsentButton.disabled = true;

        try {
            const response = await fetch(`/api/students/${studentId}/consent`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    consent_given: consentCheckbox.checked,
                }),
            });

            if (!response.ok) {
                throw new Error("Could not save consent");
            }

            consentMessage.textContent = consentCheckbox.checked
                ? "Your preference has been saved. Progress tracking is enabled."
                : "Your preference has been saved. Progress tracking is disabled.";
        } catch (error) {
            console.error("Consent saving error:", error);
            consentMessage.textContent = "Unable to save your preference.";
        } finally {
            saveConsentButton.disabled = false;
        }
    });
    try {
        const consentResponse = await fetch(
            `/api/students/${studentId}/consent`,
        );

        if (!consentResponse.ok) {
            throw new Error("Could not load consent preference");
        }

        const consentData = await consentResponse.json();

        consentCheckbox.checked = consentData.consent_given;

        console.log("Saved consent:", consentData);
    } catch (error) {
        console.error("Consent error:", error);
        consentMessage.textContent =
            "Unable to load your saved consent preference.";
    }

    if (!courseId || !lessonId) {
        document.getElementById("lesson-title").textContent =
            "Lesson not found";
        return;
    }

    try {
        const response = await fetch(`/api/courses/${courseId}/lessons`);

        if (!response.ok) {
            throw new Error("Failed to load lessons");
        }

        const lessons = await response.json();

        console.log("Lessons from database:", lessons);
        try {
            const progressResponse = await fetch(
                `/api/students/${studentId}/progress`,
            );

            if (!progressResponse.ok) {
                throw new Error("Could not load progress");
            }

            const progressData = await progressResponse.json();

            console.log("Saved lesson progress:", progressData);
            completedLessonIds = progressData.completed_lessons.map((item) =>
                Number(item.lesson_id),
            );
            // Logged out: show no progress, even though the backend always uses Kari
            if (isLoggedOut()) {
                completedLessonIds = [];
            }
            const lessonProgressBar =
                document.getElementById("lesson-progress");

            const courseLessonIds = lessons.map((item) => Number(item.id));

            const completedInCourse = courseLessonIds.filter((id) =>
                completedLessonIds.includes(id),
            ).length;

            const progressPercent =
                lessons.length > 0
                    ? Math.round((completedInCourse / lessons.length) * 100)
                    : 0;

            lessonProgressBar.value = progressPercent;
            document.getElementById("progress-percentage").textContent =
                `${progressPercent}%`;

            lessonProgressBar.setAttribute(
                "aria-label",
                `Course progress: ${progressPercent}%`,
            );

            console.log("Course progress:", progressPercent + "%");

            if (completedLessonIds.includes(Number(lessonId))) {
                completionMessage.textContent =
                    "You have already completed this lesson!";
            }
        } catch (error) {
            console.error("Progress loading error:", error);
        }
        const lesson = lessons.find((item) => item.id === Number(lessonId));

        if (!lesson) {
            document.getElementById("lesson-title").textContent =
                "Lesson not found";
            return;
        }

        document.getElementById("lesson-title").textContent = lesson.title;
        // Build the lesson text line by line. Lines starting with "CODE: " become
        // a code box. append() and textContent insert plain text, never HTML,
        // so lesson content can not run as code (XSS).
        const lessonText = document.getElementById("lesson-text");
        lessonText.replaceChildren();

        for (const line of lesson.content.split("\n")) {
            if (line.startsWith("CODE: ")) {
                const code = document.createElement("code");
                code.className = "lesson-code";
                code.textContent = line.slice(6);
                lessonText.append(code);
            } else {
                lessonText.append(line + "\n");
            }
        }

        // The chart and practice for this lesson come from the database (JSON text)
        if (lesson.chart_config) {
            currentChartConfig = JSON.parse(lesson.chart_config);
        } else {
            currentChartConfig = null;
        }

        renderLessonChart();
        renderPractice(lesson);

        const currentLessonIndex = lessons.findIndex(
            (item) => item.id === Number(lessonId),
        );

        document.getElementById("lesson-number").textContent =
            `Lesson ${currentLessonIndex + 1} of ${lessons.length}`;
        const nextButton = document.getElementById("next-lesson");

        if (currentLessonIndex < lessons.length - 1) {
            nextButton.disabled = false;

            nextButton.addEventListener("click", () => {
                const nextLesson = lessons[currentLessonIndex + 1];

                window.location.href = `lesson.html?course_id=${courseId}&lesson_id=${nextLesson.id}`;
            });
        } else {
            // Last lesson: "Next" becomes "Finish course"
            nextButton.textContent = "Finish course";
            nextButton.disabled = false;

            nextButton.addEventListener("click", async () => {
                // Fetch fresh progress, in case lessons were completed on this page
                const response = await fetch(
                    `/api/students/${studentId}/progress`,
                );
                const progress = await response.json();
                const doneIds = isLoggedOut()
                    ? []
                    : progress.completed_lessons.map((item) =>
                          Number(item.lesson_id),
                      );

                // Collect the numbers of the lessons that are not completed yet
                const missing = [];
                lessons.forEach((item, index) => {
                    if (!doneIds.includes(Number(item.id))) {
                        missing.push(index + 1);
                    }
                });

                if (missing.length === 0) {
                    window.location.href = `course-completed.html?course_id=${courseId}`;
                } else {
                    document.getElementById("finish-message").textContent =
                        `To finish the course, mark all lessons as completed. Still missing: lesson ${missing.join(", ")}.`;
                }
            });
        }

        const previousButton = document.getElementById("previous-lesson");

        if (currentLessonIndex > 0) {
            previousButton.disabled = false;

            previousButton.addEventListener("click", () => {
                const previousLesson = lessons[currentLessonIndex - 1];

                window.location.href = `lesson.html?course_id=${courseId}&lesson_id=${previousLesson.id}`;
            });
        } else {
            // First lesson: there is no previous lesson, so go back to the course page instead
            previousButton.disabled = false;
            previousButton.textContent = "← Back to course";

            previousButton.addEventListener("click", () => {
                window.location.href = `course-detail.html?course_id=${courseId}`;
            });
        }
        const lessonNavigation = document.getElementById("lesson-navigation");

        console.log("Completed IDs for sidebar:", completedLessonIds);
        lessons.forEach((item, index) => {
            const listItem = document.createElement("li");
            const link = document.createElement("a");

            link.href = `lesson.html?course_id=${courseId}&lesson_id=${item.id}`;
            link.textContent = `${index + 1} · ${item.title}`;
            if (completedLessonIds.includes(Number(item.id))) {
                link.textContent += " ✓";
                link.classList.add("completed");
            }

            if (item.id === Number(lessonId)) {
                link.setAttribute("aria-current", "page");
                link.classList.add("active");
            }

            listItem.appendChild(link);
            lessonNavigation.appendChild(listItem);
        });
    } catch (error) {
        console.error("Error loading lessons:", error);

        document.getElementById("lesson-title").textContent =
            "Unable to load lesson";
    }
});
// Interactive chart example
let currentChartConfig = null;

function renderLessonChart() {
    const exampleSection = document.querySelector(".lesson-example");

    // Lessons without their own chart hide the chart section.
    // Also hide it if Highcharts failed to load (for example blocked by the browser),
    // so the rest of the lesson still works
    if (!currentChartConfig || typeof Highcharts === "undefined") {
        exampleSection.hidden = true;
        return;
    }

    exampleSection.hidden = false;
    const themeColors = getComputedStyle(document.documentElement);

    // merge(): our theme colours first, then the lesson's own chart on top
    Highcharts.chart(
        "chart-example",
        Highcharts.merge(
            {
                chart: {
                    type: "column",
                    backgroundColor: "transparent",
                    style: {
                        fontFamily: "IBM Plex Sans, sans-serif",
                    },
                },

                title: {
                    text: "Monthly Website Visitors",
                    style: {
                        color: themeColors.getPropertyValue("--ink").trim(),
                    },
                },

                xAxis: {
                    categories: ["January", "February", "March", "April"],
                    lineColor: themeColors
                        .getPropertyValue("--border-strong")
                        .trim(),
                    labels: {
                        style: {
                            color: themeColors.getPropertyValue("--ink").trim(),
                        },
                    },
                },

                yAxis: {
                    title: {
                        text: "Number of visitors",
                        style: {
                            color: themeColors
                                .getPropertyValue("--muted")
                                .trim(),
                        },
                    },
                    labels: {
                        style: {
                            color: themeColors
                                .getPropertyValue("--muted")
                                .trim(),
                        },
                    },
                    gridLineColor: themeColors
                        .getPropertyValue("--border")
                        .trim(),
                },

                legend: {
                    itemStyle: {
                        color: themeColors.getPropertyValue("--ink").trim(),
                    },
                    itemHoverStyle: {
                        color: themeColors.getPropertyValue("--brand").trim(),
                    },
                },

                tooltip: {
                    backgroundColor: themeColors
                        .getPropertyValue("--surface-card")
                        .trim(),
                    style: {
                        color: themeColors.getPropertyValue("--ink").trim(),
                    },
                },

                series: [
                    {
                        name: "Visitors",
                        color: themeColors.getPropertyValue("--brand").trim(),
                        data: [120, 180, 150, 230],
                    },
                ],

                credits: {
                    enabled: false,
                },
            },
            currentChartConfig,
        ),
    );
}

// Redraw the chart when the theme changes
document.addEventListener("themeChanged", renderLessonChart);

// Build the practice task from the lesson data
let correctAnswer = null;

function renderPractice(lesson) {
    const question = document.getElementById("practice-question");
    const optionsContainer = document.getElementById("practice-options");
    const checkButton = document.getElementById("check-practice-answer");

    if (!lesson.practice_question) {
        question.textContent = "There is no practice task for this lesson.";
        checkButton.hidden = true;
        return;
    }

    correctAnswer = lesson.practice_answer;
    question.textContent = lesson.practice_question;
    optionsContainer.replaceChildren();

    // One radio button per answer option
    for (const option of JSON.parse(lesson.practice_options)) {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "practice-answer";
        input.value = option;
        label.append(input, " " + option);
        optionsContainer.append(label);
    }
}

// Check the student's practice answer
const checkPracticeButton = document.getElementById("check-practice-answer");

if (checkPracticeButton) {
    checkPracticeButton.addEventListener("click", () => {
        const selectedAnswer = document.querySelector(
            'input[name="practice-answer"]:checked',
        );

        const feedback = document.getElementById("practice-feedback");

        if (!selectedAnswer) {
            feedback.textContent = "Please select an answer first.";
        } else if (selectedAnswer.value === correctAnswer) {
            feedback.textContent = "Correct! 🎉";
        } else {
            feedback.textContent =
                "Not quite. Read the lesson again and try once more.";
        }
    });
}
// Switch between Practice and Notes
const practiceTab = document.getElementById("practice-tab");
const notesTab = document.getElementById("notes-tab");

const practicePanel = document.querySelector(".lesson-practice");
const notesPanel = document.getElementById("notes-panel");

practiceTab.addEventListener("click", () => {
    practicePanel.hidden = false;
    notesPanel.hidden = true;

    practiceTab.classList.add("active");
    notesTab.classList.remove("active");
});

notesTab.addEventListener("click", () => {
    practicePanel.hidden = true;
    notesPanel.hidden = false;

    notesTab.classList.add("active");
    practiceTab.classList.remove("active");
});

// Lesson notes: load and save the student's notes for this lesson
document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const lessonId = Number(params.get("lesson_id"));
    const studentId = 1; // Kari, our demo student

    const notesInput = document.getElementById("lesson-notes-input");
    const saveNotesButton = document.getElementById("save-notes");
    const notesMessage = document.getElementById("notes-message");

    if (!lessonId || !notesInput || !saveNotesButton) {
        return;
    }

    // 1. Load the saved note for this lesson (if there is one).
    //    Logged out: don't show Kari's note
    if (!isLoggedOut()) {
        try {
            const response = await fetch(`/api/students/${studentId}/notes`);

            if (!response.ok) {
                throw new Error("Could not load notes");
            }

            const notes = await response.json();
            const savedNote = notes.find((note) => note.lesson_id === lessonId);

            if (savedNote) {
                notesInput.value = savedNote.note;
            }
        } catch (error) {
            console.error("Notes loading error:", error);
            notesMessage.textContent = "Unable to load your notes.";
        }
    }

    // 2. Save the note when the button is clicked
    saveNotesButton.addEventListener("click", async () => {
        notesMessage.classList.remove("message-warning");

        // Logged out: nothing is saved, show a yellow warning
        if (isLoggedOut()) {
            notesMessage.textContent = loggedOutMessage;
            notesMessage.classList.add("message-warning");
            return;
        }

        saveNotesButton.disabled = true;
        notesMessage.classList.remove("notes-saved");
        notesMessage.textContent = "Saving...";

        try {
            const response = await fetch(
                `/api/students/${studentId}/lessons/${lessonId}/note`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ note: notesInput.value }),
                },
            );

            // 403 = the student has not given consent
            if (response.status === 403) {
                showConsentMessage(
                    notesMessage,
                    "Turn on progress saving on the ",
                    " to save your notes.",
                );
                return;
            }

            if (!response.ok) {
                throw new Error("Could not save note");
            }

            // Green confirmation, so it's easy to see that it worked
            notesMessage.textContent = "✓ Notes saved";
            notesMessage.classList.add("notes-saved");
        } catch (error) {
            console.error("Notes saving error:", error);
            notesMessage.textContent =
                "Unable to save your notes. Please try again.";
        } finally {
            saveNotesButton.disabled = false;
        }
    });
});

// Lesson list: closed from the start on mobile, so the lesson comes first.
// On desktop it always stays open (also if someone presses Enter on the title).
document.addEventListener("DOMContentLoaded", () => {
    const lessonList = document.getElementById("lesson-list-toggle");
    if (!lessonList) return;

    const isMobile = () => window.matchMedia("(max-width: 768px)").matches;

    if (isMobile()) {
        lessonList.open = false;
    }

    lessonList.addEventListener("toggle", () => {
        if (!isMobile() && !lessonList.open) {
            lessonList.open = true;
        }
    });
});
