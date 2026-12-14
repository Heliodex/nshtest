# Code style guidelines

- Replace em-dashes (—) with en-dashes (–) in text or comments
    - Use em-dashes only as an explicit empty placeholder value
- Replace en-dashes (–) with hyphens (-) in numerical or temporal ranges

## JS

- Use tabs for indentation
- Prefer double quotes over single quotes for strings
- Prefer string interpolation over concatenation
- Omit semicolons for separating statements
    - If required, for example where a statement starts with a parenthesis, see if it can be split up with a constant declaration
    - If a IIFE is needed, use `void` instead of a semicolon
- Blocks or conditionals with 1 statement should omit braces
    - This includes nested blocks, like `if (x) for (const y of z) ...`
- Arrow functions with only a single return expression should omit braces and the return keyword
- Function declarations should use arrow functions if they have only a single return expression, and standard function declarations otherwise
    - This also applies for top-level functions
    - Use `const` to declare arrow function variables
- Use guard statements to reduce nesting everywhere possible
    - Do this in functions with `return`, and in loops with `continue`
- Prefer `for (const x of y) ...` over `y.forEach(x => ...)`
- Prefer `const` over `let`
    - Avoid `var`
- Use `===` and `!==` over `==` and `!=` except when comparing with null
- Use Object.freeze() to make objects immutable where possible
- Omit `void` before function calls, unless this function call is a IIFE
- Declare only 1 variable per declaration statement, avoid `const x = 1, y = 2, z = 3`
- When making large functions that return objects with many functions, consider if this would be more natural as a class with methods instead

None of this should conflict with the formatting or linting rules of Biome.

## TS

- Use return types on functions
- Avoid `any` types
- Prefer union types over enums
- Prefer `interface` over `type` for object types
- Always use object types with indexers over Record types, for example prefer `{ [_: string]: string }` over `Record<string, string>`

## Markdown

- Single * for italics, double ** for bold
- Use `#` for headings, not `=` or `-` underlines
- Use fenced code blocks with language identifiers instead of indented code blocks
- Do not hard-wrap. Never split a sentence or a paragraph over multiple lines

## Comments

- Do not hard-wrap. Never split a sentence over multiple lines
    - If the new line is after a semicolon or is a new sentence, OK
