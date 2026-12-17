-- Sample data written with AI (Claude) based on what we wanted the portal to show.
-- Not real Highsoft material or student data.

INSERT OR IGNORE INTO courses
(id, title, level, duration, chart_type, description)
VALUES
(1, 'Introduction to Highcharts', 'Beginner', '2 hours', NULL,
 'Learn the basics of Highcharts and create your first interactive chart.'),

(2, 'JavaScript Fundamentals', 'Beginner', '3 hours', NULL,
 'Learn essential JavaScript skills for building interactive websites.'),

(3, 'Creating Your First Line Chart', 'Beginner', '1 hour', 'line',
 'Create a line chart and learn how to display data clearly.'),

(4, 'Working with Chart Data', 'Intermediate', '2 hours', NULL,
 'Explore how to organize and update data in your charts.'),

(5, 'Customising Highcharts Charts', 'Intermediate', '3 hours', NULL,
 'Make your charts stand out with colours, labels and custom settings.'),

(6, 'Advanced Data Visualisation', 'Advanced', '4 hours', NULL,
 'Explore advanced techniques for creating interactive data visualisations.'),

(7, 'Building Interactive Dashboards', 'Intermediate', '3 hours', NULL,
 'Combine multiple charts to create interactive dashboards that present data clearly.'),

(8, 'Creating Responsive Charts', 'Intermediate', '2 hours', NULL,
 'Learn how to make charts adapt to different screen sizes and devices.'),

(9, 'Advanced Highcharts Features', 'Advanced', '4 hours', NULL,
 'Explore advanced chart options and techniques for more complex data visualisations.');

 INSERT OR IGNORE INTO lessons
(id, course_id, title, duration, content)
VALUES
(1, 1, 'What is Highcharts?', '10 minutes',
 'Introduction to Highcharts, what it is used for, and how interactive charts help visualise data.');
 INSERT OR IGNORE INTO lessons
(id, course_id, title, duration, content)
VALUES
(2, 1, 'Setting Up Highcharts', '15 minutes',
 'Learn how to include the Highcharts library in a webpage and prepare an HTML container for your first chart.');
 INSERT OR IGNORE INTO lessons
(id, course_id, title, duration, content)
VALUES
(3, 1, 'Creating Your First Chart', '20 minutes',
 'Learn how to create a simple chart using Highcharts and display it on a webpage.');
 INSERT OR IGNORE INTO lessons
(id, course_id, title, duration, content)
VALUES
(4, 1, 'Understanding Chart Data', '20 minutes',
 'Learn how Highcharts uses data and how to add or change values displayed in a chart.');
 INSERT OR IGNORE INTO lessons
(id, course_id, title, duration, content)
VALUES
(5, 1, 'Customising Your Chart', '15 minutes',
 'Learn how to change chart titles, colours and labels to make your visualisations clearer.');
 INSERT OR IGNORE INTO students
(id, name, is_demo)
VALUES
(1, 'Kari Nordkvinne', 1);
INSERT OR IGNORE INTO students
(id, name, is_demo)
VALUES
(2, 'Emma', 1),
(3, 'Jonas', 1),
(4, 'Sofie', 1);



-- ============================================================
-- DEMO DATA (Amanda) – extra course, lessons, consent and progress
-- Used by the admin dashboard and landing page
-- ============================================================

-- --- New course from our Figma design ---
INSERT OR IGNORE INTO courses
(id, title, level, duration, chart_type, description)
VALUES
(10, 'Your First Bar Chart', 'Beginner', '1 hour', 'bar',
 'Turn a simple dataset into a clear, readable bar chart with Highcharts.');

-- --- Lessons for more courses ---
INSERT OR IGNORE INTO lessons
(id, course_id, title, duration, content)
VALUES
-- Course 3: Creating Your First Line Chart
(6, 3, 'What Is a Line Chart?', '10 minutes',
 'Learn when a line chart is the right choice and how it shows change over time.'),
(7, 3, 'Adding Time-Based Data', '15 minutes',
 'Learn how to give Highcharts dates or categories on the x-axis.'),
(8, 3, 'Multiple Lines', '15 minutes',
 'Learn how to compare several data series in the same line chart.'),
(9, 3, 'Making It Readable', '20 minutes',
 'Learn how to add titles, labels and a legend so the chart is easy to read.'),

-- Course 4: Working with Chart Data
(10, 4, 'Arrays and Series', '20 minutes',
 'Learn how Highcharts reads data from arrays and what a series is.'),
(11, 4, 'Loading Data from a File', '30 minutes',
 'Learn how to load chart data from a CSV or JSON file.'),
(12, 4, 'Updating Data Live', '30 minutes',
 'Learn how to change chart data while the page is open.'),
(13, 4, 'Cleaning Messy Data', '40 minutes',
 'Learn how to handle missing or wrong values before they reach the chart.'),

-- Course 10: Your First Bar Chart
(14, 10, 'Setting Up Your Chart', '5 minutes',
 'Create the HTML container and add Highcharts to the page.'),
(15, 10, 'Adding Your Data', '6 minutes',
 'Give Highcharts a list of numbers. Each number becomes one bar.'),
(16, 10, 'Labelling the Axes', '5 minutes',
 'Add titles to the x-axis and y-axis so readers know what the bars mean.'),
(17, 10, 'Styling the Bars', '7 minutes',
 'Change the colours and spacing of the bars.'),
(18, 10, 'Wrap-up', '4 minutes',
 'Put it all together and review what you have learned.');

-- --- Consent ---
-- Kari (1) is left out so the live demo starts without consent.
-- Sofie (4) has NOT given consent, so no progress is stored for her.
-- This shows that the admin view only counts students who have consented.
INSERT OR IGNORE INTO progress_consents
(student_id, consent_given, updated_at)
VALUES
(2, 1, '2026-10-01 09:00:00'),
(3, 1, '2026-10-03 18:30:00'),
(4, 0, '2026-10-05 12:00:00');

-- --- Completed lessons ---
INSERT OR IGNORE INTO lesson_completions
(student_id, lesson_id, completed_at)
VALUES
-- Emma: finished Introduction to Highcharts, halfway through the bar chart, started the line chart
(2, 1,  '2026-10-01 09:15:00'),
(2, 2,  '2026-10-01 09:40:00'),
(2, 3,  '2026-10-02 19:00:00'),
(2, 4,  '2026-10-04 20:10:00'),
(2, 5,  '2026-10-06 18:45:00'),
(2, 14, '2026-10-10 17:00:00'),
(2, 15, '2026-10-10 17:20:00'),
(2, 16, '2026-10-12 21:00:00'),
(2, 6,  '2026-10-18 08:30:00'),

-- Jonas: finished Working with Chart Data and the bar chart, started Introduction to Highcharts
(3, 10, '2026-10-03 18:45:00'),
(3, 11, '2026-10-05 19:30:00'),
(3, 12, '2026-10-08 20:00:00'),
(3, 13, '2026-10-11 21:15:00'),
(3, 14, '2026-10-14 18:00:00'),
(3, 15, '2026-10-14 18:10:00'),
(3, 16, '2026-10-15 19:00:00'),
(3, 17, '2026-10-15 19:20:00'),
(3, 18, '2026-10-16 20:00:00'),
(3, 1,  '2026-10-20 17:30:00'),
(3, 2,  '2026-10-21 18:00:00');

-- ============================================================
-- DEMO DATA – drop-off per lesson (admin view)
-- More students who stopped at different lessons, so the lesson
-- chart in the admin view shows where learners stop.
-- ============================================================
INSERT OR IGNORE INTO students
(id, name, is_demo)
VALUES
(5, 'Lars', 1),
(6, 'Mia', 1),
(7, 'Ole', 1),
(8, 'Nora', 1),
(9, 'Henrik', 1),
(10, 'Ingrid', 1);

INSERT OR IGNORE INTO progress_consents
(student_id, consent_given, updated_at)
VALUES
(5, 1, '2026-10-07 10:00:00'),
(6, 1, '2026-10-09 19:00:00'),
(7, 1, '2026-10-12 08:30:00'),
(8, 1, '2026-10-15 20:00:00'),
(9, 1, '2026-10-20 17:00:00'),
(10, 1, '2026-11-02 18:00:00');

-- Introduction to Highcharts: most learners stop at lesson 3,
-- the first lesson where they write a chart themselves
INSERT OR IGNORE INTO lesson_completions
(student_id, lesson_id, completed_at)
VALUES
(5, 1,  '2026-10-07 10:20:00'),
(5, 2,  '2026-10-07 10:45:00'),
(5, 3,  '2026-10-09 18:00:00'),
(5, 4,  '2026-10-12 19:30:00'),
(5, 5,  '2026-10-14 20:00:00'),

(6, 1,  '2026-10-09 19:15:00'),
(6, 2,  '2026-10-10 18:00:00'),
(6, 3,  '2026-10-13 20:30:00'),
(6, 4,  '2026-10-20 21:00:00'),

(7, 1,  '2026-10-12 08:45:00'),
(7, 2,  '2026-10-12 09:10:00'),
(7, 3,  '2026-10-19 07:50:00'),

(8, 1,  '2026-10-15 20:15:00'),
(8, 2,  '2026-10-16 19:40:00'),
(8, 3,  '2026-10-22 20:10:00'),

(9, 1,  '2026-10-20 17:20:00'),
(9, 2,  '2026-10-21 18:30:00'),

(10, 1, '2026-11-02 18:20:00'),

-- Your First Bar Chart
(6, 14, '2026-11-01 19:00:00'),
(6, 15, '2026-11-01 19:15:00'),
(8, 14, '2026-11-05 20:00:00'),
(9, 14, '2026-11-03 17:00:00'),
(9, 15, '2026-11-03 17:10:00'),
(9, 16, '2026-11-04 18:00:00'),
(9, 17, '2026-11-04 18:20:00'),
(9, 18, '2026-11-05 17:30:00'),

-- Creating Your First Line Chart
(7, 6,  '2026-11-10 08:30:00'),
(7, 7,  '2026-11-12 08:40:00'),
(10, 6, '2026-11-15 18:00:00'),
(10, 7, '2026-11-16 18:30:00'),
(10, 8, '2026-11-20 19:00:00');

-- ============================================================
-- DEMO COURSE CONTENT (Amanda) – Introduction to Highcharts, lessons 1–5
-- Lesson text, charts and practice questions were written with AI (Claude)
-- as realistic demo content, and checked against the Highcharts documentation.
-- Not real Highsoft course material.
--
-- UPDATE instead of INSERT: lesson IDs stay the same, so seeded progress
-- still matches, and running seed again always refreshes the content.
-- Lines starting with "CODE: " are shown as code boxes by lesson.js.
-- ============================================================

UPDATE lessons SET
    content = 'Highcharts is a JavaScript library for making charts on websites. A library is ready-made code that you add to your page, so you do not have to build everything yourself.

You describe the chart you want, such as the chart type, the title and the numbers, and Highcharts draws it in the browser.

The charts are interactive. When you move your mouse over a bar or a point, a small box called a tooltip shows the exact value. You can also click a name in the legend to hide or show that data.

Highcharts is made by Highsoft, a company from Norway, and is used by many websites to show data in a clear way. In this course you will go from an empty page to your own customised chart.',
    chart_config = '{"chart": {"type": "column"}, "title": {"text": "Visitors to a small website"}, "xAxis": {"categories": ["Mon", "Tue", "Wed", "Thu", "Fri"]}, "yAxis": {"title": {"text": "Visitors"}}, "series": [{"name": "Visitors", "data": [120, 95, 140, 180, 160]}]}',
    practice_question = 'What is Highcharts?',
    practice_options = '["A JavaScript library for making interactive charts", "A program for editing photos", "A database for storing numbers", "A tool for writing CSS"]',
    practice_answer = 'A JavaScript library for making interactive charts'
WHERE id = 1;

UPDATE lessons SET
    content = 'Before Highcharts can draw anything, your web page needs two things.

First, the page must load the Highcharts library. You do this with a script tag in your HTML:
CODE: <script src="https://code.highcharts.com/highcharts.js"></script>

Second, the page needs an empty element where the chart will appear. This is called a container, and it is usually a div with an id:
CODE: <div id="container"></div>

The id is important. It is the name you will use later to tell Highcharts where to put the chart. Think of the container as an empty picture frame, and Highcharts as the painter.',
    chart_config = '{"chart": {"type": "column"}, "title": {"text": "This chart lives inside a container"}, "xAxis": {"categories": ["Mon", "Tue", "Wed", "Thu", "Fri"]}, "yAxis": {"title": {"text": "Visitors"}}, "series": [{"name": "Visitors", "data": [120, 95, 140, 180, 160]}]}',
    practice_question = 'What two things does a page need before Highcharts can draw a chart?',
    practice_options = '["The Highcharts script and a container element", "A database and a login page", "A CSS file and an image", "A form and a submit button"]',
    practice_answer = 'The Highcharts script and a container element'
WHERE id = 2;

UPDATE lessons SET
    content = 'Now it is time to draw your first chart. You do this with one function in JavaScript:
CODE: Highcharts.chart("container", { ... });

The first part, "container", is the id of the div from the last lesson. The second part, inside the curly brackets, is an object with options. The options describe what the chart should look like.

A simple column chart needs only a few options. The first chooses the chart type, the second sets the heading, the third names the columns and the last gives the numbers:
CODE: chart: { type: "column" },
CODE: title: { text: "Ice creams sold" },
CODE: xAxis: { categories: ["Mon", "Tue", "Wed"] },
CODE: series: [{ name: "Ice creams", data: [30, 45, 25] }]

That is all. Change "column" to "line" or "bar" and the same data is shown as a different chart type.',
    chart_config = '{"chart": {"type": "column"}, "title": {"text": "Ice creams sold"}, "xAxis": {"categories": ["Mon", "Tue", "Wed", "Thu", "Fri"]}, "yAxis": {"title": {"text": "Ice creams"}}, "series": [{"name": "Ice creams", "data": [30, 45, 25, 60, 50]}]}',
    practice_question = 'Look at the chart above. Which day sold the most ice creams?',
    practice_options = '["Monday", "Wednesday", "Thursday", "Friday"]',
    practice_answer = 'Thursday'
WHERE id = 3;

UPDATE lessons SET
    content = 'The numbers in a chart live in the series option. A series is one set of data, for example ice creams sold this week.

Each series has a name and a data array. An array is a list of values inside square brackets:
CODE: series: [{ name: "This week", data: [30, 45, 25, 60, 50] }]

The values are matched to the categories in order. The first number belongs to the first category, the second number to the second category, and so on.

You can add more than one series to compare data. Just add another object to the list:
CODE: { name: "Last week", data: [20, 35, 30, 40, 45] }

Highcharts gives each series its own colour and adds it to the legend automatically. Try clicking a name in the legend below to hide or show that series.',
    chart_config = '{"chart": {"type": "column"}, "title": {"text": "Ice creams sold: this week and last week"}, "xAxis": {"categories": ["Mon", "Tue", "Wed", "Thu", "Fri"]}, "yAxis": {"title": {"text": "Ice creams"}}, "series": [{"name": "This week", "data": [30, 45, 25, 60, 50]}, {"name": "Last week", "data": [20, 35, 30, 40, 45]}]}',
    practice_question = 'Where do the numbers for a chart go in Highcharts?',
    practice_options = '["In the data array inside series", "In the title option", "In the chart type", "In the CSS file"]',
    practice_answer = 'In the data array inside series'
WHERE id = 4;

UPDATE lessons SET
    content = 'Your chart works, but small changes can make it much easier to read.

title and subtitle: the title says what the chart shows, and the subtitle can add context, such as where the data comes from.

Axis titles tell the reader what the numbers mean:
CODE: yAxis: { title: { text: "Ice creams" } }

Colours: the colors option takes a list of colours, one for each series:
CODE: colors: ["#2caffe", "#544fc5"]

Data labels: show the value on top of each column, so the reader does not have to hover:
CODE: plotOptions: { series: { dataLabels: { enabled: true } } }

A good chart is not the one with the most effects. It is the one where the reader understands the message quickly. Compare this chart with the one from the last lesson.',
    chart_config = '{"chart": {"type": "column"}, "title": {"text": "Ice creams sold"}, "subtitle": {"text": "Demo data for this course"}, "colors": ["#2caffe", "#544fc5"], "xAxis": {"categories": ["Mon", "Tue", "Wed", "Thu", "Fri"]}, "yAxis": {"title": {"text": "Ice creams"}}, "plotOptions": {"series": {"dataLabels": {"enabled": true}}}, "series": [{"name": "This week", "data": [30, 45, 25, 60, 50]}, {"name": "Last week", "data": [20, 35, 30, 40, 45]}]}',
    practice_question = 'Which option changes the heading at the top of the chart?',
    practice_options = '["title", "series", "xAxis", "colors"]',
    practice_answer = 'title'
WHERE id = 5;