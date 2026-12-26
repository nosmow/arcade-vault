# CLAUDE.md

@AGENTS.md

Commands, workflow and architecture: read `README.md` before writing code.

## Rules

- Never change the state of a spec in `specs/`, and never invoke `/spec` or `/spec-impl`: only the user does.
- Game loops, timers and listeners must stop in their effect cleanup and be able to resume (`<Activity>` hides routes instead of unmounting them).

## Skills

- Use the `frontend-design` skill when implementing user interfaces.
