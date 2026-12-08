import { readFile, mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { gzipSync } from "node:zlib"
import { optimize } from "svgo"

const sourcePath = process.argv[2] ?? "public/assets/Re27/exploded/Re27_Animation30FPS.sync.svg"
const outputPath = "public/assets/Re27/exploded/optimized/re27-exploded-v1.svg"
const source = await readFile(sourcePath, "utf8")
let frames = 0

// SVGO optimizes a path's d attribute, but not path data inside SMIL values.
// Optimize each discrete frame separately, retaining the original timing and IDs.
// Precision of 0.1 viewBox units is well below a display pixel at the site's sizes.
const output = source.replace(/(<animate\b[^>]*\bvalues=")([^"]+)(")/g, (_, before, values, after) => {
  const paths = values.split(";").map((value) => {
    const result = optimize(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><path fill="none" stroke="#000" stroke-width="1.25" d="${value}"/></svg>`,
      {
        multipass: true,
        plugins: [{ name: "preset-default", params: { overrides: {
          convertPathData: { floatPrecision: 1 },
          cleanupNumericValues: { floatPrecision: 1 },
        } } }],
      },
    )
    const optimizedPath = result.data.match(/\bd="([^"]*)"/)?.[1]
    if (!optimizedPath) throw new Error(`Could not optimize frame ${frames}`)
    return optimizedPath
  })
  frames += 1
  return before + paths.join(";") + after
})

if (frames !== 60) throw new Error(`Expected 60 path frames (two paths × 30 frames); found ${frames}`)
if (Buffer.byteLength(output) >= Buffer.byteLength(source)) throw new Error("Animation did not shrink")
await mkdir(path.dirname(outputPath), { recursive: true })
await writeFile(outputPath, output)
console.log(`${outputPath}: ${Buffer.byteLength(source)} → ${Buffer.byteLength(output)} bytes; gzip ${gzipSync(source).length} → ${gzipSync(output).length} bytes. All ${frames} path frames retained.`)
