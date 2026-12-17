from flask import Flask, jsonify, request
from database import get_connection

app = Flask(__name__, static_folder="../frontend", static_url_path="")

@app.route("/")
def home():
    return jsonify({"message": "Highsoft Course Portal API is running!"})


@app.route("/api/courses")
def get_courses():
    connection = get_connection()

    rows = connection.execute(
        "SELECT id, title, level, duration, chart_type, description FROM courses ORDER BY id"
    ).fetchall()

    courses = [dict(row) for row in rows]

    connection.close()

    return jsonify(courses)
@app.route("/api/courses/<int:course_id>")
def get_course(course_id):
    connection = get_connection()

    row = connection.execute(
        "SELECT id, title, level, duration, chart_type, description FROM courses WHERE id = ?",
        (course_id,)
    ).fetchone()

    connection.close()

    if row is None:
        return jsonify({"error": "Course not found"}), 404

    return jsonify(dict(row))


@app.route("/api/courses/<int:course_id>/lessons")
def get_course_lessons(course_id):
    connection = get_connection()

    rows = connection.execute(
        "SELECT id, course_id, title, duration, content, chart_config, practice_question, practice_options, practice_answer FROM lessons WHERE course_id = ? ORDER BY id",        (course_id,)
    ).fetchall()

    connection.close()

    return jsonify([dict(row) for row in rows])


@app.route("/api/students")
def get_students():
    connection = get_connection()

    rows = connection.execute(
        "SELECT id, name, is_demo FROM students ORDER BY id"
    ).fetchall()

    connection.close()

    return jsonify([dict(row) for row in rows])


@app.route("/api/students/<int:student_id>/consent")
def get_student_consent(student_id):
    connection = get_connection()

    student = connection.execute(
        "SELECT id FROM students WHERE id = ?",
        (student_id,)
    ).fetchone()

    consent = connection.execute(
        "SELECT consent_given FROM progress_consents WHERE student_id = ?",
        (student_id,)
    ).fetchone()

    connection.close()

    if student is None:
        return jsonify({"error": "Student not found"}), 404

    return jsonify({
        "student_id": student_id,
        "consent_given": bool(consent["consent_given"]) if consent else False
    })


@app.route("/api/students/<int:student_id>/consent", methods=["POST"])
def update_student_consent(student_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict) or type(data.get("consent_given")) is not bool:
        return jsonify({"error": "consent_given must be true or false"}), 400

    consent_given = data["consent_given"]

    connection = get_connection()

    try:
        student = connection.execute(
            "SELECT id FROM students WHERE id = ?",
            (student_id,)
        ).fetchone()

        if student is None:
            return jsonify({"error": "Student not found"}), 404

        if not consent_given:
            connection.execute(
                "DELETE FROM lesson_completions WHERE student_id = ?",
                (student_id,)
            )

            connection.execute(
                "DELETE FROM lesson_notes WHERE student_id = ?",
                (student_id,)
            )

        connection.execute(
            """
            INSERT INTO progress_consents (student_id, consent_given, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(student_id) DO UPDATE SET
                consent_given = excluded.consent_given,
                updated_at = CURRENT_TIMESTAMP
            """,
            (student_id, int(consent_given))
        )

        connection.commit()

        return jsonify({
            "student_id": student_id,
            "consent_given": consent_given
        })

    finally:
        connection.close()


@app.route("/api/students/<int:student_id>/lessons/<int:lesson_id>/complete", methods=["POST"])
def complete_lesson(student_id, lesson_id):
    connection = get_connection()

    try:
        student = connection.execute(
            "SELECT id FROM students WHERE id = ?",
            (student_id,)
        ).fetchone()

        if student is None:
            return jsonify({"error": "Student not found"}), 404

        consent = connection.execute(
            "SELECT consent_given FROM progress_consents WHERE student_id = ?",
            (student_id,)
        ).fetchone()

        if consent is None or not consent["consent_given"]:
            return jsonify({"error": "Progress saving requires consent"}), 403

        lesson = connection.execute(
            "SELECT id FROM lessons WHERE id = ?",
            (lesson_id,)
        ).fetchone()

        if lesson is None:
            return jsonify({"error": "Lesson not found"}), 404

        connection.execute(
            """
            INSERT OR IGNORE INTO lesson_completions (student_id, lesson_id)
            VALUES (?, ?)
            """,
            (student_id, lesson_id)
        )

        connection.commit()

        return jsonify({
            "student_id": student_id,
            "lesson_id": lesson_id,
            "completed": True
        })

    finally:
        connection.close()


@app.route("/api/students/<int:student_id>/progress")
def get_student_progress(student_id):
    connection = get_connection()

    try:
        student = connection.execute(
            "SELECT id FROM students WHERE id = ?",
            (student_id,)
        ).fetchone()

        if student is None:
            return jsonify({"error": "Student not found"}), 404

        consent = connection.execute(
            "SELECT consent_given FROM progress_consents WHERE student_id = ?",
            (student_id,)
        ).fetchone()

        if consent is None or not consent["consent_given"]:
            return jsonify({
                "student_id": student_id,
                "consent_given": False,
                "completed_lessons": []
            })

        rows = connection.execute(
            """
            SELECT lesson_id, completed_at
            FROM lesson_completions
            WHERE student_id = ?
            ORDER BY completed_at
            """,
            (student_id,)
        ).fetchall()

        return jsonify({
            "student_id": student_id,
            "consent_given": True,
            "completed_lessons": [dict(row) for row in rows]
        })

    finally:
        connection.close()


@app.route("/api/students/<int:student_id>/courses")
def get_student_courses(student_id):
    connection = get_connection()

    try:
        student = connection.execute(
            "SELECT id FROM students WHERE id = ?",
            (student_id,)
        ).fetchone()

        if student is None:
            return jsonify({"error": "Student not found"}), 404

        consent = connection.execute(
            "SELECT consent_given FROM progress_consents WHERE student_id = ?",
            (student_id,)
        ).fetchone()

        if consent is None or not consent["consent_given"]:
            return jsonify({
                "student_id": student_id,
                "courses": []
            })

        rows = connection.execute(
            """
            SELECT
                c.id AS course_id,
                c.title,
                (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) AS total_lessons,
                COUNT(DISTINCT lc.lesson_id) AS completed_lessons
            FROM courses c
            JOIN lessons l ON l.course_id = c.id
            JOIN lesson_completions lc
                ON lc.lesson_id = l.id
                AND lc.student_id = ?
            GROUP BY c.id, c.title
            ORDER BY MAX(lc.completed_at) DESC
            """,
            (student_id,)
        ).fetchall()

        courses = []

        for row in rows:
            total = row["total_lessons"]
            completed = row["completed_lessons"]

            courses.append({
                "course_id": row["course_id"],
                "title": row["title"],
                "completed_lessons": completed,
                "total_lessons": total,
                "progress_percent": round(completed / total * 100)
            })

        return jsonify({
            "student_id": student_id,
            "courses": courses
        })

    finally:
        connection.close()
        
# Get all notes for a student (used on the lesson page and the profile)
@app.route("/api/students/<int:student_id>/notes")
def get_student_notes(student_id):
    connection = get_connection()

    try:
        notes = connection.execute(
            """
            SELECT lesson_notes.lesson_id,
                   lesson_notes.note,
                   lessons.title AS lesson_title,
                   courses.id AS course_id,
                   courses.title AS course_title
            FROM lesson_notes
            JOIN lessons ON lessons.id = lesson_notes.lesson_id
            JOIN courses ON courses.id = lessons.course_id
            WHERE lesson_notes.student_id = ?
            ORDER BY courses.id, lessons.id
            """,
            (student_id,)
        ).fetchall()

        return jsonify([dict(note) for note in notes])

    finally:
        connection.close()


# Save (or update) the note for one lesson
@app.route("/api/students/<int:student_id>/lessons/<int:lesson_id>/note", methods=["POST"])
def save_lesson_note(student_id, lesson_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not isinstance(data.get("note"), str):
        return jsonify({"error": "note must be text"}), 400

    note = data["note"].strip()

    if len(note) > 5000:
        return jsonify({"error": "Note is too long"}), 400

    connection = get_connection()

    try:
        # Notes are personal data, so they follow the same consent rule as progress
        consent = connection.execute(
            "SELECT consent_given FROM progress_consents WHERE student_id = ?",
            (student_id,)
        ).fetchone()

        if consent is None or not consent["consent_given"]:
            return jsonify({"error": "Saving notes requires consent"}), 403

        # INSERT a new note, or UPDATE it if the student already has one for this lesson
        connection.execute(
            """
            INSERT INTO lesson_notes (student_id, lesson_id, note)
            VALUES (?, ?, ?)
            ON CONFLICT(student_id, lesson_id) DO UPDATE SET
                note = excluded.note,
                updated_at = CURRENT_TIMESTAMP
            """,
            (student_id, lesson_id, note)
        )

        connection.commit()

        return jsonify({"lesson_id": lesson_id, "note": note})

    finally:
        connection.close()


# ============================================================
# ADMIN API (read-only)
# Only students who have given consent are counted (GDPR).
# Started course = at least one completed lesson.
# Completion % = completed lessons / total lessons in the course.
# ============================================================
# Rules for the calculations decided by us (see above). SQL queries suggested by AI (Claude) and tested by Amanda.

# --- Admin: progress per course (used by the Top courses chart) ---
@app.route("/api/admin/courses")
def get_admin_courses():
    connection = get_connection()

    try:
        rows = connection.execute(
            """
            SELECT
                c.id AS course_id,
                c.title,
                -- COUNT ignores NULL, so courses nobody has started get 0
                COUNT(p.student_id) AS students_started,
                -- Average of each student's %. COALESCE turns "no value" into 0
                COALESCE(ROUND(AVG(p.completed * 100.0 / t.total_lessons)), 0) AS avg_completion
            FROM courses c

            -- t = total number of lessons per course.
            -- Normal JOIN: courses without lessons are left out.
            JOIN (
                SELECT course_id, COUNT(*) AS total_lessons
                FROM lessons
                GROUP BY course_id
            ) t ON t.course_id = c.id

            -- p = how many lessons each consenting student has completed per course.
            -- LEFT JOIN: keep the course even if no student has started it. 
            LEFT JOIN (
                SELECT l.course_id, lc.student_id, COUNT(*) AS completed
                FROM lesson_completions lc
                JOIN lessons l ON l.id = lc.lesson_id
                JOIN progress_consents pc
                    ON pc.student_id = lc.student_id
                    AND pc.consent_given = 1
                GROUP BY l.course_id, lc.student_id
            ) p ON p.course_id = c.id

            -- One row per course
            GROUP BY c.id, c.title
            ORDER BY c.id
            """
        ).fetchall()

        # sqlite3.Row can't be sent as JSON directly,
        # so we build normal dictionaries
        courses = []

        for row in rows:
            courses.append({
                "course_id": row["course_id"],
                "title": row["title"],
                "students_started": row["students_started"],
                # ROUND gives 70.0, int() makes it 70
                "avg_completion": int(row["avg_completion"])
            })

        return jsonify(courses)

    finally:
        # finally always runs, even after return or an error,
        # so the database connection is never left open
        connection.close()


# --- Admin: progress per student (used by the Students table) ---
@app.route("/api/admin/students")
def get_admin_students():
    connection = get_connection()

    try:
        rows = connection.execute(
            """
            SELECT
                s.id AS student_id,
                s.name,
                COUNT(p.course_id) AS courses_started,
                COALESCE(ROUND(AVG(p.completed * 100.0 / t.total_lessons)), 0) AS overall_progress,
                -- Latest completion across all courses = last active
                MAX(p.last_completed) AS last_active
            FROM students s

            -- Normal JOIN on consent: students without consent disappear completely
            JOIN progress_consents pc
                ON pc.student_id = s.id
                AND pc.consent_given = 1

            -- p = completed lessons and latest completion per student per course.
            -- LEFT JOIN: a student who has consented but not started still shows (0%)
            LEFT JOIN (
                SELECT
                    lc.student_id,
                    l.course_id,
                    COUNT(*) AS completed,
                    MAX(lc.completed_at) AS last_completed
                FROM lesson_completions lc
                JOIN lessons l ON l.id = lc.lesson_id
                GROUP BY lc.student_id, l.course_id
            ) p ON p.student_id = s.id

            -- t = total lessons per course, to calculate the %
            LEFT JOIN (
                SELECT course_id, COUNT(*) AS total_lessons
                FROM lessons
                GROUP BY course_id
            ) t ON t.course_id = p.course_id

            -- One row per student, highest progress first
            GROUP BY s.id, s.name
            ORDER BY overall_progress DESC
            """
        ).fetchall()

        students = []

        for row in rows:
            students.append({
                "student_id": row["student_id"],
                "name": row["name"],
                "courses_started": row["courses_started"],
                "overall_progress": int(row["overall_progress"]),
                "last_active": row["last_active"]
            })

        return jsonify(students)

    finally:
        connection.close()


# --- Admin: completion per lesson in one course (drop-off) ---
# Rules decided by us (started = at least one completed lesson, consent only,
# % of students who started the course). SQL suggested by AI (Claude) and tested by Amanda.
@app.route("/api/admin/courses/<int:course_id>/lessons")
def get_admin_course_lessons(course_id):
    connection = get_connection()

    try:
        course = connection.execute(
            "SELECT id, title FROM courses WHERE id = ?",
            (course_id,)
        ).fetchone()

        if course is None:
            return jsonify({"error": "Course not found"}), 404

        # Started = consenting students with at least one completed lesson
        # in this course (same rule as the Top courses chart)
        started = connection.execute(
            """
            SELECT COUNT(DISTINCT lc.student_id) AS started
            FROM lesson_completions lc
            JOIN lessons l ON l.id = lc.lesson_id
            JOIN progress_consents pc
                ON pc.student_id = lc.student_id
                AND pc.consent_given = 1
            WHERE l.course_id = ?
            """,
            (course_id,)
        ).fetchone()["started"]

        rows = connection.execute(
            """
            SELECT
                l.id AS lesson_id,
                l.title,
                -- pc.student_id is NULL for students without consent,
                -- and COUNT skips NULL, so only consenting students count
                COUNT(pc.student_id) AS completed
            FROM lessons l
            -- LEFT JOIN: keep lessons nobody has completed, so they show as 0
            LEFT JOIN lesson_completions lc ON lc.lesson_id = l.id
            LEFT JOIN progress_consents pc
                ON pc.student_id = lc.student_id
                AND pc.consent_given = 1
            WHERE l.course_id = ?
            GROUP BY l.id, l.title
            ORDER BY l.id
            """,
            (course_id,)
        ).fetchall()

        lessons = []

        for row in rows:
            # Avoid dividing by zero when nobody has started the course
            percent = round(row["completed"] / started * 100) if started else 0

            lessons.append({
                "lesson_id": row["lesson_id"],
                "title": row["title"],
                "completed": row["completed"],
                "completion_percent": percent
            })

        return jsonify({
            "course_id": course["id"],
            "title": course["title"],
            "students_started": started,
            "lessons": lessons
        })

    finally:
        connection.close()

if __name__ == "__main__":
    app.run(debug=True)