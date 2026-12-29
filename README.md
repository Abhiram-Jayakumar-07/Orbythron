# Orbythron

[Open the simulator](https://orbythron.abhiramjayakumar07.workers.dev/)

Orbythron is an interactive 3D universe simulator for desktop and mobile browsers. Explore astronomical objects in **Our Universe** or build your own experiments in **Sandbox**.

## Try it

- **Explore the sky.** Open the menu in Our Universe and choose **Explore catalog**. Select a galaxy to read its details, or choose **Solar System** to inspect planetary orbits.
- **Explore cosmic time.** Choose **Cosmic expansion**, move the time slider, and toggle the comoving view to compare how the same structures appear in different coordinate systems.
- **Run an experiment.** In Sandbox, pause the simulation, choose **Add matter**, then drag on the canvas to launch an object. Advance one step at a time to inspect its motion.

## Controls

| Action | Desktop | Touchscreen |
| --- | --- | --- |
| Rotate | Drag | Drag with one finger |
| Zoom | Scroll | Pinch |
| Inspect a body | Click | Tap |
| Pan in Sandbox | Shift + drag | Slide two fingers |
| Fly forward or backward | W / S | On-screen arrows |

In intergalactic flight, use A / D to move sideways and Q / E to move vertically. Toggle **Orbit target** to switch between orbiting a target and looking around freely.

## Scientific scope

The catalog contains selected astronomical objects. Galaxy shapes, dust and starlight are illustrative. Some views compress distances or enlarge bodies for visibility. The dark matter layer illustrates a model of its distribution.

The sandbox includes classical mechanics, relativistic approximations, a hydrogen 1s model and ΛCDM expansion. These models have different assumptions and scales. Treat the results as educational simulations. Precision orbit prediction and research measurements require independent validation.

See the in-app model guide, measurement notes and object references for assumptions and sources.

## Development

Orbythron was vibe-coded with **GPT-6.3 Astra**. I described the desired simulations and controls, tried the resulting builds, and used feedback and screenshots to guide revisions.

## References

These are the sources cited or linked in the simulator. Catalogs with many individual records are listed once. The object panels link to individual records where available.

### Solar System

- NASA JPL Solar System Dynamics — [Approximate positions of the planets, Table 1](https://ssd.jpl.nasa.gov/planets/approx_pos.html) for initial orbital elements and [Astrodynamic parameters](https://ssd.jpl.nasa.gov/astro_par.html) for gravitational parameters.
- NASA Science — [Solar System](https://science.nasa.gov/solar-system/), [Sun](https://science.nasa.gov/sun/), [Mercury](https://science.nasa.gov/mercury/), [Venus](https://science.nasa.gov/venus/), [Earth](https://science.nasa.gov/earth/), [Mars](https://science.nasa.gov/mars/), [Jupiter](https://science.nasa.gov/jupiter/), [Saturn](https://science.nasa.gov/saturn/), [Uranus](https://science.nasa.gov/uranus/), [Neptune](https://science.nasa.gov/neptune/), [Moon](https://science.nasa.gov/moon/) and [other moons](https://science.nasa.gov/solar-system/moons/).
- NASA Science — [Asteroids](https://science.nasa.gov/solar-system/asteroids/facts/), [Kuiper Belt](https://science.nasa.gov/solar-system/kuiper-belt/facts/) and [Oort Cloud](https://science.nasa.gov/solar-system/oort-cloud/facts/).

### Stars, exoplanets and deep-sky objects

- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) — planet and host-system records.
- NASA Science — [Universe](https://science.nasa.gov/universe/) and [Hubble Messier Catalog](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/).
- [SIMBAD, Strasbourg astronomical Data Center](https://simbad.cds.unistra.fr/simbad/) — individual Messier object lookups.
- [NASA Swift gamma-ray burst table](https://swift.gsfc.nasa.gov/archive/grb_table/fullview/) — historical burst positions and reported redshifts.
- Wikipedia — [List of nearest stars](https://en.wikipedia.org/wiki/List_of_nearest_stars), [List of nearest exoplanets](https://en.wikipedia.org/wiki/List_of_nearest_exoplanets) and [List of Messier objects](https://en.wikipedia.org/wiki/List_of_Messier_objects).

<details>
<summary>Wikipedia entries linked for the 16 distant sources</summary>

[3C 279](https://en.wikipedia.org/wiki/3C_279) · [3C 273](https://en.wikipedia.org/wiki/3C_273) · [3C 454.3](https://en.wikipedia.org/wiki/3C_454.3) · [TON 618](https://en.wikipedia.org/wiki/TON_618) · [JADES-GS-z14-0](https://en.wikipedia.org/wiki/JADES-GS-z14-0) · [GN-z11](https://en.wikipedia.org/wiki/GN-z11) · [ULAS J1342+0928](https://en.wikipedia.org/wiki/ULAS_J1342%2B0928) · [ULAS J1120+0641](https://en.wikipedia.org/wiki/ULAS_J1120%2B0641) · [Phoenix Cluster](https://en.wikipedia.org/wiki/Phoenix_Cluster) · [Bullet Cluster](https://en.wikipedia.org/wiki/Bullet_Cluster) · [Abell 1689](https://en.wikipedia.org/wiki/Abell_1689) · [El Gordo (galaxy cluster)](https://en.wikipedia.org/wiki/El_Gordo_(galaxy_cluster)) · [OJ 287](https://en.wikipedia.org/wiki/OJ_287) · [3C 9](https://en.wikipedia.org/wiki/3C_9) · [3C 295](https://en.wikipedia.org/wiki/3C_295) · [S5 0014+81](https://en.wikipedia.org/wiki/S5_0014%2B81)

</details>

### Cosmology and observations

- Planck Collaboration — [Planck 2018 results VI. Cosmological parameters](https://arxiv.org/abs/1807.06209).
- David W. Hogg — [Distance measures in cosmology](https://arxiv.org/abs/astro-ph/9905116).
- [ALMA observations of JADES-GS-z14-0](https://arxiv.org/abs/2409.20549) — spectroscopic redshift.
- NASA Science — [Universe overview](https://science.nasa.gov/universe/overview/).
