(() => {
  if (customElements.get('ocn-collections-tabs')) return

  // The script runs in <head>: the element can be upgraded before its children are parsed,
  // so tabs are looked up when an event arrives, not when the element is connected.
  class CollectionsTabs extends HTMLElement {
    connectedCallback() {
      this.abort?.abort()
      this.abort = new AbortController()
      const {signal} = this.abort

      this.addEventListener('click', event => {
        const tab = event.target.closest('[role="tab"]')
        if (tab && this.tabs().includes(tab)) this.show(tab)
      }, {signal})

      this.addEventListener('keydown', event => {
        const tabs = this.tabs()
        const index = tabs.indexOf(event.target.closest('[role="tab"]'))
        if (index < 0) return
        const rtl = getComputedStyle(this).direction === 'rtl'
        const moves = {
          ArrowRight: index + (rtl ? -1 : 1),
          ArrowLeft: index + (rtl ? 1 : -1),
          Home: 0,
          End: tabs.length - 1
        }
        if (!Object.hasOwn(moves, event.key) || event.altKey || event.ctrlKey || event.metaKey) return
        const next = moves[event.key]
        event.preventDefault()
        this.show(tabs[(next + tabs.length) % tabs.length], true)
      }, {signal})
    }

    disconnectedCallback() {
      this.abort?.abort()
    }

    tabs() {
      return [...this.querySelectorAll(':scope > [role="tablist"] > [role="tab"]')]
    }

    show(tab, keyboard = false) {
      // Touch, assistive clicks and keyboard activation should all end on the active tab.
      tab.focus({preventScroll: true})
      for (const item of this.tabs()) {
        const selected = item === tab
        item.setAttribute('aria-selected', String(selected))
        item.tabIndex = selected ? 0 : -1
        const panel = this.querySelector(':scope > [role="tabpanel"]#' + CSS.escape(item.getAttribute('aria-controls')))
        if (panel) panel.hidden = !selected
      }
      // Do not centre the whole page when switching between wrapped rows.
      if (keyboard) tab.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'})
    }
  }

  customElements.define('ocn-collections-tabs', CollectionsTabs)
})()
