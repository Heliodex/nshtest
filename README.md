# Taskboard (nshtest)

A small but complete NSH app: a task list with a detail page, grown from the counter example (the counter is still here, on its own page, with a slider for its step). The main page is a showcase displaying every component in the app's ui layer, from where the taskboard and counter are reachable.

- **Task list** – open/done/total stats, add a task (blank titles can't be submitted), search, All/Open/Done filter chips, clear done, and a virtualized `List` of tappable rows showing priority and status.
- **Task detail** – a done `Switch`, a `Slider` for priority (1-5), and removal behind a confirmation alert.
- **Counter** – tap adds the slider's step (1-10), plus minus and reset.

State lives in `src/store.ts` behind functions; pages (`src/pages/`) own only their transient signals (draft, query, filter). Styled controls are in `src/ui.tsx` over `nsh/base`; see `DESIGN.md` for tokens and the motion inventory.

## Run, check, test

```sh
nsh run .                    # this machine's desktop (Linux/GTK here)
nsh run . --target tui       # in the terminal
nsh run . --target web       # in the browser
nsh run . --target gpui      # in a GPUI window
nsh check .                  # type check
nsh test .                   # headless flow tests (App.test.tsx)
```

On this machine the GTK/GPUI development files are not installed system-wide; they live in a local sysroot built from downloaded `.deb`s. Rebuilding the Linux or GPUI hosts needs:

```sh
export PKG_CONFIG_PATH=/tmp/opencode/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/tmp/opencode/sysroot/usr/share/pkgconfig
export LIBCLANG_PATH=/usr/lib/llvm-21/lib
```

The `nsh` CLI used for development is built from the `longbridge/nsh` clone in `~/Documents/nsh`:

```sh
~/Documents/nsh/target/debug/nsh run ~/Documents/nshtest --target linux
```
