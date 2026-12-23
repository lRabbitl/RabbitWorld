# Spec Delta

## ADDED Requirements

### Requirement: LaTeX Equation Rendering and HiDPI Analytical Plots
`web/` SHALL render inline (`$...$`) and block (`$$...$$`) LaTeX equations via KaTeX (`MIT`), render 2D physics canvases at native `devicePixelRatio` (`clientWidth`-matched), and display `R₁`/`R₂` sliders, `CoM`, `t_coll`, and a graduated `a₁(t)`/`a₂(t)` acceleration plot in `gravity-and-forces.md`.

#### Scenario: Viewing LaTeX equations and HiDPI physics plots
- **WHEN** a user opens `physics/fundamentals/gravity-and-forces.md` or `physics/orbital/two-body.orb`
- **THEN** equations render crisply with KaTeX and the 2D canvases render at native HiDPI resolution without blurry stretching

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
