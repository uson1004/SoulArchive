import { describe, expect, it } from 'vitest'
import { useCounterStore } from './counterStore'

describe('useCounterStore', () => {
  it('updates count with actions', () => {
    useCounterStore.getState().reset()

    expect(useCounterStore.getState().count).toBe(0)

    useCounterStore.getState().increase()
    expect(useCounterStore.getState().count).toBe(1)

    useCounterStore.getState().decrease()
    expect(useCounterStore.getState().count).toBe(0)
  })
})
