import { ref, computed } from 'vue'
import Konva from 'konva'
import type { ContainerType, ContainerEntry, InspectorValues } from '../types'

const CANVAS_WIDTH = 576
const CANVAS_HEIGHT = 288
const MAX_CONTAINERS = 4

export function useLayoutBuilder() {
  const containers = ref<ContainerEntry[]>([])
  const selectedId = ref<string | null>(null)
  const inspector = ref<InspectorValues>({
    x: 0, y: 0, w: 0, h: 0,
    text: '', textDisabled: false,
    showListOptions: false, borderEnabled: false,
  })

  let layer: Konva.Layer | null = null
  let transformer: Konva.Transformer | null = null

  const isMaxed = computed(() => containers.value.length >= MAX_CONTAINERS)
  const containerCount = computed(() => containers.value.length)

  function initStage(containerId: string) {
    const stage = new Konva.Stage({
      container: containerId,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
    })

    layer = new Konva.Layer()
    stage.add(layer)

    transformer = new Konva.Transformer({
      nodes: [],
      padding: 2,
      borderStroke: '#8FFD54',
      borderStrokeWidth: 1,
      anchorStroke: '#8FFD54',
      anchorFill: '#000',
      anchorSize: 6,
      rotateEnabled: false,
      keepRatio: false,
      ignoreStroke: true,
      borderDash: [4, 4],
      flipEnabled: false,
      boundBoxFunc: (oldBox, newBox) => {
        if (newBox.width < 50 || newBox.height < 50) return oldBox
        if (
          newBox.x < 0 || newBox.y < 0 ||
          newBox.x + newBox.width > CANVAS_WIDTH ||
          newBox.y + newBox.height > CANVAS_HEIGHT
        ) return oldBox
        return newBox
      },
    })
    layer.add(transformer)

    stage.on('click tap', (e) => {
      if (e.target === stage) selectNode(null)
    })

    // Keyboard listener for Delete key
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId.value) {
        // Don't trigger if user is typing in an input field
        const target = e.target as HTMLElement
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
          return
        }
        e.preventDefault()
        deleteSelected()
      }
    })

    return stage
  }

  function selectNode(node: Konva.Group | null) {
    if (!node) {
      transformer!.nodes([])
      selectedId.value = null
      return
    }
    selectedId.value = node.id()
    transformer!.nodes([node])
    transformer!.moveToTop()
    updateInspectorValues(node)
  }

  function updateInspectorValues(node: Konva.Group) {
    inspector.value.x = Math.round(node.x())
    inspector.value.y = Math.round(node.y())
    inspector.value.w = Math.round(node.width())
    inspector.value.h = Math.round(node.height())

    const highlight = node.findOne('.highlight-rect')
    inspector.value.showListOptions = !!highlight
    if (highlight) {
      inspector.value.borderEnabled = highlight.visible()
    }

    const textNode = node.findOne('Text') as Konva.Text | undefined
    if (textNode && textNode.text() !== 'IMG') {
      inspector.value.text = textNode.text()
      inspector.value.textDisabled = false
    } else {
      inspector.value.text = 'Image Placeholder'
      inspector.value.textDisabled = true
    }
  }

  function commonEvents(group: Konva.Group) {
    group.dragBoundFunc((pos) => {
      const maxX = CANVAS_WIDTH - group.width()
      const maxY = CANVAS_HEIGHT - group.height()
      return {
        x: Math.max(0, Math.min(pos.x, maxX)),
        y: Math.max(0, Math.min(pos.y, maxY)),
      }
    })
    group.on('dragmove', () => updateInspectorValues(group))
    group.on('click tap', (e) => {
      e.cancelBubble = true
      selectNode(group)
    })
  }

  function bindEvents(group: Konva.Group, bgRect: Konva.Rect, textNode: Konva.Text) {
    group.on('transform', () => {
      const scaleX = group.scaleX()
      const scaleY = group.scaleY()
      group.width(Math.max(20, group.width() * scaleX))
      group.height(Math.max(20, group.height() * scaleY))
      group.scaleX(1)
      group.scaleY(1)
      bgRect.width(group.width())
      bgRect.height(group.height())
      textNode.width(group.width())

      const highlight = group.findOne('.highlight-rect')
      if (highlight) (highlight as Konva.Rect).width(group.width())

      updateInspectorValues(group)
    })
    commonEvents(group)
  }

  function createTextView(id: string, x: number, y: number): Konva.Group {
    const group = new Konva.Group({ x, y, width: 250, height: 40, draggable: true, id, name: 'container' })
    const rect = new Konva.Rect({ width: 250, height: 40, fill: 'transparent' })
    const text = new Konva.Text({
      text: 'Section Title', fontSize: 18, fontFamily: 'Arial, sans-serif',
      fill: '#8FFD54', width: 250, padding: 0, align: 'left', ellipsis: true, wrap: 'word',
    })
    group.add(rect)
    group.add(text)
    bindEvents(group, rect, text)
    return group
  }

  function createListView(id: string, x: number, y: number): Konva.Group {
    const group = new Konva.Group({ x, y, width: 450, height: 120, draggable: true, id, name: 'container' })
    const rect = new Konva.Rect({ width: 450, height: 120, fill: 'transparent' })
    const highlightRect = new Konva.Rect({
      x: 0, y: 8, width: 450, height: 32,
      stroke: '#8FFD54', strokeWidth: 2, cornerRadius: 12,
      listening: false, name: 'highlight-rect',
    })
    const text = new Konva.Text({
      text: 'First list item with a short label\nSecond item with longer text to demonstrate text layout\nThird item with moderate length content here',
      fontSize: 18, fontFamily: 'Arial, sans-serif', fill: '#8FFD54',
      width: 460, padding: 8, lineHeight: 1.8, wrap: 'none',
    })
    group.add(rect)
    group.add(highlightRect)
    group.add(text)
    bindEvents(group, rect, text)
    return group
  }

  function createImageView(id: string, x: number, y: number): Konva.Group {
    const group = new Konva.Group({ x, y, width: 80, height: 80, draggable: true, id, name: 'container' })
    const rect = new Konva.Rect({
      width: 80, height: 80, stroke: '#8FFD54', strokeWidth: 1,
      fill: 'rgba(74, 222, 128, 0.1)', cornerRadius: 0,
    })
    const line1 = new Konva.Line({ points: [0, 0, 80, 80], stroke: '#8FFD54', strokeWidth: 1, opacity: 0.5 })
    const line2 = new Konva.Line({ points: [80, 0, 0, 80], stroke: '#8FFD54', strokeWidth: 1, opacity: 0.5 })
    const label = new Konva.Text({
      text: 'IMG', fontSize: 10, fill: '#8FFD54',
      x: 0, y: 35, width: 80, align: 'center', fontFamily: 'Arial, sans-serif', fontStyle: 'bold',
    })
    group.add(rect)
    group.add(line1)
    group.add(line2)
    group.add(label)

    group.on('transform', () => {
      const scaleX = group.scaleX()
      const scaleY = group.scaleY()
      group.width(group.width() * scaleX)
      group.height(group.height() * scaleY)
      group.scaleX(1)
      group.scaleY(1)
      const w = group.width()
      const h = group.height()
      rect.width(w); rect.height(h)
      line1.points([0, 0, w, h])
      line2.points([w, 0, 0, h])
      label.width(w); label.y((h / 2) - 5)
      updateInspectorValues(group)
    })

    commonEvents(group)
    return group
  }

  function addContainer(type: ContainerType) {
    if (containers.value.length >= MAX_CONTAINERS) return
    const id = 'el_' + Date.now()
    const startX = 20 + (containers.value.length * 10)
    const startY = 20 + (containers.value.length * 10)
    let group: Konva.Group

    if (type === 'text') group = createTextView(id, startX, startY)
    else if (type === 'list') group = createListView(id, startX, startY)
    else group = createImageView(id, startX, startY)

    layer!.add(group)
    containers.value = [...containers.value, { id, type, konvaNode: group }]
    selectNode(group)
  }

  function updateSelectedProps() {
    if (!selectedId.value || !layer) return
    const node = layer.findOne('#' + selectedId.value) as Konva.Group | undefined
    if (!node) return

    const { x, y, w, h, text: content, borderEnabled } = inspector.value

    node.x(x); node.y(y); node.width(w); node.height(h)

    const bg = node.findOne('Rect') as Konva.Rect | undefined
    if (bg) { bg.width(w); bg.height(h) }

    const txt = node.findOne('Text') as Konva.Text | undefined
    if (txt && txt.text() !== 'IMG') {
      txt.width(w)
      txt.text(content)
    } else if (txt && txt.text() === 'IMG') {
      const lines = node.find('Line')
      if (lines.length === 2) {
        (lines[0] as Konva.Line).points([0, 0, w, h]);
        (lines[1] as Konva.Line).points([w, 0, 0, h])
      }
      txt.width(w)
      txt.y((h / 2) - 5)
    }

    const highlight = node.findOne('.highlight-rect') as Konva.Rect | undefined
    if (highlight) {
      highlight.width(w)
      highlight.visible(borderEnabled)
    }

    layer.batchDraw()
  }

  function deleteSelected() {
    if (!selectedId.value || !layer) return
    const node = layer.findOne('#' + selectedId.value) as Konva.Group | undefined
    if (node) {
      node.destroy()
      transformer!.nodes([])
      containers.value = containers.value.filter(c => c.id !== selectedId.value)
      selectedId.value = null
    }
  }

  function selectContainerById(id: string) {
    if (!layer) return
    const entry = containers.value.find(c => c.id === id)
    if (entry) selectNode(entry.konvaNode as Konva.Group)
  }

  function generateCode(): string {
    let listCount = 0
    let textCount = 0
    let imgCount = 0
    let globalID = 1

    const lists: string[] = []
    const texts: string[] = []
    const images: string[] = []

    const imports = `import { 
  CreateStartUpPageContainer, 
  ListContainerProperty, 
  TextContainerProperty, 
  ImageContainerProperty,
  ListItemContainerProperty
} from '@evenrealities/even_hub_sdk';`

    const definitions: string[] = [imports]

    // Determine which container gets isEventCapture: 1
    // Prefer the first list container; otherwise the first container overall
    const hasList = containers.value.some(c => c.type === 'list')
    let eventCaptureAssigned = false

    containers.value.forEach((c, idx) => {
      const node = c.konvaNode
      const x = Math.round(node.x())
      const y = Math.round(node.y())
      const w = Math.round(node.width())
      const h = Math.round(node.height())

      // Assign isEventCapture to the preferred container
      let isEventCapture = 0
      if (!eventCaptureAssigned) {
        if ((hasList && c.type === 'list') || (!hasList && idx === 0)) {
          isEventCapture = 1
          eventCaptureAssigned = true
        }
      }

      if (c.type === 'list') {
        listCount++
        const varName = `listContainer${listCount}`
        const textNode = node.findOne('Text') as Konva.Text | undefined
        const rawText = textNode ? textNode.text() : ''
        const items = rawText.split('\n').map(s => s.trim())

        const highlight = node.findOne('.highlight-rect')
        const isBorderEn = (highlight && highlight.visible()) ? 1 : 0

        const itemData = {
          itemCount: items.length,
          itemWidth: 0,
          isItemSelectBorderEn: isBorderEn,
          itemName: items,
        }

        const itemStr = JSON.stringify(itemData, null, 2)
          .replace(/"([^"]+)":/g, '$1:')
          .replace(/\n/g, '\n    ')

        const token = '__ITEM_CONTAINER_CTOR__'

        const data: Record<string, unknown> = {
          xPosition: x, yPosition: y, width: w, height: h,
          containerID: globalID++, containerName: `list-${listCount}`,
          itemContainer: token, isEventCapture,
        }

        let jsonStr = JSON.stringify(data, null, 2).replace(/"([^"]+)":/g, '$1:')
        jsonStr = jsonStr.replace(`"${token}"`, `new ListItemContainerProperty(${itemStr})`)
        definitions.push(`const ${varName} = new ListContainerProperty(${jsonStr});`)
        lists.push(varName)

      } else if (c.type === 'text') {
        textCount++
        const varName = `textContainer${textCount}`
        const textNode = node.findOne('Text') as Konva.Text | undefined
        const content = textNode ? textNode.text() : ''

        const data = {
          xPosition: x, yPosition: y, width: w, height: h,
          containerID: globalID++, containerName: `text-${textCount}`,
          content, isEventCapture,
        }

        const jsonStr = JSON.stringify(data, null, 2).replace(/"([^"]+)":/g, '$1:')
        definitions.push(`const ${varName} = new TextContainerProperty(${jsonStr});`)
        texts.push(varName)

      } else if (c.type === 'image') {
        imgCount++
        const varName = `imageContainer${imgCount}`

        const data = {
          xPosition: x, yPosition: y, width: w, height: h,
          containerID: globalID++, containerName: `img-${imgCount}`, isEventCapture,
        }

        const jsonStr = JSON.stringify(data, null, 2).replace(/"([^"]+)":/g, '$1:')
        definitions.push(`const ${varName} = new ImageContainerProperty(${jsonStr});`)
        images.push(varName)
      }
    })

    const finalDef = `const container = new CreateStartUpPageContainer({
  containerTotalNum: ${containers.value.length},
  listObject: [${lists.join(', ')}],
  textObject: [${texts.join(', ')}],
  imageObject: [${images.join(', ')}],
});`

    definitions.push(finalDef)
    return definitions.join('\n\n')
  }

  return {
    containers,
    selectedId,
    inspector,
    isMaxed,
    containerCount,
    initStage,
    addContainer,
    updateSelectedProps,
    deleteSelected,
    selectContainerById,
    generateCode,
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    MAX_CONTAINERS,
  }
}
