// The app's state: its signal stays private, pages read and change it through these functions.
import { signal } from "nsh"

export interface Task {
	id: number
	title: string
	done: boolean
	priority: number
}

export const FILTERS = ["all", "open", "done"] as const
export type TaskFilter = (typeof FILTERS)[number]

const tasks = signal<Task[]>([
	{ id: 1, title: "Read the coding guides", done: true, priority: 2 },
	{ id: 2, title: "Write the first page", done: false, priority: 4 },
	{ id: 3, title: "Build a complex example", done: false, priority: 5 },
	{ id: 4, title: "Water the plants", done: false, priority: 1 },
])
let nextId = 5

/** Every task (tracked where it is read). */
export const allTasks = () => tasks()

/** One task, or undefined once it is removed (tracked where it is read). */
export const taskById = (id: number) => tasks().find((task) => task.id === id)

/** The tasks a filter and a search query leave visible (tracked where it is read). */
export function visibleTasks(filter: TaskFilter, query: string) {
	const q = query.trim().toLowerCase()
	return tasks().filter(
		(task) =>
			(filter === "all" || (filter === "done") === task.done) &&
			(!q || task.title.toLowerCase().includes(q)),
	)
}

/** How many tasks are still open (tracked where it is read). */
export const openCount = () => tasks().filter((task) => !task.done).length

/** How many tasks are done (tracked where it is read). */
export const doneCount = () => tasks().filter((task) => task.done).length

/** Adds a task at the middle priority; a blank title adds nothing and answers false. */
export function addTask(title: string) {
	const trimmed = title.trim()
	if (!trimmed) return false
	tasks.update((list) => [...list, { id: nextId++, title: trimmed, done: false, priority: 3 }])
	return true
}

/** Sets whether a task is done: a new array, a new object for the changed task. */
export function setTaskDone(id: number, done: boolean) {
	tasks.update((list) => list.map((task) => (task.id === id ? { ...task, done } : task)))
}

/** Sets a task's priority, rounded and held between 1 and 5. */
export function setTaskPriority(id: number, priority: number) {
	const value = Math.min(5, Math.max(1, Math.round(priority)))
	tasks.update((list) => list.map((task) => (task.id === id ? { ...task, priority: value } : task)))
}

/** Removes a task. */
export function removeTask(id: number) {
	tasks.update((list) => list.filter((task) => task.id !== id))
}

/** Removes every done task. */
export function clearDone() {
	tasks.update((list) => list.filter((task) => !task.done))
}
