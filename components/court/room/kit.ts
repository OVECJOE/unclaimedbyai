// The room's materials: flat toon shades with inked edges.
import * as THREE from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"
import { COURT } from "./palette"

// Which colours are wood (1), stone (2) or gold (3), and so grow a surface.
const GRAIN: [number, string[]][] = [
  [1, [COURT.wainscot, COURT.deep, COURT.panel]],
  [2, [COURT.stone, COURT.plaster]],
  [3, [COURT.gold]],
]
const grainOf = new Map(
  GRAIN.flatMap(([kind, colours]) =>
    colours.map((c) => [new THREE.Color(c).getHexString(), kind] as const)
  )
)

// Grain, mottling and shine are worked out per pixel, so they cost no memory.
function surfaced(material: THREE.MeshToonMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float grain;\nvarying float vGrain;\nvarying vec3 vAt;\nvarying vec3 vFace;"
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvGrain = grain;\nvAt = position;\nvFace = normal;"
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vGrain;
        varying vec3 vAt;
        varying vec3 vFace;
        float speck(vec3 p) { return fract(sin(dot(p, vec3(17.1, 113.5, 51.7))) * 43758.5453); }
        float cloud(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(speck(i), speck(i + vec3(1, 0, 0)), f.x), mix(speck(i + vec3(0, 1, 0)), speck(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(speck(i + vec3(0, 0, 1)), speck(i + vec3(1, 0, 1)), f.x), mix(speck(i + vec3(0, 1, 1)), speck(i + vec3(1, 1, 1)), f.x), f.y),
            f.z);
        }`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        if (vGrain > 2.5) {
          diffuseColor.rgb *= 0.78 + 0.6 * smoothstep(0.3, 0.8, cloud(vAt * vec3(2.5, 5.0, 2.5)));
        } else if (vGrain > 1.5) {
          // Marble: a soft cloud, crossed by a few fine veins.
          float drift = cloud(vAt * 1.3) * 3.0 + cloud(vAt * 4.0);
          float vein = 1.0 - smoothstep(0.0, 0.07, abs(sin((vAt.x + vAt.y * 0.6 + vAt.z) * 1.7 + drift * 2.2)));
          diffuseColor.rgb *= 0.97 + 0.06 * cloud(vAt * 2.2) - 0.09 * vein;
        } else if (vGrain > 0.5) {
          // Boards run along flat tops and stand upright on faces.
          vec3 along = abs(vFace.y) > 0.5 ? vec3(0.8, 14.0, 14.0) : vec3(14.0, 0.8, 14.0);
          float lines = cloud(vAt * along);
          diffuseColor.rgb *= 0.96 + 0.05 * lines + 0.04 * cloud(vAt * 1.7);
        }`
      )
  }
  return material
}

export function kit() {
  const steps = new THREE.DataTexture(
    new Uint8Array([125, 180, 228, 255]),
    4,
    1,
    THREE.RedFormat
  )
  steps.needsUpdate = true
  const mats = new Map<string, THREE.MeshToonMaterial>()
  const toon = (color: THREE.ColorRepresentation) => {
    const key = new THREE.Color(color).getHexString()
    if (!mats.has(key))
      mats.set(key, new THREE.MeshToonMaterial({ color, gradientMap: steps }))
    return mats.get(key)!
  }
  const mix = (a: string, b: string, t: number) =>
    "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()
  const ink = new THREE.LineBasicMaterial({
    color: COURT.line,
    transparent: true,
    opacity: 0.2,
  })

  /** A solid with its edges inked. */
  function solid(
    geo: THREE.BufferGeometry,
    color: string,
    parent: THREE.Object3D,
    x = 0,
    y = 0,
    z = 0
  ) {
    const mesh = new THREE.Mesh(geo, toon(color))
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), ink))
    parent.add(mesh)
    return mesh
  }

  const box = (
    parent: THREE.Object3D,
    color: string,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number
  ) => solid(new THREE.BoxGeometry(w, h, d), color, parent, x, y, z)

  const painted = surfaced(
    new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps })
  )

  /**
   * Fold a group's inked solids into one mesh and one set of lines, so a
   * balustrade costs two draws, not sixty. Anything that moves on its own
   * must be baked by itself and left out of its parent's bake.
   */
  function bake(group: THREE.Object3D) {
    group.updateMatrixWorld(true)
    const inverse = group.matrixWorld.clone().invert()
    const faces: THREE.BufferGeometry[] = []
    const lines: THREE.BufferGeometry[] = []
    const done: THREE.Mesh[] = []
    let casts = false
    group.traverse((o) => {
      const mesh = o as THREE.Mesh
      const mat = mesh.material as THREE.MeshToonMaterial
      if (
        !mesh.isMesh ||
        !mat.isMeshToonMaterial ||
        mat.map ||
        mat.vertexColors
      )
        return
      const into = inverse.clone().multiply(mesh.matrixWorld)
      const flat = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry.clone()
      for (const name of Object.keys(flat.attributes))
        if (name !== "position" && name !== "normal") flat.deleteAttribute(name)
      flat.applyMatrix4(into)
      const colour = new Float32Array(flat.attributes.position!.count * 3)
      for (let i = 0; i < colour.length; i += 3) mat.color.toArray(colour, i)
      flat.setAttribute("color", new THREE.BufferAttribute(colour, 3))
      const grain = new Uint8Array(flat.attributes.position!.count).fill(
        grainOf.get(mat.color.getHexString()) ?? 0
      )
      flat.setAttribute("grain", new THREE.BufferAttribute(grain, 1))
      faces.push(flat)
      for (const child of mesh.children) {
        const line = child as THREE.LineSegments
        if (line.isLineSegments)
          lines.push(line.geometry.clone().applyMatrix4(into))
      }
      casts ||= mesh.castShadow
      done.push(mesh)
    })
    if (!faces.length) return
    for (const mesh of done) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      for (const child of mesh.children)
        (child as THREE.LineSegments).geometry?.dispose()
    }
    const mesh = new THREE.Mesh(mergeGeometries(faces)!, painted)
    mesh.castShadow = casts
    mesh.receiveShadow = true
    group.add(mesh)
    if (lines.length)
      group.add(new THREE.LineSegments(mergeGeometries(lines)!, ink))
    for (const g of [...faces, ...lines]) g.dispose()
  }

  return { steps, toon, mix, solid, box, bake }
}

export type Kit = ReturnType<typeof kit>
