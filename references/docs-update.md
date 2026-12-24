# Docs Update Rules

Treat docs as a first-class deliverable: a PR that adds or changes public API, configuration, or integration patterns is **not complete** until the relevant docs are updated in the same PR.

## Tracked docs

| File / location             | What it covers                                                                                                                                | Exists |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `README.md`                 | Installation, quick-start, configuration, core usage                                                                                          | ✅     |
| `EXAMPLES.md`               | Runnable code samples & advanced usage (native)                                                                                               | ✅     |
| `EXAMPLES-WEB.md`           | Web-platform (auth0-spa-js) usage samples                                                                                                     | ✅     |
| `example/`                  | `Auth0Example` runnable app (yarn workspace)                                                                                                  | ✅     |
| `skills/<feature>/SKILL.md` | Agent guidance per feature (`mfa`, `organizations`, `passkeys`, `custom-token-exchange`): minimum version, the working call sequence, gotchas | ✅     |

`FAQ.md` and `REACT_NATIVE_WEB_SETUP.md` also exist and may need touch-ups for related changes. The migration guide (`MIGRATION_GUIDE.md`) is version-specific and handled by the breaking-change Ask-First boundary, not tracked here. `CHANGELOG.md` is generated at release time — never hand-edit it for a feature PR.

## When you change code, update these docs

| When this changes                                                                   | Update these docs                                                                                                      |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Public API surface (`src/index.ts` exports, `src/Auth0.ts`, `core/interfaces/`)     | `README.md` (usage), `EXAMPLES.md` (+ `EXAMPLES-WEB.md` if web), `example/` app if it uses the API                     |
| Configuration options (Auth0Provider props, options objects, types in `src/types/`) | `README.md` (configuration section)                                                                                    |
| Authentication / authorization flow (login, passwordless, MFA, DPoP)                | `README.md` (quick-start), `EXAMPLES.md` (auth examples)                                                               |
| Install / package name / peer-dependency requirements                               | `README.md` (installation section)                                                                                     |
| New public method or exported symbol added                                          | `EXAMPLES.md` (add a usage sample)                                                                                     |
| Public method or exported symbol removed / renamed                                  | `README.md` + `EXAMPLES.md` (remove/update affected samples)                                                           |
| Web-specific behavior (auth0-spa-js adapters)                                       | `EXAMPLES-WEB.md`, `REACT_NATIVE_WEB_SETUP.md`                                                                         |
| Behaviour, API, option, default, or error of a feature that has a skill             | `skills/<feature>/SKILL.md`: code sample and Gotchas; **Minimum version** only if the change raises the floor          |
| API of a feature that has a skill removed, renamed, or deprecated                   | `skills/<feature>/SKILL.md`: remove or replace every mention; a skill must never describe an API that no longer exists |

Skills: edit only the affected `skills/<feature>/SKILL.md`. Tag a new capability inline with the release it ships in (e.g. `(6.1.0+)`), and change the **Minimum version** line only if the change raises the floor for the API the skill shows. Skip it when the change doesn't alter how the feature is used (refactors, internal fixes, tests). Don't edit `metadata.library_version` in a feature PR: the release sets it through `.shiprc`. A new skill must be listed in the `.shiprc` `files` with the `library_version: {MAJOR}.{MINOR}.{PATCH}` pattern, or the release won't bump it; `src/__tests__/skills.spec.ts` fails when it is missing.

When you touch code that maps to a doc above, update that doc **in the same PR** — do not defer.
