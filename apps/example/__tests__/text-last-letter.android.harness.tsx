import { createRef } from 'react'
import { describe, expect, it, render, waitFor } from 'nitro-ui-harness'
import { Text, View, type ViewDefinitionMap } from 'nitro-ui-renderer'

type TextRef = ViewDefinitionMap['Text']['view']

// The layout engine snaps frame edges to whole pixels. With a fractional density that can take a
// pixel off a Text measured to its exact width, and the TextView wraps its last letter onto a
// second line that the frame cuts off. On a 1080 px wide screen at density 2.625, "List" wraps to
// the second row of this layout and used to draw as "Lis" (#945). Other screens may pass without the fix.
const titles = ['Render', 'Styles', 'Custom', 'Math', 'Stream', 'List', 'Bench']

describe('Text in a wrapping row', () => {
  it('keeps every title on one line', async () => {
    const labels = titles.map((title) => ({ title: title, ref: createRef<TextRef>() }))
    await render(
      <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 8 }}>
        {labels.map(({ title, ref }) => (
          <View key={title} layout={{ paddingVertical: 8, paddingHorizontal: 12 }}>
            <Text ref={ref} fontSize={14} fontWeight="semibold">{title}</Text>
          </View>
        ))}
      </View>,
    )
    // lineCount is 0 until the text has its first layout.
    await waitFor(() => {
      for (const { ref } of labels) expect(ref.current?.lineCount).toBeGreaterThan(0)
    }, { timeout: 3000 })

    const wrapped = labels.filter(({ ref }) => ref.current?.lineCount !== 1).map(({ title }) => title)
    expect(wrapped).toEqual([])
  })
})
