# Landing page

One page, in a column `content-max` (1120px) wide, with `space-7` side margins and `space-9` between sections. Each section answers a question a visitor has.

## Sections

This order merges [the plan](../plan.md) (7 sections) with the design system's layout. **It still needs the owner's confirmation.**

| #   | Section                                                                                                                               | Built with                                                    | Source of truth             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------- |
| 1   | Hero: name, a concrete sentence (`display-1` + `lead`), download, phone with the report                                               | SiteNav, DownloadPanel, PhoneFrame (Score, RepBars, FlagCard) | the plan, the design system |
| 2   | Cómo funciona: filmás → la app analiza en el celular → ves los errores y qué hacer                                                    | 3 × StepCard                                                  | both                        |
| 3   | The replay: phone with the skeleton over the video                                                                                    | PhoneFrame + PoseOverlay                                      | the design system only      |
| 4   | Qué detecta hoy: the exercises and errors the app supports                                                                            | list built from the rule YAMLs                                | the plan only               |
| 5   | Privacidad: the video stays on the phone, the coach uses your own key, there is no Zagreus server                                     | text + Label                                                  | both                        |
| 6   | Open source: Apache-2.0, link to the repo, how to contribute                                                                          | RepoCard                                                      | both                        |
| 7   | Descargas: the APK from GitHub Releases; stores shown as "próximamente" until they are live                                           | DownloadPanel                                                 | both                        |
| 8   | Footer: "Esto es feedback de técnica, no consejo médico.", privacy policy, licence, credit for the bust (The Met, object 249049, CC0) | mark + links                                                  | both                        |

## Data read from the app repo (W2)

All of it is read at build time, so nothing is fetched in the browser.

- **Latest release:** the version, the APK URL and the size, from the GitHub Releases API. They feed DownloadPanel's meta line.
- **Rules:** the app's rule YAMLs list the exercises and errors for section 4. Show only what is in them.
- **Rebuild:** a workflow in the app repo triggers a rebuild of this site when it publishes a release. See [../deploy.md](../deploy.md).

Until W2, section 4 and the release data are placeholders. Mark them clearly in the code (`TODO(W2)`), never with made-up exercises or versions.
