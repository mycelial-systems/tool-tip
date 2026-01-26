import { test } from '@substrate-system/tapzero'
import { waitFor } from '@substrate-system/dom'
import {
    assertNoViolations,
    assertWCAGCompliance
} from '@substrate-system/tapout/axe'
import '../src/index.js'
import { type ToolTip } from '../src/index.js'

test('tooltip renders with content', async t => {
    document.body.innerHTML = `
        <tool-tip content="Test tooltip content">
            <button>Hover me</button>
        </tool-tip>
    `

    const el = await waitFor('tool-tip') as ToolTip
    t.ok(el, 'should find the tool-tip element')

    const popup = el.querySelector('.tool-tip__popup')
    t.ok(popup, 'should create popup element')

    const body = el.querySelector('.tool-tip__body')
    t.equal(body?.textContent, 'Test tooltip content',
        'should have correct content')
})

test('tooltip has correct ARIA attributes', async t => {
    document.body.innerHTML = `
        <tool-tip content="Accessible tooltip">
            <button>Target</button>
        </tool-tip>
    `

    const el = await waitFor('tool-tip') as ToolTip
    const popup = el.querySelector('.tool-tip__popup')

    t.equal(popup?.getAttribute('role'), 'tooltip',
        'popup should have role="tooltip"')
    t.equal(popup?.getAttribute('aria-hidden'), 'true',
        'popup should be aria-hidden when closed')
})

test('tooltip show/hide methods work', async t => {
    document.body.innerHTML = `
        <tool-tip content="Manual tooltip" trigger="manual">
            <button>Target</button>
        </tool-tip>
    `

    const el = await waitFor('tool-tip') as ToolTip
    const popup = el.querySelector('.tool-tip__popup')

    t.equal(el.open, false, 'should start closed')

    el.show()
    t.equal(el.open, true, 'should be open after show()')
    t.ok(popup?.classList.contains('tool-tip__popup--visible'),
        'popup should be visible')
    t.equal(popup?.getAttribute('aria-hidden'), 'false',
        'aria-hidden should be false when open')

    el.hide()
    t.equal(el.open, false, 'should be closed after hide()')
    t.ok(!popup?.classList.contains('tool-tip__popup--visible'),
        'popup should not be visible')
})

test('tooltip disabled state', async t => {
    document.body.innerHTML = `
        <tool-tip content="Disabled tooltip" disabled>
            <button>Target</button>
        </tool-tip>
    `

    const el = await waitFor('tool-tip') as ToolTip

    el.show()
    t.equal(el.open, false, 'should not open when disabled')

    el.disabled = false
    el.show()
    t.equal(el.open, true, 'should open after enabling')
})

test('tooltip placement attribute', async t => {
    document.body.innerHTML = `
        <tool-tip content="Bottom tooltip" placement="bottom">
            <button>Target</button>
        </tool-tip>
    `

    const el = await waitFor('tool-tip') as ToolTip
    t.equal(el.placement, 'bottom', 'should have bottom placement')
})

test('tooltip emits events', async t => {
    document.body.innerHTML = `
        <tool-tip content="Event tooltip" trigger="manual">
            <button>Target</button>
        </tool-tip>
    `

    const el = await waitFor('tool-tip') as ToolTip

    let showFired = false
    let hideFired = false

    el.addEventListener('tool-tip-show', () => { showFired = true })
    el.addEventListener('tool-tip-hide', () => { hideFired = true })

    el.show()
    t.ok(showFired, 'should fire tool-tip-show event')

    el.hide()
    t.ok(hideFired, 'should fire tool-tip-hide event')
})

// Accessibility tests
test('tooltip has no accessibility violations when closed', async t => {
    document.body.innerHTML = `
        <main>
            <tool-tip content="Accessible tooltip">
                <button>Hover for info</button>
            </tool-tip>
        </main>
    `

    await waitFor('tool-tip')
    await assertNoViolations(t)
})

test('tooltip has no accessibility violations when open', async t => {
    document.body.innerHTML = `
        <main>
            <tool-tip content="Accessible tooltip" trigger="manual">
                <button>Hover for info</button>
            </tool-tip>
        </main>
    `

    const el = await waitFor('tool-tip') as ToolTip
    el.show()

    await assertNoViolations(t)
})

test('tooltip meets WCAG AA compliance', async t => {
    document.body.innerHTML = `
        <main>
            <tool-tip content="WCAG compliant tooltip">
                <button>Accessible button</button>
            </tool-tip>
        </main>
    `

    await waitFor('tool-tip')
    await assertWCAGCompliance(t, 'AA')
})

test('multiple tooltips have no accessibility violations', async t => {
    document.body.innerHTML = `
        <main>
            <tool-tip content="First tooltip">
                <button>First</button>
            </tool-tip>
            <tool-tip content="Second tooltip" placement="bottom">
                <button>Second</button>
            </tool-tip>
            <tool-tip content="Third tooltip" placement="right">
                <button>Third</button>
            </tool-tip>
        </main>
    `

    await waitFor('tool-tip')
    await assertNoViolations(t)
})

test('tooltip with inline text has no violations', async t => {
    document.body.innerHTML = `
        <main>
            <p>
                This paragraph has a
                <tool-tip content="Hypertext Markup Language">
                    <abbr>HTML</abbr>
                </tool-tip>
                abbreviation with a tooltip.
            </p>
        </main>
    `

    await waitFor('tool-tip')
    await assertNoViolations(t)
})

test('all done', () => {
    // @ts-expect-error tests
    window.testsFinished = true
})
