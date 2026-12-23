# Two-Body Orbital Mechanics (ECI)

Newtonian point-mass gravity pulls a body toward Earth's center with:

$$\vec{g}(\vec{r}) = -\frac{\mu_\oplus}{|\vec{r}|^3}\vec{r}, \qquad \mu_\oplus = 3.986004418\times 10^{14}\text{ m}^3/\text{s}^2$$

## 1. Vis-Viva & Specific Energy

Specific mechanical energy $\varepsilon = \frac{v^2}{2} - \frac{\mu}{r}$ remains **constant** along an unperturbed Keplerian orbit. Negative energy ($\varepsilon < 0$) yields a bound ellipse.

## 2. Eccentricity & Period

Increasing eccentricity $e$ stretches the apogee while perigee stays fixed. Kepler's Third Law ties orbital period strictly to semi-major axis $a$:

$$T = 2\pi\sqrt{\frac{a^3}{\mu}}$$

## 3. Next Step: C++20 WASM Bridge

This 3D Three.js viewport uses a `SimulationPort` interface ready to plug into our `rbwd::orbital` C++20 symplectic integrator.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
