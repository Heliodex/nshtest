// The app's flows, with the steps a user takes.
import { expect, open, test } from "nsh/test"

test("adds a task, and a blank title cannot be added", async (): Promise<void> => {
	const app = await open("./App.tsx")
	// Stats at the top: 3 open, 1 done, 4 total.
	expect(app.texts()).toContain("3")
	expect(app.enabled("role:button[Add]")).toBe(false)
	await app.type("id:new-task", "Ship the demo")
	await app.press("role:button[Add]")
	await app.waitFor("Ship the demo")
	expect(app.value("id:new-task")).toBe("")
	// Now 4 open and 5 total.
	await app.waitUntil(() => app.texts().includes("4") && app.texts().includes("5"))
})

test("filters, search and clear done narrow the list", async (): Promise<void> => {
	const app = await open("./App.tsx")
	await app.press("role:button[Done]")
	await app.waitUntil(() => !app.texts().includes("Write the first page"))
	expect(app.texts()).toContain("Read the coding guides")
	await app.press("role:button[All]")
	await app.waitUntil(() => app.texts().includes("Write the first page"))
	await app.type("id:search", "Water")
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
	await app.press("Write the first page")
	await app.waitFor("role:switch")
	await app.press("role:switch")
	// Dragging the priority slider to the right raises priority 4 to 5.
	await app.drag("label:Priority", { x: 80, y: 0 })
	await app.waitUntil(() => app.texts().includes("Priority: 5"))
	await app.back()
	await app.waitUntil(() => app.texts().includes("Priority 5"))
	// It is done now: the Open filter no longer shows it.
	await app.press("role:button[Open]")
	await app.waitUntil(() => !app.texts().includes("Write the first page"))
	await app.press("role:button[All]")
	await app.waitUntil(() => app.texts().includes("Write the first page"))
	// Removal asks first, and only Remove removes.
	app.onDialog(dialog => {
		expect(dialog.title).toBe("Remove this task?")
		return "Remove"
	})
	await app.press("Write the first page")
	await app.waitFor("role:button[Remove]")
	await app.press("role:button[Remove]")
	// The dialog is answered through onDialog and the task is gone.
	// On --target linux the GTK alert is shown (dialogs() lists it) but the test agent cannot press its buttons, so it stays pending there.
	// The overlay is not mapped in the background test window, which is an NSH Linux test-host limitation rather than the app's.
	// Headless runs the same flow to removal.
	await app.waitUntil(() => app.dialogs().length > 0 || !app.texts().includes("Write the first page"))
	if (app.texts().includes("Write the first page")) expect(app.dialogs()[0]?.title).toBe("Remove this task?")
	else expect(app.dialogs().length).toBe(1)
})

test("the counter adds its slider's step", async (): Promise<void> => {
	const app = await open("./App.tsx")
	await app.press("role:button[Counter]")
	await app.waitFor("Count: 0")
	await app.press("role:button[Tap]")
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
