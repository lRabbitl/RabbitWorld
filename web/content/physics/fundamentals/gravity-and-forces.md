# Forces, Weight, Time & Gravity

*Quick note: this page is meant as a fast, intuitive recap rather than a full physics textbook from scratch. Play with the visuals below, they carry plenty of hints for the orbital mechanics waiting in the next section!*

Before we start launching rockets or throwing satellites into orbit, we need to agree on four simple ideas. Think of them as the rulebook for everything that moves in **RabbitWorld**.

## 1. Time (`t`) and Where You Are Standing

Imagine trying to describe a football match without a clock or a pitch. Impossible, right? Physics has the exact same problem.

In our simulations, **time** moves forward in tiny ticks called `dt` (for example, `0.01 seconds` at a time). At every single tick, we ask: *"Where is the object right now, and which way is it heading?"* To answer *"where"*, we pick a map origin called a **reference frame**. For Earth-orbiting stuff, we use **ECI** (Earth-Centered Inertial), which puts `(0, 0, 0)` right at the center of our planet.

## 2. Force and Acceleration (`F = m * a`)

For almost two thousand years, people believed that things naturally slow down and stop unless you keep pushing them. That makes total sense on Earth, because friction and air drag are always sneaking around trying to steal your speed.

Isaac Newton flipped that idea upside down. If you float in deep space and throw a wrench, **it keeps moving in a straight line forever**. You do not need a force to *keep* moving; you only need a **force** to *change* how fast or which way you are moving. That change in velocity is called **acceleration** ($\vec{a} = \frac{\vec{F}}{m}$). Push a shopping cart lightly and it speeds up slowly; push a truck with the same effort and it barely budges.

## 3. Mass, Weight, Radius & Density ($W = m \cdot g$)

People use "mass" and "weight" as if they meant the same thing, but in space they are completely different:

- **Mass ($m$)** is how much "stuff" (atoms) you are made of. If your mass is $70\text{ kg}$ on Earth, it is still $70\text{ kg}$ on the Moon, on Jupiter, and floating in space.
- **Weight ($W = m \cdot g$)** is how hard a planet pulls down on your mass. Because the Moon is much smaller than Earth, its gravity $g$ is weaker ($1.62\text{ m/s}^2$ instead of $9.81\text{ m/s}^2$), so you feel six times lighter there even though not a single atom left your body.

Now here is the sneaky part: a planet's gravity at its surface does not just depend on its mass $M$. It also depends on its **radius $R$**, because:

$$g = \frac{G M}{R^2}$$

If you squeeze the exact same mass into a smaller ball, you get closer to the center of all that mass, so the pull gets way stronger!

Try it yourself below. Pick a planet, change your mass, squeeze the radius, or crank up the planet's mass until it collapses:

{{demo:mass-weight-density}}

Did you notice something surprising when you dragged **Body Radius (`R`)** down? The blue planet shrank *inside* the $1R_0$ ring, yet the numbers on the $1R_0$ to $5R_0$ scale did not budge a single bit. That is not a bug; it is one of physics' coolest secrets, called **Newton's Shell Theorem**. As long as a planet keeps the same total mass $M$, anything floating outside its original $1R_0$ boundary feels the exact same pull, whether that mass is spread across a whole planet or squeezed into a pebble. Shrinking $R$ does not stretch gravity further out into space. Instead, it uncovers brand-new territory closer to the center where surface gravity shoots through the roof ($g = \frac{G M}{R^2}$). To actually boost or weaken the outer field, you have to change **Body Mass (`M`)**. (If you uncheck **Lock dashed scale to $R_0$**, the dashed $1R..5R$ rings and the right-hand scale will instead expand and shrink with the body's current radius $R$.)

If you look at the vertical colorbar on the right, you will also notice that the jump from $1R_0$ to $2R_0$ takes up almost half the bar. Gravity follows an **inverse-square law ($1/r^2$)**, so doubling your distance does not cut gravity in half; it cuts it to **one-quarter ($25\%$)**, throwing away $75\%$ of the pull immediately! By $3R_0$ only $11.1\%$ is left, by $4R_0$ only $6.25\%$, and by $5R_0$ just $4\%$. Putting that scale in **logarithmic** steps keeps $3R_0$, $4R_0$, and $5R_0$ from squishing into one unreadable smudge.

So how far out can gravity actually reach? Mathematically, there is **no maximum $R$**. Because $1/r^2$ keeps shrinking without ever hitting exact zero, Earth's gravity technically tugs on distant stars! In practice, it fades fast: by $10R_0$ it is down to **$1\%$**, by $32R_0$ about **$0.1\%$**, and by $100R_0$ just **$0.01\%$**. Out in the real solar system, Earth's gravity stops calling the shots around **$\sim 145 R_0$ ($\sim 925\,000\text{ km}$, the Sphere of Influence)** to **$\sim 235 R_0$ ($\sim 1.5\times 10^6\text{ km}$, the Hill Sphere)**, not because Earth stopped pulling, but because the **Sun's** pull becomes stronger and takes over.

Now go the other way: what is the **minimum $R$**? Density is simply how tightly packed mass is ($\rho = \frac{M}{V}$), and a sphere's volume is $V = \frac{4}{3}\pi R^3$. Cut a planet's radius in half and its volume shrinks **8 times** ($2 \times 2 \times 2$), so density jumps **8 times** higher. To break free from any body, a rocket needs **escape velocity** $v_{\text{esc}} = \sqrt{\frac{2 G M}{R}}$ (we will dive much deeper into how escape velocity works in the orbital mechanics section!). Squeeze enough mass into a small enough radius and $v_{\text{esc}}$ hits the speed of light ($c = 299\,792\,458\text{ m/s}$). That point of no return is the **Schwarzschild radius**:

$$R_s = \frac{2 G M}{c^2}$$

For Earth's mass, $R_s$ is only $8.87\text{ mm}$ (the size of a marble). Push $M$ high enough on the slider (or hit **Collapse to Black Hole**) so that $R \le R_s$, and not even light can escape. At that point, gravity pulls so much harder on your feet than your head that it stretches you into a long thin noodle (physicists really call this **spaghettification**!).

## 4. Universal Gravitation: Everyone Pulls Everyone

Gravity is not a one-way street where only big planets pull on little objects. **Every single mass in the universe pulls on every other mass** along the straight line between them:

$$F = G \frac{m_1 m_2}{r^2}$$

Here is the coolest consequence of Newton's Third Law: Earth pulls down on an apple with the **exact same force** that the apple pulls up on Earth ($F_{12} = F_{21}$). Why does the apple fall toward Earth instead of Earth jumping up to meet the apple? Because $a = F / m$: the same force moves a tiny apple easily, while Earth's enormous mass barely notices!

Play with the two masses below and hit **Release and Watch Pull** to watch Newton's Third Law in action:

{{demo:gravity-attraction}}

How do the acceleration graph and the rolling step table ($t_0, t_1, t_2, \dots$) above actually tick forward? Every animation frame, we compute a bounded simulation time step $\Delta t_{\text{sim}}$ (our discrete integration $\varepsilon$):

$$\Delta t_{\text{frame}} = \min\!\left(\frac{t_{\text{now}} - t_{\text{prev}}}{1000},\; 0.05\text{ s}\right), \qquad \Delta t_{\text{sim}} = 15\,\Delta t_{\text{frame}}$$

At ~60 FPS, $\Delta t_{\text{frame}} \approx 0.0167\text{ s}$, so each row in the table advances by roughly $\Delta t_{\text{sim}} \approx 0.25\text{ s}$ (clamped at `0.05 s` so a background tab pause never causes a giant jump). Neither body goes "first" physically: at each step $t_k$, both bodies read the **exact same separation** $r = x_2 - x_1$ to compute the single shared mutual force first, then their individual accelerations, and only afterwards update velocity and position (semi-implicit Euler) until they collide ($r \le R_1 + R_2 + 2\text{ m}$):

$$F = \frac{G\,m_1\,m_2}{r^2} \;\longrightarrow\; a_1 = \frac{F}{m_1},\;\; a_2 = \frac{F}{m_2} \;\longrightarrow\; v_i \mathrel{+}= \pm a_i\,\Delta t_{\text{sim}},\;\; x_i \mathrel{+}= v_i\,\Delta t_{\text{sim}}$$

Inside RabbitWorld's C++ engine (`engine/core/include/rbwd/core/gravity.hpp`), we bundle Earth's gravitational constant $\mu_\oplus = G M_\oplus = 3.986004418\times 10^{14}\text{ m}^3/\text{s}^2$ and compute the inward acceleration vector as:

$$\vec{g}(\vec{r}) = -\frac{\mu_\oplus}{|\vec{r}|^3}\vec{r}$$

*(Note: Quantum Gravity and String Theory corrections are intentionally left disabled via `kQuantumGravityEnabled = false` until humanity finishes peer-reviewing a Theory of Everything.)*

## 5. From Falling to Orbiting

Now put everything together. If you drop a stone, gravity pulls it straight down. If you throw that stone sideways, it curves downward and lands a few meters away. Throw it sideways at roughly `7.8 km/s` (about 23 times the speed of sound!), and something magical happens: it falls toward Earth, **but Earth's round surface curves away underneath it at the exact same rate**.

That is all an orbit really is: **falling forward and missing the ground forever**. Open `physics/orbital/two-body.orb` next to see it in 3D!

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
