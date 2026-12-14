// A task's page: a controlled switch, a priority slider, and a system alert before a removal that cannot be undone.
import { type JSX, Text, View } from "nsh"
import { AlertDialog, Button, NavPage } from "nsh/base"
import { Header } from "../components/Header"
import { nav } from "../nav"
import { removeTask, setTaskDone, setTaskPriority, taskById, type Task } from "../store"
import { DoneSwitch, PickerSlider } from "../ui"

export interface TaskDetailProps {
	id: number
}

export function TaskDetail(props: TaskDetailProps): JSX.Element {
	// A closure, so the task is read where it is used and follows the store.
	const task = (): Task | undefined => taskById(props.id)
	const confirmRemove = async (): Promise<void> => {
		const { action } = await AlertDialog.show({
			title: "Remove this task?",
			actions: [
				{ id: "cancel", label: "Cancel", role: "cancel" },
				{ id: "remove", label: "Remove", role: "destructive" },
			],
		})
		if (action !== "remove") return
		nav.pop()
		removeTask(props.id)
	}
	return (
		<NavPage title="Task" header={<Header title="Task" />}>
			<View class="flex-1 gap-4 p-4 pb-[env(safe-area-inset-bottom)]">
				<Text class="text-lg text-foreground">{task()?.title}</Text>
				<DoneSwitch
					checked={() => task()?.done ?? false}
					label="Done"
					onChange={checked => setTaskDone(props.id, checked)}
				/>
				<View class="gap-2">
					<Text class="text-foreground">{`Priority: ${task()?.priority ?? 3}`}</Text>
					<PickerSlider
						value={() => task()?.priority ?? 3}
						min={1}
						max={5}
						label="Priority"
						onChange={value => setTaskPriority(props.id, value)}
					/>
					<Text class="text-xs text-muted-foreground">1 is someday, 5 is today.</Text>
				</View>
				<Button
					onPress={confirmRemove}
					class="cursor-pointer self-start rounded-(--radius) border border-destructive px-4 py-2 transition-colors hover:bg-destructive/20 active:opacity-60"
				>
					<Text class="text-destructive">Remove</Text>
				</Button>
			</View>
		</NavPage>
	)
}
