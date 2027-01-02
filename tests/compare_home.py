"""Compare full-page FuzzyPeanut homepage captures from two Craft Anything runs."""
from argparse import ArgumentParser
from pathlib import Path

from PIL import Image, ImageChops

parser = ArgumentParser(description=__doc__)
parser.add_argument("baseline", type=Path)
parser.add_argument("candidate", type=Path)
args = parser.parse_args()
if args.baseline.resolve() == args.candidate.resolve():
    parser.error("Choose two different capture folders")

changed = False
for width in (390, 768, 1440):
    file = f"screenshot-{width}.png"
    with Image.open(args.baseline / file) as before, Image.open(args.candidate / file) as after:
        if before.size != after.size or before.width != width:
            print(f"{file} dimensions differ from expected width or baseline: {before.size}, {after.size}")
            changed = True
            continue
        diff = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
        box = diff.getbbox()
        if box:
            print(f"{file} changed within {box}")
            changed = True
        else:
            print(f"{file} identical RGB pixels")
raise SystemExit(int(changed))
