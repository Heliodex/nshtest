// The main page: every component in the app's ui layer, displayed for experimenting with the design.
import { type JSX, List, Scroll, signal, Text, token, View } from "nsh"
import { Button, Input, NavPage } from "nsh/base"
import { Header } from "../components/Header"
import { nav } from "../nav"
import { allTasks, doneCount, openCount } from "../store"
import {
	ButtonDangerPrimary,
	ButtonDangerSecondary,
	ButtonPrimary,
	ButtonSecondary,
	ConfirmDialog,
	DoneSwitch,
	FilterGroup,
	PickerCheckbox,
	PickerSelect,
	PickerSlider,
	Stat,
} from "../ui"

export interface SectionProps {
	title: string
	children: JSX.Element
}

const Section = (props: SectionProps): JSX.Element => (
	<View class="flex-1 basis-80 gap-2">
		<Text class="text-base font-semibold text-foreground">{props.title}</Text>
		{props.children}
	</View>
)

export function Showcase(): JSX.Element {
	const filter = signal<"all" | "open" | "done">("all")
	const notifications = signal(false)
	const level = signal(3)
	const draft = signal("")
	const many = signal("all")
	const fruit = signal("banana")
	const checks = signal<string[]>(["design"])
	const parentState = (): boolean | "indeterminate" =>
		checks().length === 3 ? true : checks().length === 0 ? false : "indeterminate"
	const setCheck =
		(label: string) =>
		(checked: boolean): void => {
			checks.set(checked ? [...checks(), label] : checks().filter(item => item !== label))
		}
	const dialogOpen = signal(false)
	const dialogAnswer = signal("")
	const closeDialog = (answer: string) => (): void => {
		dialogOpen.set(false)
		dialogAnswer.set(answer)
	}
	return (
		<NavPage title="UI Demo" header={<Header title="UI Demo" />}>
			<Scroll class="flex-1" testID="showcase-scroll">
				<View class="flex-row flex-wrap items-start gap-5 p-4 pb-[env(safe-area-inset-bottom)]">
					<Section title="Buttons">
						<View class="flex-row flex-wrap gap-2">
							<ButtonPrimary label="Primary" onPress={() => undefined} />
							<ButtonSecondary label="Secondary" onPress={() => undefined} />
						</View>
						<View class="flex-row flex-wrap gap-2">
							<ButtonDangerPrimary label="Danger primary" onPress={() => undefined} />
							<ButtonDangerSecondary label="Danger secondary" onPress={() => undefined} />
						</View>
						<View class="flex-row flex-wrap gap-2">
							<ButtonPrimary label="Primary disabled" disabled={() => true} onPress={() => undefined} />
							<ButtonSecondary
								label="Secondary disabled"
								disabled={() => true}
								onPress={() => undefined}
							/>
							<ButtonDangerPrimary
								label="Danger disabled"
								disabled={() => true}
								onPress={() => undefined}
							/>
							<ButtonDangerSecondary
								label="Danger secondary disabled"
								disabled={() => true}
								onPress={() => undefined}
							/>
						</View>
					</Section>
					<Section title="Dialog">
						<View class="self-start">
							<ButtonSecondary label="Open dialog" onPress={() => dialogOpen.set(true)} />
						</View>
						<Text class="text-xs text-muted-foreground">{`Dialog: ${dialogAnswer()}`}</Text>
					</Section>
					<Section title="Filter chips">
						<FilterGroup
							options={[
								{ value: "all", label: "All" },
								{ value: "open", label: "Open" },
								{ value: "done", label: "Done" },
							]}
							value={filter}
							onChange={value => filter.set(value)}
						/>
					</Section>
					<Section title="Stats">
						<View class="flex-row gap-2 rounded-(--radius) border border-border p-3 shadow-md">
							<Stat value={openCount} label="open" />
							<Stat value={doneCount} label="done" />
							<Stat value={() => openCount() + doneCount()} label="total" />
						</View>
					</Section>
					<Section title="Switch">
						<DoneSwitch
							checked={notifications}
							label="Notifications"
							onChange={value => notifications.set(value)}
						/>
					</Section>
					<Section title="Slider">
						<View class="flex-row items-center gap-3 rounded-(--radius) border border-border p-3 shadow-md">
							<Text class="text-foreground">Level</Text>
							<PickerSlider
								value={level}
								min={1}
								max={5}
								label="Level"
								onChange={value => level.set(value)}
							/>
						</View>
					</Section>
					<Section title="Input">
						<Input
							value={draft()}
							onChange={({ value }) => draft.set(value)}
							placeholder="Type something"
							testID="demo-input"
							class="rounded-(--radius) border border-foreground/30 px-3 py-2 text-foreground transition-colors hover:border-foreground/50"
							style={{
								backgroundColor: token("muted"),
								boxShadow:
									"0 1px 2px rgba(0, 0, 0, 0.08), inset 0 3px 6px rgba(0, 0, 0, 0.3), inset 0 -2px 3px rgba(255, 255, 255, 0.16)",
							}}
						/>
						<Text class="text-xs text-muted-foreground">{`Input: ${draft()}`}</Text>
					</Section>
					<Section title="Long button labels">
						<ButtonPrimary
							label="Primary with a fairly long label that wraps across several lines inside the button"
							onPress={() => undefined}
						/>
						<ButtonSecondary
							label="Secondary with a fairly long label that should wrap across several lines inside the button"
							onPress={() => undefined}
						/>
						<ButtonDangerPrimary
							label="Danger primary with a fairly long label that wraps across several lines inside the button"
							onPress={() => undefined}
						/>
						<ButtonDangerSecondary
							label="Danger secondary with a fairly long label that wraps across several lines inside the button"
							onPress={() => undefined}
						/>
					</Section>
					<Section title="Filter chips (many)">
						<FilterGroup
							options={[
								{ value: "all", label: "All" },
								{ value: "bugs", label: "Bugs" },
								{ value: "design", label: "Design" },
								{ value: "docs", label: "Docs" },
								{ value: "research", label: "Research" },
								{ value: "marketing", label: "Marketing" },
								{ value: "release", label: "Release" },
								{ value: "support", label: "Support" },
							]}
							value={many}
							onChange={value => many.set(value)}
						/>
						<Text class="text-xs text-muted-foreground">{`Selected: ${many()}`}</Text>
					</Section>
					<Section title="Select">
						<PickerSelect
							label="Fruit"
							options={[
								{ value: "apple", label: "Apple" },
								{ value: "banana", label: "Banana" },
								{ value: "cherry", label: "Cherry" },
								{ value: "mango", label: "Mango" },
							]}
							value={fruit}
							onChange={value => fruit.set(value)}
						/>
						<Text class="text-xs text-muted-foreground">{`Selected: ${fruit()}`}</Text>
					</Section>
					<Section title="Checkboxes">
						<PickerCheckbox
							checked={parentState}
							label="Select all"
							onChange={checked => checks.set(checked ? ["design", "docs", "release"] : [])}
						/>
						<PickerCheckbox
							checked={() => checks().includes("design")}
							label="Design"
							onChange={setCheck("design")}
						/>
						<PickerCheckbox
							checked={() => checks().includes("docs")}
							label="Docs"
							onChange={setCheck("docs")}
						/>
						<PickerCheckbox
							checked={() => checks().includes("release")}
							label="Release"
							onChange={setCheck("release")}
						/>
					</Section>
					<Section title="Joined buttons">
						<View class="flex-row">
							<ButtonPrimary label="Join left" class="rounded-r-none" onPress={() => undefined} />
							<ButtonPrimary label="Join center" class="-ml-px rounded-none" onPress={() => undefined} />
							<ButtonPrimary label="Join right" class="-ml-px rounded-l-none" onPress={() => undefined} />
						</View>
						<View class="flex-row">
							<ButtonSecondary label="One" class="rounded-r-none" onPress={() => undefined} />
							<ButtonSecondary label="Two" class="-ml-px rounded-none" onPress={() => undefined} />
							<ButtonSecondary label="Three" class="-ml-px rounded-l-none" onPress={() => undefined} />
						</View>
						<View class="flex-row">
							<ButtonDangerPrimary label="Delete" class="rounded-r-none" onPress={() => undefined} />
							<ButtonDangerSecondary
								label="Cancel"
								class="-ml-px rounded-l-none"
								onPress={() => undefined}
							/>
						</View>
					</Section>
					<Section title="List">
						<List
							each={allTasks()}
							keyExtractor={task => String(task.id)}
							estimatedItemSize={56}
							class="h-44">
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
					</Section>
					<Section title="Navigate">
						<View class="flex-row gap-2">
							<ButtonPrimary label="Open Taskboard" onPress={() => nav.push({ name: "tasks" })} />
							<ButtonSecondary label="Open Counter" onPress={() => nav.push({ name: "counter" })} />
						</View>
					</Section>
				</View>
			</Scroll>
			<ConfirmDialog
				open={dialogOpen}
				title="Delete this item?"
				confirmLabel="Delete"
				cancelLabel="Cancel"
				onConfirm={closeDialog("deleted")}
				onCancel={closeDialog("cancelled")}
			/>
		</NavPage>
	)
}
