import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import "./App.css";

interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: "Low" | "Medium" | "High";
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("Low");
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");

  // Load tasks & settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("tasks");
    if (saved) setTasks(JSON.parse(saved));
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode) setDarkMode(JSON.parse(savedMode));
  }, []);

  // Save tasks & settings to localStorage
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [tasks, darkMode]);

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      text: input,
      completed: false,
      priority
    };
    setTasks([...tasks, newTask]);
    setInput("");
    setPriority("Low");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const editTask = (id: string, newText: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, text: newText } : t));
  };

  const deleteTask = (id: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const clearCompleted = () => {
    if (confirm("Delete all completed tasks?")) {
      setTasks(tasks.filter(t => !t.completed));
    }
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    const items = Array.from(tasks);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    setTasks(items);
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const remainingTasks = totalTasks - completedTasks;

  const filteredTasks = tasks.filter(t =>
    t.text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <header>
        <h1>SmartTask Pro</h1>
        <button className="mode-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </header>

      <form onSubmit={addTask} className="task-form">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Add a new task..."
        />
        <select value={priority} onChange={e => setPriority(e.target.value as Task["priority"])}>
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <div className="task-info">
        <p>
          Total: {totalTasks} | Completed: {completedTasks} | Remaining: {remainingTasks}
        </p>
        <button onClick={clearCompleted}>Clear Completed</button>
      </div>

      <input
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="task-search"
      />

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="tasks">
          {(provided: any) => (
            <ul {...provided.droppableProps} ref={provided.innerRef} className="task-list">
              {filteredTasks.map((task, index) => (
                <Draggable key={task.id} draggableId={task.id} index={index}>
                  {(provided: any) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={`task-item ${task.completed ? "completed" : ""} ${task.priority.toLowerCase()}`}
                    >
                      <span
                        onClick={() => toggleTask(task.id)}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => editTask(task.id, e.currentTarget.textContent || "")}
                      >
                        {task.text}
                      </span>
                      <span className="priority-label">{task.priority}</span>
                      <button onClick={() => deleteTask(task.id)}>Delete</button>
                    </li>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </ul>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}

export default App;
