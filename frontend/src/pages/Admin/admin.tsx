
import { useState } from "react";

function Admin() {
  const [users, setUsers] = useState([
    { name: "Rahul Sharma", email: "rahul@gmail.com", active: true },
    { name: "Priya Patel", email: "priya@gmail.com", active: true },
    { name: "Aman Verma", email: "aman@gmail.com", active: false },
    { name: "Sneha Rao", email: "sneha@gmail.com", active: true },
  ]);

  const [search, setSearch] = useState("");

  const [courses, setCourses] = useState([
    "Cybersecurity Basics",
    "Password Security",
    "Phishing Awareness",
    "Network Security",
  ]);

  const [newCourse, setNewCourse] = useState("");

  const activeUsers = users.filter((user) => user.active).length;

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase())
  );

  function toggleStatus(email: string) {
    setUsers((previous) =>
      previous.map((user) =>
        user.email === email
          ? { ...user, active: !user.active }
          : user
      )
    );
  }

  function addCourse() {
    const course = newCourse.trim();

    if (course && !courses.includes(course)) {
      setCourses((previous) => [...previous, course]);
      setNewCourse("");
    }
  }

  function deleteCourse(course: string) {
    setCourses((previous) =>
      previous.filter((item) => item !== course)
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Admin Panel 🛡️</h1>
        <p className="mt-2 text-gray-400">
          Manage users and courses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
          <p className="text-gray-400">Total Users</p>
          <h2 className="text-3xl font-bold text-cyan-400">{users.length}</h2>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
          <p className="text-gray-400">Active Users</p>
          <h2 className="text-3xl font-bold text-green-400">{activeUsers}</h2>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
          <p className="text-gray-400">Total Courses</p>
          <h2 className="text-3xl font-bold text-purple-400">{courses.length}</h2>
        </div>
      </div>

      {/* User Management */}
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-5">User Management</h2>

        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-5 p-3 rounded-lg bg-slate-800 text-white border border-slate-700"
        />

        {filteredUsers.map((user) => (
          <div key={user.email} className="flex flex-wrap justify-between gap-3 p-3 border-b border-slate-700 text-white">
            <span>{user.name} — {user.email}</span>
            <button
              onClick={() => toggleStatus(user.email)}
              className="bg-cyan-500 text-slate-950 px-3 py-2 rounded-lg"
            >
              {user.active ? "Deactivate" : "Activate"}
            </button>
          </div>
        ))}
      </div>

      {/* Course Management */}
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-5">
          Course Management 📚
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Enter new course name"
            value={newCourse}
            onChange={(e) => setNewCourse(e.target.value)}
            className="flex-1 p-3 rounded-lg bg-slate-800 text-white border border-slate-700"
          />

          <button
            onClick={addCourse}
            className="bg-cyan-500 text-slate-950 px-5 py-3 rounded-lg font-bold"
          >
            + Add Course
          </button>
        </div>

        <div className="space-y-3">
          {courses.map((course) => (
            <div key={course} className="flex justify-between items-center bg-slate-800 p-4 rounded-lg">
              <span className="text-white">{course}</span>

              <button
                onClick={() => deleteCourse(course)}
                className="text-red-400 hover:text-red-300"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;
