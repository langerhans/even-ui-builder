import Konva from 'konva'

export type ContainerType = 'text' | 'list' | 'image'

export interface ContainerEntry {
  id: string
  type: ContainerType
  konvaNode: Konva.Group
}

export interface InspectorValues {
  x: number
  y: number
  w: number
  h: number
  text: string
  textDisabled: boolean
  showListOptions: boolean
  borderEnabled: boolean
}
