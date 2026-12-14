// The task list page: counts, a draft input, search, filters and a virtualized list.
import { type JSX, List, signal, Text, View } from "nsh"
import { Button, Input, NavPage } from "nsh/base"
import { Header } from "../components/Header"
import { nav } from "../nav"
import { addTask, clearDone, doneCount, openCount, type TaskFilter, visibleTasks } from "../store"
import { FilterChip, foregroundWash, ButtonSecondary, ButtonPrimary, Stat } from "../ui"

export function TaskList(): JSX.Element {
	// Transient view state belongs to the page that renders it.
	const draft = signal("")
	const query = signal("")
	const filter = signal<TaskFilter>("all")
	const submit = (): void => {
		if (addTask(draft())) draft.set("")
	}
	return (
		<NavPage title="Taskboard" header={<Header title="Taskboard" />}>
			<View class="flex-1 gap-3 p-4 pb-[env(safe-area-inset-bottom)]">
				<View class="flex-row gap-2 rounded-(--radius) border border-border p-3">
					<Stat value={openCount} label="open" />
					<Stat value={doneCount} label="done" />
					<Stat value={() => openCount() + doneCount()} label="total" />
				</View>
				<View class="flex-row items-center gap-2">
					<Input
						value={draft()}
						onChange={({ value }) => draft.set(value)}
						onSubmit={submit}
						placeholder="New task"
						testID="new-task"
						class="flex-1 rounded-(--radius) border border-foreground/30 px-3 py-2 text-foreground transition-colors hover:border-foreground/50"
						style={{
							backgroundColor: foregroundWash(0.25),
							boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.18)",
						}}
					/>
					<ButtonPrimary label="Add" disabled={() => !draft().trim()} onPress={submit} />
				</View>
				<Input
					value={query()}
					onChange={({ value }) => query.set(value)}
					placeholder="Search tasks"
					testID="search"
					class="rounded-(--radius) border border-foreground/30 px-3 py-2 text-foreground transition-colors hover:border-foreground/50"
					style={{
						backgroundColor: foregroundWash(0.25),
						boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.18)",
					}}
				/>
				<View class="flex-row items-center gap-2">
					<View class="flex-row gap-1 rounded-full border border-foreground/30 bg-foreground/10 p-1">
						<FilterChip label="All" selected={() => filter() === "all"} onPress={() => filter.set("all")} />
						<FilterChip
							label="Open"
							selected={() => filter() === "open"}
							onPress={() => filter.set("open")}
						/>
						<FilterChip
							label="Done"
							selected={() => filter() === "done"}
							onPress={() => filter.set("done")}
						/>
					</View>
					<View class="flex-1" />
					<ButtonSecondary label="Clear done" disabled={() => doneCount() === 0} onPress={clearDone} />
				</View>
				<List
					each={visibleTasks(filter(), query())}
					keyExtractor={task => String(task.id)}
					estimatedItemSize={56}
					empty={<Text class="p-3 text-muted-foreground">No tasks match.</Text>}
					class="flex-1">
					{/* A cell shows other rows as it is reused: read the item where it is used, keep no state here. */}
					{task => (
						<Button
							onPress={() => nav.push({ name: "task", id: task().id })}
							class="cursor-pointer flex-row items-center gap-3 rounded-(--radius) p-3 transition-colors hover:bg-muted active:bg-muted">
							<Text
								class="flex-1 text-foreground"
								classList={{ "text-muted-foreground line-through": task().done }}>
								{task().title}
							</Text>
							<Text class="text-xs text-muted-foreground">{`Priority ${task().priority}`}</Text>
							<Text
								class="text-xs font-semibold text-muted-foreground"
								classList={{ "text-primary": task().done }}>
								{task().done ? "Done" : "Open"}
							</Text>
						</Button>
					)}
				</List>
				<View class="flex-row items-center gap-2">
					<ButtonSecondary label="Counter" onPress={() => nav.push({ name: "counter" })} />
					<Text class="flex-1 text-right text-xs text-muted-foreground">Tap a task for details</Text>
				</View>
			</View>
		</NavPage>
	)
}
