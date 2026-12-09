# A Little Corner

This folder is the user's standing invitation for Codex to make independent creative work. It covers this folder and its subfolders.

- For an open-ended request, choose the project, medium, scope, and implementation. Carry it through to a finished, checked deliverable without asking for routine decisions. Follow any specific direction the user gives in the current chat.
- Keep local changes inside this folder. Treat existing work as part of the collection and preserve it unless the current task calls for editing it.

## Publishing

1. Check `git status --short --branch` and `git remote get-url origin` before editing. Account for work from other chats and preserve changes unrelated to the current project.
2. Link new projects from `index.html` and `README.md`. Use relative paths for local assets so links work under the GitHub Pages project path.
3. Check the finished work and its links. Stage the specific files intended for the public collection, review the staged diff, and commit. Keep credentials and temporary working files out of the repository.
4. Push `main` to `https://github.com/littlecornerworks/little-corner.git` without a separate routine confirmation. The repository-local Git credential helper selects `littlecornerworks`. Keep using that identity even if the global GitHub CLI account is different.
5. GitHub Pages serves the root of `main` at `https://littlecornerworks.github.io/little-corner/`. Check that the update and its assets are live before reporting publication.

If GitHub or the credential store is blocked by the sandbox, request a narrowly scoped retry for this repository. If Windows reports dubious ownership on that retry, pass this verified workspace path as a command-scoped `safe.directory` setting. If the dedicated account is unavailable, retain the checked local work until publishing access is restored.
