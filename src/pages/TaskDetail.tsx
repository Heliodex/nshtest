// A task's page: a controlled switch, a priority slider, and a confirmation before a removal that cannot be undone.
import { type JSX, signal, Text, View } from "nsh"
import { NavPage } from "nsh/base"
import { Header } from "../components/Header"
import { nav } from "../nav"
import { removeTask, setTaskDone, setTaskPriority, taskById, type Task } from "../store"
import { ButtonDangerSecondary, ConfirmDialog, DoneSwitch, PickerSlider } from "../ui"

export interface TaskDetailProps {
	id: number
}

export function TaskDetail(props: TaskDetailProps): JSX.Element {
	// A closure, so the task is read where it is used and follows the store.
	const task = (): Task | undefined => taskById(props.id)
	const confirming = signal(false)
	const cancelRemove = (): void => confirming.set(false)
	const remove = (): void => {
		confirming.set(false)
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
				<View class="self-start">
					<ButtonDangerSecondary label="Remove" onPress={() => confirming.set(true)} />
				</View>
				<ConfirmDialog
					open={confirming}
					title="Remove this task?"
					confirmLabel="Remove"
					cancelLabel="Cancel"
					onConfirm={remove}
					onCancel={cancelRemove}
				/>
			</View>
		</NavPage>
	)
}
