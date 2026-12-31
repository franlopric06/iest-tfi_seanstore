// Un bloque del panel con su ícono de color, título, ayuda opcional y una raya
// del mismo color arriba. Ordena las pantallas sin usar tarjetas.
const COLORES = {
  magenta: { icono: 'bg-magenta/15 text-magenta', raya: 'border-magenta' },
  violeta: { icono: 'bg-violeta/10 text-violeta', raya: 'border-violeta' },
  exito: { icono: 'bg-exito/15 text-exito', raya: 'border-exito' },
  amarillo: { icono: 'bg-amarillo/25 text-violeta', raya: 'border-amarillo' },
}

const SeccionFormulario = ({ id, titulo, ayuda, Icono, color = 'magenta', nivel = 2, children }) => {
  const Titulo = `h${nivel}`
  const { icono, raya } = COLORES[color]
  return (
    <section aria-labelledby={id} className={`grid content-start gap-3 border-t-4 pt-3 ${raya}`}>
      <div className="grid gap-1">
        <Titulo id={id} className="flex items-center gap-2 font-titulos text-lg text-violeta">
          <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-marca ${icono}`}>
            <Icono size={18} />
          </span>
          {titulo}
        </Titulo>
        {ayuda && <p className="text-sm text-grafito">{ayuda}</p>}
      </div>
      {children}
    </section>
  )
}

export default SeccionFormulario
