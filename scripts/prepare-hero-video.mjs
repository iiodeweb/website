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

for (const [variant, filter, bitrate, maxrate, bufferSize] of [
  ["desktop", "scale=1280:720:flags=lanczos,hqdn3d=1.5:1.5:3:3,setsar=1", "400k", "650k", "1300k"],
  ["mobile", "crop=1216:2160,scale=360:640:flags=lanczos,hqdn3d=2:2:4:4,setsar=1", "160k", "280k", "560k"],
]) {
  const directory = path.join(output, variant)
  mkdirSync(directory, { recursive: true })
  const base = path.join(directory, "re27-hero-v2")
  const passLog = path.resolve(".iiode-data/hero-video-review/v2", `${variant}-pass`)
  mkdirSync(path.dirname(passLog), { recursive: true })
  // Exactly 1,350 frames: [0, 54s) at the original 25 fps, before the end title.
  const common = ["-i", input, "-t", "54", "-map", "0:v:0", "-an", "-sn", "-dn",
    "-map_metadata", "-1", "-vf", filter, "-r", "25", "-pix_fmt", "yuv420p"]
  // Two passes budget the full loop, rather than letting film grain inflate it.
  const encoding = ["-c:v", "libx264", "-preset", "slow", "-b:v", bitrate,
    "-maxrate", maxrate, "-bufsize", bufferSize, "-profile:v", "main",
    "-level:v", "3.1", "-g", "25", "-passlogfile", passLog]
  console.log(`Encoding ${variant} MP4, pass 1`)
  ffmpeg([...common, ...encoding, "-pass", "1", "-f", "null", "-"])
  console.log(`Encoding ${variant} MP4, pass 2`)
  ffmpeg([...common, ...encoding, "-pass", "2", "-movflags", "+faststart", `${base}.mp4`])
  // The first frame matches the beginning of playback, avoiding a visual jump.
  ffmpeg(["-i", input, "-map", "0:v:0", "-frames:v", "1", "-vf", filter,
    "-c:v", "libwebp", "-quality", "75", "-compression_level", "6", "-map_metadata", "-1", `${base}.webp`])
}
