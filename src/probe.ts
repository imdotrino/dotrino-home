/* ¿Puede este aparato con el pueblo? Se pregunta en el lienzo donde se va a pintar, con las mismas
   opciones que usa el pueblo: así se abre un solo contexto y no dos. */
export function probe (canvas: HTMLCanvasElement): '' | 'no3d' | 'weak' {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' }) as WebGL2RenderingContext | null
  if (!gl || gl.isContextLost()) return 'no3d'
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '')
  // Sin tarjeta gráfica todo lo pinta el procesador.
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name) ? 'weak' : ''
}
