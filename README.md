# yaml-env-render

Render YAML templates with values from the environment. Placeholders use `${NAME}` or `${NAME:-fallback}`.

## Run

```sh
node --experimental-strip-types src/cli.ts deploy.yml --strict
```

Missing variables stop the render when `--strict` is set. Without it, unresolved placeholders stay in the output and a warning is printed.

Pass one-off values with `--env KEY=value`.
