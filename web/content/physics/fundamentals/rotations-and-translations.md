# Fundamentals of Rotation: A Question of Perspective

At some point in your life, you have noticed that there are two ways to inspect an object from different angles: either you **rotate the object**, or you **rotate yourself** around it.

Which option you choose usually depends on the rules of the room:
- **Option 1 (Rotate the object):** At the supermarket, you pick up an apple and spin it in your hand to check for bruises. The camera (your eyes) stays fixed while the object turns.
- **Option 2 (Rotate the observer):** In a museum, you do **not** grab a Michelangelo sculpture and spin it on its pedestal, unless you want to be tackled as an art thief. Instead, you walk around it, admiring how people centuries ago sculpted it without 3D printers or CNC machines.

{{demo:rotation-perspective}}

If you pause and think about this, you are simply moving objects (yourself included) inside a large **reference frame**, and objects inside that frame can carry their own local reference frames too, all the way down to the atomic level where everyday intuition breaks down.

Our solar system is a neat stack of nested frames. Start at the **Sun**, jump to **Earth** (where we describe positions with latitude, longitude, and altitude), step inside an **airplane**, and walk from seat `22Z` up to `1A` because you got an upgrade. Every motion you make is measured relative to the frame you are standing in, which itself is moving inside a larger frame.

That brings us to a core question in physics and aerospace engineering. **How do you translate and rotate an aircraft in 3D from a comfortable chair while drinking coffee and listening to your favorite white-noise playlist?**

The answer is a mathematical toolkit built from **linear algebra, trigonometry, and a dash of imaginary numbers** (complex numbers in 2D, and quaternions in 3D). You do not need to be a grandmaster of mathematics to understand it. Just treat each formula below as a step-by-step recipe you can test directly in the interactive demos.

---

## 1. The 2D World: Translation First

Before spinning anything, let's move a point from one place to another. Imagine an old-school Pokémon game: your trainer is standing at `[2, 2]` and wants to reach the Poké Mart at `[4, 4]`.

Assuming the first number is $x$ (horizontal, right is $+1$) and the second is $y$ (vertical, up is $+1$), each button press of step size $\varepsilon = 1$ simply adds a displacement vector:

$$\vec{p}_{\text{new}} = \vec{p}_{\text{old}} + \Delta\vec{p}$$

Starting at `[2, 2]`, two steps right (`[+1, 0]`) and two steps up (`[0, +1]`) land you straight at the shop, `[2, 2] + [1, 0] + [1, 0] + [0, 1] + [0, 1] = [4, 4]`. Walk the **Console 2000** grid below and watch the step table record every move.

{{demo:rotation-2d-translate}}

---

## 2. 2D Rotation: Turning Around a Pivot

Now, what if you want to **rotate** an object around its pivot point *and* **translate** it across the screen? Adding a constant vector slides every corner by the exact same amount, so translation alone can never turn a shape.

To rotate any 2D point $(x_0, y_0)$ counter-clockwise by an angle $\theta$ around its local pivot, we first multiply it by a **$2 \times 2$ rotation matrix**. Only after that do we add the translation vector $(t_x, t_y)$.

$$\begin{bmatrix} x' \\ y' \end{bmatrix} = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x_0 \\ y_0 \end{bmatrix} + \begin{bmatrix} t_x \\ t_y \end{bmatrix}$$

Why does order matter even here? Because rotating first turns the dinosaur in place around its own center, and adding $(t_x, t_y)$ afterward places that rotated dinosaur at its new position on the desert. If you translated first and rotated around the origin `(0, 0)` afterward, the dinosaur would swing in a giant orbit instead of spinning on its own feet!

In the **Console 2000** mini-game below, use the D-Pad to slide our pixel-art dinosaur around its prehistoric desert, and press **`A (+45°)`** or **`B (-45°)`** to turn it step by step. Watch every translation and rotation appear in the live step table. If you crank the spin all the way to `360°`, the dinosaur might have some strong feelings about it.

{{demo:rotation-2d-dino}}

---

## 3. The 3D World: Roll, Pitch, Yaw, Euler Matrices & Quaternions

Moving from 2D to 3D sounds intimidating at first, yet the underlying idea is identical. Instead of a single angle $\theta$, we now have **three** perpendicular aircraft axes using the standard **Robotics Z-Up** right-handed convention ($+X$ forward/nose, $+Y$ left wing, $+Z$ up to the sky):

- **Roll ($X$-axis, Red):** tilting the wings up and down around the nose axis (like doing a barrel roll).
- **Pitch ($Y$-axis, Green):** pointing the nose up or down around the left-wing axis (climbing or diving).
- **Yaw ($Z$-axis, Blue):** turning the nose left or right around the vertical sky axis (changing compass heading).

Watch each axis act on its own in the three side-by-side **F-117A Nighthawk** viewports below before we combine them:

{{demo:rotation-f117-axes}}

### Approach A: Euler Rotation Matrices (Step-by-Step)

With rotation matrices, you rotate a 3D point $\vec{v}$ by multiplying it by a $3 \times 3$ matrix $R$. And remember the museum statue from the introduction? Rotating the observer around a static object instead of spinning the object itself is simply applying the **inverse** transform ($R^T = R^{-1}$, or $q^{-1}$ for quaternions). Let's work through the exact default numbers in Demo A and Demo B below (**`Roll = 0°`**, **`Pitch = 30°`**, **`Yaw = 40°`**) so you can see where every single digit in the matrix and quaternion panels comes from.

**Step 1: Compute the elementary sines and cosines.**

$$\cos 30^\circ \approx 0.866, \quad \sin 30^\circ = 0.500, \qquad \cos 40^\circ \approx 0.766, \quad \sin 40^\circ \approx 0.643$$

**Step 2: Build the single-axis matrices.** For a Pitch of $30^\circ$ around $Y$ and a Yaw of $40^\circ$ around $Z$ (with $R_x(0^\circ) = I$, the identity matrix):

$$R_y(30^\circ) = \begin{bmatrix} 0.866 & 0 & 0.500 \\ 0 & 1 & 0 \\ -0.500 & 0 & 0.866 \end{bmatrix}, \qquad R_z(40^\circ) = \begin{bmatrix} 0.766 & -0.643 & 0 \\ 0.643 & 0.766 & 0 \\ 0 & 0 & 1 \end{bmatrix}$$

*Why did the minus sign flip corners between $R_y$ and $R_z$?* By the right-hand rule ($X \to Y \to Z \to X$), a positive rotation around $Y$ turns $Z$ toward $+X$, placing $+\sin$ at row 1, column 3 and $-\sin$ at row 3, column 1. A positive rotation around $Z$ turns $X$ toward $+Y$, placing $-\sin$ at row 1, column 2 and $+\sin$ at row 2, column 1. Both keep $\det(R) = +1$ and preserve lengths and angles.

**Step 3: Multiply them in sequence (Row $\times$ Column).** To apply **Pitch ($30^\circ$) first, then Yaw ($40^\circ$)**, we multiply $R_z(40^\circ)\,R_y(30^\circ)$ (remember that matrix transformations read right-to-left, so the matrix on the right acts on $\vec{v}$ first). Each entry $(i, j)$ is the dot product of Row $i$ of $R_z$ with Column $j$ of $R_y$:

- **Row 1 of result:** $(0.766 \cdot 0.866 + 0 + 0) = 0.663$, then $(0 - 0.643 + 0) = -0.643$, then $(0.766 \cdot 0.500 + 0 + 0) = 0.383$.
- **Row 2 of result:** $(0.643 \cdot 0.866 + 0 + 0) = 0.557$, then $(0 + 0.766 + 0) = 0.766$, then $(0.643 \cdot 0.500 + 0 + 0) = 0.321$.
- **Row 3 of result:** Row 3 of $R_z$ is $[0, 0, 1]$, so it copies Row 3 of $R_y$: $[-0.500,\; 0.000,\; 0.866]$.

Now compare that with the opposite order, **Yaw ($40^\circ$) first, then Pitch ($30^\circ$)**, which computes $R_y(30^\circ)\,R_z(40^\circ)$:

$$R_{\text{pitch}\to\text{yaw}} = \begin{bmatrix} 0.663 & -0.643 & 0.383 \\ 0.557 & 0.766 & 0.321 \\ -0.500 & 0.000 & 0.866 \end{bmatrix} \;\neq\; R_{\text{yaw}\to\text{pitch}} = \begin{bmatrix} 0.663 & -0.557 & 0.500 \\ 0.643 & 0.766 & 0.000 \\ -0.383 & 0.321 & 0.866 \end{bmatrix}$$

Because matrix multiplication is **not commutative** ($A B \neq B A$), the two paths end in different attitudes and different matrices. Switch **Rotation Sequence** in Demo A below to verify every entry live!

#### What is Gimbal Lock (and how to trigger it below)?
Euler angles behave like three nested mechanical rings (gimbals). When **Pitch hits `±90°`**, the inner **Roll ($X$)** ring rotates straight onto the exact same plane as the outer **Yaw ($Z$)** ring. Two axes collapse into one, and you **lose a degree of freedom**.

**Try it right in Demo A below:** click **Trigger Gimbal Lock (90° Pitch)** (or drag the jet straight up to `90°`), then drag **Roll (X)** and **Yaw (Z)** back and forth. You will see both sliders spin the Nighthawk around the exact same vertical axis instead of giving you two independent turns!

{{demo:rotation-f117-euler}}

### Approach B: Quaternions (The Ultimate Boss, Step-by-Step)

Enter **quaternions** ($q = w + x\mathbf{i} + y\mathbf{j} + z\mathbf{k}$), the 4D cousins of 2D complex numbers ($e^{i\theta} = \cos\theta + i\sin\theta$). A unit quaternion encodes any 3D rotation around a unit axis $\vec{u} = (u_x, u_y, u_z)$ by angle $\theta$ using the **half-angle** $\theta / 2$:

$$q = \cos\frac{\theta}{2} + \sin\frac{\theta}{2}\,(u_x\mathbf{i} + u_y\mathbf{j} + u_z\mathbf{k}), \qquad |q| = \sqrt{w^2 + x^2 + y^2 + z^2} = 1$$

Why does $\theta / 2$ appear instead of $\theta$? Because rotating a 3D vector $\vec{v}$ uses the sandwich product $\vec{v}' = q\,\vec{v}\,q^{-1}$. Each half of that product applies $\theta / 2$, so together they rotate $\vec{v}$ by the full angle $\theta$.

Let's compute the exact same **`Pitch = 30°` followed by `Yaw = 40°`** step by step so you can match every number in Demo B below.

**Step 1: Build each single-axis quaternion using half-angles.**
- For `Pitch = 30°` around $Y$ $\vec{u} = (0, 1, 0)$, the half-angle is $15^\circ$: $\cos 15^\circ \approx 0.966$, $\sin 15^\circ \approx 0.259$, giving $q_y(30^\circ) = [0.966,\; 0,\; 0.259\mathbf{j},\; 0]$.
- For `Yaw = 40°` around $Z$ $\vec{u} = (0, 0, 1)$, the half-angle is $20^\circ$: $\cos 20^\circ \approx 0.940$, $\sin 20^\circ \approx 0.342$, giving $q_z(40^\circ) = [0.940,\; 0,\; 0,\; 0.342\mathbf{k}]$.

**Step 2: Multiply them with the Hamilton product ($q_z \cdot q_y$).** Remember the imaginary basis rules, $\mathbf{i}^2 = \mathbf{j}^2 = \mathbf{k}^2 = -1$ and $\mathbf{k}\mathbf{j} = -\mathbf{i}$.

$$q = (0.940 + 0.342\mathbf{k})(0.966 + 0.259\mathbf{j})$$

- **Scalar part ($w$):** $0.940 \times 0.966 = 0.908$
- **$\mathbf{i}$ component ($x$):** $0.342\mathbf{k} \times 0.259\mathbf{j} = -(0.342 \times 0.259)\mathbf{i} = -0.089\mathbf{i}$
- **$\mathbf{j}$ component ($y$):** $0.940 \times 0.259 = 0.243\mathbf{j}$
- **$\mathbf{k}$ component ($z$):** $0.342 \times 0.966 = 0.330\mathbf{k}$

**Step 3: Convert back to a $3 \times 3$ matrix when rendering.** Plugging $q = [0.908, -0.089, 0.243, 0.330]$ into `rbwd::math::Quaternion::toMat3()` ($R_{00} = 1 - 2(y^2 + z^2) = 1 - 2(0.059 + 0.109) = 0.663$, etc.) reproduces the **exact same** rotation matrix as Demo A:

$$q = [0.908,\; -0.089\mathbf{i},\; 0.243\mathbf{j},\; 0.330\mathbf{k}] \;\xrightarrow{\texttt{toMat3()}}\; \begin{bmatrix} 0.663 & -0.643 & 0.383 \\ 0.557 & 0.766 & 0.321 \\ -0.500 & 0.000 & 0.866 \end{bmatrix}$$

Because unit quaternions live smoothly on a 4D hypersphere ($S^3$), **gimbal lock disappears completely**. Pitch straight to `90°`, then drag anywhere inside the 3D sky below to keep yawing and rolling freely. We will unpack the full quaternion algebra in a dedicated blog post soon.

{{demo:rotation-f117-quat}}

#### Interpolating on a Sphere: SLERP vs. Euler & Matrix Lerp

When you need to interpolate smoothly between two orientations $A$ and $B$, **SLERP** (Spherical Linear Interpolation) computes the **shortest great-circle path** across the surface of the unit sphere at constant angular speed using our compiled C++20 `rbwd::math` WebAssembly engine:

$$q(t) = \frac{\sin\big((1-t)\theta_0\big)}{\sin\theta_0}\,q_A + \frac{\sin(t\theta_0)}{\sin\theta_0}\,q_B, \qquad \cos\theta_0 = q_A \cdot q_B$$

- **Euler angle Lerp:** stays on the sphere's surface ($|v| = 1$), yet curves away from the shortest great-circle arc. In the example below, that detour adds roughly **30% extra path length**.
- **Why 30% matters in aerospace:** on a spacecraft or aircraft executing an attitude slew, a 30% longer path means ~30% more RCS propellant or reaction-wheel torque, longer settling times before sensors can lock back onto a target, and unwanted off-axis pointing along the way.
- **Matrix Lerp ($(1-t)R_A + t R_B$):** cuts a straight chord **inside** the sphere instead of staying on its surface, which breaks orthogonality ($\det(R) < 1$) and shrinks the rotated object unless you re-orthogonalize at every step.

{{demo:rotation-sphere-slerp}}

In short, SLERP gives automated guidance and animation a simple, predictable model of where the aircraft nose is at any $t$. You could reproduce the same path with Euler angles, but you would have to build a much more complex interpolation model instead of blending along a single great circle.

### Approach C: Bring Your Own Matrix, Quaternion, or Euler Angles!

Now it is your turn to drive the **F-117A Nighthawk** directly with your own numbers. Switch between **3x3 Matrix**, **Quaternion `[w, x, y, z]`**, and **Euler Angles (X, Y, Z)** with custom axis ordering, then click **Apply to F-117A**. Your active orientation carries over whenever you switch modes, and you can export a ready-to-run **C++20**, **Python**, or **JavaScript** snippet right below.

{{demo:rotation-f117-byo}}

---

### Quick Summary: Which Representation Should You Pick?

- **Euler Angles (`Roll, Pitch, Yaw`):** Easy for humans to read and type in UIs, yet order-dependent and vulnerable to gimbal lock near `±90°` pitch.
- **3x3 Rotation Matrices ($R \in SO(3)$):** Great for transforming batches of vectors and feeding GPUs, at the cost of 9 numbers and keeping $R^T R = I$ under numerical drift.
- **Unit Quaternions ($q \in S^3$):** Compact (4 numbers), free of gimbal lock, and ideal for smooth interpolation and physics integration.

Next up, we will chain multiple rotations and link translations together to control multi-joint **robotic arms** using Forward Kinematics.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
