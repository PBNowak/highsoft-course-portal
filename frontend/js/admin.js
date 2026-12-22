// AI-assisted (Claude): built with help from Claude, based on our Figma design and requirements. Tested, debugged and adjusted by Amanda.
// ============================================================
// ADMIN DASHBOARD
// Fetches data from the admin API once, then fills in
// the key numbers and the Top courses chart.
// ============================================================

// Saved here so the chart buttons can re-draw the chart
// without fetching the data again
let adminCourses = [];

// The course shown in the lesson view, or null when all courses are shown
let selectedCourse = null;

const courseHint =
    "Click a course to see what percentage of its students completed each lesson.";

// --- Load data ---
async function loadAdminData() {
    try {
        // Promise.all starts all three requests at the same time
        // and waits until all have answered.
        const [coursesResponse, studentsResponse, allCoursesResponse] =
            await Promise.all([
                fetch("/api/admin/courses"),
                fetch("/api/admin/students"),
                fetch("/api/courses"), // all courses, also the ones without lessons
            ]);

        // fetch does NOT fail on 404 or 500 by itself,
        // so we have to check .ok and throw an error ourselves.
        if (
            !coursesResponse.ok ||
            !studentsResponse.ok ||
            !allCoursesResponse.ok
        ) {
            throw new Error("Could not fetch admin data");
        }

        adminCourses = await coursesResponse.json();
        const students = await studentsResponse.json();
        const allCourses = await allCoursesResponse.json();

        showKeyNumbers(adminCourses, students, allCourses.length);
        showStudentsTable(students);
        showCoursesChart("started");
    } catch (error) {
        // Shows up in the browser under F12 → Console
        console.error("Could not load admin data:", error);
    }
}

// --- Key numbers ---
function showKeyNumbers(courses, students, totalCourses) {
    // The API only returns students who have given consent
    const studentCount = students.length;

    // filter() keeps the items where the check is true
    const activeCourses = courses.filter(
        (course) => course.students_started > 0,
    ).length;

    // Start at 0 to avoid dividing by zero when there are no students
    let avgCompletion = 0;

    if (studentCount > 0) {
        // reduce() adds up all values into one total, starting from 0
        const total = students.reduce(
            (sum, student) => sum + student.overall_progress,
            0,
        );
        avgCompletion = Math.round(total / studentCount);
    }

    document.getElementById("stat-students").textContent = studentCount;
    // e.g. "4 of 10": courses started out of all courses on the platform
    document.getElementById("stat-active-courses").textContent =
        `${activeCourses} of ${totalCourses}`;
    document.getElementById("stat-avg-completion").textContent =
        `${avgCompletion}%`;
}

// --- Students table ---
function showStudentsTable(students) {
    const tableBody = document.getElementById("students-table-body");
    tableBody.innerHTML = "";

    // Empty state: show a message instead of an empty table
    if (students.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5; // stretch the cell across all five columns
        cell.textContent = "No students have given consent yet.";
        row.appendChild(cell);
        tableBody.appendChild(row);
        return;
    }

    students.forEach((student) => {
        const row = document.createElement("tr");

        // We build cells with textContent instead of writing HTML with innerHTML.
        // textContent always treats data as plain text, so a name like
        // "<script>" can never run as code (protects against XSS).
        const nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        const coursesCell = document.createElement("td");
        coursesCell.textContent = student.courses_started;

        // Progress: a bar + the number as text.
        // The bar is only decoration (aria-hidden), the text is what screen readers read.
        const progressCell = document.createElement("td");

        const bar = document.createElement("div");
        bar.className = "progress-bar";
        bar.setAttribute("aria-hidden", "true");

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = `${student.overall_progress}%`; // e.g. width: 80%
        bar.appendChild(fill);

        const percent = document.createElement("span");
        percent.className = "progress-text";
        percent.textContent = `${student.overall_progress}%`;

        progressCell.append(bar, percent);

        const lastActiveCell = document.createElement("td");
        lastActiveCell.textContent = formatDate(student.last_active);

        // View button. data-student-id stores which student it belongs to,
        // so the next step (student details) knows who to show.
        const actionCell = document.createElement("td");
        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.className = "view-btn";
        viewButton.textContent = "View";
        viewButton.dataset.studentId = student.student_id;
        viewButton.dataset.studentName = student.name;
        // Screen readers hear "View Jonas" instead of only "View"
        viewButton.setAttribute("aria-label", `View ${student.name}`);
        actionCell.appendChild(viewButton);

        row.append(
            nameCell,
            coursesCell,
            progressCell,
            lastActiveCell,
            actionCell,
        );
        tableBody.appendChild(row);
    });
}

// AI-assisted (Claude): drafted the date formatting
// Turns "2026-10-21 18:00:00" into "21 Oct"
function formatDate(dateText) {
    // A student who has consented but not started has no date yet
    if (!dateText) {
        return "–";
    }

    // Some browsers can't read the space between date and time,
    // so we swap it for a "T" (the standard format: 2026-10-21T18:00:00)
    const date = new Date(dateText.replace(" ", "T"));

    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// --- Top courses chart ---
// mode is "started", "highest" or "lowest"
function showCoursesChart(mode) {
    // [...adminCourses] makes a copy, because sort() changes the list it sorts.
    // Without the copy, the original order would be lost.
    const sorted = [...adminCourses];

    // sort() compares two courses (a and b) at a time.
    // b - a = biggest first, a - b = smallest first.

    if (mode === "started") {
        sorted.sort((a, b) => b.students_started - a.students_started);
    } else if (mode === "highest") {
        sorted.sort((a, b) => b.avg_completion - a.avg_completion);
    } else {
        sorted.sort((a, b) => a.avg_completion - b.avg_completion);
    }

    // Most started shows a count, the other two show a percentage
    const isCount = mode === "started";

    // map() turns each course into one value: a list of titles and a list of numbers

    const titles = sorted.map((course) => course.title);
    const values = sorted.map((course) =>
        isCount ? course.students_started : course.avg_completion,
    );

    // Highcharts failed to load (for example blocked by the browser): skip the chart
    if (typeof Highcharts === "undefined") return;

    // AI-assisted (Claude): suggested getComputedStyle to read the CSS colours.
    // Highcharts can't read CSS variables, so we read the real colour values
    // from :root in style.css. Then the chart always matches the palette.
    const themeColors = getComputedStyle(document.documentElement);

    // AI-assisted (Claude): drafted the Highcharts settings
    // Highcharts.chart(id of the div, settings)
    Highcharts.chart("courses-chart", {
        chart: {
            type: "column",
            backgroundColor: "transparent",
            style: { fontFamily: "IBM Plex Sans, sans-serif" },
        },

        title: { text: null }, // the <h2> in the HTML is the title

        xAxis: {
            categories: titles,
            lineColor: themeColors.getPropertyValue("--border-strong").trim(),
            labels: {
                style: {
                    color: themeColors.getPropertyValue("--ink").trim(),
                },
            },
        },

        yAxis: {
            title: {
                text: isCount ? "Students started" : "Average completion (%)",
                style: {
                    color: themeColors.getPropertyValue("--muted").trim(),
                },
            },
            labels: {
                style: {
                    color: themeColors.getPropertyValue("--muted").trim(),
                },
            },
            gridLineColor: themeColors.getPropertyValue("--border").trim(),
            allowDecimals: false,
            max: isCount ? null : 100, // percentages always go up to 100
        },

        legend: { enabled: false }, // only one series, so no legend needed

        tooltip: {
            valueSuffix: isCount ? " students" : "%",
            backgroundColor: themeColors
                .getPropertyValue("--surface-card")
                .trim(),
            style: {
                color: themeColors.getPropertyValue("--ink").trim(),
            },
        },

        series: [
            {
                name: isCount ? "Students started" : "Average completion",
                data: values,
                color: themeColors.getPropertyValue("--brand").trim(),
                borderRadius: 4,
                cursor: "pointer",
                point: {
                    events: {
                        // "this" is the clicked column. sorted has the same order
                        // as the columns, so this.index finds the right course
                        click: function () {
                            showLessonChart(sorted[this.index].course_id);
                        },
                    },
                },
            },
        ],
    });
}

// --- Lesson chart (drop-off per lesson) ---
// AI-assisted (Claude): click a course to see completion per lesson,
// drawn in the same chart. Tested and adjusted by Amanda.
async function showLessonChart(courseId) {
    try {
        const response = await fetch(`/api/admin/courses/${courseId}/lessons`);

        if (!response.ok) {
            throw new Error("Could not fetch lesson data");
        }

        selectedCourse = await response.json();
        drawLessonChart();

        // Keyboard users land on the way back
        document.getElementById("back-to-courses").focus();
    } catch (error) {
        console.error("Could not load lesson data:", error);
    }
}

// Separate from showLessonChart, so a theme change can redraw
// the lessons without fetching the data again
function drawLessonChart() {
    const course = selectedCourse;
    const themeColors = getComputedStyle(document.documentElement);

    // The sort buttons only apply to courses, so hide them here
    document.getElementById("top-courses-heading").textContent = course.title;
    document.querySelector(".chart-toggle").hidden = true;
    document.getElementById("back-to-courses").hidden = false;
    document.getElementById("chart-hint").textContent =
        `${course.students_started} students started this course. Each bar shows what percentage of them completed that lesson.`;

    Highcharts.chart("courses-chart", {
        chart: {
            type: "column",
            backgroundColor: "transparent",
            style: { fontFamily: "IBM Plex Sans, sans-serif" },
        },

        title: { text: null },

        xAxis: {
            categories: course.lessons.map((lesson) => lesson.title),
            lineColor: themeColors.getPropertyValue("--border-strong").trim(),
            labels: {
                style: {
                    color: themeColors.getPropertyValue("--ink").trim(),
                },
            },
        },

        yAxis: {
            title: {
                text: "Completed (%)",
                style: {
                    color: themeColors.getPropertyValue("--muted").trim(),
                },
            },
            labels: {
                style: {
                    color: themeColors.getPropertyValue("--muted").trim(),
                },
            },
            gridLineColor: themeColors.getPropertyValue("--border").trim(),
            max: 100,
        },

        legend: { enabled: false },

        tooltip: {
            // {point.completed} reads the extra value we put on each point below
            pointFormat: `<b>{point.y}%</b> ({point.completed} of ${course.students_started} students)`,
            backgroundColor: themeColors
                .getPropertyValue("--surface-card")
                .trim(),
            style: {
                color: themeColors.getPropertyValue("--ink").trim(),
            },
        },

        series: [
            {
                name: "Completed",
                // Each point is an object, so it can carry the count as well as the %
                data: course.lessons.map((lesson) => ({
                    y: lesson.completion_percent,
                    completed: lesson.completed,
                })),
                color: themeColors.getPropertyValue("--brand").trim(),
                borderRadius: 4,
            },
        ],
    });
}

// Back to all courses
document.getElementById("back-to-courses").addEventListener("click", () => {
    selectedCourse = null;

    document.getElementById("top-courses-heading").textContent = "Top courses";
    document.querySelector(".chart-toggle").hidden = false;
    document.getElementById("back-to-courses").hidden = true;
    document.getElementById("chart-hint").textContent = courseHint;

    const activeButton = document.querySelector(
        '.toggle-btn[aria-pressed="true"]',
    );
    showCoursesChart(activeButton.dataset.mode);
});

// Redraw the chart when the theme changes
document.addEventListener("themeChanged", () => {
    // In the lesson view, redraw the lessons instead of the courses
    if (selectedCourse) {
        drawLessonChart();
        return;
    }

    const activeButton = document.querySelector(
        '.toggle-btn[aria-pressed="true"]',
    );

    if (activeButton) {
        showCoursesChart(activeButton.dataset.mode);
    }
});

// --- Chart buttons ---
// querySelectorAll finds ALL elements with the class, forEach gives each one a click listener
document.querySelectorAll(".toggle-btn").forEach((button) => {
    button.addEventListener("click", () => {
        // Mark only the clicked button as active
        document.querySelectorAll(".toggle-btn").forEach((btn) => {
            btn.setAttribute("aria-pressed", btn === button ? "true" : "false");
        });

        // dataset.mode reads the data-mode attribute from the HTML
        showCoursesChart(button.dataset.mode);
    });
});

// --- Student details ---
// Fetches one student's courses and progress
async function showStudentDetails(studentId, studentName) {
    const response = await fetch(`/api/students/${studentId}/courses`);
    const data = await response.json();

    const panel = document.getElementById("student-details");
    const list = document.getElementById("student-details-list");
    list.innerHTML = ""; // clear the previous student
    document.getElementById("student-details-heading").textContent =
        studentName;

    // Empty state: the student has not started any courses yet
    if (data.courses.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No courses started yet.";
        list.appendChild(item);
    }

    // One list item per course, e.g. "Line charts: 50%"
    data.courses.forEach((course) => {
        const item = document.createElement("li");
        item.textContent = `${course.title}: ${course.progress_percent}%`;
        list.appendChild(item);
    });

    panel.hidden = false; // show the panel
}

// AI-assisted (Claude): suggested event delegation with closest()
// One listener on the table body catches clicks on every View button
document
    .getElementById("students-table-body")
    .addEventListener("click", (event) => {
        const button = event.target.closest(".view-btn");
        if (!button) return; // clicked somewhere else in the table

        showStudentDetails(
            button.dataset.studentId,
            button.dataset.studentName,
        );
    });

loadAdminData();
