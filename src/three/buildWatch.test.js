import { describe, expect, it, vi } from 'vitest'
import { buildWatch } from './buildWatch'

const colors = { case: '#c9a24a', dial: '#14264a', strap: '#1f3a5f' }

const meshes = (group) => {
  const list = []
  group.traverse((o) => o.isMesh && list.push(o))
  return list
}

describe('buildWatch', () => {
  it('builds a model with the colors from WordPress', () => {
    const { group } = buildWatch(colors)
    const hexes = meshes(group).map((m) => m.material.color.getHexString())
    expect(hexes).toContain('c9a24a')
    expect(hexes).toContain('14264a')
    expect(hexes).toContain('1f3a5f')
  })

  it('moves the hands to the given time', () => {
    const { hands, setTime } = buildWatch(colors)
    setTime(new Date(2026, 0, 1, 3, 0, 0))
    expect(hands.hour.rotation.z).toBeCloseTo(-Math.PI / 2)
    expect(hands.minute.rotation.z).toBeCloseTo(0)
    setTime(new Date(2026, 0, 1, 6, 30, 0))
    expect(hands.minute.rotation.z).toBeCloseTo(-Math.PI)
  })

  it('releases every geometry and material on dispose', () => {
    const { group, dispose } = buildWatch(colors)
    const items = meshes(group).flatMap((m) => [m.geometry, m.material])
    const spies = items.map((item) => vi.spyOn(item, 'dispose'))
    dispose()
    spies.forEach((spy) => expect(spy).toHaveBeenCalled())
  })
})
