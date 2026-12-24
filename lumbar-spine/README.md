# Lumbar spine viewer

One page for explaining the lumbar spine to patients and teaching. The same model can be shown as realistic 3D, cartoon, X-ray (fluoroscopy), CT, MRI and ultrasound, alone or side by side, and there is a five-step guide to scanning the lumbar spine with ultrasound.

**To use it:** open `index.html` in a recent Chrome, Edge or Safari. It works without internet (only the font is loaded online). Keep the folder together.

## Know the limits

- For explaining and teaching only. Not for diagnosis, measuring or guiding a needle.
- X-ray, CT, MRI and ultrasound pictures are **simulated from the 3D model**. They are not real scans.
- The model is one normal adult. It has no disc bulge, stenosis or other disease; "Explain the pain" only marks the place.
- Changed from the source atlas: multifidus filled out, disc centres enlarged, thecal sac and end of the cord rebuilt, parts cropped and simplified.
- "Own image" opens a JPG or PNG on the device only. It is not saved or uploaded.

## Licence and credit

Anatomy adapted from [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) (CC BY-SA 4.0), itself based on BodyParts3D, © The Database Center for Life Science. The model data and this viewer are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): you may use and adapt them, including commercially, with credit and under the same licence. `vendor/three.min.js` is three.js (MIT).

## Rebuilding the data

Needs Python 3.13 with `bpy numpy scipy numba scikit-image`. Unzip `Z-Anatomy.zip` from the source repository, then from a working folder run the scripts in `build/` in this order: `extract.py <unzipped folder>`, `voxel.py`, `fix.py`, `mesh.py`, `lm.py`, `pack.py`. Test with `node build/test.js <any image, 960 px wide>` (needs Playwright).

## Patient version

`docs/` holds a separate patient page with plain wording and no ultrasound guide or image upload. It is made from this viewer by `python3 build/patient.py`; edit that script, not `docs/`. To host only the patient page, set GitHub Pages to the `/docs` folder.
