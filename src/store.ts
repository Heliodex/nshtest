// The app's state: its signal stays private, pages read and change it through these functions.
import { signal } from "nsh"

export interface Task {
	id: number
	title: string
	done: boolean
	priority: number
}

export const FILTERS = Object.freeze(["all", "open", "done"] as const)
export type TaskFilter = (typeof FILTERS)[number]

const tasks = signal<Task[]>([
	{ id: 1, title: "Read the coding guides", done: true, priority: 2 },
	{ id: 2, title: "Write the first page", done: false, priority: 4 },
	{ id: 3, title: "Build a complex example", done: false, priority: 5 },
	{ id: 4, title: "Water the plants", done: false, priority: 1 },
])

/** Every task (tracked where it is read). */
export const allTasks = (): Task[] => tasks()

/** One task, or undefined once it is removed (tracked where it is read). */
export const taskById = (id: number): Task | undefined => tasks().find(task => task.id === id)

/** The tasks a filter and a search query leave visible (tracked where it is read). */
export function visibleTasks(filter: TaskFilter, query: string): Task[] {
	const q = query.trim().toLowerCase()
	return tasks().filter(
		task => (filter === "all" || (filter === "done") === task.done) && (!q || task.title.toLowerCase().includes(q)),
	)
}

/** How many tasks are still open (tracked where it is read). */
export const openCount = (): number => tasks().filter(task => !task.done).length

/** How many tasks are done (tracked where it is read). */
export const doneCount = (): number => tasks().filter(task => task.done).length

/** Adds a task at the middle priority; a blank title adds nothing and answers false. */
export function addTask(title: string): boolean {
	const trimmed = title.trim()
	if (!trimmed) return false
	const id = tasks().reduce((max, task) => Math.max(max, task.id), 0) + 1
	tasks.update(list => [...list, { id, title: trimmed, done: false, priority: 3 }])
	return true
}

/** Sets whether a task is done: a new array, a new object for the changed task. */
export const setTaskDone = (id: number, done: boolean): void =>
	tasks.update(list => list.map(task => (task.id === id ? { ...task, done } : task)))

/** Sets a task's priority, rounded and held between 1 and 5. */
export function setTaskPriority(id: number, priority: number): void {
	const value = Math.min(5, Math.max(1, Math.round(priority)))
	tasks.update(list => list.map(task => (task.id === id ? { ...task, priority: value } : task)))
}

/** Removes a task. */
export const removeTask = (id: number): void => tasks.update(list => list.filter(task => task.id !== id))

/** Removes every done task. */
export const clearDone = (): void => tasks.update(list => list.filter(task => !task.done))
