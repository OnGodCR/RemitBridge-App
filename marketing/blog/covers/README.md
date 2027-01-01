# The blog's cover pictures

Every post on app.remitbridgelabs.org/blog has a 3D scene of its own (D328). They're modeled and rendered in code with Blender, so there is nothing to buy or credit.

- `kit.py`: the materials, lights and props (phones, coins, houses, shops, trees, Remmy).
- `scenes.py`: one function for each post, named after the post's address.
- `art.py`: the flat pictures that go on screens and paper. Run it only after changing one.
- `export.py`: turns a render into the three files a post uses in `site/covers/`.

The scenes are in `scenes.py`, and January 2027's six in `scenes_searches.py`. `scenes.py` renders them all.

A new post needs a new scene. Make it look like none of the others: another subject, another layout, another main color.

```
python3 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy pillow
cd marketing/blog/covers
/tmp/bv/bin/python scenes.py /tmp/covers --draft wise-vs-remitly    # half size, under a minute
/tmp/bv/bin/python scenes.py /tmp/covers wise-vs-remitly            # full size, about four minutes
/tmp/bv/bin/python export.py /tmp/covers wise-vs-remitly
node ../make.mjs
```

Rules: a company's name in plain letters, never its logo. No company's price. Our logo never goes on money. In a comparison, neither side looks like the winner.

The country pages (`site/countries`, D336) use the same kit. `countries.py`, `countries_more.py` and `countries_north.py` have their scenes (render all of them through `countries.py`), and `country-screens.py` draws the app's form for each country:

```
/tmp/bv/bin/python country-screens.py
/tmp/bv/bin/python countries.py /tmp/countries --tall     # the top of the page, add --draft for a quick look
/tmp/bv/bin/python countries.py /tmp/countries            # the share picture
/tmp/bv/bin/python country-things.py /tmp/countries      # the small things on the cards: a bank, a stopwatch, the globes
/tmp/bv/bin/python export-countries.py /tmp/countries
```
