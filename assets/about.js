(() => {
  const { name, story } = /*AUTHOR*/
  const slot = document.createElement('div')
  slot.className = 'library-author'
  const header = document.querySelector('.libnav .libinner')
  if (header) {
    header.insertBefore(slot, header.querySelector('details'))
  } else {
    // A single downloaded HTML has no links to other local files.
    const bar = document.createElement('div')
    bar.className = 'author-standalone'
    const label = document.createElement('a')
    label.textContent = '运营之旅 · 电商腿毛哥 ↗'
    label.href = 'https://github.com/dstmg'
    label.target = '_blank'
    label.rel = 'noopener'
    bar.append(label, slot)
    document.currentScript.before(bar)
  }
  YzAuthor.mount(slot, {name, story, wish:'祝每一位做电商的朋友都能爆单！'})
  const root = slot.firstElementChild.shadowRoot
  const button = root.querySelector('[part="trigger"]')
  button.title = '关于作者'
  button.setAttribute('aria-label', '关于作者')
  root.querySelector('dialog.letter').setAttribute('aria-label', '关于作者')
  for (const label of [button, root.querySelector('.head .label')]) {
    for (const node of label.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) node.nodeValue = node.nodeValue.replace('联系作者','关于作者')
    }
  }
})()
