/**
 * To-Do List Application - Script
 * Assignment 2 – JavaScript (Evaluation 1)
 * 
 * DESCRIPTION:
 * This script handles the dynamic functionality of the To-Do List application.
 * It manages task addition, deletion, completion status, and local storage persistence.
 * 
 * JAVASCRIPT CONCEPTS USED:
 * - DOM Selection (getElementById, querySelector)
 * - Event Listeners (click, keypress)
 * - Array Manipulation (push, filter, map)
 * - JSON & localStorage (stringify, parse)
 * - DOM Manipulation (createElement, appendChild, remove)
 */

// --- 1. DOM Elements Selection ---
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');

// --- 2. State Management ---
// We use an array to store our tasks.
// Each task is an object: { id: number, text: string, completed: boolean }
let tasks = [];

// --- 3. Initialization ---
// Load tasks from localStorage when the app starts
window.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
});

// --- 4. Event Listeners ---

// Add task when button is clicked
addBtn.addEventListener('click', addTask);

// Add task when 'Enter' key is pressed in the input field
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Handle events on the list itself (Event Delegation) using the list container
// This allows us to handle clicks on dynamically added elements efficiently.
todoList.addEventListener('click', (e) => {
    const target = e.target;
    // We need to find the closest task item if a child element was clicked
    const taskItem = target.closest('.task-item');
    if (!taskItem) return;

    const taskId = Number(taskItem.dataset.id);

    // DELETE Action
    // Check if the clicked element (or its parent) is the delete button
    if (target.closest('.delete-btn')) {
        deleteTask(taskId);
    }
    
    // TOGGLE COMPLETE Action
    // Check if the clicked element is the checkbox or the task text area
    else if (target.closest('.task-content')) {
        toggleTask(taskId);
    }
});

// --- 5. Core Functions ---

/**
 * Adds a new task to the list and updates storage.
 */
function addTask() {
    const taskText = todoInput.value.trim();

    // Validation: Don't add empty tasks
    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    // Create new task object
    const newTask = {
        id: Date.now(), // Unique ID based on timestamp
        text: taskText,
        completed: false
    };

    // Update state
    tasks.push(newTask);
    
    // UI & Storage Updates
    todoInput.value = ''; // Clear input
    saveTasks();
    renderTasks(); // Re-render logic is simple for this scale
    todoInput.focus(); // Refocus input for better UX
}

/**
 * Deletes a task by ID.
 * @param {number} id - The ID of the task to delete
 */
function deleteTask(id) {
    // CHALLENGE: Updating the array efficiently
    // SOLUTION: Use filter() to create a new array excluding the task with the given ID
    tasks = tasks.filter(task => task.id !== id);
    
    saveTasks();
    renderTasks();
}

/**
 * Toggles the completed status of a task.
 * @param {number} id - The ID of the task to toggle
 */
function toggleTask(id) {
    // Map through array and flip the 'completed' boolean for the matching task
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    
    saveTasks();
    renderTasks();
}

/**
 * Renders all tasks to the DOM.
 * Clears the current list and rebuilds it based on the 'tasks' array.
 */
function renderTasks() {
    // Clear current list
    todoList.innerHTML = '';

    // Handle Empty State
    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }

    // Render each task
    tasks.forEach(task => {
        // Create List Item (li)
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id; // Store ID in DOM for retrieval later

        // Inner HTML Structure
        // Using template literals for clean code
        li.innerHTML = `
            <div class="task-content" title="Click to toggle status">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${escapeHtml(task.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete task">
                <!-- Simple SVG Icon for Delete -->
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        `;

        todoList.appendChild(li);
    });
}

// --- 6. Local Storage Functions ---

/**
 * Saves the current tasks array to localStorage.
 * CHALLENGE: localStorage only stores strings.
 * SOLUTION: Use JSON.stringify() to convert the array to a string.
 */
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

/**
 * Loads tasks from localStorage.
 */
function loadTasks() {
    const storedTasks = localStorage.getItem('todoTasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

/**
 * Utility to prevent XSS (Cross-Site Scripting)
 * Just a basic safety measure when inserting text into innerHTML.
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
