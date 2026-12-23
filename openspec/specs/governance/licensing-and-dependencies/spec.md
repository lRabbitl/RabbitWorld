# licensing-and-dependencies Specification

## Purpose

Defines RabbitWorld's first-party `MIT` licensing, universal `Fontão Coelho (⛲🐇)` copyright/attribution placement across code and documentation, and a permissive-first third-party dependency policy with automated governance alerts.

## Requirements

### Requirement: First-Party MIT License and Personal Attribution
The repository SHALL provide a root `LICENSE` (`MIT`) and `NOTICE` file stating `Copyright (c) 2026 Fontão Coelho (⛲🐇)` and noting that informal attribution (`⛲🐇` or `Fontão Coelho`) is welcomed in lieu of formal citation.

#### Scenario: Inspecting root legal files
- **WHEN** a user or automated scanner inspects `LICENSE` and `NOTICE` at the repository root
- **THEN** `LICENSE` contains the standard MIT license text with `Copyright (c) 2026 Fontão Coelho (⛲🐇)` and `NOTICE` documents the informal `⛲🐇` attribution note

### Requirement: Universal Copyright Placement Across Generated Files
All authored or generated source and build files SHALL carry `SPDX-License-Identifier: MIT` and `Copyright (c) 2026 Fontão Coelho (⛲🐇)` in a top header, and all Markdown documentation files SHALL carry the copyright attribution in a bottom footer.

#### Scenario: Verifying copyright headers and footers across repository files
- **WHEN** the governance check runs against tracked repository files
- **THEN** every code/build file passes top-header validation, every `.md` file (excluding `LICENSE`/`NOTICE` and third-party files) passes bottom-footer validation, and any missing attribution fails with the exact file path

### Requirement: Permissive-First Dependency Hierarchy and Lock-in Alerts
The repository SHALL prefer third-party dependencies in strict order from most permissive to least permissive (`CC0-1.0` / `Unlicense` > `MIT` > `BSD-2-Clause` / `BSD-3-Clause` > `ISC` > `Zlib` > `BSL-1.0` > `Apache-2.0`) and SHALL maintain `THIRD_PARTY_NOTICES.md` for all external dependencies.

#### Scenario: Auditing external dependencies for notice requirements or lock-in
- **WHEN** the governance check inspects `MODULE.bazel` against `THIRD_PARTY_NOTICES.md`
- **THEN** any undeclared external dependency fails the check, any copyleft (`GPL`/`AGPL`) or proprietary/cloud-locked dependency is flagged as blocked, and any external dependency requiring third-party attribution emits an explicit governance alert

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
