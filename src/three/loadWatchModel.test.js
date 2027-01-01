import { describe, expect, it, vi } from 'vitest'
import { Box3, BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'

const gltf = { scene: null, animations: [] }
const loadAsync = vi.fn(async () => gltf)
vi.mock('three/addons/loaders/GLTFLoader.js', () => ({
  GLTFLoader: class {
    setMeshoptDecoder() {
      return this
    }
    loadAsync(url) {
      return loadAsync(url)
    }
  },
}))

vi.mock('three/addons/libs/meshopt_decoder.module.js', () => ({ MeshoptDecoder: {} }))

const { loadWatchModel } = await import('./loadWatchModel')

// A box that is 2 x 10 x 1 and sits away from the origin, like a badly centered export.
const makeScene = () => {
  const mesh = new Mesh(new BoxGeometry(2, 10, 1), new MeshStandardMaterial())
  mesh.position.set(5, 3, 0)
  const scene = new Group()
  scene.add(mesh)
  return { scene, mesh }
}

describe('loadWatchModel', () => {
  it('centers the model and scales its longest side to the target size', async () => {
    const { scene } = makeScene()
    gltf.scene = scene

    const model = await loadWatchModel('/models/a.gltf')

    expect(loadAsync).toHaveBeenCalledWith('/models/a.gltf')
    const box = new Box3().setFromObject(model.group)
    const size = box.getSize(new Vector3())
    expect(Math.max(size.x, size.y, size.z)).toBeCloseTo(3.7)
    const center = box.getCenter(new Vector3())
    expect(center.length()).toBeLessThan(0.001)
  })

  it('updates animations and releases the resources on dispose', async () => {
    const { scene, mesh } = makeScene()
    gltf.scene = scene
    const model = await loadWatchModel('/models/a.gltf')

    expect(() => model.update(0.016)).not.toThrow()

    const geometry = vi.spyOn(mesh.geometry, 'dispose')
    const material = vi.spyOn(mesh.material, 'dispose')
    model.dispose()
    expect(geometry).toHaveBeenCalled()
    expect(material).toHaveBeenCalled()
  })

  it('passes loading errors on to the caller', async () => {
    loadAsync.mockRejectedValueOnce(new Error('404'))
    await expect(loadWatchModel('/missing.gltf')).rejects.toThrow('404')
  })
})
