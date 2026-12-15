// The app's styled controls, built on nsh/base's unstyled behavior.
// Pages compose these; they never style nsh/base controls themselves.
import { createAnimatedValue, effect, type JSX, LayoutAnimation, reduceMotion, signal, Text, token, View } from "nsh"
import { Button, Checkbox, Select, Slider, Switch } from "nsh/base"

/** Joins class-name parts, dropping the falsy ones a condition left behind. */
export const cx = (...parts: (string | false | undefined)[]): string => parts.filter(Boolean).join(" ")

/** The shape every button in the app shares; variants add only their colors and bevel. Buttons sit raised (light on top, shadow underneath) and invert to pressed (shadow on top, soft light below, a step down) while held, flat when disabled. */
const buttonBaseClass =
	"cursor-pointer rounded-(--radius) px-4 py-2 transition duration-100 active:translate-y-px disabled:opacity-40 disabled:shadow-none"

/** The bevel's shadows for a plain button. */
const raisedShadow = "shadow-raised active:shadow-pressed"

/** The bevel's shadows for the danger secondary: its light is red-tinted instead of white, so its edges glow red rather than catch white light. */
const dangerShadow = "shadow-raised-danger active:shadow-pressed-danger"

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

export interface FilterOption<T extends string = string> {
	value: T
	label: string
}

export interface FilterGroupProps<T extends string = string> {
	options: readonly FilterOption<T>[]
	value(): T
	onChange(value: T): void
}

/** A segmented filter: the primary pill slides to the selected chip. */
export const FilterGroup = <T extends string>(props: FilterGroupProps<T>): JSX.Element => {
	const frames = signal(props.options.map(() => ({ x: 0, y: 0, width: 0, height: 0 })))
	const record = (at: number, x: number, y: number, width: number, height: number): void => {
		const current = frames()
		const frame = current[at]
		if (frame?.x !== x || frame?.y !== y || frame?.width !== width || frame?.height !== height)
			frames.set(current.map((saved, i) => (i === at ? { x, y, width, height } : saved)))
	}
	const index = (): number =>
		Math.max(
			0,
			props.options.findIndex(option => option.value === props.value()),
		)
	const selected = (): { x: number; y: number; width: number; height: number } =>
		frames()[index()] ?? { x: 5, y: 5, width: 0, height: 0 }
	const hovered = signal(-1)
	return (
		<View class="flex-row flex-wrap self-start gap-1 rounded-[20px] border border-foreground/30 bg-foreground/10 p-1 shadow-sunken max-w-full">
			<View
				class="rounded-full bg-primary shadow-raised transition-opacity duration-150"
				classList={{ "opacity-85": hovered() === index() }}
				style={{
					position: "absolute",
					top: selected().y,
					left: selected().x,
					width: selected().width,
					height: selected().height,
				}}
			/>
			<Each of={props.options}>
				{(option, at) => (
					<Button
						class={cx(
							"cursor-pointer rounded-full px-3 py-1.5 transition-colors",
							props.value() === option().value
								? undefined
								: "hover:bg-foreground/10 active:bg-foreground/15",
						)}
						onMouseEnter={() => hovered.set(at())}
						onMouseLeave={() => hovered.set(-1)}
						onLayout={({ bounds }) =>
							record(at(), bounds.origin.x, bounds.origin.y, bounds.size.width, bounds.size.height)
						}
						onPress={() => {
							if (!reduceMotion())
								LayoutAnimation.configureNext(LayoutAnimation.create(160, "easeInEaseOut"))
							props.onChange(option().value)
						}}>
						<Text
							class="text-foreground"
							classList={{ "text-primary-foreground": props.value() === option().value }}>
							{option().label}
						</Text>
					</Button>
				)}
			</Each>
		</View>
	)
}

export interface ButtonPrimaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
	class?: string
}

/** The one primary action of a section. */
export const ButtonPrimary = (props: ButtonPrimaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(
			buttonBaseClass,
			raisedShadow,
			"bg-primary hover:bg-primary/90 dark:bg-[#404040] dark:hover:bg-[#525252]",
			props.class,
		)}>
		<Text class="text-primary-foreground dark:text-white">{props.label}</Text>
	</Button>
)

export interface ButtonSecondaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
	class?: string
}

/** A secondary action: bordered, quiet until pressed. */
export const ButtonSecondary = (props: ButtonSecondaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(
			buttonBaseClass,
			raisedShadow,
			"border border-foreground/25 bg-muted hover:bg-foreground/10",
			props.class,
		)}>
		<Text class="text-foreground">{props.label}</Text>
	</Button>
)

export interface ButtonDangerPrimaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
	class?: string
}

/** A destructive action that should be hard to miss: filled red. */
export const ButtonDangerPrimary = (props: ButtonDangerPrimaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(buttonBaseClass, raisedShadow, "bg-destructive hover:bg-destructive/90", props.class)}>
		<Text class="text-white">{props.label}</Text>
	</Button>
)

export interface ButtonDangerSecondaryProps {
	label: string
	disabled?(): boolean
	onPress(): void
	class?: string
}

/** A destructive secondary action: red outline, quiet until hovered. */
export const ButtonDangerSecondary = (props: ButtonDangerSecondaryProps): JSX.Element => (
	<Button
		disabled={props.disabled ? props.disabled() : undefined}
		onPress={props.onPress}
		class={cx(
			buttonBaseClass,
			dangerShadow,
			"border border-destructive bg-destructive/10 hover:bg-destructive/20",
			props.class,
		)}>
		<Text class="text-destructive">{props.label}</Text>
	</Button>
)

export interface ConfirmDialogProps {
	open(): boolean
	title: string
	confirmLabel: string
	cancelLabel: string
	onConfirm(): void
	onCancel(): void
}

/** The spring the dialog card settles on: `spring_move`'s family, a touch softer than the switch's so the entrance reads as a fade-pop. */
const dialogSpring = Object.freeze({ stiffness: 380, damping: 34 })

/** A confirmation drawn in the window's own tree (not a native alert, whose buttons take no styles), so its buttons keep the pointer cursor and hover of the app's other buttons; it springs in as it opens and fades back out as it closes (letting input through at once while it fades, inert meanwhile), and a press on the backdrop cancels. */
export const ConfirmDialog = (props: ConfirmDialogProps): JSX.Element => {
	const shown = createAnimatedValue(0)
	const mounted = signal(props.open())
	effect(() => {
		if (props.open()) {
			mounted.set(true)
			if (reduceMotion()) shown.set(1)
			else shown.spring(1, dialogSpring).catch(() => undefined)
		} else if (reduceMotion()) {
			shown.set(0)
			mounted.set(false)
		} else
			shown
				.timing(0, { duration: 150 })
				.then(({ finished }) => {
					if (finished && !props.open()) mounted.set(false)
				})
				.catch(() => undefined)
	})
	const confirm = (): void => {
		if (props.open()) props.onConfirm()
	}
	const cancel = (): void => {
		if (props.open()) props.onCancel()
	}
	return (
		<If when={mounted()}>
			<View
				class="items-center justify-center p-4"
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					opacity: shown.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
					pointerEvents: props.open() ? "auto" : "none",
				}}>
				<View
					class="bg-black/50"
					style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
					onPress={cancel}
				/>
				<View
					class="w-full max-w-sm gap-4 rounded-(--radius) border border-border bg-popover p-5 shadow-floating"
					style={{
						transform: [
							{ scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
							{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
						],
					}}>
					<Text class="text-base font-semibold text-foreground">{props.title}</Text>
					<View class="flex-row justify-end gap-2">
						<ButtonSecondary label={props.cancelLabel} onPress={cancel} />
						<ButtonDangerPrimary label={props.confirmLabel} onPress={confirm} />
					</View>
				</View>
			</View>
		</If>
	)
}

export interface PickerSliderProps {
	value(): number
	min: number
	max: number
	step?: number
	label: string
	onChange(value: number): void
}

/** A slider with its value beside it: a sunken rail, a primary fill, a round thumb. Changes animate between steps over 180ms: a pointer jump (a click on the track) goes through a layout animation so the thumb glides to the press without snapping back on release, a key step or programmatic change glides via the displayed value, and rapid changes while dragging snap so the thumb never lags the pointer. */
export const PickerSlider = (props: PickerSliderProps): JSX.Element => {
	const display = signal(props.value())
	let shown = props.value()
	let lastChange = 0
	let frame = 0
	let pointerTarget = Number.NaN
	let pointerTime = 0
	const snap = (target: number): void => {
		cancelAnimationFrame(frame)
		shown = target
		display.set(target)
	}
	const handleChange = (value: number): void => {
		const now = Date.now()
		const isolated = now - lastChange > 120
		lastChange = now
		pointerTarget = value
		pointerTime = now
		if (isolated && !reduceMotion()) LayoutAnimation.configureNext(LayoutAnimation.create(180, "easeInEaseOut"))
		props.onChange(value)
	}
	effect(() => {
		const target = props.value()
		if (target === shown) return
		// A change our own onChange just reported: the layout animation (for an isolated press) or the drag itself carries the thumb, so the display follows at once.
		if (target === pointerTarget && Date.now() - pointerTime < 500) {
			snap(target)
			return
		}
		const now = Date.now()
		const isolated = now - lastChange > 120
		lastChange = now
		if (reduceMotion() || !isolated) snap(target)
		else {
			cancelAnimationFrame(frame)
			const from = shown
			const start = now
			const step = (): void => {
				const k = Math.min(1, (Date.now() - start) / 180)
				shown = from + (target - from) * (1 - (1 - k) ** 3)
				display.set(shown)
				if (k < 1) frame = requestAnimationFrame(step)
			}
			frame = requestAnimationFrame(step)
		}
	})
	return (
		<Slider
			value={display()}
			min={props.min}
			max={props.max}
			step={props.step ?? 1}
			accessibilityLabel={props.label}
			onChange={({ value }) => {
				if (typeof value === "number") handleChange(value)
			}}
			class="flex-1 flex-row items-center gap-2"
			trackClass="h-6 flex-1 justify-center px-2 cursor-grab transition duration-150 motion-reduce:transition-none active:cursor-grabbing"
			indicatorClass="h-1.5 rounded-full bg-muted transition-colors duration-150 hover:bg-foreground/20"
			indicatorStyle={{
				boxShadow: `inset 0 0 0 1px ${token("border")}, inset 0 3px 4px rgba(0, 0, 0, 0.28), inset 0 -2px 3px rgba(255, 255, 255, 0.14)`,
			}}
			rangeClass="rounded-full bg-primary shadow-md hover:brightness-105"
			thumbClass="size-5 cursor-grab rounded-full border-2 border-foreground bg-background shadow-raised transition duration-150 hover:scale-110 hover:brightness-105 active:scale-110 active:cursor-grabbing active:brightness-95 data-dragging:scale-110 data-dragging:cursor-grabbing focus-visible:outline-3 focus-visible:outline-ring/50 motion-reduce:transition-none">
			<Text class="w-8 text-right text-foreground">{props.value()}</Text>
		</Slider>
	)
}

export interface DoneSwitchProps {
	checked(): boolean
	label: string
	accessibilityLabel?: string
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
			accessibilityLabel={props.accessibilityLabel}
			onChange={({ checked }) => props.onChange(checked)}
			class="cursor-pointer flex-row items-center gap-3"
			trackClass="w-11 cursor-pointer rounded-full border border-foreground/50 p-0.5 transition duration-200 hover:border-foreground/80 hover:brightness-110"
			trackStyle={{
				backgroundColor: travel.interpolate({
					inputRange: [0, 1],
					outputRange: [token("muted"), token("primary")],
				}),
			}}
			thumbClass="size-4 cursor-pointer rounded-full"
			thumbStyle={{
				backgroundColor: travel.interpolate({
					inputRange: [0, 1],
					outputRange: [token("foreground"), token("background")],
				}),
				transform: [{ translateX: travel.interpolate({ inputRange: [0, 1], outputRange: [0, 22] }) }],
			}}>
			<Text class="text-foreground">{props.label}</Text>
		</Switch>
	)
}

export interface PickerSelectProps<T extends string = string> {
	options: readonly FilterOption<T>[]
	value(): T
	label: string
	onChange(value: T): void
}

/** A dropdown field styled like the text inputs, with the chosen title in its trigger. */
export const PickerSelect = <T extends string>(props: PickerSelectProps<T>): JSX.Element => {
	const title = (): string => props.options.find(option => option.value === props.value())?.label ?? ""
	return (
		<Select
			items={props.options.map(option => ({ value: option.value, title: option.label }))}
			value={props.value()}
			accessibilityLabel={props.label}
			onChange={({ value }) => {
				const option = props.options.find(item => item.value === value)
				if (option) props.onChange(option.value)
			}}
			trigger={
				<View
					class="h-10 w-full cursor-pointer flex-row items-center justify-between gap-2 rounded-(--radius) border border-foreground/30 bg-muted px-3 py-2 transition-colors hover:border-foreground/50 active:bg-foreground/20"
					style={{
						boxShadow:
							"0 1px 2px rgba(0, 0, 0, 0.08), inset 0 3px 6px rgba(0, 0, 0, 0.3), inset 0 -2px 3px rgba(255, 255, 255, 0.16)",
					}}>
					<Text class="text-foreground">{title()}</Text>
					<View class="mb-0.5 h-2 w-2 rotate-45 border-r-2 border-b-2 border-foreground/60" />
				</View>
			}
			popupClass="rounded-(--radius) border border-foreground/30 bg-popover p-1 shadow-floating"
			itemClass="cursor-pointer rounded-(--radius) text-foreground transition-colors hover:bg-foreground/10 focus:bg-foreground/10 active:bg-foreground/15 selected:bg-primary selected:text-primary-foreground selected:hover:bg-primary selected:active:bg-primary focus:selected:bg-primary focus:selected:text-primary-foreground"
			itemStyle={{ cursor: "pointer" }}
			renderItem={item => (
				<View class="flex-1 cursor-pointer px-3 py-2">
					<Text class="cursor-pointer">{item.title}</Text>
				</View>
			)}
		/>
	)
}

export interface PickerCheckboxProps {
	checked(): boolean | "indeterminate"
	label: string
	onChange(checked: boolean): void
}

interface CheckboxMarkProps {
	state(): boolean | "indeterminate"
}

const CheckboxMark = (props: CheckboxMarkProps): JSX.Element => (
	<View class="flex-1 items-center justify-center">
		<View
			class="mb-[2px] h-[6px] w-[10px] -rotate-45 border-b-2 border-l-2 border-background transition-opacity duration-150"
			classList={{ "opacity-0": props.state() !== true }}
		/>
		<View
			class="absolute left-1/2 top-1/2 h-[2px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-background transition-opacity duration-150"
			classList={{ "opacity-0": props.state() !== "indeterminate" }}
		/>
	</View>
)

/** A checkbox with its label after the box, the mark fading between a check and a dash. */
export const PickerCheckbox = (props: PickerCheckboxProps): JSX.Element => (
	<Checkbox
		checked={props.checked() === true}
		indeterminate={props.checked() === "indeterminate"}
		onChange={({ checked }) => props.onChange(checked)}
		class="flex-row cursor-pointer items-center gap-3"
		indicatorClass="size-5 rounded-md border border-foreground/40 bg-background shadow-sm transition duration-150 hover:border-foreground/70 hover:brightness-110 checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary"
		indicator={<CheckboxMark state={props.checked} />}>
		<Text class="text-foreground">{props.label}</Text>
	</Checkbox>
)
