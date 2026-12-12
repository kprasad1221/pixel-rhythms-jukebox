"""Build a private, browser-ready copy of Sun Through Water from the original cuts."""
import argparse
from pathlib import Path
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("folder", type=Path, help="Folder containing Sun-Through-Water-v03.mp4, v04 and v05")
parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parent.parent / "media")
args = parser.parse_args()
cuts = {i: args.folder / f"Sun-Through-Water-v0{i}.mp4" for i in (4,5,3)}
for source in cuts.values():
    if not source.is_file():
        parser.error(f"Missing {source}")
args.output.mkdir(parents=True,exist_ok=True)

def ffmpeg(source,*options):
    subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-y","-i",str(source),*options],check=True)

# Keep the one continuous Daydream mix on v04. Other streams provide picture only.
ffmpeg(cuts[4], "-ss", "0.6", "-frames:v", "1", "-q:v", "2", str(args.output / "cover.jpg"))
for number,source in cuts.items():
    print(f"Preparing v0{number} ...",flush=True)
    sound = ["-map","0:a:0","-c:a","aac","-b:a","192k"] if number == 4 else ["-an"]
    path = args.output / f"take-{number}.mp4"
    ffmpeg(source, "-map","0:v:0",*sound, "-map_metadata","-1",
           "-vf","scale=1032:576:flags=lanczos,setsar=1","-c:v","libx264","-preset","fast",
           "-b:v","1690k" if number == 4 else "1810k","-maxrate","2600k","-bufsize","3600k",
           "-g","24","-keyint_min","12","-pix_fmt","yuv420p","-threads","6",
           "-movflags","+faststart",str(path))
    print(path, path.stat().st_size,flush=True)
