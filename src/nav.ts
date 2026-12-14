// The navigation stack's state, created once; pages import it to navigate.
import { createNavStack } from "nsh/base"

export interface ShowcaseRoute {
	name: "showcase"
}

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

export type Route = ShowcaseRoute | TasksRoute | TaskRoute | CounterRoute

export const nav = createNavStack<Route>([{ name: "showcase" }])
