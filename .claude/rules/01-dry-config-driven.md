# Practice 01: DRY with config-driven (data-driven) code

Applies to every language and layer: frontend, backend, scripts, tests, infra.

## The rule
When code repeats the same shape 3+ times and only the *values* change,
pull the values out into data (an array, list, map or dict) and write the logic once,
looping over that data or looking things up in it.

Signs it applies:
- Copy-pasted blocks that differ only in strings or numbers
- Long if/elif/else or switch chains that map an input to an output or a handler
- Repeated route, field, column, permission or validation definitions
- Many near-identical test cases

## How
- Keep the config as plain data, separate from the logic, defined once
  (module-level constant, or a config file if non-developers edit it).
- Everything that varies per item lives in the config. Never hardcode a
  per-item exception inside the loop.
- Derive related structures from the same config (initial state, types,
  validation schemas, docs) so they can't drift apart.
- Give each item a stable unique id.

## Examples
- **UI:** form fields, nav links, table columns, cards → array + map
- **Backend routes/validation:** a table of `{ field, type, required, rules }` → one validator
- **Dispatch:** replace if/elif chains with a lookup
  ```python
  HANDLERS = {"pdf": export_pdf, "csv": export_csv, "xlsx": export_xlsx}
  HANDLERS[fmt](data)
  ```
- **Roles and permissions:** `{ admin: [...], doctor: [...], staff: [...] }` instead of scattered checks
- **Tests:** parametrized cases (`pytest.mark.parametrize`, `test.each`) instead of copy-pasted tests
- **Env/settings:** one typed settings object, not `process.env.X` / `os.getenv` scattered everywhere

## When NOT to apply
- Fewer than 3 repeats: write it plainly (Rule of Three).
- The items differ in *behavior*, not just values: don't push logic into the config
  with flags like `showIf`, `customHandler` or `specialCase`. If the config starts
  needing its own mini-language, go back to plain code or use an established library.
- Readability wins: if a newcomer would understand the duplicated version faster,
  keep it duplicated.