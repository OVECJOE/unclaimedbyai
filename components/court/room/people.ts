// The cast: Microsoft Rocketbox characters and motions (MIT), shaded in ink.
import * as THREE from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import type { Kit } from "./kit"
import type { Palette } from "./palette"

const HEIGHT = 3.1
const ROOT = "/court/people"

// A texture is held at two bytes a pixel, half the usual, with one bit left to
// cut out hair. A fine dither hides the steps. The copy in memory is let go as
// soon as the graphics card has it.
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
async function texture(url: string) {
  const bitmap = await createImageBitmap(await (await fetch(url)).blob())
  const { width, height } = bitmap
  const g = new OffscreenCanvas(width, height).getContext("2d", {
    willReadFrequently: true,
  })!
  g.drawImage(bitmap, 0, 0)
  bitmap.close()
  const rgba = g.getImageData(0, 0, width, height).data
  const data = new Uint16Array(width * height)
  for (let y = 0; y < height; y++) {
    const from = (height - 1 - y) * width * 4
    for (let x = 0; x < width; x++) {
      const i = from + x * 4
      const nudge = DITHER[(y % 4) * 4 + (x % 4)]! / 2
      // Written out longhand: this runs millions of times on a phone.
      const r = Math.min(31, (rgba[i]! + nudge) >> 3)
      const gr = Math.min(31, (rgba[i + 1]! + nudge) >> 3)
      const b = Math.min(31, (rgba[i + 2]! + nudge) >> 3)
      data[y * width + x] =
        (r << 11) | (gr << 6) | (b << 1) | (rgba[i + 3]! > 127 ? 1 : 0)
    }
  }
  const map = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.UnsignedShort5551Type
  )
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.magFilter = THREE.LinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  map.onUpdate = () => {
    ;(map.image as { data: Uint16Array | null }).data = null
    map.onUpdate = null
  }
  return map
}

export async function person(
  name: string,
  C: Palette,
  k: Kit,
  { shade = "#ffffff", still = "", inked = false, model: file = "" } = {}
) {
  const gltf = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(`${ROOT}/${file || name}.glb`)
  const model = gltf.scene
  const meshes: THREE.SkinnedMesh[] = []
  model.traverse((o) => {
    if ((o as THREE.SkinnedMesh).isSkinnedMesh)
      meshes.push(o as THREE.SkinnedMesh)
  })

  // The outline: the same body again, a shade bigger, seen from inside.
  const outline = new THREE.MeshBasicMaterial({
    color: C.ink,
    side: THREE.BackSide,
  })
  outline.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <skinning_vertex>",
      "#include <skinning_vertex>\n  transformed += normalize(objectNormal) * 0.28;"
    )
  }

  // Several parts of one person can share a picture: load each once.
  const loaded = new Map<string, Promise<THREE.DataTexture>>()
  const picture = (url: string) =>
    loaded.get(url) ?? loaded.set(url, texture(url)).get(url)!
  async function dress(source: THREE.Material) {
    const part = source.name.split("_").pop()!
    const cut = part === "opacity"
    const map = await picture(`${ROOT}/${name}_${part}.webp`)
    const robe = part === "body" ? shade : "#ffffff"
    const mat = new THREE.MeshToonMaterial({
      map,
      color: robe,
      gradientMap: k.steps,
      alphaTest: cut ? 0.5 : 0,
      side: cut ? THREE.DoubleSide : THREE.FrontSide,
    })
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `vec4 skin = texture2D(map, vMapUv);
         diffuseColor.rgb *= pow(skin.rgb, vec3(2.2));
         diffuseColor.a *= skin.a;`
      )
    }
    mat.customProgramCacheKey = () => "person"
    return mat
  }

  for (const mesh of meshes) {
    const dressed = await dress(mesh.material as THREE.Material)
    mesh.material = dressed
    mesh.castShadow = mesh.receiveShadow = true
    // Hair is cut from flat cards, which an outline would box in. The jury are
    // too far off for one to show.
    if (!inked || dressed.alphaTest > 0) continue
    const ring = new THREE.SkinnedMesh(mesh.geometry, outline)
    ring.bind(mesh.skeleton, mesh.bindMatrix)
    ring.position.copy(mesh.position)
    ring.quaternion.copy(mesh.quaternion)
    ring.scale.copy(mesh.scale)
    mesh.parent!.add(ring)
  }

  // The mouth is ours to move, so the recorded motions leave it alone.
  for (const clip of gltf.animations)
    clip.tracks = clip.tracks.filter(
      (t) => !/(Jaw|BottomLip|UpperLip|Mouth(Bottom|Corner))\./.test(t.name)
    )
  const jaw = model.getObjectByName("Bip01_MJaw")!
  const lip = model.getObjectByName("Bip01_MBottomLip")!
  const rest = jaw.quaternion.clone()
  const hinge = new THREE.Vector3(0, 0, 1)
  const swing = new THREE.Quaternion()
  const height = () => {
    model.updateMatrixWorld(true)
    return lip.getWorldPosition(new THREE.Vector3()).y
  }
  // Whichever way round the hinge drops the lip is "open".
  const closed = height()
  jaw.quaternion.copy(rest).premultiply(swing.setFromAxisAngle(hinge, 0.2))
  const way = height() < closed ? 1 : -1
  jaw.quaternion.copy(rest)
  /** 0 is shut, 1 is wide open. */
  const mouth = (open: number) =>
    jaw.quaternion
      .copy(rest)
      .premultiply(swing.setFromAxisAngle(hinge, way * open * 0.17))

  const mixer = new THREE.AnimationMixer(model)
  const clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]))
  let current: THREE.AnimationAction | null = null
  /** Cross-fade into one of this person's motions, from a point within it. */
  function play(motion: string, fade = 0.5, from = 0) {
    const clip = clips[motion]
    if (!clip) return
    const next = mixer.clipAction(clip)
    if (next === current) return
    next.reset().play()
    next.time = from
    if (current) current.crossFadeTo(next, fade, false)
    current = next
  }
  play(still || gltf.animations[0]!.name)

  // Stand them at a common height with their feet on the origin.
  const holder = new THREE.Group()
  holder.add(model)
  const size = new THREE.Box3()
    .setFromObject(model)
    .getSize(new THREE.Vector3())
  model.scale.multiplyScalar(HEIGHT / Math.max(size.y, size.z))
  mixer.update(0.01 + Math.random() * 3)
  // Let people out of view be skipped, with room for a raised arm.
  holder.updateMatrixWorld(true)
  model.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh
    if (!mesh.isSkinnedMesh) return
    mesh.computeBoundingSphere()
    mesh.boundingSphere!.radius *= 1.35
  })

  const head = model.getObjectByName("Bip01_Head")!
  return { holder, mixer, play, head, mouth }
}

export type Person = Awaited<ReturnType<typeof person>>
