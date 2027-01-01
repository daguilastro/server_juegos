import '@fontsource/vt323/latin-400.css'
import './style.css'
import './scene.js'

const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const form = $('form')
const storage = sessionStorage
let register = false

async function request(url, options) {
  const response = await fetch(url, {cache: 'no-store', redirect: 'error', ...options})
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

async function registry() {
  return (await request('/config.json')).registry
}

function endpoint({ ip, port }) {
  return `http://${ip}:${port}`
}

async function identity(path, options) {
  const saved = storage.getItem('identity')
  const address = saved ?? endpoint(await request(`${await registry()}/services/identity`))
  try {
    const result = await request(address + path, options)
    storage.setItem('identity', address)
    return result
  } catch (error) {
    // Una respuesta de Identity también confirma la dirección si fallaron las credenciales.
    if (['400','401','409'].includes(error.message)) storage.setItem('identity', address)
    throw error
  }
}

function account(name) {
  $('nav').hidden = !!name
  $('#account').hidden = !name
  $('#account span').textContent = name || ''
  if (!name) storage.removeItem('token')
}

function showAuth(signup) {
  register = signup
  $('#heading').textContent = $('#submit').textContent = signup ? 'Crear cuenta' : 'Iniciar sesión'
  $('#switch').textContent = signup ? 'Ya tengo una cuenta' : 'Crear una cuenta'
  $('[role=alert]').textContent = ''
  form.password.autocomplete = signup ? 'new-password' : 'current-password'
  form.password.value = ''
  dialog.showModal()
  form.username.focus()
}

$('#login').onclick = () => showAuth(false)
$('#signup').onclick = () => showAuth(true)
$('#switch').onclick = () => showAuth(!register)
$('#close').onclick = () => dialog.close()
dialog.onclose = () => form.reset()
$('#logout').onclick = () => account(null)
form.onsubmit = async event => {
  event.preventDefault()
  const credentials = Object.fromEntries(new FormData(form))
  const options = { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(credentials) }
  $('#submit').disabled = $('#switch').disabled = true
  $('[role=alert]').textContent = ''
  try {
    if (register) await identity('/register', options)
    const {token} = await identity('/login', options)
    storage.setItem('token', token)
    account(credentials.username)
    dialog.close()
  } catch (error) {
    $('[role=alert]').textContent = ({
      400: 'Revisa el usuario y la contraseña.',
      401: 'Usuario o contraseña incorrectos.',
      409: 'Ese nombre de usuario ya existe.',
    })[error.message] || 'No se pudo conectar con Identity.'
  } finally {
    $('#submit').disabled = $('#switch').disabled = false
  }
}

const token = storage.getItem('token')
if (token) identity('/session', {headers:{Authorization:`Bearer ${token}`}})
  .then(result => account(result.username)).catch(() => account(null))

async function refresh() {
  const games = $('#games')
  $('#refresh').disabled = true
  try {
    const services = await request(`${await registry()}/services`)
    $('#network').classList.add('online')
    const links = services.filter(s => s.is_game === true).map(service => {
      const link = document.createElement('a')
      link.href = endpoint(service)
      link.textContent = service.name.replaceAll('_', ' ')
      return link
    })
    games.replaceChildren(...links)
    if (!links.length) games.textContent = 'Aún no hay juegos en la red.'
  } catch {
    $('#network').classList.remove('online')
    games.textContent = 'No se pudo consultar el catálogo.'
  } finally {
    $('#refresh').disabled = false
  }
}
$('#refresh').onclick = refresh
refresh()
