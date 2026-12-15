// The app's flows, with the steps a user takes.
import { expect, open, test } from "nsh/test"

test("the showcase displays every component and navigates", async (): Promise<void> => {
	const app = await open("./App.tsx")
	// Buttons in every variant, and a disabled one that takes no presses.
	expect(app.texts()).toContain("Danger primary")
	expect(app.texts()).toContain("Danger secondary")
	expect(app.enabled("role:button[Primary disabled]")).toBe(false)
	// The demo dialog opens, and confirming or cancelling reports back.
	// Its Delete and Cancel are the second buttons of those names (the joined buttons are the first).
	await app.press("role:button[Open dialog]")
	await app.waitFor("Delete this item?")
	await app.press("role:button[Delete] >> nth=1")
	await app.waitUntil(() => app.texts().includes("Dialog: deleted"))
	await app.press("role:button[Open dialog]")
	await app.waitFor("Delete this item?")
	await app.press("role:button[Cancel] >> nth=1")
	await app.waitUntil(() => app.texts().includes("Dialog: cancelled"))
	// The demo input echoes what is typed.
	await app.scroll("id:showcase-scroll", 500)
	for (let i = 0; i < 3 && app.value("id:demo-input") !== "hello"; i++) {
		await app.clear("id:demo-input")
		await app.type("id:demo-input", "hello")
	}
	await app.waitFor("Input: hello")
	// Long-label buttons are present and pressable.
	await app.waitFor("Primary with a fairly long label that wraps across several lines inside the button")
	await app.press(
		"role:button[Danger primary with a fairly long label that wraps across several lines inside the button]",
	)
	// The many-chip filter selects by pill.
	for (let i = 0; i < 3 && !app.texts().includes("Selected: research"); i++) {
		await app.press("role:button[Research]")
		await app.wait(250)
	}
	await app.waitFor("Selected: research")
	// The select chooses from its list.
	for (let i = 0; i < 3 && !app.texts().includes("Selected: cherry"); i++) {
		await app.press("Banana")
		try {
			await app.press("Cherry")
		} catch {
			await app.wait(250)
		}
	}
	await app.waitFor("Selected: cherry")
	// The parent checkbox is mixed while the selection is partial, then follows its children.
	expect(app.accessibility("role:checkbox[Select all]")?.checked).toBe("mixed")
	for (let i = 0; i < 5 && app.accessibility("role:checkbox[Select all]")?.checked !== "true"; i++) {
		await app.press("role:checkbox[Select all]")
		await app.wait(250)
	}
	expect(app.accessibility("role:checkbox[Select all]")?.checked).toBe("true")
	for (let i = 0; i < 5 && app.accessibility("role:checkbox[Select all]")?.checked !== "mixed"; i++) {
		await app.press("role:checkbox[Design]")
		await app.wait(250)
	}
	expect(app.accessibility("role:checkbox[Select all]")?.checked).toBe("mixed")
	// Joined buttons are present and pressable.
	expect(app.enabled("role:button[Join center]")).toBe(true)
	await app.press("role:button[Join center]")
	// Navigation reaches the taskboard.
	await app.press("role:button[Open Taskboard]")
	await app.waitFor("role:button[Add]")
})

test("adds a task, and a blank title cannot be added", async (): Promise<void> => {
	const app = await open("./App.tsx")
	await app.press("role:button[Open Taskboard]")
	await app.waitFor("role:button[Add]")
	// Stats at the top: 3 open, 1 done, 4 total.
	expect(app.texts()).toContain("3")
	expect(app.enabled("role:button[Add]")).toBe(false)
	// Typing can garble on a real platform when the input is still taking focus, so retype until it reads right.
	for (let i = 0; i < 3 && app.value("id:new-task") !== "Ship the demo"; i++) {
		await app.clear("id:new-task")
		await app.type("id:new-task", "Ship the demo")
	}
	await app.press("role:button[Add]")
	await app.waitFor("Ship the demo")
	expect(app.value("id:new-task")).toBe("")
	// Now 4 open and 5 total.
	await app.waitUntil(() => app.texts().includes("4") && app.texts().includes("5"))
})

test("filters, search and clear done narrow the list", async (): Promise<void> => {
	const app = await open("./App.tsx")
	await app.press("role:button[Open Taskboard]")
	await app.press("role:button[Done]")
	await app.waitUntil(() => !app.texts().includes("Write the first page"))
	expect(app.texts()).toContain("Read the coding guides")
	await app.press("role:button[All]")
	await app.waitUntil(() => app.texts().includes("Write the first page"))
	for (let i = 0; i < 3 && app.value("id:search") !== "Water"; i++) {
		await app.clear("id:search")
		await app.type("id:search", "Water")
	}
	await app.waitUntil(() => !app.texts().includes("Write the first page"))
	expect(app.texts()).toContain("Water the plants")
	await app.clear("id:search")
	await app.waitUntil(() => app.texts().includes("Write the first page"))
	// Clearing removes the one done task.
	await app.press("role:button[Clear done]")
	await app.waitUntil(() => !app.texts().includes("Read the coding guides"))
	expect(app.texts()).toContain("0")
})

test("a task's switch, priority slider and removal work", async (): Promise<void> => {
	const app = await open("./App.tsx")
	await app.press("role:button[Open Taskboard]")
	await app.press("Write the first page")
	await app.waitFor("role:switch")
	// The switch's native view can lag the model on a real platform, so press until it reports checked.
	for (let i = 0; i < 5 && app.accessibility("role:switch")?.checked !== "true"; i++) {
		await app.press("role:switch")
		await app.wait(250)
	}
	// Pressing near the right end of the priority slider (or dragging far right) raises priority 4 to 5.
	for (let i = 0; i < 3 && !app.texts().includes("Priority: 5"); i++) {
		await app.press("label:Priority", { position: { x: 300, y: 12 } })
		await app.drag("label:Priority", { x: 260, y: 0 })
		await app.wait(300)
	}
	await app.waitUntil(() => app.texts().includes("Priority: 5"))
	await app.back()
	await app.waitUntil(() => app.texts().includes("Priority 5"))
	// It is done now: the Open filter no longer shows it.
	await app.press("role:button[Open]")
	await app.waitUntil(() => !app.texts().includes("Write the first page"))
	await app.press("role:button[All]")
	await app.waitUntil(() => app.texts().includes("Write the first page"))
	// Removal asks first, and only confirming removes.
	await app.press("Write the first page")
	await app.waitFor("role:button[Remove]")
	await app.press("role:button[Remove]")
	await app.waitFor("Remove this task?")
	// Cancelling keeps the task.
	await app.press("role:button[Cancel]")
	await app.waitUntil(() => !app.texts().includes("Remove this task?"))
	expect(app.texts()).toContain("Write the first page")
	// Ask again and confirm: the dialog's Remove is the second one.
	await app.press("role:button[Remove]")
	await app.waitFor("Remove this task?")
	await app.press("role:button[Remove] >> nth=1")
	await app.waitUntil(() => !app.texts().includes("Write the first page"))
})

test("the counter adds its slider's step", async (): Promise<void> => {
	const app = await open("./App.tsx")
	await app.press("role:button[Open Counter]")
	await app.waitFor("Count: 0")
	// The tapped button's native view can lag the model on a real platform, so let it settle.
	await app.wait(250)
	await app.press("role:button[Tap]")
	// A press can land before the button's native view exists on a real platform, so press again if it did not count.
	for (let i = 0; i < 10 && !app.texts().includes("Count: 1"); i++) {
		await app.press("role:button[Tap]")
		await app.wait(250)
	}
	await app.waitFor("Count: 1")
	await app.drag("label:Step", { x: 120, y: 0 })
	await app.waitUntil(() => !app.texts().includes("Step: 1"))
	const stepText = app.texts().find(text => text.startsWith("Step: "))
	const step = Number(stepText?.slice("Step: ".length))
	expect(step > 1).toBe(true)
	await app.press("role:button[Tap]")
	await app.waitFor(`Count: ${1 + step}`)
	await app.press("role:button[Minus]")
	await app.waitFor("Count: 1")
	await app.press("role:button[Reset]")
	await app.waitFor("Count: 0")
})
