// The main page: every component in the app's ui layer, displayed for experimenting with the design.
import { type JSX, List, Scroll, signal, Text, View } from "nsh"
import { Button, Input, NavPage } from "nsh/base"
import { Header } from "../components/Header"
import { nav } from "../nav"
import { allTasks, doneCount, openCount } from "../store"
import {
	ButtonDangerPrimary,
	ButtonDangerSecondary,
	ButtonPrimary,
	ButtonSecondary,
	DoneSwitch,
	FilterChip,
	foregroundWash,
	PickerSlider,
	Stat,
} from "../ui"

export interface SectionProps {
	title: string
	children: JSX.Element
}

const Section = (props: SectionProps): JSX.Element => (
	<View class="gap-2">
		<Text class="text-base font-semibold text-foreground">{props.title}</Text>
		{props.children}
	</View>
)

export function Showcase(): JSX.Element {
	const filter = signal<"all" | "open" | "done">("all")
	const notifications = signal(false)
	const level = signal(3)
	const draft = signal("")
	return (
		<NavPage title="UI Demo" header={<Header title="UI Demo" />}>
			<Scroll class="flex-1" testID="showcase-scroll">
				<View class="gap-5 p-4 pb-[env(safe-area-inset-bottom)]">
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
					<Section title="Filter chips">
						<View class="flex-row gap-1 self-start rounded-full border border-foreground/30 bg-foreground/10 p-1">
							<FilterChip
								label="All"
								selected={() => filter() === "all"}
								onPress={() => filter.set("all")}
							/>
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
					</Section>
					<Section title="Stats">
						<View class="flex-row gap-2 rounded-(--radius) border border-border p-3">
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
						<View class="flex-row items-center gap-3 rounded-(--radius) border border-border p-3">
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
								backgroundColor: foregroundWash(0.25),
								boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.18)",
							}}
						/>
						<Text class="text-xs text-muted-foreground">{`Input: ${draft()}`}</Text>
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
		</NavPage>
	)
}
