/**
 * [INPUT]: index.html 中按编号匹配的海报与两个渠道目录。
 * [OUTPUT]: 同步更新预览、原图和下载地址，按姓名过滤并浏览匹配项。
 * [POS]: 无构建步骤的页面交互。浏览器直接读取静态文件。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
const get = id => document.getElementById(id)
const cards = Array.from(document.querySelectorAll('article'))
const viewer = get('viewer')
const query = get('query')
let current
let edition

function selectEdition() {
  const channel = document.querySelector('input[name="version"]:checked').value
  const podcast = channel === 'xiaoyuzhou'
  edition = podcast ? '小宇宙版' : '官网版'
  get('channel').textContent = podcast ? '扫码前往小宇宙订阅节目' : '扫码前往 Next Token 官网'
  get('pack').href = 'packs/NextToken-2026-' + channel + '.zip?v=' + cards.length
  for (const card of cards) {
    const id = card.id.slice(1)
    const name = card.querySelector('h2').textContent
    const file = channel + '/' + id + '-' + name + '.png'
    const download = card.querySelector('[download]')
    card.querySelector('.preview').href = file
    card.querySelector('img').src = 'thumb/' + channel + '-' + id + '.webp'
    download.href = file
    download.download = 'NextToken-' + name + '-' + edition + '.png'
    download.setAttribute('aria-label', '下载' + name + edition)
  }
}

function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\s._-]/g, '')
}

function filter() {
  const key = normalize(query.value)
  let visible = 0
  for (const card of cards) {
    const name = card.querySelector('h2').textContent
    card.hidden = ![name, card.id.slice(1), card.dataset.alias].some(s => normalize(s).includes(key))
    if (!card.hidden) visible++
  }
  get('count').textContent = visible + ' 款 · 高清 PNG'
  get('empty').hidden = visible !== 0
}

function preview(card) {
  current = card
  const download = card.querySelector('[download]')
  get('current').textContent = card.querySelector('h2').textContent
  get('full').href = get('save').href = download.href
  get('save').download = download.download
  get('save').querySelector('span').textContent = '下载' + edition
  get('large').alt = get('current').textContent + ' · ' + edition
  get('large').src = card.querySelector('img').src
  const single = cards.filter(c => !c.hidden).length === 1
  get('previous').disabled = get('next').disabled = single
  if (!viewer.open) viewer.showModal()
}

function move(step) {
  const choices = cards.filter(card => !card.hidden)
  preview(choices[(choices.indexOf(current) + step + choices.length) % choices.length])
}

for (const input of document.querySelectorAll('input[name="version"]')) input.onchange = selectEdition
query.oninput = filter
get('reset').onclick = () => { query.value = ''; filter(); query.focus() }
for (const card of cards) {
  card.querySelector('.preview').onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    preview(card)
  }
}
get('previous').onclick = () => move(-1)
get('next').onclick = () => move(1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowRight') move(1)
  if (event.key === 'ArrowLeft') move(-1)
}
for (const button of document.querySelectorAll('[data-support]')) {
  button.onclick = () => {
    const follow = button.dataset.support === 'follow'
    const qr = get('support').querySelector('img')
    const label = follow ? '公众号 · 向阳乔木推荐看' : '打赏支持'
    qr.src = follow ? 'media/qiaomu_wechat_public_account_qr.jpg' : 'media/qiaomu_reward_qr.png'
    qr.alt = label + '二维码'
    get('support-title').textContent = label
    get('support').showModal()
  }
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.dismiss').onclick = () => dialog.close()
  dialog.onclick = e => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close()
  }
}
window.addEventListener('pageshow', () => {selectEdition(); filter()})
