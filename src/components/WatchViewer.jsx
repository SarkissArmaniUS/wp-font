import { useEffect, useRef, useState } from 'react'
import { ACESFilmicToneMapping, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildWatch } from '../three/buildWatch'
import { loadWatchModel } from '../three/loadWatchModel'
import { pickLoadPlan } from '../utils/network'

// Renders the 3D watch. Loaded lazily, so Three.js is not part of the main bundle.
export default function WatchViewer({ colors, modelUrl = '', liteUrl = '' }) {
  const mountRef = useRef(null)
  const stateRef = useRef(null)
  // Progress of the last model download. The key ties it to the files it belongs to.
  const [view, setView] = useState({ key: '', phase: 'full' })
  const key = `${modelUrl}|${liteUrl}`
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

  // The model is rebuilt when the colors or the model files from WordPress change.
  useEffect(() => {
    const state = stateRef.current
    let cancelled = false
    let current = null

    const swap = (model) => {
      if (current) {
        state.scene.remove(current.group)
        current.dispose()
      }
      current = model
      state.scene.add(model.group)
      state.model = model
    }

    const fail = (error) => {
      console.warn('Could not load the 3D model, showing the built watch', error)
      if (cancelled) return
      swap(buildWatch({ case: caseColor, dial, strap }))
      setView({ key, phase: 'failed' })
    }

    // Replaces the light model with the full one, keeping the light one if the download fails.
    const upgrade = async () => {
      setView({ key, phase: 'upgrading' })
      try {
        const full = await loadWatchModel(modelUrl)
        if (cancelled) return full.dispose()
        swap(full)
        setView({ key, phase: 'full' })
      } catch (error) {
        console.warn('Could not load the full model', error)
        if (!cancelled) setView({ key, phase: 'upgrade-failed' })
      }
    }
    state.upgrade = null

    const plan = pickLoadPlan(Boolean(liteUrl))
    if (!modelUrl) {
      swap(buildWatch({ case: caseColor, dial, strap }))
    } else if (plan === 'full') {
      loadWatchModel(modelUrl)
        .then((model) => {
          if (cancelled) return model.dispose()
          swap(model)
          setView({ key, phase: 'full' })
        })
        .catch(fail)
    } else {
      loadWatchModel(liteUrl)
        .then((model) => {
          if (cancelled) return model.dispose()
          swap(model)
          if (plan === 'lite-then-full') return upgrade()
          // Data saver: wait until the visitor asks for the full textures.
          state.upgrade = upgrade
          setView({ key, phase: 'lite' })
        })
        .catch(fail)
    }

    return () => {
      cancelled = true
      state.upgrade = null
      if (!current) return
      state.scene.remove(current.group)
      current.dispose()
      if (state.model === current) state.model = null
    }
  }, [key, modelUrl, liteUrl, caseColor, dial, strap])

  const loading = modelUrl && view.key !== key
  const phase = view.key === key ? view.phase : ''

  return (
    <>
      <div className="viewer__canvas" ref={mountRef} />
      {loading && <p className="viewer__status">Loading 3D model…</p>}
      {!loading && phase === 'failed' && (
        <p className="viewer__note">Could not load the model file, showing a simple watch.</p>
      )}
      {phase === 'upgrading' && (
        <p className="viewer__note">Slow connection: lighter textures for now, the full quality is loading…</p>
      )}
      {phase === 'lite' && (
        <p className="viewer__note">
          Data saver is on, so lighter textures are shown.{' '}
          <button className="viewer__btn" type="button" onClick={() => stateRef.current.upgrade?.()}>
            Load full quality
          </button>
        </p>
      )}
      {phase === 'upgrade-failed' && (
        <p className="viewer__note">Could not load the full quality, keeping the lighter textures.</p>
      )}
    </>
  )
}
