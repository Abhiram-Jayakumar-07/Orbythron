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

## Run locally

Clone the repository and start a static web server with Python 3.

```sh
git clone https://github.com/Abhiram-Jayakumar-07/Orbythron.git
cd Orbythron
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No package installation or build step is required. For static hosting, serve the HTML, CSS, JavaScript and SVG files together with `index.html` at the root.

## Scientific scope

The catalog contains selected astronomical objects. Galaxy shapes, dust and starlight are illustrative. Some views compress distances or enlarge bodies for visibility. The dark matter layer illustrates a model of its distribution.

The sandbox includes classical mechanics, relativistic approximations, a hydrogen 1s model and ΛCDM expansion. These models have different assumptions and scales. Treat the results as educational simulations. Precision orbit prediction and research measurements require independent validation.

See the in-app model guide, measurement notes and object references for assumptions and sources.

### Selected references

- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/)
- [NASA Swift gamma-ray burst table](https://swift.gsfc.nasa.gov/archive/grb_table/)
- [Planck 2018 results VI — Cosmological parameters](https://arxiv.org/abs/1807.06209)
