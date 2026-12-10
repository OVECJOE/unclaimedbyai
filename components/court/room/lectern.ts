// Your lectern, standing in the witness stand, with the pad on it. The paper
// is the page's own form, placed in the room by three's CSS renderer, so you
// type onto the thing you see.
import * as THREE from "three"
import {
  CSS3DObject,
  CSS3DRenderer,
} from "three/addons/renderers/CSS3DRenderer.js"
import type { Kit } from "./kit"
import { COURT, type Palette } from "./palette"

const FAR = 2.2
const LEAN = 0.2

export function lectern(
  C: Palette,
  k: Kit,
  scene: THREE.Scene,
  layer: HTMLElement,
  paper: HTMLElement
) {
  const css = new CSS3DRenderer({ element: layer })
  const cssScene = new THREE.Scene()
  // Made when the sheet is laid on the board and dropped when it is lifted off.
  let sheet: CSS3DObject | null = null

  // The board is built one unit square and stretched to the paper.
  const stand = new THREE.Group()
  const board = k.box(stand, COURT.deep, 1, 1, 0.05, 0, 0, -0.04)
  const lip = k.box(stand, COURT.gold, 1, 0.05, 0.11, 0, 0, 0)
  const blank = k.box(stand, C.paper, 1, 1, 0.01, 0, 0, -0.01)
  const post = k.solid(
    new THREE.CylinderGeometry(0.05, 0.07, 3, 12),
    COURT.wainscot,
    stand,
    0,
    0,
    -0.16
  )
  const pen = k.solid(
    new THREE.CylinderGeometry(0.012, 0.012, 0.24, 10),
    C.accent,
    stand,
    0,
    0,
    0.04
  )
  stand.traverse((o) => (o.castShadow = false))
  scene.add(stand)

  /** Stand it where the given view sees it along the bottom of the screen. */
  function place(
    at: THREE.Vector3,
    to: THREE.Vector3,
    fov: number,
    width: number,
    height: number
  ) {
    const eye = new THREE.PerspectiveCamera()
    eye.position.copy(at)
    eye.lookAt(to)
    const unit = (2 * FAR * Math.tan((fov * Math.PI) / 360)) / height
    const wide = Math.min(560, width - 28)
    paper.style.width = `${wide}px`
    const tall = paper.offsetHeight || 300
    const down = (height / 2 - tall / 2 - 28) * unit
    const centre = new THREE.Vector3(0, -down, -FAR)
      .applyQuaternion(eye.quaternion)
      .add(at)
    stand.position.copy(centre)
    stand.quaternion.copy(eye.quaternion)
    stand.rotateX(-LEAN)
    const w = wide * unit
    const h = tall * unit
    board.scale.set(w + 0.12, h + 0.12, 1)
    blank.scale.set(w, h, 1)
    lip.scale.x = w + 0.12
    lip.position.y = -h / 2 - 0.07
    post.position.y = -h / 2 - 1.5
    pen.position.set(w / 2 + 0.035, -h / 5, 0.01)
    sheet?.position.copy(centre)
    sheet?.quaternion.copy(stand.quaternion)
    sheet?.scale.setScalar(unit)
  }

  /** Lay the sheet on the board, or lift it off and hand it back unstyled. */
  function lay(on: boolean) {
    if (!!sheet === on) return
    if (on) {
      sheet = new CSS3DObject(paper)
      paper.style.userSelect = "auto"
      cssScene.add(sheet)
    } else {
      cssScene.remove(sheet!)
      sheet = null
      paper.removeAttribute("style")
    }
  }

  return {
    stand,
    lay,
    laid: () => !!sheet,
    place,
    size: (w: number, h: number) => css.setSize(w, h),
    render: (camera: THREE.Camera) => css.render(cssScene, camera),
  }
}
