# Landing page

One page over a cosmos background that runs from the nav to the footer. The full visual rules are in [the design system](../ui/design-system.md) (Layout and Motion).

## Sections

The owner approved this layout on 2026-12-03, after reviewing the full prototype.

- **Top:** the nav, then the hero full width (rows 1–2).
- **Middle:** two columns. The carving figure stays fixed on the left and is carved as you scroll. Rows 3–8 scroll past on the right.
- **Bottom:** the footer, full width (row 9).

| #   | Section                                                                                                                        | Built with                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| 1   | Nav: mark + wordmark, links to Cómo funciona, Privacidad and Open source, GitHub and Descargar                                 | SiteNav (transparent)                           |
| 2   | Hero: headline (`display-1`), `lead`, "Descargar APK" and "Ver en GitHub"; the flexing statue in the cosmos on the right       | Button, hero canvas                             |
| 3   | Cómo funciona: № 01 Grabá · № 02 Analizá · № 03 Corregí, each with a real app screen                                           | PhoneFrame + RecordControl / JobStatus / report |
| 4   | La repetición: phone with the skeleton over the video, the failing joint thicker and measured                                  | PhoneFrame + PoseOverlay                        |
| 5   | Qué detecta hoy: one row per exercise with its camera view and errors; unsupported ones shown as "próximamente"                | list built from the rule YAMLs, Label           |
| 6   | Privacidad: the video stays on the phone, the coach uses your own key, there is no Zagreus server (confirm with the app first) | three facts with icons                          |
| 7   | Open source: Apache-2.0, link to the repo, a command that really works, the stack                                              | RepoCard                                        |
| 8   | Descargá: the APK from GitHub Releases; stores shown as "próximamente" until they are live                                     | DownloadPanel                                   |
| 9   | Footer: "Esto es feedback de técnica, no consejo médico.", privacy policy, licence, credits                                    | mark + links                                    |

**Status (2026-12-03):** all nine sections are built (branch `landing-look`). Still placeholders: `TODO(repo)` for the repo URL and the RepoCard command, `TODO(W2)` for the APK URL, the release meta line and the "Qué detecta hoy" list (one row reads "Lista en preparación"), `TODO(assets)` for the carving stages, and `TODO(owner)` on the Privacidad copy below.

**To confirm with the app before publishing:** the plan mentions a backend, and the original `JobStatus` example said "Video subido". If the app uploads anything, the Privacidad section must say so.

## Data read from the app repo (W2)

All of it is read at build time, so nothing is fetched in the browser.

- **Latest release:** the version, the APK URL and the size, from the GitHub Releases API. They feed DownloadPanel's meta line.
- **Rules:** the app's rule YAMLs list the exercises and errors for "Qué detecta hoy". Show only what is in them.
- **Rebuild:** a workflow in the app repo triggers a rebuild of this site when it publishes a release. See [../deploy.md](../deploy.md).

Until W2, "Qué detecta hoy" and the release data are placeholders. Mark them clearly in the code (`TODO(W2)`), never with made-up exercises or versions.
