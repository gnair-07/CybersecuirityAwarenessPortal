 
import { useState, useEffect } from "react";
import "./App.css";

type Lesson = {
  id: number;
  title: string;
  category: string;
  icon: string;
  duration: string;
  description: string;
  overview: string;
  threats: string[];
  signs: string[];
  prevention: string[];
};

const lessons: Lesson[] = [
  {
    id: 1,
    title: "Phishing Awareness",
    category: "Phishing",
    icon: "🎣",
    duration: "10 min",
    description: "Learn how to identify fake emails, messages and fraudulent websites.",
    overview:
      "Phishing is a cyberattack in which attackers send fake emails or messages to trick users into revealing passwords, banking details or personal information.",
    threats: [
      "Fake emails pretending to be from banks.",
      "Fraudulent links asking for login details.",
      "Messages containing suspicious attachments.",
      "Websites designed to steal personal information."
    ],
    signs: [
      "Unknown sender email address.",
      "Urgent messages asking for immediate action.",
      "Spelling and grammar mistakes.",
      "Suspicious links and unexpected attachments."
    ],
    prevention: [
      "Verify the sender before responding.",
      "Never share passwords or OTPs.",
      "Avoid clicking unknown links.",
      "Use spam filters and multi-factor authentication."
    ]
  },
  {
    id: 2,
    title: "Ransomware Protection",
    category: "Ransomware",
    icon: "🔒",
    duration: "12 min",
    description: "Understand ransomware attacks and protect your important files.",
    overview:
      "Ransomware is malicious software that encrypts or blocks access to a victim's files and demands payment to restore access.",
    threats: [
      "Unauthorized file encryption.",
      "Loss of important personal data.",
      "Business and system disruption.",
      "Data theft and extortion."
    ],
    signs: [
      "Files suddenly become inaccessible.",
      "Unexpected ransom messages appear.",
      "Unknown programs run in the background.",
      "Unusual changes in file extensions."
    ],
    prevention: [
      "Keep regular backups of important files.",
      "Install trusted antivirus software.",
      "Avoid suspicious email attachments.",
      "Keep your operating system updated."
    ]
  },
  {
    id: 3,
    title: "Safe Browsing Practices",
    category: "Safe Browsing",
    icon: "🌐",
    duration: "8 min",
    description: "Browse the internet safely and identify suspicious websites.",
    overview:
      "Safe browsing means using the internet carefully to protect personal information, devices and online accounts from cyber threats.",
    threats: [
      "Fake websites and online scams.",
      "Malicious advertisements.",
      "Unsafe public Wi-Fi networks.",
      "Drive-by malware downloads."
    ],
    signs: [
      "Incorrect or misspelled website addresses.",
      "Unexpected download requests.",
      "Suspicious pop-up advertisements.",
      "Websites requesting unnecessary personal data."
    ],
    prevention: [
      "Check the website address before entering information.",
      "Use HTTPS websites.",
      "Avoid downloading unknown files.",
      "Do not access sensitive accounts on public Wi-Fi without protection."
    ]
  },
  {
    id: 4,
    title: "Two-Factor Authentication",
    category: "2FA",
    icon: "🛡️",
    duration: "9 min",
    description: "Secure your online accounts using an additional verification step.",
    overview:
      "Two-Factor Authentication (2FA) is a security method that requires two different forms of verification before granting access to an account.",
    threats: [
      "Password theft.",
      "Unauthorized account access.",
      "Credential stuffing attacks.",
      "Account takeover."
    ],
    signs: [
      "Unexpected login verification requests.",
      "Unknown login notifications.",
      "Password reset messages you did not request.",
      "Unrecognized devices accessing your account."
    ],
    prevention: [
      "Enable 2FA on important accounts.",
      "Use an authenticator application.",
      "Never share verification codes.",
      "Use strong and unique passwords."
    ]
  }
];

function App() {
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    return JSON.parse(localStorage.getItem("bookmarks") || "[]");
  });

  const [completed, setCompleted] = useState<number[]>(() => {
    return JSON.parse(localStorage.getItem("completed") || "[]");
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("All Lessons");

  useEffect(() => {
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("completed", JSON.stringify(completed));
  }, [completed]);

  const toggleBookmark = (id: number) => {
    setBookmarks((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const markCompleted = (id: number) => {
    setCompleted((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  };

  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch =
      lesson.title.toLowerCase().includes(search.toLowerCase()) ||
      lesson.description.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || lesson.category === filter;

    const matchesView =
      view === "All Lessons" ||
      (view === "Bookmarks" && bookmarks.includes(lesson.id)) ||
      (view === "Completed" && completed.includes(lesson.id));

    return matchesSearch && matchesFilter && matchesView;
  });

  const progress = Math.round(
    (completed.length / lessons.length) * 100
  );

  return (
    <div className="app">

      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">🛡️</span>
          <div>
            <h2>CyberLearn</h2>
            <small>Cybersecurity Awareness Portal</small>
          </div>
        </div>

        <span className="student">Learning Hub</span>
      </header>

      <main className="container">

        <section className="hero">
          <div>
            <span className="eyebrow">CYBERSECURITY LEARNING CENTER</span>
            <h1>Stay Safe in the Digital World.</h1>
            <p>
              Learn essential cybersecurity skills, understand online
              threats and protect your digital identity.
            </p>
            <button
              className="primary-btn"
              onClick={() => {
                setSelected(lessons[0]);
                setView("All Lessons");
              }}
            >
              Start Learning →
            </button>
          </div>
          <div className="hero-icon">🔐</div>
        </section>

        <section className="stats">

          <div className="stat-card">
            <span>📚</span>
            <h2>{lessons.length}</h2>
            <p>Total Courses</p>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h2>{completed.length}</h2>
            <p>Completed</p>
          </div>

          <div className="stat-card">
            <span>🔖</span>
            <h2>{bookmarks.length}</h2>
            <p>Bookmarked</p>
          </div>

          <div className="stat-card">
            <span>📈</span>
            <h2>{progress}%</h2>
            <p>Learning Progress</p>
          </div>

        </section>

        <section className="progress-section">
          <div className="progress-heading">
            <h3>Your Learning Progress</h3>
            <strong>{progress}%</strong>
          </div>
          <div className="progress-bar">
            <div style={{ width: `${progress}%` }} />
          </div>
          <small>
            {completed.length} out of {lessons.length} lessons completed
          </small>
        </section>

        <section className="course-section">

          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE AND LEARN</span>
              <h2>Learning Modules</h2>
            </div>
          </div>

          <div className="toolbar">
            <input
              type="text"
              placeholder="Search cybersecurity courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={view}
              onChange={(e) => setView(e.target.value)}
            >
              <option>All Lessons</option>
              <option>Bookmarks</option>
              <option>Completed</option>
            </select>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Phishing</option>
              <option>Ransomware</option>
              <option>Safe Browsing</option>
              <option>2FA</option>
            </select>
          </div>

          <div className="course-grid">
            {filteredLessons.map((lesson) => (
              <article className="course-card" key={lesson.id}>

                <div className="course-top">
                  <span className="course-icon">{lesson.icon}</span>

                  <button
                    className="bookmark-btn"
                    onClick={() => toggleBookmark(lesson.id)}
                    title="Bookmark lesson"
                  >
                    {bookmarks.includes(lesson.id) ? "🔖" : "♧"}
                  </button>
                </div>

                <span className="category">{lesson.category}</span>

                <h3>{lesson.title}</h3>

                <p>{lesson.description}</p>

                <div className="course-footer">
                  <span>⏱ {lesson.duration}</span>
                  {completed.includes(lesson.id) && (
                    <span className="done">✓ Completed</span>
                  )}
                </div>

                <button
                  className="secondary-btn"
                  onClick={() => setSelected(lesson)}
                >
                  {completed.includes(lesson.id)
                    ? "Review Lesson"
                    : "View Lesson →"}
                </button>

              </article>
            ))}
          </div>

          {filteredLessons.length === 0 && (
            <div className="empty">
              <h3>No lessons found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}

        </section>

        {selected && (
          <section className="lesson-viewer" id="lesson-viewer">

            <button
              className="back-btn"
              onClick={() => setSelected(null)}
            >
              ← Back to Courses
            </button>

            <div className="lesson-header">
              <span className="lesson-icon">{selected.icon}</span>
              <div>
                <span className="category">{selected.category}</span>
                <h2>{selected.title}</h2>
                <small>⏱ {selected.duration}</small>
              </div>
            </div>

            <div className="lesson-content">
              <h3>📖 Lesson Overview</h3>
              <p>{selected.overview}</p>

              <h3>⚠️ Common Threats</h3>
              <ul>
                {selected.threats.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>

              <h3>🔍 Warning Signs</h3>
              <ul>
                {selected.signs.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>

              <h3>🛡️ Prevention Methods</h3>
              <ul>
                {selected.prevention.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="lesson-actions">
              <button
                className="secondary-btn"
                onClick={() => toggleBookmark(selected.id)}
              >
                {bookmarks.includes(selected.id)
                  ? "🔖 Remove Bookmark"
                  : "🔖 Bookmark Lesson"}
              </button>

              <button
                className="primary-btn"
                onClick={() => markCompleted(selected.id)}
                disabled={completed.includes(selected.id)}
              >
                {completed.includes(selected.id)
                  ? "✓ Lesson Completed"
                  : "Mark as Completed"}
              </button>
            </div>

          </section>
        )}

        <footer>
          <h3>🛡️ CyberLearn</h3>
          <p>Learn Today. Stay Protected Tomorrow.</p>
          <small>Cybersecurity Awareness Learning Portal | Learning Modules & Content Hub</small>
          <p>Developed by Eshani K A | 4AL25CS037</p>
        </footer>

      </main>
    </div>
  );
}

export default App;
