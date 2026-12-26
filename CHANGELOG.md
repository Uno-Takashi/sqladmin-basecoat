# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/), the versions follow [Semantic
Versioning](https://semver.org/). Only a major version changes what the [public
interface](https://github.com/Uno-Takashi/sqladmin-basecoat/blob/main/specs/001-basecoat-theme/contracts/public-api.md)
promises.

## Unreleased

- The links and buttons on the page of a record can be clicked. A closed dialog was above them, so only the keyboard worked

## 1.0.0 (2026-12-26)

The first version.

- Theme for all pages of sqladmin 0.34, in the design of Basecoat 1.5.2, light and dark
- The eight styles of Basecoat: vega, nova, maia, lyra, mira, luma, sera and rhea
- `BasecoatTheme(...).install(admin)` for one or several admins. Templates and static files of the project still win
- Options for the accent and base colours, the corner radius, single tokens and a fixed colour scheme
- All fields, filters, dialogs and editors, and the languages of sqladmin
- Lucide icons, also for the menu of an application
- Python 3.10 to 3.14
- Chrome, Firefox and Safari
