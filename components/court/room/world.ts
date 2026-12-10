// The courtroom as a pop-up case file. It unfolds, then you are the witness:
// the camera is your own eyes, and you can drag to look about.
import * as THREE from "three"
import * as art from "./art"
import { kit } from "./kit"
import { lectern } from "./lectern"
import { COURT, palette } from "./palette"
import { person } from "./people"
import { JURY, room, SEATS } from "./room"

export type Shot =
  "closed" | "wide" | "court" | "ask" | "answer" | "scales" | "bench" | "jury"
export type Speaker = "counsel" | "bench" | "jury" | "none"

const back = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
const smooth = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2

const SHOTS: Record<
  Shot,
  { at: [number, number, number]; to: [number, number, number] }
> = {
  closed: { at: [0, 13, 7.5], to: [0, 0, 0.2] },
  wide: { at: [-3.5, 6.5, 12], to: [0, 2.2, -1.5] },
  ask: { at: [0.45, 3.2, 2.5], to: [-0.45, 2.88, -0.9] },
  answer: { at: [1.1, 3.6, 4.5], to: [0, 1.85, -1.5] },
  scales: { at: [-1.2, 3.4, 6.4], to: [0, 4.2, -4.3] },
  bench: { at: [0.5, 3.6, 0.6], to: [0, 3.55, -3.4] },
  court: { at: [-2, 5, 9.5], to: [0, 2.4, -2] },
  jury: { at: [1.1, 4.1, 4], to: [4.8, 1.9, -1.4] },
}

export type Setting = {
  canvas: HTMLCanvasElement
  /** Where the sheet is drawn when it lies on the lectern. */
  layer: HTMLElement
  paper: HTMLElement
  /** The letter field printed on the board, or null to skip the case file. */
  field: HTMLCanvasElement | null
  title: string
  idea: string
  heading: string
  /** Someone asked for less motion: the camera cuts instead of travelling. */
  still: boolean
  /** The graphics memory was taken back and given again: build anew. */
  onLost: () => void
}

export async function build({
  canvas,
  layer,
  paper,
  field,
  title: heading,
  idea,
  heading: font,
  still,
  onLost,
}: Setting) {
  const C = palette()
  art.use(C)
  const k = kit()
  const touch = window.matchMedia("(pointer: coarse)").matches
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    stencil: false,
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch ? 1.35 : 1.75))
  renderer.shadowMap.enabled = true
  // The room stands still, so its shadows are drawn while it rises and kept.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(COURT.air)
  scene.fog = new THREE.Fog(COURT.air, 24, 46)
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)

  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }

  // Desk and book.
  k.box(scene, COURT.plaster, 40, 1, 30, 0, -0.75, 0)
  k.box(scene, COURT.deep, 17.4, 0.2, 11.8, 0, -0.17, -0.4)
  for (const [side, x] of [
    ["left", -4.25],
    ["right", 4.25],
  ] as const) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 11.4),
      new THREE.MeshToonMaterial({
        map: tex(art.page(side)),
        gradientMap: k.steps,
      })
    )
    p.rotation.x = -Math.PI / 2
    p.position.set(x, -0.05, -0.4)
    p.receiveShadow = true
    scene.add(p)
  }
  const hinge = new THREE.Group()
  hinge.position.set(-8.7, 0.02, -0.4)
  let paint = () => {}
  let printed: THREE.CanvasTexture | null = null
  let title: THREE.Mesh | null = null
  const board = document.createElement("canvas")
  if (field) {
    const lid = k.box(hinge, COURT.deep, 17.4, 0.12, 11.8, 8.7, 0, 0)
    // As many pixels as the board covers on screen. It is only held until the
    // file is opened.
    board.width = touch ? 1024 : 2048
    board.height = touch ? 692 : 1384
    paint = () => art.cover(board, field, heading, idea, font)
    paint()
    printed = tex(board)
    // Repainted as the letters move: no smaller copies to rebuild each time,
    // and none to soften the type.
    printed.generateMipmaps = false
    printed.minFilter = THREE.LinearFilter
    title = new THREE.Mesh(
      new THREE.PlaneGeometry(17.2, 11.6),
      new THREE.MeshBasicMaterial({ map: printed, fog: false })
    )
    title.rotation.x = -Math.PI / 2
    title.position.y = 0.07
    lid.add(title)
    scene.add(hinge)
  }

  // Everything that rises out of the pages.
  const pops: { holder: THREE.Group; node: THREE.Object3D; delay: number }[] =
    []
  function pop(
    node: THREE.Object3D,
    delay: number,
    x: number,
    y: number,
    z: number,
    turn = 0
  ) {
    const holder = new THREE.Group()
    holder.position.set(x, y, z)
    holder.rotation.y = turn
    holder.add(node)
    scene.add(holder)
    pops.push({ holder, node, delay })
    return holder
  }
  const { balance } = room(C, k, scene, pop)

  // The cast.
  const [pro, judge, ...jurors] = await Promise.all([
    person("prosecutor", C, k, { still: "f_idle_neutral_01", inked: true }),
    person("judge", C, k, {
      shade: "#4a4450",
      still: "m_sit_chair_idle_neutral_01",
      inked: true,
    }),
    person("juror1", C, k, { still: "m_sit_chair_idle_neutral_01" }),
    person("juror2", C, k, { still: "f_sit_chair_idle_neutral_01" }),
    person("juror3", C, k, { still: "m_sit_chair_idle_look_around" }),
    person("juror4", C, k, { still: "f_sit_chair_idle_waiting_01" }),
  ])
  const counsel = pop(pro!.holder, 1.3, -0.9, 0, -0.35)
  pop(judge!.holder, 1.2, 0, 1.0, -3.45)
  jurors.forEach((juror, i) => {
    const [x, y, z] = SEATS[i]!
    const at = new THREE.Vector3(x, y, z).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      JURY.turn
    )
    pop(
      juror.holder,
      1.35 + i * 0.1,
      JURY.x + at.x,
      y,
      JURY.z + at.z,
      JURY.turn
    )
  })
  const cast = [pro!, judge!, ...jurors]

  // A wig for the judge: rows of curls pinned to the head.
  {
    scene.updateMatrixWorld(true)
    const wig = new THREE.Group()
    const curl = new THREE.SphereGeometry(0.052, 10, 8)
    const hair = k.toon(COURT.wig)
    // Plain curls: baked into one piece below.
    const add = (x: number, y: number, z: number) => {
      const c = new THREE.Mesh(curl, hair)
      c.position.set(x, y, z)
      wig.add(c)
    }
    for (let a = -1; a <= 1; a += 0.2)
      for (const [r, y] of [
        [0.17, 0.2],
        [0.11, 0.27],
      ])
        add(Math.sin(a * 2) * r!, y!, Math.cos(a * 2) * -r! * 0.6)
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) add(side * 0.19, 0.1 - i * 0.075, -0.03)
    for (let a = -0.9; a <= 0.9; a += 0.3)
      for (let i = 0; i < 3; i++) add(Math.sin(a) * 0.17, 0.08 - i * 0.1, -0.16)
    const at = judge!.head.getWorldPosition(new THREE.Vector3())
    wig.position.set(at.x, at.y + 0.02, at.z)
    k.bake(wig)
    scene.add(wig)
    judge!.head.attach(wig)
  }

  // A small gavel and its block, by the judge's right hand. Measured from the
  // top of the bench: the block, and the gavel lying beside it until it is used.
  const gavel = new THREE.Group()
  gavel.position.set(0.95, 2.3, -2.45)
  k.solid(
    new THREE.CylinderGeometry(0.16, 0.17, 0.02, 24),
    COURT.gold,
    gavel,
    -0.34,
    0.01,
    0
  )
  k.solid(
    new THREE.CylinderGeometry(0.135, 0.145, 0.04, 24),
    COURT.panel,
    gavel,
    -0.34,
    0.03,
    0
  )
  // The gavel turns about the end you hold, and rolls about its handle.
  const hammer = new THREE.Group()
  const roll = new THREE.Group()
  hammer.add(roll)
  k.solid(
    new THREE.CylinderGeometry(0.065, 0.065, 0.24, 16),
    COURT.wainscot,
    roll,
    -0.34,
    0,
    0
  )
  k.solid(
    new THREE.CylinderGeometry(0.069, 0.069, 0.05, 16),
    COURT.gold,
    roll,
    -0.34,
    0,
    0
  )
  k.solid(
    new THREE.CylinderGeometry(0.02, 0.026, 0.34, 10),
    COURT.panel,
    roll,
    -0.14,
    0,
    0
  ).rotation.z = Math.PI / 2
  gavel.add(hammer)
  scene.add(gavel)
  // Lying down: head on its side, the handle's end touching the wood. Striking:
  // head upright, its face meeting the block.
  const LYING = { x: 0.27, y: 0.024, tilt: -0.132, roll: Math.PI / 2 }
  const DOWN = { x: 0, y: 0.17, tilt: 0, roll: 0 }
  const RAISED = { x: 0.02, y: 0.3, tilt: -0.9, roll: 0 }
  function hold(a: typeof LYING, b: typeof LYING, t: number) {
    const mix = (from: number, to: number) =>
      from + (to - from) * smooth(Math.min(1, Math.max(0, t)))
    hammer.position.set(mix(a.x, b.x), mix(a.y, b.y), 0)
    hammer.rotation.z = mix(a.tilt, b.tilt)
    roll.rotation.x = mix(a.roll, b.roll)
  }
  /** The gavel this many seconds after it is picked up. */
  function swing(t: number) {
    if (t < 0.3) hold(LYING, RAISED, t / 0.3)
    else if (t < 0.42) hold(RAISED, DOWN, (t - 0.3) / 0.12)
    else if (t < 0.65) hold(DOWN, DOWN, 1)
    else hold(DOWN, LYING, (t - 0.65) / 0.4)
  }
  swing(9)

  const desk = lectern(C, k, scene, layer, paper)

  scene.add(new THREE.HemisphereLight("#ffffff", "#a99ccc", 1.75))
  const key = new THREE.DirectionalLight("#fff1e4", 1.35)
  key.position.set(5, 10, 8)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, {
    left: -11,
    right: 11,
    top: 11,
    bottom: -11,
  })
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.03
  scene.add(key)
  const spot = new THREE.SpotLight("#ffffff", 0, 14, 0.4, 0.7, 1.1)
  spot.position.set(1, 7, 3)
  spot.target.position.set(-0.9, 2, -0.35)
  scene.add(spot, spot.target)

  let shot: Shot = "closed"
  let from = {
    at: new THREE.Vector3(...SHOTS.closed.at),
    to: new THREE.Vector3(...SHOTS.closed.to),
  }
  const eye = from.at.clone()
  const look = from.to.clone()
  let moved = 0
  let opened: number | null = null
  let asking = false
  let tilt = 0
  let tiltSpeed = 0
  let wantTilt = 0.04
  let shake = 0
  let struck = -9
  let now = 0
  const pointer = new THREE.Vector2()
  // How far the visitor has dragged the view round, and up and down.
  const turned = { yaw: 0, pitch: 0 }
  let speaker: Speaker = "none"
  let seat = 0
  let wanted = 0
  let lips = 0
  let murmur = 0
  let drag: { x: number; y: number } | null = null

  // Room kept clear for what lies over the scene, in pixels.
  const clear = { right: 0, top: 0, bottom: 0 }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Hold the room's width on tall screens, in whatever part is left free.
    const free = Math.max(0.4, (w - clear.right) / h)
    camera.fov = Math.min(
      68,
      Math.max(40, (2 * Math.atan(Math.tan(0.4) / free) * 180) / Math.PI)
    )
    // Slide the picture so its middle sits in the middle of the free part.
    camera.setViewOffset(
      w,
      h,
      clear.right / 2,
      (clear.bottom - clear.top) / 2,
      w,
      h
    )
    desk.size(w, h)
    settle()
  }
  // Where a shot puts the eye, allowing for the screen's shape.
  function frame(name: Shot, at: THREE.Vector3, to: THREE.Vector3) {
    at.set(...SHOTS[name].at)
    to.set(...SHOTS[name].to)
    // Close views stand far enough back to show the court around the speaker.
    const close = name === "ask" || name === "bench" || name === "jury"
    const narrow =
      (canvas.clientWidth - clear.right) / canvas.clientHeight < 0.8
    at.sub(to)
      .multiplyScalar(close ? 1.3 : narrow ? 1.1 : 1)
      .add(to)
    // A narrow screen leans toward whoever is speaking.
    if (narrow && name === "answer") {
      to.x -= 0.55
      at.x -= 0.2
    }
  }
  function settle() {
    if (!desk.laid()) return
    const at = new THREE.Vector3()
    const to = new THREE.Vector3()
    frame("answer", at, to)
    desk.place(at, to, camera.fov, canvas.clientWidth, canvas.clientHeight)
  }
  resize()
  const watch = new ResizeObserver(resize)
  watch.observe(canvas)
  // The pad grows as you write, so the board follows it.
  const grown = new ResizeObserver(settle)
  grown.observe(paper)
  // Nothing is drawn while the room is scrolled out of sight.
  let seen = true
  const sight = new IntersectionObserver(
    ([entry]) => (seen = entry!.isIntersecting)
  )
  sight.observe(canvas)

  // A phone can take the graphics memory back while the page is away.
  const lost = (e: Event) => e.preventDefault()
  canvas.addEventListener("webglcontextlost", lost)
  canvas.addEventListener("webglcontextrestored", onLost)

  // While the file is shut, the cursor on the board is passed to the letter
  // field behind it, so the letters answer as they do on the landing page.
  const ray = new THREE.Raycaster()
  const host = field?.parentElement
  const move = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    pointer
      .set(
        (e.clientX - rect.left) / rect.width - 0.5,
        (e.clientY - rect.top) / rect.height - 0.5
      )
      .clampScalar(-0.5, 0.5)
    if (e.type === "pointerdown" && e.target === canvas)
      drag = { x: e.clientX, y: e.clientY }
    if (e.type === "pointerup" || e.type === "pointercancel") drag = null
    if (drag && opened !== null) {
      turned.yaw = THREE.MathUtils.clamp(
        turned.yaw - (e.clientX - drag.x) * 0.004,
        -0.75,
        0.75
      )
      // A finger moving up or down is scrolling the page, not tipping the view.
      if (e.pointerType !== "touch")
        turned.pitch = THREE.MathUtils.clamp(
          turned.pitch + (e.clientY - drag.y) * 0.003,
          -0.2,
          0.45
        )
      drag = { x: e.clientX, y: e.clientY }
    }
    if (opened !== null || e.target !== canvas || !host || !title) return
    ray.setFromCamera(
      new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2
      ),
      camera
    )
    const uv = ray.intersectObject(title)[0]?.uv
    if (!uv) return
    const box = host.getBoundingClientRect()
    host.dispatchEvent(
      new PointerEvent(e.type, {
        pointerType: e.pointerType,
        clientX: box.left + uv.x * box.width,
        clientY: box.top + (1 - uv.y) * box.height,
      })
    )
  }
  const events = [
    "pointermove",
    "pointerdown",
    "pointerup",
    "pointercancel",
  ] as const
  events.forEach((name) => window.addEventListener(name, move))

  const clock = new THREE.Timer()
  const goal = { at: new THREE.Vector3(), to: new THREE.Vector3() }
  const arm = new THREE.Spherical()
  const face = new THREE.Vector3()
  const ear = new THREE.Vector3()
  let onHead: (x: number, y: number, r: number) => void = () => {}
  let onCover: (x: number, y: number) => void = () => {}
  const mark = new THREE.Vector3()

  // Send everything to the graphics card before the button lights up, so
  // nothing stalls the unfolding the first time it is seen.
  camera.position.set(...SHOTS.wide.at)
  camera.lookAt(...SHOTS.wide.to)
  await renderer.compileAsync(scene, camera)
  renderer.setScissorTest(true)
  renderer.setScissor(0, 0, 1, 1)
  renderer.shadowMap.needsUpdate = true
  renderer.render(scene, camera)
  renderer.setScissorTest(false)
  // That drew the shadows of a room not yet risen: draw them again on the first
  // frame, with only the case file standing.
  renderer.shadowMap.needsUpdate = true

  let drawn = 0
  let resting = false
  let covered = true
  let settled = false

  renderer.setAnimationLoop((stamp) => {
    if (!seen || resting) return
    // Thirty frames a second is enough when nothing but breathing moves.
    const busy =
      moved < 1 || drag !== null || wanted > 0 || Math.abs(tiltSpeed) > 0.02
    if (!busy && stamp - drawn < 31) return
    drawn = stamp
    clock.update(stamp)
    // Real time drives the story, so a slow phone drops frames, not beats.
    const real = Math.min(clock.getDelta(), 1)
    now += real
    const dt = Math.min(real, 0.1)
    const since = opened === null ? -1 : now - opened

    hinge.rotation.z =
      Math.PI * 0.995 * smooth(Math.min(1, Math.max(0, since / 1.5)))
    hinge.visible = since < 1.6
    if (printed && hinge.visible) {
      paint()
      printed.needsUpdate = true
    } else if (printed && covered) {
      // The board is gone for good: give its memory back.
      covered = false
      printed.dispose()
      board.width = board.height = 1
    }
    // Shadows follow the room as it rises, with one last pass once it stands.
    if (since > 0 && !settled) {
      renderer.shadowMap.needsUpdate = true
      settled = since > 4
    }
    for (const p of pops) {
      const t = Math.min(1, Math.max(0, (since - 0.8 - p.delay) / 0.85))
      p.node.visible = t > 0
      p.node.scale.set(1, t === 0 ? 0.01 : Math.max(0.01, back(t)), 1)
    }
    gavel.visible = since > 2.4
    for (const p of cast) p.mixer.update(real)
    desk.stand.visible = since > 2.6 && desk.laid()

    // Mouths: the speaker's follows the words, the jury mutter among themselves.
    lips += (wanted - lips) * Math.min(1, dt * 22)
    pro!.mouth(speaker === "counsel" ? lips : 0)
    judge!.mouth(speaker === "bench" ? lips : 0)
    murmur = Math.max(0, murmur - real)
    jurors.forEach((juror, i) =>
      juror.mouth(
        speaker === "jury" && i === seat
          ? lips
          : murmur > 0 && i % 3 === 0
            ? Math.abs(Math.sin(now * 11 + i * 2)) * 0.5
            : 0
      )
    )

    // Counsel turns from the bench to face you when they have the floor.
    const toYou = Math.atan2(
      SHOTS.ask.at[0] - counsel.position.x,
      SHOTS.ask.at[2] - counsel.position.z
    )
    const facing = asking ? toYou : Math.PI * 0.82
    counsel.rotation.y += (facing - counsel.rotation.y) * Math.min(1, dt * 3)
    spot.intensity += ((asking ? 9 : 0) - spot.intensity) * Math.min(1, dt * 4)

    // The beam swings like a weight, overshooting before it settles.
    for (let left = real; left > 0; left -= 0.02) {
      const h = Math.min(left, 0.02)
      tiltSpeed += ((wantTilt - tilt) * 22 - tiltSpeed * 2.4) * h
      tilt += tiltSpeed * h
    }
    balance(tilt)
    const hit = now - struck
    swing(hit)
    // The room jolts when the gavel lands, not when it is picked up.
    if (hit >= 0.42 && hit - real < 0.42) shake = 0.25

    // Camera: ease to the shot, then add where the visitor is looking.
    frame(shot, goal.at, goal.to)
    moved = still ? 1 : Math.min(1, moved + real / 1.8)
    eye.lerpVectors(from.at, goal.at, smooth(moved))
    look.lerpVectors(from.to, goal.to, smooth(moved))
    arm.setFromVector3(camera.position.copy(eye).sub(look))
    if (shot !== "closed") {
      // Held still while you write.
      const sway = shot === "answer" || still ? 0 : 1
      arm.theta += turned.yaw + pointer.x * 0.12 * sway
      arm.phi = THREE.MathUtils.clamp(
        arm.phi - turned.pitch + pointer.y * 0.05 * sway,
        0.4,
        1.62
      )
    }
    // After the unfolding, a slow turn so the depth shows itself.
    if (shot === "wide" && !still)
      arm.theta += Math.sin(Math.max(0, since - 2) * 0.12) * 0.45
    // However far the view is dragged round, the eye stays between the side
    // walls: from outside, the room is the back of a set.
    const reach = arm.radius * Math.sin(arm.phi)
    const edge = (x: number) =>
      Math.asin(THREE.MathUtils.clamp((x - look.x) / reach, -1, 1))
    const inside = THREE.MathUtils.clamp(arm.theta, edge(-7.2), edge(7.2))
    // No slack in the drag: turning back answers at once.
    if (drag) turned.yaw += inside - arm.theta
    arm.theta = inside
    camera.position.setFromSpherical(arm).add(look)
    camera.position.x += (Math.random() - 0.5) * shake
    camera.position.y += (Math.random() - 0.5) * shake
    camera.lookAt(look)
    shake = still ? 0 : shake * Math.pow(0.002, dt)

    renderer.render(scene, camera)
    camera.updateMatrixWorld()
    if (since > 2.6 && desk.laid()) desk.render(camera)
    // Where on screen the board's button belongs: under the idea, inside the
    // frame.
    if (opened === null) {
      mark.set(0, 0.1, 2.4).project(camera)
      onCover((mark.x + 1) / 2, (1 - mark.y) / 2)
      return
    }
    const talker =
      speaker === "bench"
        ? judge!
        : speaker === "counsel"
          ? pro!
          : speaker === "jury"
            ? jurors[seat]!
            : null
    if (!talker) return onHead(-1, -1, 0)
    talker.head.getWorldPosition(face)
    face.y += 0.14
    ear
      .copy(face)
      .addScaledVector(
        new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion),
        0.28
      )
    face.project(camera)
    ear.project(camera)
    onHead((face.x + 1) / 2, (1 - face.y) / 2, Math.abs(ear.x - face.x) / 2)
  })

  function cut(next: Shot) {
    if (next === shot) return
    from = { at: eye.clone(), to: look.clone() }
    shot = next
    moved = 0
    turned.yaw = turned.pitch = 0
  }

  return {
    /** Open the case file, or find the room already standing. */
    open(standing: boolean) {
      opened = standing ? now - 9 : now
      if (standing) moved = 1
    },
    cut,
    /** Stop drawing while something covers the room: the last picture stays. */
    rest(on: boolean) {
      resting = on
    },
    ask(on: boolean) {
      asking = on
    },
    // Who the balloon points at and whose mouth moves.
    speak(who: Speaker, juror = 0) {
      if (who !== speaker || juror !== seat) wanted = 0
      speaker = who
      seat = juror % jurors.length
    },
    mouth(open: number) {
      wanted = open
    },
    murmur() {
      murmur = 2.2
    },
    talk(on: boolean) {
      // The clip opens quietly; the arms come up a few seconds in.
      if (on) pro!.play("f_gestic_talk_angry_01", 0.4, 3.6)
      else pro!.play("f_idle_neutral_01", 0.8)
    },
    // Positive tips toward you, negative toward the charge.
    weigh(score: number) {
      wantTilt = score ? -score * 0.24 : 0.04
    },
    strike() {
      struck = now
    },
    /** Keep this much of the view clear for cards and balloons. */
    clear(right: number, top: number, bottom: number) {
      if (right === clear.right && top === clear.top && bottom === clear.bottom)
        return
      Object.assign(clear, { right, top, bottom })
      resize()
    },
    /** Lay the sheet on your lectern, or take it back. */
    lectern(on: boolean) {
      desk.lay(on)
      settle()
    },
    onHead: (fn: (x: number, y: number, r: number) => void) => (onHead = fn),
    onCover: (fn: (x: number, y: number) => void) => (onCover = fn),
    dispose() {
      renderer.setAnimationLoop(null)
      watch.disconnect()
      grown.disconnect()
      sight.disconnect()
      canvas.removeEventListener("webglcontextlost", lost)
      canvas.removeEventListener("webglcontextrestored", onLost)
      events.forEach((name) => window.removeEventListener(name, move))
      desk.lay(false)
      // Leaving the page gives everything back.
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        mesh.geometry?.dispose()
        for (const mat of [mesh.material].flat()) {
          ;(mat as THREE.MeshBasicMaterial | undefined)?.map?.dispose()
          mat?.dispose()
        }
      })
      key.dispose()
      renderer.dispose()
    },
  }
}

export type World = Awaited<ReturnType<typeof build>>
