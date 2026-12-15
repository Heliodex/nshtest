import { colorScheme, type JSX, setColorScheme, Text, View } from "nsh"
import { Button } from "nsh/base"
import { nav } from "../nav"
import { DoneSwitch } from "../ui"

export interface HeaderProps {
	title: string
}

/** The page's header on the desktops and the web; iOS and Android show the system's, from the page's `title`. */
export const Header = (props: HeaderProps): JSX.Element => (
	<View class="flex-row items-center gap-3 border-b border-border py-3 pl-3 pr-28" desktop={{ windowDrag: true }}>
		<If when={nav.routes().length > 1}>
			<Button
				onPress={() => nav.pop()}
				class="cursor-pointer transition-opacity hover:opacity-70 active:opacity-60">
				<Text class="text-primary">Back</Text>
			</Button>
		</If>
		<Text class="font-semibold text-foreground">{props.title}</Text>
		<View class="flex-1" />
		<DoneSwitch
			checked={() => colorScheme() === "dark"}
			label="Dark"
			accessibilityLabel="Dark mode"
			onChange={checked => setColorScheme(checked ? "dark" : "light")}
		/>
	</View>
)
