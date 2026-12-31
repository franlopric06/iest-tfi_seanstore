import { useState } from 'react'
import ElegirFotos from './ElegirFotos.jsx'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'
import { subirPendientes } from '../../utils/fotosPendientes.js'
import textos from '../../data/textos.js'

const etiquetas = textos.panel.fotos

// En la pantalla de un producto que ya existe: elegir varias fotos y subirlas
// juntas con un botón, viendo el avance («Subiendo 2 de 4…»). Las que fallan
// quedan en la lista para volver a probar.
const SubirVariasFotos = ({ nombreProducto, sinFotos, subir, alTerminar }) => {
  const [fotos, setFotos] = useState([])
  const [avance, setAvance] = useState(0)
  const [aviso, setAviso] = useState(null)

  const subirTodas = async () => {
    setAviso(null)
    const fallidas = await subirPendientes(fotos, subir, nombreProducto, setAvance)
    setAvance(0)
    const subidas = fotos.length - fallidas.length
    setFotos(fallidas)
    setAviso(
      fallidas.length > 0
        ? {
            tipo: 'alert',
            texto: etiquetas.noSubieron
              .replace('{nombres}', fallidas.map((foto) => foto.archivo.name).join(', '))
              .replace('{motivo}', fallidas.find((foto) => foto.error)?.error ?? '')
              .trim(),
          }
        : { tipo: 'status', texto: subidas === 1 ? etiquetas.subida : etiquetas.subidas.replace('{cantidad}', subidas) }
    )
    if (subidas > 0) alTerminar?.()
  }

  return (
    <div className="grid gap-3">
      <ElegirFotos fotos={fotos} alCambiar={setFotos} primeraEsPrincipal={sinFotos} />
      {aviso && <p role={aviso.tipo} className={`text-sm font-bold ${aviso.tipo === 'alert' ? 'text-error' : 'text-exito'}`}>{aviso.texto}</p>}
      {fotos.length > 0 && (
        <button type="button" disabled={avance > 0} onClick={subirTodas} className={`${BOTON_PRIMARIO} justify-self-start`}>
          {avance > 0
            ? etiquetas.subiendoDe.replace('{numero}', avance).replace('{total}', fotos.length)
            : fotos.length === 1
              ? etiquetas.subirUna
              : etiquetas.subirVarias.replace('{cantidad}', fotos.length)}
        </button>
      )}
    </div>
  )
}

export default SubirVariasFotos
