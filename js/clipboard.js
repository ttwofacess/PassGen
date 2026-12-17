let copyTimeoutId = null

export async function copyPassword($copy, $password) {
  const value = $copy.dataset.value

  try {
    // La Clipboard API es asíncrona y solo funciona en contextos seguros (HTTPS o localhost)
    await navigator.clipboard.writeText(value)
  } catch {
    // Plan B: seleccionar el texto y usar el antiguo execCommand
    const selection = window.getSelection()
    selection.selectAllChildren($password)
    const copied = document.execCommand('copy')
    if (!copied) {
      showCopyFeedback($copy, 'Selecciónala y copia', false)
      return
    }
  }

  showCopyFeedback($copy, '¡Copiada! ✓', true)
}

function showCopyFeedback($copy, text, success) {
  $copy.textContent = text
  $copy.classList.toggle('is-copied', success)
  clearTimeout(copyTimeoutId)
  copyTimeoutId = setTimeout(() => {
    $copy.textContent = 'Copiar'
    $copy.classList.remove('is-copied')
  }, 1600)
}
