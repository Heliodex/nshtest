// The app's styled controls, built on nsh/base's unstyled behavior.
// Pages compose these; they never style nsh/base controls themselves.
import { createAnimatedValue, effect, type JSX, reduceMotion, Text, token, View } from "nsh"
import { Button, Slider, Switch } from "nsh/base"

/** Joins class-name parts, dropping the falsy ones a condition left behind. */
export const cx = (...parts: (string | false | undefined)[]): string => parts.filter(Boolean).join(" ")

/** The shape every button in the app shares; variants add only their colors. */
const buttonBaseClass =
	"cursor-pointer rounded-(--radius) px-4 py-2 transition-colors active:opacity-60 disabled:opacity-40"

/** The foreground token at an opacity, as a wash over the page background. */
export function foregroundWash(opacity: number): string {
	const foreground = token("foreground")
	if (!foreground.startsWith("#") || foreground.length < 7) return token("muted")
	const alpha = Math.round(opacity * 255)
		.toString(16)
		.padStart(2, "0")
	return `${foreground.slice(0, 7)}${alpha}`
}

export interface StatProps {
	value(): number
	label: string
}

/** A headline figure with its caption, in one line each so tests can read them. */
export const Stat = (props: StatProps): JSX.Element => (
	<View class="flex-1 items-center gap-0.5">
		<Text class="text-xl font-semibold text-foreground">{props.value()}</Text>
		<Text class="text-xs text-muted-foreground">{props.label}</Text>
	</View>
)

export interface FilterChipProps {
	label: string
	selected(): boolean
	onPress(): void
}

/** A filter choice inside a segmented track: the selected one is filled with the primary color. */
export const FilterChip = (props: FilterChipProps): JSX.Element => (
	<Button
		onPress={props.onPress}
		class={cx(
			"cursor-pointer rounded-full px-3 py-1.5 transition-colors",
			props.selected() ? "bg-primary hover:bg-primary/90" : "hover:bg-foreground/10 active:bg-foreground/15",
		)}>
		<Text class="text-foreground" classList={{ "text-primary-foreground": props.selected() }}>
			{props.label}
		</Text>
	</Button>
)

export interface ButtonPrimaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
}

/** The one primary action of a section. */
export const ButtonPrimary = (props: ButtonPrimaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(buttonBaseClass, "bg-primary hover:bg-primary/90")}>
		<Text class="text-primary-foreground">{props.label}</Text>
	</Button>
)

export interface ButtonSecondaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
}

/** A secondary action: bordered, quiet until pressed. */
export const ButtonSecondary = (props: ButtonSecondaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(buttonBaseClass, "border border-border hover:bg-muted")}>
		<Text class="text-foreground">{props.label}</Text>
	</Button>
)

export interface ButtonDangerPrimaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
}

/** A destructive action that should be hard to miss: filled red. */
export const ButtonDangerPrimary = (props: ButtonDangerPrimaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(buttonBaseClass, "bg-destructive hover:bg-destructive/90")}>
		<Text class="text-white">{props.label}</Text>
	</Button>
)

export interface ButtonDangerSecondaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
}

/** A destructive secondary action: red outline, quiet until hovered. */
export const ButtonDangerSecondary = (props: ButtonDangerSecondaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(buttonBaseClass, "border border-destructive hover:bg-destructive/20")}>
		<Text class="text-destructive">{props.label}</Text>
	</Button>
)

export interface PickerSliderProps {
	value(): number
	min: number
	max: number
	step?: number
	label: string
	onChange(value: number): void
}

/** A slider with its value beside it: a sunken rail, a primary fill, a round thumb. */
export const PickerSlider = (props: PickerSliderProps): JSX.Element => (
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
		trackClass="h-6 flex-1 justify-center px-2 cursor-pointer transition duration-150 motion-reduce:transition-none"
		indicatorClass="h-1.5 rounded-full bg-muted transition-colors duration-150 hover:bg-foreground/20"
		indicatorStyle={{ boxShadow: `inset 0 0 0 1px ${token("border")}` }}
		rangeClass="rounded-full bg-primary hover:brightness-105"
		thumbClass="size-5 cursor-pointer rounded-full border-2 border-foreground bg-background transition duration-150 hover:scale-110 hover:brightness-105 active:scale-110 active:brightness-95 data-dragging:scale-110 focus-visible:outline-3 focus-visible:outline-ring/50 motion-reduce:transition-none">
		<Text class="w-8 text-right text-foreground">{props.value()}</Text>
	</Slider>
)

export interface DoneSwitchProps {
	checked(): boolean
	label: string
	onChange(checked: boolean): void
}

/** The spring the switch knob travels on: gpui-kit's `spring_move`, 280 ms at a damping ratio of 0.85. */
const springMove = Object.freeze({ stiffness: 504, damping: 38 })

/** A switch with its label after the track, its knob springing across as it travels. */
export const DoneSwitch = (props: DoneSwitchProps): JSX.Element => {
	const travel = createAnimatedValue(props.checked() ? 1 : 0)
	effect(() => {
		const on = props.checked()
		if (reduceMotion()) travel.set(on ? 1 : 0)
		else travel.spring(on ? 1 : 0, springMove).catch(() => undefined)
	})
	return (
		<Switch
			checked={props.checked()}
			onChange={({ checked }) => props.onChange(checked)}
			class="cursor-pointer flex-row items-center gap-3"
			trackClass="w-11 cursor-pointer rounded-full border border-foreground/50 p-0.5 hover:border-foreground/70 hover:brightness-105"
			trackStyle={{
				backgroundColor: travel.interpolate({
					inputRange: [0, 1],
					outputRange: [foregroundWash(0.25), token("primary")],
				}),
			}}
			thumbClass="size-5 cursor-pointer rounded-full hover:brightness-105"
			thumbStyle={{
				backgroundColor: travel.interpolate({
					inputRange: [0, 1],
					outputRange: [token("foreground"), token("background")],
				}),
				transform: [{ translateX: travel.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }],
			}}>
			<Text class="text-foreground">{props.label}</Text>
		</Switch>
	)
}
