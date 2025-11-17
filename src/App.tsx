import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./App.css";

type DropResultType = import("@hello-pangea/dnd").DropResult;
type DroppableProvidedType = import("@hello-pangea/dnd").DroppableProvided;
type DraggableProvidedType = import("@hello-pangea/dnd").DraggableProvided;

interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: "Low" | "Medium" | "High";
  createdAt: string;
  dueDate?: string;
  category?: string;
  starred?: boolean;
  notes?: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("Low");
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const [category, setCategory] = useState("General");
  const [showCompleted, setShowCompleted] = useState(true);

  const [editTask, setEditTask] = useState<Task | null>(null);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [editText, setEditText] = useState("");

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [onConfirm, setOnConfirm] = useState<() => void>(() => {});

  const openPopup = (message: string, action: () => void) => {
    setPopupMessage(message);
    setOnConfirm(() => action);
    setShowPopup(true);
  };

  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) setTasks(JSON.parse(savedTasks));

    const savedMode = localStorage.getItem("darkMode");
    if (savedMode) setDarkMode(JSON.parse(savedMode));
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [tasks, darkMode]);

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      text: input.trim(),
      completed: false,
      priority,
      category,
      createdAt: new Date().toISOString(),
    };

    setTasks([newTask, ...tasks]);
    setInput("");
    setPriority("Low");
    setCategory("General");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const toggleStar = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t)));
  };

  const startEdit = (task: Task) => {
    setEditTask(task);
    setEditText(task.text);
    setShowEditPopup(true);
  };

  const saveEdit = () => {
    if (editTask) {
      setTasks(tasks.map((t) =>
        t.id === editTask.id
          ? { ...t, text: editText, priority: editTask.priority, category: editTask.category }
          : t
      ));
    }
    setShowEditPopup(false);
    setEditTask(null);
    setEditText("");
  };

  const deleteTask = (id: string) => {
    openPopup("Delete this task?", () => {
      setTasks(tasks.filter((t) => t.id !== id));
      setShowPopup(false);
    });
  };

  const clearCompleted = () => {
    openPopup("Delete all completed tasks?", () => {
      setTasks(tasks.filter((t) => !t.completed));
      setShowPopup(false);
    });
  };

  const onDragEnd = (result: DropResultType) => {
    if (!result.destination) return;
    const items = Array.from(tasks);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    setTasks(items);
  };

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;

  let filtered = tasks.filter((t) => t.text.toLowerCase().includes(search.toLowerCase()));
  if (!showCompleted) filtered = filtered.filter((t) => !t.completed);

  if (sortBy === "Priority") {
    filtered.sort(
      (a, b) =>
        ({ High: 3, Medium: 2, Low: 1 }[b.priority] - { High: 3, Medium: 2, Low: 1 }[a.priority])
    );
  } else if (sortBy === "Oldest") {
    filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else {
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return (
    <div className={`app ${darkMode ? "dark" : ""}`}>
      <header>
        <h1>🌟 SmartTask Pro+</h1>
        <button className="mode-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light" : "🌙 Dark"}
        </button>
      </header>

      <form onSubmit={addTask} className="task-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new task..."
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as Task["priority"])}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>General</option>
          <option>Work</option>
          <option>Personal</option>
          <option>Shopping</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <div className="task-info">
        <p>Total: {total} | ✅ {completed} | ⏳ {remaining}</p>
        <div className="filters">
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option>Newest</option>
            <option>Oldest</option>
            <option>Priority</option>
          </select>
          <label>
            <input type="checkbox" checked={showCompleted} onChange={() => setShowCompleted(!showCompleted)} />
            Show completed
          </label>
          <button onClick={clearCompleted}>Clear Done</button>
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="tasks">
          {(provided: DroppableProvidedType) => (
            <ul {...provided.droppableProps} ref={provided.innerRef} className="task-list">
              {filtered.map((task, index) => (
                <Draggable key={task.id} draggableId={task.id} index={index}>
                  {(provided: DraggableProvidedType) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={`task-item ${task.completed ? "completed" : ""} ${task.priority.toLowerCase()}`}
                    >
                      <div className="task-left">
                        <input type="checkbox" checked={task.completed} onChange={() => toggleTask(task.id)} />
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) =>
                            setTasks(tasks.map((t) =>
                              t.id === task.id ? { ...t, text: e.currentTarget.textContent || "" } : t
                            ))
                          }
                        >
                          {task.text}
                        </span>
                        {task.starred && <span className="star">⭐</span>}
                      </div>
                      <div className="task-right">
                        <span className="priority">{task.priority}</span>
                        <button onClick={() => toggleStar(task.id)}>★</button>
                        <button onClick={() => startEdit(task)}>✏️</button>
                        <button onClick={() => deleteTask(task.id)}>🗑️</button>
                      </div>
                    </li>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </ul>
          )}
        </Droppable>
      </DragDropContext>

      {/* Edit popup */}
      {showEditPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <p>Edit Task</p>
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
            />
            <div className="popup-actions">
              <button className="yes" onClick={saveEdit}>Save</button>
              <button className="no" onClick={() => setShowEditPopup(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete/Clear popup */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-box">
            <p>{popupMessage}</p>
            <div className="popup-actions">
              <button className="yes" onClick={onConfirm}>Yes</button>
              <button className="no" onClick={() => setShowPopup(false)}>No</button>
            </div>
          </div>
        </div>
      )}

      <footer>
        <p>✨ SmartTask Pro+ © 2025 — Powered by React & TypeScript</p>
      </footer>
    </div>
  );
}
