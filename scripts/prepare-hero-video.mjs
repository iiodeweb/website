import { mkdirSync } from "node:fs"
import { spawnSync } from "node:child_process"
import path from "node:path"

// Originals stay in the ignored WorkFiles folder; encode directly from them.
const args = process.argv.slice(2)
const inputs = args.filter((arg) => !arg.startsWith("--"))
const desktopInput = inputs[0] ?? ".iiode-data/WorkFiles/HeroVideo/261126_cutdown 4-3_UHD_40mbps.mp4"
const mobileInput = inputs[1] ?? ".iiode-data/WorkFiles/HeroVideo/271126_cutdown 9-16_UHD_40mbps_V2.mp4"
const mobileQuality = Number(args.find((arg) => arg.startsWith("--mobile-quality="))?.split("=")[1] ?? 65)
if (!Number.isFinite(mobileQuality) || mobileQuality < 0 || mobileQuality > 100) {
  throw new Error("--mobile-quality must be between 0 and 100")
}
const output = "public/assets/Re27/video/hero"

function ffmpeg(args) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "warning", "-nostdin", "-y", ...args], {
    stdio: "inherit",
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

for (const [variant, input, filter] of [
  ["desktop", desktopInput, "scale=1280:960:flags=lanczos,hqdn3d=2:1.5:4:3,setsar=1"],
  ["mobile", mobileInput, "scale=432:768:flags=lanczos,hqdn3d=2:1.5:4:3,setsar=1"],
]) {
  if (args.includes("--mobile-only") && variant !== "mobile") continue
  if (args.includes("--desktop-only") && variant !== "desktop") continue
  const directory = path.join(output, variant)
  mkdirSync(directory, { recursive: true })
  const base = path.join(directory, "re27-hero-v6")
  // Stop before the end titles in both 30-second source exports.
  const common = ["-i", input, "-t", "26.6", "-map", "0:v:0", "-an", "-sn", "-dn", "-map_metadata", "-1"]
  if (variant === "desktop") {
    const passLog = path.resolve(".iiode-data/hero-video-review/v6/desktop-pass")
    mkdirSync(path.dirname(passLog), { recursive: true })
    const encoding = ["-vf", filter, "-r", "25", "-pix_fmt", "yuv420p",
      "-c:v", "libx264", "-preset", "slow", "-b:v", "1100k", "-maxrate", "1800k", "-bufsize", "3600k",
      "-profile:v", "main", "-level:v", "4.0", "-g", "25", "-passlogfile", passLog]
    ffmpeg([...common, ...encoding, "-pass", "1", "-f", "null", "-"])
    ffmpeg([...common, ...encoding, "-pass", "2", "-movflags", "+faststart", `${base}.mp4`])
  } else {
    // Avoid the previous low-bitrate MP4 intermediate and second lossy encode.
    ffmpeg([...common, "-vf", `fps=25/2,${filter}`, "-c:v", "libwebp_anim",
      "-lossless", "0", "-q:v", String(mobileQuality), "-compression_level", "5", "-loop", "0",
      path.join(directory, "re27-hero-animation-v6.webp")])
  }
  ffmpeg(["-i", input, "-map", "0:v:0", "-frames:v", "1", "-vf", filter,
    "-c:v", "libwebp", "-quality", "85", "-compression_level", "6", "-map_metadata", "-1", `${base}.webp`])
}
