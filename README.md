# Project Description
A digital course portal developed as part of the First Year Industry Project in collaboration with Highsoft.

## Project Goal
Our project focuses on creating a clear and supportive learning experience, from finding a suitable course to completing lessons and tracking progress.

## Project Structure
frontend/ – Frontend development
backend/ – Backend development

## Tech Stack

- Frontend: HTML, CSS and JavaScript
- Backend: Python and Flask
- Database: SQLite (courses, lessons, demo students, consent, progress and notes)
- Version Control: Git and GitHub

## Architecture and Data Flow

The application uses a frontend and backend architecture.

- **Frontend:** HTML and CSS provide the user interface, while JavaScript handles interactions and requests data from the backend.
- **Backend:** Python and Flask handle API requests and provide course information in JSON format.
- **Database:** SQLite stores courses, lessons, fictional demo students, consent preferences, completed lessons and lesson notes. Each lesson is linked to a course using a course ID. Student progress is saved only when consent has been given. Enrolment functionality is planned for future development.

### Current Data Flow

1. The user opens the Course Overview page.
2. JavaScript sends a GET request to `/api/courses`.
3. Flask retrieves the course information from the SQLite database and returns it as JSON.
4. JavaScript receives the data and dynamically creates course cards.
5. The course cards and total number of available courses are displayed on the page.

Course information is now stored in SQLite rather than directly in the Flask application. The database currently contains ten sample courses.

This separation allows the frontend to display course information without having to store the course content directly in the HTML.


## How to Run the Project Locally

### Requirements

- Python 3 installed
- Git installed
- A code editor such as Visual Studio Code

### Setup (Windows PowerShell)

Follow these steps in order. Run all commands from the project root folder.

**1. Clone the repository**

```powershell
git clone https://github.com/PBNowak/highsoft-course-portal.git
cd highsoft-course-portal
```

If you already have the project downloaded, simply open its folder in VS Code.

**2. Create a virtual environment**

```powershell
python -m venv .venv
```

**3. Activate the virtual environment**

```powershell
.\.venv\Scripts\Activate.ps1
```

**4. Install dependencies**

```powershell
python -m pip install -r backend/requirements.txt
```

**5. Initialize the database**

```powershell
python -c "from backend.database import init_db; init_db()"
```

**6. Add the sample data**

```powershell
python -c "from backend.database import seed_db; seed_db()"
```

These two steps are required when setting up the project for the first time. The database file is stored locally and is not included in the GitHub repository.

**7. Start the Flask server**

```powershell
flask --app backend/app.py run
```

Leave this terminal running while using the application.

**8. Open the application**

Open the following address in your browser:

http://127.0.0.1:5000/index.html

The application must be opened through Flask so that the frontend can communicate with the API.

### Troubleshooting

- **Pages keep loading or course data is missing:** Check that steps 5 and 6 were completed successfully.
- **Flask does not start:** Make sure the virtual environment is activated and dependencies are installed.
- **PowerShell blocks virtual environment activation:** Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`, then try activating the environment again.
- **Port 5000 is already in use:** Stop any previously running Flask server before starting another one.
- **A new API endpoint returns 404 Not Found:** The server started without auto-reload is still running the old `app.py`. Stop it with Ctrl+C and start it again. Check with `netstat -ano | findstr :5000` that no old server is still listening.
- **Lessons have no chart, code boxes or practice question:** Your local database was created before these columns were added. Rebuild it as described under *Rebuilding the database after changes to existing tables*.


### API Endpoint

The backend currently provides:

- `GET /api/courses` — returns example course data in JSON format.
- `GET /api/courses/<int:course_id>` — returns the details of a specific course from SQLite using its ID.
- `GET /api/courses/<int:course_id>/lessons` — returns all lessons belonging to a specific course from SQLite in JSON format.

The student and admin endpoints are listed under their own sections below.

The API can be tested at:

http://127.0.0.1:5000/api/courses

The frontend should be opened through Flask on port 5000 so that JavaScript requests to the API work correctly.


## Project Status

The project is currently in active development.

The frontend, Flask backend, and SQLite database have been implemented and successfully connected.

The Course Overview page retrieves nine sample courses from SQLite through the Flask API and displays them dynamically using JavaScript.

Live search, course filtering, sorting, course counts, and Load more functionality are implemented and tested.

The interface is being styled based on our high-fidelity Figma designs.

The Course Detail page is now implemented and connected to the Flask API and SQLite database. Users can open individual courses and return to the Course Overview page.

The core student learning flow is implemented, including course browsing, course details, interactive lessons, progress tracking, course completion, and the student profile. The admin dashboard provides an overview of student activity and course progress. The portal currently uses a demo login system rather than real authentication. Future improvements include student help features, additional learning interactions, and accessibility refinements. The shared backend APIs for student consent and lesson completions are already implemented and tested.

### Backend Development

- Python virtual environment created.
- Flask installed and configured.
- Basic Flask application created and tested successfully.
- First API endpoint (`/api/courses`) implemented.
- API returns example course data in JSON format.
- Backend dependencies saved in `backend/requirements.txt`.

### SQLite Database

The project uses SQLite to store courses, lessons, fictional demo students, progress consent, and lesson completions.

Database files:
- `backend/database.py` — database connection and setup functions.
- `backend/schema.sql` — defines the courses, lessons, students, progress_consents, lesson_completions and lesson_notes tables.
- `backend/seed.sql` — contains ten sample courses, lessons, demo students, consent and progress.

To set up the database, run these commands from the project root:

```powershell
python -c "from backend.database import init_db; init_db()"
python -c "from backend.database import seed_db; seed_db()"
```
**Note for collaborators:** After pulling updates that change `schema.sql` or `seed.sql`, run both database setup commands again. This creates any new tables and inserts new sample data without duplicating existing records.

The SQLite database file is stored locally and is not shared through GitHub. Each developer must update their own database.

#### Rebuilding the database after changes to existing tables

`init_db` only creates tables that do not exist yet. It does not add new columns to tables you already have. When an update adds columns to an existing table (for example the new `chart_config` and `practice_*` columns in `lessons`), your local database has to be rebuilt.

> ⚠️ **Warning:** Rebuilding deletes everything saved in your local database, including lesson progress, consent choices and notes. Only the sample data from `seed.sql` comes back.

Run these commands from the project root, with the Flask server stopped:

```powershell
# 1. Make a backup of your current database
Copy-Item backend/courses.db backend/courses-backup.db

# 2. Delete the old database
Remove-Item backend/courses.db

# 3. Create it again with the new tables and columns, and add the sample data
python -c "from backend.database import init_db; init_db()"
python -c "from backend.database import seed_db; seed_db()"
```

If something goes wrong, you can restore the backup:

```powershell
Copy-Item backend/courses-backup.db backend/courses.db -Force
```

The backup file is not shared through GitHub either, because `.gitignore` excludes all `.db` files.

The database is stored locally in `backend/courses.db` and is excluded from GitHub using `.gitignore`.

The Flask `/api/courses` endpoint now retrieves course information from SQLite instead of a hardcoded Python list.


### Frontend Development

- Initial Course Overview page created using HTML and CSS.
- Navigation, course search field, and filter dropdowns added.
- Course card layout implemented based on the Figma design.
- JavaScript connected to the Flask API using fetch().
- Nine example courses retrieved from `/api/courses` and displayed dynamically.
- Course cards display titles, difficulty levels, durations, and descriptions.
- Course count updates automatically based on the returned data.
- Functional "Load more" button implemented: six courses appear initially, with three additional courses revealed when clicked.
- "View course" buttons are fully functional and open the correct Course Detail page using the selected course ID.
- Footer added with navigation links and project information.
- Live course search implemented using JavaScript, allowing users to search course titles and descriptions.
- Course sorting implemented using JavaScript, allowing users to switch between default course order and shortest duration first.
- Course count and Load more button update automatically based on search results.
- Search, sorting and Load more work together.
- Course Overview styling updated with Highsoft branding, improved navigation, difficulty badges and responsive course cards.
- Responsive styling and further UI improvements are in progress.

### Course Filtering

The Course Overview page includes functional filters for:

- Course level (Beginner, Intermediate, Advanced)
- Duration (1 hour or less, 1–3 hours, over 3 hours)
- Topic (Highcharts, JavaScript)
- Chart type (Line, Bar, Pie)

The filters work together with live search, course sorting, and the Load more button. The displayed course count updates automatically based on the selected filters.

The Flask API currently provides ten sample courses. Chart types are stored in the course data, with one Line chart course currently available. Bar and Pie chart courses have not yet been added. Topic filtering currently uses course titles and descriptions.

### Course Detail Page

- Users can click "View course" on the Course Overview page.
- Each course opens its own details using a course ID in the URL.
- Course information is retrieved dynamically from the Flask API and SQLite database.
- The Course Detail page displays the course title, level, duration, and description.
- Users can return to the Course Overview page using the "Back to courses" link.
- All nine sample courses have been tested successfully.
- The page includes sections for learning outcomes, course information, and course content.
- Lessons are retrieved dynamically from SQLite through the Flask API.
- The first course, Introduction to Highcharts, currently contains five sample lessons.
- Lesson titles and durations are displayed in a numbered list.
- The lesson count updates automatically based on the selected course.
- Courses without lessons display a "Lessons coming soon" message.
- The Start course button opens the first lesson when lessons are available. Courses without lessons have the button disabled.

 ### Lesson Page

- A new `frontend/lesson.html` page has been created based on the low-fidelity wireframe.
- The basic HTML structure includes lesson navigation, a progress indicator, lesson content, a chart example area, a practice section, and help.
- Previous and Next buttons allow students to navigate between lessons.
- Lesson titles and content are loaded dynamically from the Flask API and SQLite database.
- Students can complete lessons, track their progress, and practise using an interactive chart and quiz.
  
  ### Student Progress and Consent System

The backend now includes a basic student progress tracking system using Flask and SQLite.

**Database tables:**
- `students` — stores fictional demo student information.
- `progress_consents` — records whether a student has agreed to progress storage.
- `lesson_completions` — stores completed lessons and completion timestamps.

Four fictional demo students were added first: Kari, Emma, Jonas, and Sofie. Kari (student ID 1) is used for testing the student experience. Six more (Lars, Mia, Ole, Nora, Henrik and Ingrid) were added later, so the admin lesson view shows where learners stop.

**New API endpoints:**
- `GET /api/students` — returns the demo students.
- `GET /api/students/<int:student_id>/consent` — retrieves a student's consent status.
- `POST /api/students/<int:student_id>/consent` — gives or withdraws consent.
- `POST /api/students/<int:student_id>/lessons/<int:lesson_id>/complete` — records a completed lesson when consent has been given.
- `GET /api/students/<int:student_id>/progress` — retrieves saved lesson completions and consent status.

**Consent and privacy:**
- Lesson completions cannot be saved without consent.
- Withdrawing consent automatically deletes previously stored lesson completions.
- Duplicate lesson completions are prevented.
- Consent and lesson-completion functionality have been tested successfully using the Flask API and SQLite.
- The system currently uses fictional demo students without authentication. It is intended for demonstration purposes only and is not suitable for storing real student information without additional security and privacy measures.

The student-facing progress system is implemented and connected to the Flask API and SQLite database. Students can track completed lessons, view course progress, and access their profile dashboard. The admin dashboard displays student activity, course progress, and completion statistics using demo data.

## Student Lesson Page

The student lesson page is now connected to the Flask API and SQLite database.

Implemented features:
- Dynamic lesson titles and content
- Lesson sidebar with clickable navigation
- Previous and Next lesson buttons
- Current lesson number
- Student consent preferences for progress tracking
- Saving lesson completion to SQLite
- Recognising previously completed lessons
- Course progress bar with percentage
- Completion checkmarks in the lesson sidebar

The current implementation uses demo student Kari (ID 1).

Progress is only saved when the student has given consent.

The lesson page now includes an interactive Highcharts column chart, a multiple-choice practice activity with immediate feedback, and a contextual help section. Further improvements will include lesson-specific exercises, accessibility refinements, and final styling based on the Highcharts design tokens.

### Navigation and UI Improvements

- Added consistent navigation bars and footers to the Course Detail and Lesson pages.
- Applied IBM Plex Sans across all three course pages.
- Improved the responsive lesson layout with a sidebar.
- Styled lesson navigation, consent, completion, and Previous/Next buttons.
- Added visual indicators for completed and currently selected lessons.
- Connected the complete learning flow:
  Courses → Course Details → Start Course → Lesson.
- Fixed course ID parameters so course details load correctly.
- Added navigation from lessons back to their course details.
- The Start course button is enabled only when lessons are available.
  
  
### Recent Student Page Improvements

**Course Detail**
- Added a progress-tracking consent checkbox before starting a course.
- Consent preferences are saved through the Flask API and SQLite.
- The Start Course button is enabled only when consent is given and lessons are available.
- Consent preferences remain saved when the page is refreshed.

**Lesson Page**
- Updated the layout to match the high-fidelity Figma design.
- Added a lesson sidebar showing completed and active lessons.
- Improved the progress indicator and lesson navigation.
- Added Practice and Notes tabs.
- Added contextual help within the lesson page.
- Improved the styling of the completion and navigation buttons.
- The Notes tab is currently a visual prototype; notes are not saved to the database.

**Student Learning Flow**
- Students can browse courses, view course details, give progress-tracking consent, start lessons, and save their progress.
- Completing all lessons automatically opens the Course Completed page.
- Course completion is verified against saved student progress before displaying the confirmation.

  
## Course Completed Page

The Course Completed page (`frontend/course-completed.html`) has been implemented based on the Figma design.

Implemented features:
- Automatically opens when a student completes every lesson in a course.
- Retrieves the course title and estimated duration from the Flask API.
- Retrieves lesson completions from SQLite through the student progress API.
- Displays the number of completed lessons (for example, 5/5).
- Checks that all course lessons are completed before showing the page.
- Redirects students back to Course Detail if the course is not fully completed.
- Displays a confirmation message and navigation buttons.
- Uses the same styling and IBM Plex Sans typography as the other student pages.
- Floating "Need help?" button on student pages with FAQs about starting courses, tracking progress, and continuing lessons.
- Accessible contact form with name, email, subject, and message fields. Currently a frontend demo with validation and feedback; messages are not sent or stored.


The page currently uses demo student Kari (ID 1).

The Course Completed page is connected to the Student Profile dashboard. Overall progress is calculated using saved student data, and the "View my progress" button takes students directly to their profile, where they can see their learning progress, completed courses, and courses in progress.


## Admin Dashboard

The admin dashboard (`admin.html`) gives Highsoft an overview of how the courses are used. It is read-only.

Implemented features:
- Key numbers: students, courses in use (courses started out of all courses, e.g. "4 of 10"), and average completion
- Top courses chart made with Highcharts, sortable by most started, highest completion and lowest completion
- Lesson drop-off: clicking a course in the chart shows, in the same chart, what percentage of the students who started the course completed each lesson. "Back to courses" returns to the course view. Works with keyboard and in both themes
- Students table with courses started, progress bar and last active date
- Admin navigation with a switch to the student view
- Student details: clicking "View" shows the student's courses and progress

**New API endpoints:**
- `GET /api/admin/courses` — returns how many students have started each course and their average completion.
- `GET /api/admin/students` — returns courses started, overall progress and last active date for each student.
- `GET /api/admin/courses/<int:course_id>/lessons` — returns how many students completed each lesson in one course, and the % of the students who started the course. Returns 404 if the course does not exist.

**Calculation rules:**
- A course counts as started when a student has completed at least one lesson in it.
- Completion % = completed lessons / total lessons in the course.
- Lesson completion % = students who completed the lesson / students who started the course.
- Only students who have given consent are included.

**Demo data:**
- `seed.sql` includes an extra course (Your First Bar Chart), lessons for more courses, and progress for Emma, Jonas, Lars, Mia, Ole, Nora, Henrik and Ingrid.
- The demo students stop at different lessons, so the lesson view shows a clear drop-off (most stop at lesson 3 in Introduction to Highcharts).
- After pulling this update, run the seed command again to add the new demo students.
- Sofie has not given consent, so she is not shown in the admin dashboard.
- Kari starts without progress, so the student flow can be demonstrated live.

**Running the server on Windows:**
If the Flask server crashes when it restarts automatically (WinError 10038), start it without auto-restart:

    flask --app backend/app.py run

## Landing Page

The landing page (`index.html`) is the start page for students.

Implemented features:
- Hero with search and filters that show matching courses on the page
- "Continue where you left off": shows the demo student's courses in progress (`GET /api/students/1/courses`)
- "New to Highcharts?" section for students without progress
- Three featured courses, how the courses are structured (Beginner → Intermediate → Advanced), and a call to action
- Course images are decorative and use an empty `alt=""`, since the card title already names the course

## Demo Login

The project has no real login system. Instead, all student pages show the demo user Kari in the navigation.

- The menu has My profile, Log out and Switch to admin view
- Log out is a demo: `localStorage` remembers the state across pages
- When logged out, the button says "Log in", My profile is hidden, and the landing page shows "New to Highcharts?" instead of Kari's courses
- The admin page has a switch back to the student view

### Light and Dark Mode

- Light and dark mode available across all eight implemented pages,
  including the student and admin views.
- Theme colours based on the Highsoft brand palette.
- User theme preference saved locally using localStorage.
- Theme preference maintained when navigating between pages
  and refreshing the browser.
- Keyboard-accessible theme toggle with an accessible
  pressed state.
- Highcharts visualisations automatically adapt to the
  selected theme without requiring a page refresh.
- Forms, buttons, navigation and help components adapt
  to both themes.

### Theme Testing

- Tested light and dark mode across all eight pages.
- Verified theme persistence and keyboard navigation.
- Tested chart updates, tooltips and admin chart sorting.
- Verified existing lesson, contact and help functionality.
- Checked the browser console for new errors.

## Next Steps

- Store course and lesson duration as minutes for accurate sorting and filtering.
- Expand the interactive lesson exercises and Highcharts examples with lesson-specific content.
- Update the Figma design to match the implemented solution.
- Continue improving accessibility and responsive design.


## Image Credits

The course images are stored in `frontend/images/courses/`. They were created with the [Highcharts](https://www.highcharts.com/) library, with help from AI (Claude), based on the chart types we chose for each course.

- Each course has a light and a dark version, named by course id: `course-<id>-light.png` and `course-<id>-dark.png`.
- Both versions show the same chart with the same size and framing, so the image follows the user's theme without the layout changing.
- The colours come from the portal's colour palette, based on the Highcharts brand kit.
- The images are decorative, since the course title is shown next to them, so they use an empty `alt=""`.

## AI Usage

We have used AI tools as coding assistants during development. Amanda used Claude (Anthropic) and Paulina used ChatGPT (OpenAI).

**How we used AI:**
- To explain code and concepts we were unsure about
- To suggest code for features we had already planned, such as parts of the JavaScript, CSS and Flask endpoints
- To find and explain errors when something did not work

**Code that was mostly written with AI help:**
- `frontend/js/dropdowns.js`: the styled dropdown menus for the filters and the Sort button. A custom dropdown was above our level, so it was written with AI help. We have gone through the code and can explain how it works. The file also has a comment about this at the top.

**Demo data:**
- The sample data in `backend/seed.sql`, including the lesson content, was written with AI based on what we wanted the portal to show. It is not real Highsoft material or student data.

**What we did ourselves:**
- Decided the scope, user flows and requirements
- Made the design decisions in Figma and decided how each page should work
- Tested all features in the browser
- Fixed bugs and adjusted the AI suggestions to fit our project

We did not copy suggestions without checking them. We ran and tested the code before committing, changed what did not fit, and asked the AI to explain code we did not understand.