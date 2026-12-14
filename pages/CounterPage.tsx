// The counter, grown up: a tap adds the slider's step, and the count can go below zero.
import { signal, Text, View } from "nsh"
import { NavPage } from "nsh/base"
import { Header } from "../components/Header"
import { GhostButton, PickerSlider, PrimaryButton } from "../ui"

export function CounterPage() {
	const count = signal(0)
	const step = signal(1)
	return (
		<NavPage title="Counter" header={<Header title="Counter" />}>
			<View class="flex-1 items-center justify-center gap-4 p-4 pb-[env(safe-area-inset-bottom)]">
				<Text class="text-5xl font-semibold text-foreground">{`Count: ${count()}`}</Text>
				<View class="w-full flex-row items-center gap-3 rounded-(--radius) border border-border p-3">
					<Text class="text-foreground">Step</Text>
					<PickerSlider
						value={step}
						min={1}
						max={10}
						label="Step"
						onChange={(value) => step.set(value)}
					/>
				</View>
				<Text class="text-muted-foreground">{`Step: ${step()}`}</Text>
				<View class="flex-row gap-2">
					<GhostButton
						label="Minus"
						onPress={() => count.update((c) => c - step())}
					/>
					<PrimaryButton
						label="Tap"
						onPress={() => count.update((c) => c + step())}
					/>
					<GhostButton label="Reset" onPress={() => count.set(0)} />
				</View>
			</View>
		</NavPage>
	)
}
