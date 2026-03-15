import { define } from '@substrate-system/web-component/util'

// for document.querySelector
declare global {
    interface HTMLElementTagNameMap {
        'tool-tip':ToolTip
    }
}

export type Placement =
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'

export type Trigger = 'hover'|'focus'|'click'|'manual'

export class ToolTip extends HTMLElement {
    static TAG = 'tool-tip'
    static observedAttributes = ['content', 'placement', 'disabled',
        'open', 'distance', 'skidding', 'delay']

    private popup:HTMLDivElement|null = null
    private arrow:HTMLDivElement|null = null
    private target:HTMLElement|null = null

    private _open = false
    private _disabled = false
    private _showTimeout:number|null = null

    /** The text content of the tooltip. */
    get content ():string {
        return this.getAttribute('content') || ''
    }

    set content (value:string) {
        this.setAttribute('content', value)
    }

    /** Where to place the tooltip relative to the target. Defaults to 'top'. */
    get placement ():Placement {
        return (this.getAttribute('placement') as Placement) || 'top'
    }

    set placement (value:Placement) {
        this.setAttribute('placement', value)
    }

    /** Space-separated list of triggers. Defaults to 'hover focus'. */
    get trigger ():Trigger[] {
        const attr = this.getAttribute('trigger') || 'hover focus'
        return attr.split(' ').filter(Boolean) as Trigger[]
    }

    set trigger (value:Trigger[]|string) {
        if (Array.isArray(value)) {
            this.setAttribute('trigger', value.join(' '))
        } else {
            this.setAttribute('trigger', value)
        }
    }

    /** Whether the tooltip is disabled. */
    get disabled ():boolean {
        return this._disabled
    }

    set disabled (value:boolean) {
        this._disabled = value
        if (value) {
            this.setAttribute('disabled', '')
        } else {
            this.removeAttribute('disabled')
        }
    }

    get open ():boolean {
        return this._open
    }

    set open (value:boolean) {
        if (this._disabled) return
        const wasOpen = this._open
        this._open = value

        if (value && !wasOpen) {
            this.showTooltip()
        } else if (!value && wasOpen) {
            this.hideTooltip()
        }
    }

    /** Distance in pixels from the target. Defaults to 8. */
    get distance ():number {
        return parseInt(this.getAttribute('distance') || '8', 10)
    }

    set distance (value:number) {
        this.setAttribute('distance', String(value))
    }

    /** Lateral offset in pixels. Defaults to 0. */
    get skidding ():number {
        return parseInt(this.getAttribute('skidding') || '0', 10)
    }

    set skidding (value:number) {
        this.setAttribute('skidding', String(value))
    }

    /** Delay in milliseconds before showing the tooltip on hover. Defaults to 0. */
    get delay ():number {
        return parseInt(this.getAttribute('delay') || '0', 10)
    }

    set delay (value:number) {
        this.setAttribute('delay', String(value))
    }

    get hoist ():boolean {
        return this.hasAttribute('hoist')
    }

    set hoist (value:boolean) {
        if (value) {
            this.setAttribute('hoist', '')
        } else {
            this.removeAttribute('hoist')
        }
    }

    connectedCallback () {
        // Use display: contents so the tooltip doesn't affect layout
        this.style.display = 'contents'

        // Find the target element (first child element)
        this.target = this.firstElementChild as HTMLElement

        if (!this.target) {
            console.warn('tool-tip: No target element found. ' +
                'Add a child element.')
            return
        }

        // Create the popup element
        this.createPopup()

        // Bind event handlers
        this.bindEvents()

        // Check if open attribute is set
        if (this.hasAttribute('open')) {
            this._open = true
            this.showTooltip()
        }
    }

    disconnectedCallback () {
        this.unbindEvents()
        this.popup?.remove()
    }

    attributeChangedCallback (
        name:string,
        _oldValue:string|null,
        newValue:string|null
    ) {
        if (name === 'content' && this.popup) {
            const body = this.popup.querySelector('.body')
            if (body) {
                body.textContent = newValue || ''
            }
        }

        if (name === 'placement' && this._open) {
            this.positionPopup()
        }

        if (name === 'disabled') {
            this._disabled = newValue !== null
            if (this._disabled && this._open) {
                this.hide()
            }
        }

        if (name === 'open') {
            this.open = newValue !== null
        }

        if ((name === 'distance' || name === 'skidding') && this._open) {
            this.positionPopup()
        }
    }

    private createPopup () {
        this.popup = document.createElement('div')
        this.popup.className = 'popup'
        this.popup.setAttribute('role', 'tooltip')
        this.popup.setAttribute('aria-hidden', 'true')
        this.popup.innerHTML = `
            <div class="body">${this.content}</div>
            <div class="arrow"></div>
        `

        this.arrow = this.popup.querySelector('.arrow')

        // Append to body if hoisted, otherwise to this element's parent
        if (this.hoist) {
            document.body.appendChild(this.popup)
        } else {
            this.appendChild(this.popup)
        }
    }

    private bindEvents () {
        if (!this.target) return

        const triggers = this.trigger

        if (triggers.includes('hover')) {
            this.target.addEventListener('mouseenter', this.handleMouseEnter)
            this.target.addEventListener('mouseleave', this.handleMouseLeave)
        }

        if (triggers.includes('focus')) {
            this.target.addEventListener('focus', this.handleFocus)
            this.target.addEventListener('blur', this.handleBlur)
        }

        if (triggers.includes('click')) {
            this.target.addEventListener('click', this.handleClick)
        }

        // Add keyboard support
        this.target.addEventListener('keydown', this.handleKeyDown)
    }

    private unbindEvents () {
        if (!this.target) return

        this.target.removeEventListener('mouseenter', this.handleMouseEnter)
        this.target.removeEventListener('mouseleave', this.handleMouseLeave)
        this.target.removeEventListener('blur', this.handleBlur)
        this.target.removeEventListener('click', this.handleClick)
        this.target.removeEventListener('keydown', this.handleKeyDown)
    }

    private handleMouseEnter = () => {
        this.show()
    }

    private handleMouseLeave = () => {
        this.hide()
    }

    private handleFocus = () => {
        this.show()
    }

    private handleBlur = () => {
        this.hide()
    }

    private handleClick = () => {
        if (this._open) {
            this.hide()
        } else {
            this.show()
        }
    }

    private handleKeyDown = (event:KeyboardEvent) => {
        // Close tooltip on Escape
        if (event.key === 'Escape' && this._open) {
            this.hide()
        }
    }

    private showTooltip () {
        if (!this.popup || this._disabled) return

        // Emit show event
        const showEvent = new CustomEvent('tool-tip-show', {
            bubbles: true,
            cancelable: true,
        })
        if (!this.dispatchEvent(showEvent)) return

        this.popup.classList.add('visible')
        this.popup.setAttribute('aria-hidden', 'false')

        // Position the popup
        this.positionPopup()

        // Emit after-show event
        this.dispatchEvent(new CustomEvent('tool-tip-after-show', {
            bubbles: true
        }))
    }

    private hideTooltip () {
        if (!this.popup) return

        // Emit hide event
        const hideEvent = new CustomEvent('tool-tip-hide', {
            bubbles: true,
            cancelable: true,
        })
        if (!this.dispatchEvent(hideEvent)) return

        this.popup.classList.remove('visible')
        this.popup.setAttribute('aria-hidden', 'true')

        // Emit after-hide event
        this.dispatchEvent(new CustomEvent('tool-tip-after-hide', {
            bubbles: true
        }))
    }

    private positionPopup () {
        if (!this.popup || !this.target) return

        const targetRect = this.target.getBoundingClientRect()
        const popupRect = this.popup.getBoundingClientRect()
        const arrowSize = 8

        let top = 0
        let left = 0
        let arrowTop = ''
        let arrowLeft = ''
        let arrowTransform = ''

        const distance = this.distance
        const skidding = this.skidding
        const placement = this.getOptimalPlacement(targetRect, popupRect)

        // Set data attribute for CSS styling
        this.popup.dataset.placement = placement

        switch (placement) {
            case 'top':
                top = targetRect.top - popupRect.height - distance - arrowSize
                left = targetRect.left + (targetRect.width / 2) -
                    (popupRect.width / 2) + skidding
                arrowTop = '100%'
                arrowLeft = '50%'
                arrowTransform = 'translateX(-50%)'
                break
            case 'top-start':
                top = targetRect.top - popupRect.height - distance - arrowSize
                left = targetRect.left + skidding
                arrowTop = '100%'
                arrowLeft = `${Math.min(24, popupRect.width / 2)}px`
                arrowTransform = 'translateX(-50%)'
                break
            case 'top-end':
                top = targetRect.top - popupRect.height - distance - arrowSize
                left = targetRect.right - popupRect.width + skidding
                arrowTop = '100%'
                arrowLeft = `calc(100% - ${Math.min(24, popupRect.width / 2)}px)`
                arrowTransform = 'translateX(-50%)'
                break
            case 'bottom':
                top = targetRect.bottom + distance + arrowSize
                left = targetRect.left + (targetRect.width / 2) -
                    (popupRect.width / 2) + skidding
                arrowTop = '0'
                arrowLeft = '50%'
                arrowTransform = 'translateX(-50%) translateY(-100%)'
                break
            case 'bottom-start':
                top = targetRect.bottom + distance + arrowSize
                left = targetRect.left + skidding
                arrowTop = '0'
                arrowLeft = `${Math.min(24, popupRect.width / 2)}px`
                arrowTransform = 'translateX(-50%) translateY(-100%)'
                break
            case 'bottom-end':
                top = targetRect.bottom + distance + arrowSize
                left = targetRect.right - popupRect.width + skidding
                arrowTop = '0'
                arrowLeft = `calc(100% - ${Math.min(24, popupRect.width / 2)}px)`
                arrowTransform = 'translateX(-50%) translateY(-100%)'
                break
            case 'left':
                top = targetRect.top + (targetRect.height / 2) -
                    (popupRect.height / 2) + skidding
                left = targetRect.left - popupRect.width - distance - arrowSize
                arrowTop = '50%'
                arrowLeft = '100%'
                arrowTransform = 'translateY(-50%)'
                break
            case 'left-start':
                top = targetRect.top + skidding
                left = targetRect.left - popupRect.width - distance - arrowSize
                arrowTop = `${Math.min(16, popupRect.height / 2)}px`
                arrowLeft = '100%'
                arrowTransform = 'translateY(-50%)'
                break
            case 'left-end':
                top = targetRect.bottom - popupRect.height + skidding
                left = targetRect.left - popupRect.width - distance - arrowSize
                arrowTop = `calc(100% - ${Math.min(16, popupRect.height / 2)}px)`
                arrowLeft = '100%'
                arrowTransform = 'translateY(-50%)'
                break
            case 'right':
                top = targetRect.top + (targetRect.height / 2) -
                    (popupRect.height / 2) + skidding
                left = targetRect.right + distance + arrowSize
                arrowTop = '50%'
                arrowLeft = '0'
                arrowTransform = 'translateY(-50%) translateX(-100%)'
                break
            case 'right-start':
                top = targetRect.top + skidding
                left = targetRect.right + distance + arrowSize
                arrowTop = `${Math.min(16, popupRect.height / 2)}px`
                arrowLeft = '0'
                arrowTransform = 'translateY(-50%) translateX(-100%)'
                break
            case 'right-end':
                top = targetRect.bottom - popupRect.height + skidding
                left = targetRect.right + distance + arrowSize
                arrowTop = `calc(100% - ${Math.min(16, popupRect.height / 2)}px)`
                arrowLeft = '0'
                arrowTransform = 'translateY(-50%) translateX(-100%)'
                break
        }

        // Adjust for scroll position
        if (this.hoist) {
            top += window.scrollY
            left += window.scrollX
        }

        // Apply position
        this.popup.style.top = `${top}px`
        this.popup.style.left = `${left}px`

        // Position the arrow
        if (this.arrow) {
            this.arrow.style.top = arrowTop
            this.arrow.style.left = arrowLeft
            this.arrow.style.transform = arrowTransform
        }
    }

    private getOptimalPlacement (
        targetRect:DOMRect,
        popupRect:DOMRect
    ):Placement {
        const placement = this.placement
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        const distance = this.distance
        const arrowSize = 8

        // Check if the preferred placement fits
        const fits = {
            top: targetRect.top - popupRect.height - distance - arrowSize > 0,
            bottom: (targetRect.bottom + popupRect.height + distance +
                arrowSize < viewportHeight),
            left: targetRect.left - popupRect.width - distance - arrowSize > 0,
            right: (targetRect.right + popupRect.width + distance +
                arrowSize < viewportWidth),
        }

        // Get the base direction from the placement
        const baseDirection = placement.split('-')[0] as
            | 'top'
            | 'bottom'
            | 'left'
            | 'right'

        // If preferred placement fits, use it
        if (fits[baseDirection]) {
            return placement
        }

        // Find the best alternative
        const opposites:Record<string, string> = {
            top: 'bottom',
            bottom: 'top',
            left: 'right',
            right: 'left',
        }

        const opposite = opposites[baseDirection] as
            'top' | 'bottom' | 'left' | 'right'
        if (fits[opposite]) {
            // Return the opposite with the same alignment
            const alignment = (placement.includes('-') ?
                placement.split('-')[1] :
                '')
            return (alignment ?
                `${opposite}-${alignment}` :
                opposite) as Placement
        }

        // Fall back to a direction that fits
        for (const dir of ['top', 'bottom', 'left', 'right'] as const) {
            if (fits[dir]) {
                return dir
            }
        }

        // If nothing fits, return original placement
        return placement
    }

    /**
     * Programmatically show the tooltip
     */
    show () {
        if (this._disabled || this._open) return

        const delay = this.delay
        if (delay > 0) {
            if (this._showTimeout) return
            this._showTimeout = window.setTimeout(() => {
                this.open = true
                this._showTimeout = null
            }, delay)
        } else {
            this.open = true
        }
    }

    /**
     * Programmatically hide the tooltip
     */
    hide () {
        if (this._showTimeout) {
            window.clearTimeout(this._showTimeout)
            this._showTimeout = null
        }
        this.open = false
    }
}

define(ToolTip.TAG, ToolTip)
