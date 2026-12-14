// The navigation stack's state, created once; pages import it to navigate.
import { createNavStack } from "nsh/base"

export interface TasksRoute {
	name: "tasks"
}

export interface TaskRoute {
	name: "task"
	id: number
}

export interface CounterRoute {
	name: "counter"
}

export type Route = TasksRoute | TaskRoute | CounterRoute

export const nav = createNavStack<Route>([{ name: "tasks" }])
