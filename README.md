# Orbythron

[Open the simulator](https://orbythron.abhiramjayakumar07.workers.dev/)

Orbythron is an interactive 3D universe simulator for desktop and mobile browsers. Explore astronomical objects in **Our Universe** or build your own experiments in **Sandbox**.

## Try it

- **Explore the sky.** Open the menu in Our Universe and choose **Explore catalog**. Click a marker or its label in **Intergalactic flight** to open its catalog entry. Choose **Solar System** to inspect planetary orbits and rotate textured globes. Venus offers atmospheric and radar views.
- **Find compact objects.** In **Explore catalog**, filter by black holes, neutron stars, magnetars or quasars. Choose **Locate in observable universe** to center the map on an object. The **Compact objects** layer toggles these markers.
- **Explore cosmic time.** Choose **Cosmic expansion**, move the time slider, and toggle the comoving view to compare how the same structures appear in different coordinate systems.
- **Run an experiment.** In Sandbox, pause the simulation, choose **Add matter**, then drag on the canvas to launch an object. Advance one step at a time to inspect its motion.
- In **Add Matter → Particles**, select a Standard Model particle or scroll down to mesons, baryons, dark matter and the hypothetical graviton.
- In **Add Matter → Elements**, select a periodic table tile or enter the proton count **Z**, mass number **A** and electron count. To compare carbon-12 with carbon-14, keep Z and electrons at 6 and change A from 12 to 14.
- **Try Incursion.** Orbythron’s take on colliding universes is loosely inspired by the concept of incursions in the Marvel Cinematic Universe. At the bottom of the sidebar, choose two or three universes including ours, then select **Begin incursion**. Click or tap a planet to visit its surface. Press **Esc** or select **Return to space** to return to the overview.

## Controls

| Action | Desktop | Touchscreen |
| --- | --- | --- |
| Rotate | Drag | Drag with one finger |
| Zoom | Scroll | Pinch |
| Inspect a body | Click | Tap |
| Pan | Middle-button drag | Slide two fingers |
| Fly forward or backward | W / S | On-screen arrows |

Set **Body labels** to **Off**, **Hover** or **On**. Hover follows the cursor. On touchscreens, use **On** to keep labels visible.

In intergalactic flight, use A / D to move sideways and Q / E to move vertically. Toggle **Orbit target** to switch between orbiting a target and looking around freely.

## Scientific scope

The catalog contains selected astronomical objects. Galaxy shapes, dust and starlight are illustrative. Some views compress distances or enlarge bodies for visibility. The dark matter layer illustrates a model of its distribution.

The sandbox includes classical mechanics, relativistic approximations, a hydrogen 1s model and ΛCDM expansion. These models have different assumptions and scales. Treat the results as educational simulations. Precision orbit prediction and research measurements require independent validation.

The Elements panel uses 3,722 nuclear ground-state records from [NUBASE2026](https://doi.org/10.1088/1674-1137/aebced). For neutral atoms with a numerical half-life, the nuclear clock tracks the probability that the parent survives and samples one decay time. A faded marker keeps its mass for comparison. The simulation omits daughter chains and ion-specific lifetimes. One-electron atoms and ions use an approximate 1s cloud in quantum mode.

The compact-object layer contains 45 targets, including 3 black holes, 34 neutron stars (20 of them magnetars) and 8 quasars. Neutron-star data draw on the [ATNF Pulsar Catalogue](https://www.atnf.csiro.au/research/pulsar/psrcat/) and [McGill Magnetar Catalog](https://www.physics.mcgill.ca/~pulsar/magnetar/main.html). Individual entries link to sources. Distances are estimates, and spin periods reflect published measurements. Disks, jets and magnetic fields are artistic interpretations.

Incursion is a fictional scenario separate from the physics models.

Planetary maps come from [Solar System Scope](https://www.solarsystemscope.com/textures/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and [Stellarium](https://github.com/Stellarium/stellarium/tree/master/textures) ([individual credits and licenses, section 4.3](maps/Stellarium-credits.txt), [GPL v2](maps/GPL-2.txt)). Orbythron projects and shades the maps on 3D bodies. Some maps include inferred features. Visible terrain does not represent measured elevation geometry.

See the in-app model guide, measurement notes and object references for assumptions and sources.

## Development

Orbythron was vibe-coded with **GPT-6.3 Astra**. I described the desired simulations and controls, tried the resulting builds, and used feedback and screenshots to guide revisions.
