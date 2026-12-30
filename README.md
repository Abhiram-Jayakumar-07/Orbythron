# Orbythron

[Open the simulator](https://orbythron.abhiramjayakumar07.workers.dev/)

Orbythron is an interactive 3D universe simulator for desktop and mobile browsers. Explore astronomical objects in **Our Universe** or build your own experiments in **Sandbox**.

## Try it

- **Explore the sky.** Open the menu in Our Universe and choose **Explore catalog**. Click a marker or its label in **Intergalactic flight** to open its catalog entry. Choose **Solar System** to inspect planetary orbits and rotate textured globes. Venus offers atmospheric and radar views.
- **Explore cosmic time.** Choose **Cosmic expansion**, move the time slider, and toggle the comoving view to compare how the same structures appear in different coordinate systems.
- **Run an experiment.** In Sandbox, pause the simulation, choose **Add matter**, then drag on the canvas to launch an object. Advance one step at a time to inspect its motion.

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

The hidden Incursion sequence is fictional and separate from the physics models.

Planetary maps come from [Solar System Scope](https://www.solarsystemscope.com/textures/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and [Stellarium](https://github.com/Stellarium/stellarium/tree/master/textures) ([individual credits and licenses, section 4.3](maps/Stellarium-credits.txt), [GPL v2](maps/GPL-2.txt)). Orbythron projects and shades the maps on 3D bodies. Some maps include inferred features. Visible terrain does not represent measured elevation geometry.

See the in-app model guide, measurement notes and object references for assumptions and sources.

## Development

Orbythron was vibe-coded with **GPT-6.3 Astra**. I described the desired simulations and controls, tried the resulting builds, and used feedback and screenshots to guide revisions.
