const byId = id => document.getElementById(id)
const seek = byId('seek')
const editor = byId('editor')
const notes = byId('notes')
const statusLine = byId('status')
const play = byId('play')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const initialHint = statusLine.textContent
let running = !reduced.matches

function stamp() {
  return new Date(seek.valueAsNumber * 1000).toISOString().slice(11, 19)
}

function display() {
  byId('clock').textContent = stamp().slice(3)
  seek.setAttribute('aria-valuetext', stamp())
  document.querySelector('.demo').classList.toggle('paused', !running)
  play.textContent = running ? 'Ⅱ' : '▶'
  play.setAttribute('aria-label', running ? '一時停止' : '再生')
}

function renderMemo() {
  notes.replaceChildren()
  editor.value.split('\n').forEach((line, index) => {
    if (index) notes.append('\n')
    const match = /^00:([0-5]\d):([0-5]\d)(?= |$)/.exec(line)
    if (match) {
      const seconds = 60 * Number(match[1]) + Number(match[2])
      if (seconds <= Number(seek.max)) {
        const button = document.createElement('button')
        button.textContent = match[0]
        button.onclick = () => {
          seek.value = seconds
          display()
        }
        notes.append(button)
        line = line.slice(8)
      }
    }
    notes.append(line)
  })
}

function editing(active) {
  notes.hidden = active
  editor.hidden = !active
  byId('edit').textContent = active ? '閲覧' : '編集'
  if (active) editor.focus()
  else renderMemo()
}

play.onclick = () => {
  running = !running
  display()
}
seek.oninput = display
setInterval(() => {
  if (!running || document.hidden) return
  seek.value = (seek.valueAsNumber + 1) % (Number(seek.max) + 1)
  display()
}, 1000)

byId('edit').onclick = () => editing(editor.hidden)
byId('add').onclick = () => {
  if (editor.value && !editor.value.endsWith('\n')) editor.value += '\n'
  editor.value += stamp() + ' '
  editing(true)
  editor.setSelectionRange(editor.value.length, editor.value.length)
  editor.scrollTop = editor.scrollHeight
  statusLine.textContent = '時刻の後にメモを書いて「閲覧」を押してください。'
}
editor.oninput = () => { statusLine.textContent = initialHint }
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(editor.value)
    statusLine.textContent = 'デモのメモをコピーしました。'
  } catch {
    editing(true)
    editor.select()
    statusLine.textContent = '選択したメモを手動でコピーしてください。'
  }
}
byId('reset').onclick = () => {
  seek.value = seek.defaultValue
  editor.value = editor.defaultValue
  statusLine.textContent = initialHint
  running = !reduced.matches
  editing(false)
  display()
}
editing(false)
display()
