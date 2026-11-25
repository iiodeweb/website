import { mkdirSync } from "node:fs"
import { spawnSync } from "node:child_process"
import path from "node:path"

// Run from the repository root. Originals stay in the ignored WorkFiles folder.
const input = process.argv[2] ?? ".iiode-data/WorkFiles/HeroVideo/261113_Fine 4_notext.mov"
const output = "public/assets/Re27/video/hero"
mkdirSync(output, { recursive: true })

function ffmpeg(args) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "warning", "-nostdin", "-y", ...args], {
    stdio: "inherit",
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

for (const [variant, filter, maxrate] of [
  ["desktop", "scale=1920:1080:flags=lanczos,setsar=1", "2200k"],
  ["mobile", "crop=1216:2160,scale=608:1080:flags=lanczos,setsar=1", "1000k"],
]) {
  const directory = path.join(output, variant)
  mkdirSync(directory, { recursive: true })
  const base = path.join(directory, "re27-hero-v1")
  // Exactly 1,350 frames: [0, 54s) at the original 25 fps, before the end title.
  const common = ["-i", input, "-t", "54", "-map", "0:v:0", "-an", "-sn", "-dn",
    "-map_metadata", "-1", "-vf", filter, "-r", "25", "-pix_fmt", "yuv420p"]
  console.log(`Encoding ${variant} MP4`)
  ffmpeg([...common, "-c:v", "libx264", "-preset", "slow", "-crf", "26",
    "-maxrate", maxrate, "-bufsize", variant === "desktop" ? "4400k" : "2000k",
    "-profile:v", "high", "-level:v", "4.0", "-g", "50", "-movflags", "+faststart", `${base}.mp4`])
  // The first frame matches the beginning of playback, avoiding a visual jump.
  ffmpeg(["-i", input, "-map", "0:v:0", "-frames:v", "1", "-vf", filter,
    "-c:v", "libwebp", "-quality", "80", "-compression_level", "6", "-map_metadata", "-1", `${base}.webp`])
}
