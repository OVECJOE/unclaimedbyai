// The courtroom itself, built with real depth: an arched wall with a city
// behind its windows, a dais, columns, rails and furniture.
import * as THREE from "three"
import type { Kit } from "./kit"
import { COURT, type Palette } from "./palette"

/** Where each juror sits within the box: floor height under them, and place. */
export const SEATS: [number, number, number][] = [
  [-0.95, 0.2, 0.05],
  [0.45, 0.2, 0.05],
  [-0.25, 0.65, -1.45],
  [1.2, 0.65, -1.45],
]
export const JURY = { x: 4.9, z: -1.05, turn: -0.75 }

type Pop = (
  node: THREE.Object3D,
  delay: number,
  x: number,
  y: number,
  z: number,
  turn?: number
) => THREE.Group

export function room(C: Palette, k: Kit, scene: THREE.Scene, pop: Pop) {
  const { box, solid } = k
  const { wainscot, deep, panel, stone, plaster, gold, seat, felt } = COURT
  const carpet = COURT.runner
  /** A gilt moulding round a panel, standing just proud of it. */
  const gilt = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number
  ) => {
    for (const dy of [-h / 2, h / 2])
      box(parent, gold, w + 0.045, 0.045, 0.045, x, y + dy, z)
    for (const dx of [-w / 2, w / 2])
      box(parent, gold, 0.045, h, 0.045, x + dx, y, z)
  }

  // Lamplight is one small soft disc, laid over every lamp.
  const dot = document.createElement("canvas")
  dot.width = dot.height = 64
  const g = dot.getContext("2d")!
  const fall = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  fall.addColorStop(0, "rgb(255 255 255 / 1)")
  fall.addColorStop(0.35, "rgb(255 255 255 / 0.35)")
  fall.addColorStop(1, "rgb(255 255 255 / 0)")
  g.fillStyle = fall
  g.fillRect(0, 0, 64, 64)
  const halo = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(dot),
    color: COURT.glow,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const bulb = new THREE.SphereGeometry(0.14, 12, 10)
  const lit = new THREE.MeshBasicMaterial({ color: COURT.moon })
  /** A wall lamp: gold arm, glass globe and its glow. */
  function sconce(parent: THREE.Object3D, x: number, y: number, z: number) {
    box(parent, gold, 0.1, 0.34, 0.1, x, y - 0.22, z)
    const globe = new THREE.Mesh(bulb, lit)
    globe.position.set(x, y, z + 0.06)
    const glow = new THREE.Sprite(halo)
    glow.position.set(x, y, z + 0.2)
    glow.scale.setScalar(1.5)
    parent.add(globe, glow)
  }

  // The wall, pierced by three arches you can see through.
  const wall = new THREE.Group()
  const shape = new THREE.Shape()
    .moveTo(-8, 0)
    .lineTo(8, 0)
    .lineTo(8, 7.4)
    .lineTo(4, 7.4)
    .lineTo(0, 8.8)
    .lineTo(-4, 7.4)
    .lineTo(-8, 7.4)
  for (const x of [-5, 0, 5]) {
    const hole = new THREE.Path()
      .moveTo(x - 1.3, 2.9)
      .lineTo(x - 1.3, 5.4)
      .absarc(x, 5.4, 1.3, Math.PI, 0, true)
      .lineTo(x + 1.3, 2.9)
    shape.holes.push(hole)
  }
  solid(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.5,
      bevelEnabled: false,
      curveSegments: 24,
    }),
    plaster,
    wall,
    0,
    0,
    -0.5
  )
  for (const x of [-5, 0, 5]) {
    box(wall, deep, 0.09, 3.8, 0.09, x, 4.8, -0.25)
    box(wall, deep, 2.6, 0.09, 0.09, x, 4.5, -0.25)
    box(wall, stone, 3, 0.18, 0.4, x, 2.85, 0.1)
  }
  box(wall, wainscot, 16, 2.4, 0.08, 0, 1.2, 0.02)
  for (let x = -7.4; x <= 7.5; x += 1.35) {
    box(wall, panel, 0.95, 1.7, 0.1, x, 1.35, 0.08)
    gilt(wall, 0.8, 1.52, x, 1.35, 0.14)
  }
  box(wall, gold, 16, 0.05, 0.28, 0, 2.55, 0.1)
  for (let x = -7.8; x <= 7.9; x += 0.3)
    box(wall, gold, 0.1, 0.1, 0.1, x, 7.18, 0.2)
  box(wall, deep, 16, 0.16, 0.24, 0, 2.45, 0.1)
  box(wall, deep, 16, 0.22, 0.2, 0, 0.11, 0.12)
  box(wall, stone, 16.2, 0.3, 0.7, 0, 7.4, -0.1)
  k.bake(wall)
  pop(wall, 0, 0, 0, -5)

  // The night outside, set well back so it slides against the arches.
  const night = new THREE.Group()
  const dusk = new THREE.PlaneGeometry(15.4, 7, 1, 6)
  const top = new THREE.Color(COURT.skyTop)
  const low = new THREE.Color(COURT.skyLow)
  const heights = dusk.attributes.position!
  const shades = new Float32Array(heights.count * 3)
  for (let i = 0; i < heights.count; i++)
    low
      .clone()
      .lerp(top, THREE.MathUtils.smoothstep(heights.getY(i), -1.6, 1.6))
      .toArray(shades, i * 3)
  dusk.setAttribute("color", new THREE.BufferAttribute(shades, 3))
  const sky = new THREE.Mesh(
    dusk,
    new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
  )
  sky.position.y = 4.4
  night.add(sky)
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.6, 32),
    new THREE.MeshBasicMaterial({ color: COURT.moon, fog: false })
  )
  moon.position.set(0.8, 6, 0.05)
  night.add(moon)
  const panes: [number, number, number][] = []
  for (let i = 0; i < 27; i++) {
    const h = 1 + ((i * 53) % 23) / 10
    const x = -7.45 + i * 0.57
    const z = 0.4 + (i % 3) * 0.2
    box(night, COURT.city, 0.55, h, 0.3, x, 2.2 + h / 2, z)
    for (let row = 0; row < h * 4 - 1; row++)
      for (const dx of [-0.13, 0.13])
        if ((i * 7 + row * 5 + (dx > 0 ? 3 : 0)) % 6 === 0)
          panes.push([x + dx, 2.4 + row * 0.24, z + 0.16])
  }
  const windows = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.1, 0.11),
    new THREE.MeshBasicMaterial({ color: COURT.glow, fog: false }),
    panes.length
  )
  panes.forEach((p, i) =>
    windows.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p))
  )
  night.add(windows)
  k.bake(night)
  pop(night, 0.1, 0, 0, -7.4)

  // Fluted columns, round all the way.
  for (const [x, z] of [
    [-7.2, -4.2],
    [-2.5, -4.55],
    [2.5, -4.55],
    [7.2, -4.2],
  ]) {
    const col = new THREE.Group()
    box(col, stone, 0.9, 0.35, 0.9, 0, 0.17, 0)
    solid(
      new THREE.CylinderGeometry(0.27, 0.33, 6.4, 14),
      stone,
      col,
      0,
      3.55,
      0
    )
    for (const y of [0.45, 6.65])
      solid(
        new THREE.CylinderGeometry(0.36, 0.36, 0.14, 14),
        gold,
        col,
        0,
        y,
        0
      )
    box(col, stone, 0.85, 0.35, 0.85, 0, 6.9, 0)
    sconce(col, 0, 3.7, 0.36)
    k.bake(col)
    pop(col, 0.2, x, 0, z)
  }

  // The dais and the high bench.
  const dais = new THREE.Group()
  box(dais, wainscot, 6.2, 0.4, 2.4, 0, 0.2, 0)
  box(dais, wainscot, 5.4, 0.4, 1.9, 0, 0.6, -0.1)
  box(dais, carpet, 1.7, 0.03, 0.26, 0, 0.41, 1.07)
  box(dais, wainscot, 3.9, 1.35, 0.2, 0, 1.47, 0.6)
  for (const x of [-1.2, 0, 1.2]) {
    box(dais, gold, 0.93, 1.03, 0.05, x, 1.45, 0.72)
    box(dais, panel, 0.85, 0.95, 0.08, x, 1.45, 0.73)
  }
  solid(
    new THREE.CylinderGeometry(0.27, 0.27, 0.07, 28),
    gold,
    dais,
    0,
    1.45,
    0.8
  ).rotation.x = Math.PI / 2
  for (const x of [-2, 2]) {
    box(dais, deep, 0.28, 1.7, 0.45, x, 1.6, 0.6)
    solid(new THREE.SphereGeometry(0.11, 12, 10), gold, dais, x, 2.55, 0.65)
  }
  box(dais, deep, 4.4, 0.16, 0.55, 0, 2.22, 0.65)
  // The tall chair behind.
  box(dais, deep, 1.3, 2.7, 0.18, 0, 2.15, -0.75)
  solid(
    new THREE.CylinderGeometry(
      0.65,
      0.65,
      0.18,
      24,
      1,
      false,
      -Math.PI / 2,
      Math.PI
    ),
    deep,
    dais,
    0,
    3.5,
    -0.75
  ).rotation.x = -Math.PI / 2
  box(dais, seat, 1.02, 2.2, 0.06, 0, 2.35, -0.64)
  solid(
    new THREE.CylinderGeometry(
      0.51,
      0.51,
      0.06,
      24,
      1,
      false,
      -Math.PI / 2,
      Math.PI
    ),
    seat,
    dais,
    0,
    3.45,
    -0.64
  ).rotation.x = -Math.PI / 2
  solid(new THREE.SphereGeometry(0.1, 12, 10), gold, dais, 0, 4.22, -0.75)
  box(dais, seat, 1.1, 0.1, 0.7, 0, 1.82, -0.35)
  for (const x of [-0.48, 0.48])
    for (const z of [-0.62, -0.08]) box(dais, deep, 0.1, 0.97, 0.1, x, 1.285, z)
  k.bake(dais)
  pop(dais, 0.4, 0, 0, -3.1)

  // Counsel's table, its chair and papers.
  const table = new THREE.Group()
  box(table, deep, 2.2, 0.12, 1, 0, 1.15, 0)
  box(table, felt, 1.9, 0.02, 0.76, 0, 1.215, 0)
  for (const x of [-1, 1])
    for (const z of [-0.4, 0.4])
      box(table, wainscot, 0.12, 1.1, 0.12, x, 0.55, z)
  for (let i = 0; i < 5; i++)
    box(
      table,
      COURT.wig,
      0.62,
      0.035,
      0.45,
      -0.5,
      1.23 + i * 0.037,
      0.05
    ).rotation.y = (i % 2) * 0.12
  box(table, C.accent, 0.5, 0.09, 0.38, 0.45, 1.26, 0.1).rotation.y = -0.3
  box(table, seat, 0.7, 0.1, 0.7, 0, 0.72, -1)
  box(table, seat, 0.7, 1, 0.1, 0, 1.25, -1.35)
  for (const x of [-0.29, 0.29]) {
    box(table, deep, 0.08, 0.68, 0.08, x, 0.34, -0.71)
    box(table, deep, 0.08, 0.68, 0.08, x, 0.34, -1.35)
  }
  k.bake(table)
  pop(table, 0.8, -4.2, 0, 0.1, 0.5)

  // The jury box: two tiers with room for knees, a chair for every juror and a
  // closed front, so nobody's feet come through it.
  const jury = new THREE.Group()
  box(jury, wainscot, 3.9, 0.2, 3.5, 0.15, 0.1, -0.35)
  box(jury, wainscot, 3.9, 0.45, 1.7, 0.15, 0.42, -1.25)
  for (const [x, y, z] of SEATS) {
    box(jury, seat, 0.78, 0.1, 0.66, x, y + 0.82, z - 0.04)
    box(jury, seat, 0.78, 1.15, 0.09, x, y + 1.4, z - 0.4)
    for (const dx of [-0.33, 0.33])
      for (const dz of [-0.33, 0.24])
        box(jury, deep, 0.08, 0.78, 0.08, x + dx, y + 0.39, z + dz)
  }
  box(jury, wainscot, 3.9, 1.05, 0.12, 0.15, 0.72, 1.38)
  for (let x = -1.2; x <= 1.6; x += 0.9) {
    box(jury, panel, 0.66, 0.7, 0.04, x, 0.7, 1.46)
    gilt(jury, 0.54, 0.58, x, 0.7, 1.49)
  }
  box(jury, gold, 4.05, 0.07, 0.28, 0.15, 1.38, 1.38)
  box(jury, deep, 4.05, 0.1, 0.26, 0.15, 1.3, 1.38)
  for (const x of [-1.8, 2.1])
    box(jury, wainscot, 0.12, 1.25, 3.5, x, 0.82, -0.35)
  k.bake(jury)
  pop(jury, 0.7, JURY.x, 0, JURY.z, JURY.turn)

  // The bar of the court and the public benches behind it.
  const bar = new THREE.Group()
  for (const side of [-1, 1]) {
    for (let x = 1.5; x <= 6.6; x += 0.42)
      solid(
        new THREE.CylinderGeometry(0.05, 0.08, 0.8, 8),
        panel,
        bar,
        side * x,
        0.4,
        0
      )
    box(bar, deep, 5.5, 0.14, 0.2, side * 4.05, 0.87, 0)
    box(bar, deep, 0.22, 1.15, 0.22, side * 1.3, 0.57, 0)
    solid(new THREE.SphereGeometry(0.1, 12, 10), gold, bar, side * 1.3, 1.22, 0)
    for (const z of [1.1, 2.2]) {
      box(bar, panel, 4.6, 0.12, 0.55, side * 3.9, 0.55, z)
      box(bar, wainscot, 4.6, 0.75, 0.1, side * 3.9, 0.9, z + 0.28)
      // Ends and a middle support, down to the floor.
      for (const dx of [-2.24, 0, 2.24])
        box(bar, deep, 0.12, 0.5, 0.5, side * 3.9 + dx, 0.25, z)
    }
  }
  k.bake(bar)
  pop(bar, 1, 0, 0, 2.3)

  // Side walls close the court in: panelling, lamps and a banner each.
  for (const side of [-1, 1]) {
    const flank = new THREE.Group()
    box(flank, plaster, 10, 3.4, 0.2, 0, 4.1, -0.1)
    box(flank, wainscot, 10, 2.4, 0.24, 0, 1.2, -0.08)
    for (let x = -4.2; x <= 4.3; x += 1.4) {
      box(flank, panel, 1, 1.7, 0.06, x, 1.3, 0.07)
      gilt(flank, 0.84, 1.52, x, 1.3, 0.12)
    }
    box(flank, gold, 10, 0.05, 0.4, 0, 2.55, 0)
    gilt(flank, 1.35, 2.5, 0, 4.1, 0.07)
    box(flank, deep, 10, 0.16, 0.36, 0, 2.45, 0)
    box(flank, deep, 10, 0.22, 0.34, 0, 0.11, 0)
    box(flank, stone, 10.1, 0.28, 0.45, 0, 5.9, 0)
    box(flank, gold, 1.6, 0.08, 0.1, 0, 5.4, 0.06)
    box(flank, C.accent, 1.35, 2.5, 0.04, 0, 4.1, 0.04)
    solid(
      new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28),
      gold,
      flank,
      0,
      4.35,
      0.08
    ).rotation.x = Math.PI / 2
    for (const x of [-3, 3]) sconce(flank, x, 4, 0.14)
    k.bake(flank)
    pop(flank, 0.3, side * 8.5, 0, -0.1, (-side * Math.PI) / 2)
  }

  // The great scales, standing before the middle window.
  const scales = new THREE.Group()
  solid(new THREE.CylinderGeometry(0.09, 0.14, 4, 12), gold, scales, 0, 4.2, 0)
  solid(new THREE.SphereGeometry(0.24, 18, 14), gold, scales, 0, 6.35, 0)
  const beam = new THREE.Group()
  beam.position.y = 6.1
  scales.add(beam)
  box(beam, gold, 6.6, 0.13, 0.13, 0, 0, 0)
  const pans = [-3.2, 3.2].map((x, i) => {
    const pan = new THREE.Group()
    scales.add(pan)
    for (let j = 0; j < 3; j++) {
      const a = (j / 3) * Math.PI * 2 + 0.5
      const from = new THREE.Vector3(0, 0, 0)
      const to = new THREE.Vector3(
        Math.cos(a) * 0.65,
        -1.55,
        Math.sin(a) * 0.65
      )
      const link = solid(
        new THREE.CylinderGeometry(0.018, 0.018, from.distanceTo(to), 6),
        gold,
        pan
      )
      link.position.copy(to).multiplyScalar(0.5)
      link.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        to.clone().normalize().negate()
      )
    }
    solid(
      new THREE.CylinderGeometry(0.75, 0.45, 0.22, 28),
      gold,
      pan,
      0,
      -1.65,
      0
    )
    if (i === 0)
      solid(new THREE.DodecahedronGeometry(0.36), COURT.city, pan, 0, -1.25, 0)
    else
      for (let n = 0; n < 4; n++)
        box(
          pan,
          COURT.wig,
          0.7,
          0.08,
          0.52,
          0,
          -1.48 + n * 0.09,
          0
        ).rotation.y = n * 0.2
    k.bake(pan)
    return { pan, x }
  })
  k.bake(beam)
  scales.traverse((o) => (o.castShadow = false))
  const pillar = new THREE.Group()
  for (const part of scales.children.filter((c) => (c as THREE.Mesh).isMesh))
    pillar.add(part)
  k.bake(pillar)
  pillar.traverse((o) => (o.castShadow = false))
  scales.add(pillar)
  scales.scale.setScalar(0.8)
  pop(scales, 0.55, 0, 0, -4.03)

  /** Hang the pans level from the ends of a beam tilted by this much. */
  function balance(tilt: number) {
    beam.rotation.z = tilt
    for (const { pan, x } of pans)
      pan.position.set(x * Math.cos(tilt), 6.1 + x * Math.sin(tilt), 0)
  }

  return { balance }
}
