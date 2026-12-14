// The app's styled controls, built on nsh/base's unstyled behavior.
// Pages compose these; they never style nsh/base controls themselves.
import { Text, View } from "nsh"
import { Button, Slider, Switch } from "nsh/base"

/** A headline figure with its caption, in one line each so tests can read them. */
export function Stat(props: { value: () => number; label: string }) {
	return (
		<View class="flex-1 items-center gap-0.5">
			<Text class="text-xl font-semibold text-foreground">{props.value()}</Text>
			<Text class="text-xs text-muted-foreground">{props.label}</Text>
		</View>
	)
}

/** A filter choice: the selected one is filled with the primary color. */
export function FilterChip(props: { label: string; selected: () => boolean; onPress: () => void }) {
	return (
		<Button
			onPress={props.onPress}
			class={
				props.selected()
					? "rounded-full bg-primary px-3 py-1.5 transition-colors"
					: "rounded-full bg-muted px-3 py-1.5 transition-colors active:bg-muted/70"
			}
		>
			<Text class={props.selected() ? "text-primary-foreground" : "text-foreground"}>{props.label}</Text>
		</Button>
	)
}

/** The one primary action of a section. */
export function PrimaryButton(props: { label: string; disabled?: () => boolean; onPress: () => void }) {
	return (
		<Button
			disabled={props.disabled ? props.disabled() : undefined}
			onPress={props.onPress}
			class="rounded-(--radius) bg-primary px-4 py-2 active:opacity-60 disabled:opacity-40"
		>
			<Text class="text-primary-foreground">{props.label}</Text>
		</Button>
	)
}

/** A secondary action: bordered, quiet until pressed. */
export function GhostButton(props: { label: string; disabled?: () => boolean; onPress: () => void }) {
	return (
		<Button
			disabled={props.disabled ? props.disabled() : undefined}
			onPress={props.onPress}
			class="rounded-(--radius) border border-border px-4 py-2 active:opacity-60 disabled:opacity-40"
		>
			<Text class="text-foreground">{props.label}</Text>
		</Button>
	)
}

/** A slider with its value beside it: a sunken rail, a primary fill, a round thumb. */
export function PickerSlider(props: {
	value: () => number
	min: number
	max: number
	step?: number
	label: string
	onChange: (value: number) => void
}) {
	return (
		<Slider
			value={props.value()}
			min={props.min}
			max={props.max}
			step={props.step ?? 1}
			accessibilityLabel={props.label}
			onChange={({ value }) => {
				if (typeof value === "number") props.onChange(value)
			}}
			class="flex-1 flex-row items-center gap-2"
			trackClass="h-6 flex-1 justify-center px-2 cursor-pointer"
			indicatorClass="h-1.5 rounded-full border border-border bg-muted"
			rangeClass="rounded-full bg-primary"
			thumbClass="size-5 rounded-full border-2 border-foreground bg-background transition duration-150"
		>
			<Text class="w-8 text-right text-foreground">{props.value()}</Text>
		</Slider>
	)
}

/** A switch with its label after the track, sliding with a transition. */
export function DoneSwitch(props: { checked: () => boolean; label: string; onChange: (checked: boolean) => void }) {
	return (
		<Switch
			checked={props.checked()}
			onChange={({ checked }) => props.onChange(checked)}
			class="flex-row items-center gap-3"
			trackClass="w-11 rounded-full border border-border bg-muted p-0.5 transition-colors checked:bg-primary"
			thumbClass="size-5 rounded-full border-2 border-foreground bg-background transition-transform checked:translate-x-5"
		>
			<Text class="text-foreground">{props.label}</Text>
		</Switch>
	)
}
