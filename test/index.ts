import { test } from '@substrate-system/tapzero'
import { waitFor } from '@substrate-system/dom'
import '../src/index.js'

test('example test', async t => {
    document.body.innerHTML += `
        <tool-tip class="test">
        </tool-tip>
    `

    const el = await waitFor('tool-tip')

    t.ok(el, 'should find an element')
})
