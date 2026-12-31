import { useEffect, useRef, useState } from 'react'
import { ACESFilmicToneMapping, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildWatch } from '../three/buildWatch'
import { loadWatchModel } from '../three/loadWatchModel'

// Renders the 3D watch. Loaded lazily, so Three.js is not part of the main bundle.
export default function WatchViewer({ colors, modelUrl = '' }) {
  const mountRef = useRef(null)
  const stateRef = useRef(null)
  // Result of the last model download, so the loading note disappears when it is done.
  const [loaded, setLoaded] = useState({ url: '', failed: false })
  const { case: caseColor, dial, strap } = colors

  // The renderer, camera, controls and render loop are created once.
  useEffect(() => {
    const mount = mountRef.current
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    const renderer = new WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = ACESFilmicToneMapping
    mount.appendChild(renderer.domElement)

    // A studio-like environment gives the metal something to reflect.
    const pmrem = new PMREMGenerator(renderer)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const scene = new Scene()
    scene.environment = environment

    const camera = new PerspectiveCamera(30, 1, 0.1, 50)
    camera.position.set(0, 0, 8.4)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = !reduced
    controls.minDistance = 4.5
    controls.maxDistance = 12

    const state = { scene, model: null }
    stateRef.current = state

    const resize = () => {
      const { clientWidth, clientHeight } = mount
      if (!clientWidth || !clientHeight) return
      renderer.setSize(clientWidth, clientHeight, false)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    resize()

    let frame = 0
    let last = 0
    const loop = (time) => {
      frame = requestAnimationFrame(loop)
      const seconds = Math.min((time - last) / 1000, 0.1)
      last = time
      if (state.model) {
        state.model.setTime?.(new Date(), { smooth: !reduced })
        state.model.update?.(seconds)
        // A slow sway shows the shape of the case, unless the visitor asked for less motion.
        state.model.group.rotation.set(-0.12, reduced ? 0 : Math.sin(time / 1700) * 0.35, 0)
      }
      controls.update()
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
  }, [])

  // The model is rebuilt when the colors or the model file from WordPress change.
  useEffect(() => {
    const state = stateRef.current
    let cancelled = false
    let current = null

    const show = (model) => {
      current = model
      state.scene.add(model.group)
      state.model = model
    }

    if (modelUrl) {
      loadWatchModel(modelUrl)
        .then((model) => {
          if (cancelled) return model.dispose()
          show(model)
          setLoaded({ url: modelUrl, failed: false })
        })
        .catch((error) => {
          console.warn('Could not load the 3D model, showing the built watch', error)
          if (cancelled) return
          show(buildWatch({ case: caseColor, dial, strap }))
          setLoaded({ url: modelUrl, failed: true })
        })
    } else {
      show(buildWatch({ case: caseColor, dial, strap }))
    }

    return () => {
      cancelled = true
      if (!current) return
      state.scene.remove(current.group)
      current.dispose()
      if (state.model === current) state.model = null
    }
  }, [modelUrl, caseColor, dial, strap])

  const loading = modelUrl && loaded.url !== modelUrl

  return (
    <>
      <div className="viewer__canvas" ref={mountRef} />
      {loading && <p className="viewer__status">Loading 3D model…</p>}
      {!loading && modelUrl && loaded.failed && (
        <p className="viewer__note">Could not load the model file, showing a simple watch.</p>
      )}
    </>
  )
}
