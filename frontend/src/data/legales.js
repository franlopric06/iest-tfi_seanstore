// Páginas legales (RF32). Es un texto base: antes de usar la tienda con ventas
// reales conviene que lo revise un profesional y completar los datos del
// titular en data/negocio.js.

const legales = {
  terminos: {
    titulo: 'Términos y condiciones',
    seo: "Términos y condiciones de compra en Sean's Store.",
    secciones: [
      {
        titulo: 'Quiénes somos',
        parrafos: [
          "Sean's Store es un taller de sublimación y productos personalizados de Tinogasta, Catamarca. Al comprar en esta página aceptás estas condiciones.",
        ],
      },
      {
        titulo: 'Productos personalizados',
        parrafos: [
          'Cada producto se estampa con el diseño que subís o con el que armamos con vos. Los colores en pantalla pueden variar un poco respecto del producto terminado.',
          'Sos responsable de tener el derecho a usar las imágenes que subís (fotos propias, logos de tu equipo o empresa). No estampamos imágenes ofensivas ni que infrinjan derechos de terceros.',
        ],
      },
      {
        titulo: 'Precios y pagos',
        parrafos: [
          'Los precios están en pesos argentinos e incluyen impuestos. El total se calcula al confirmar el pedido con los precios vigentes en ese momento.',
          'Podés pagar con Mercado Pago dentro de la página o, si retirás en el local, al momento de retirar. Los datos de tu tarjeta los procesa Mercado Pago: nosotros nunca los vemos ni los guardamos.',
        ],
      },
      {
        titulo: 'Entrega',
        parrafos: [
          'Podés retirar tu pedido en el local de Tinogasta sin costo o pedir envío a domicilio. El costo del envío se coordina por WhatsApp antes de despacharlo.',
          'Los tiempos de producción dependen del producto y la cantidad. Te avisamos por email cuando tu pedido está en producción, listo o enviado.',
        ],
      },
      {
        titulo: 'Arrepentimiento y defensa del consumidor',
        parrafos: [
          'En las compras online tenés derecho a arrepentirte dentro de los 10 días corridos desde que recibiste el producto (Ley 24.240 de Defensa del Consumidor). Podés pedirlo con el Botón de arrepentimiento que está en el pie de todas las páginas.',
          'El Código Civil y Comercial exceptúa de este derecho a los productos confeccionados según las especificaciones del consumidor o claramente personalizados. Igual revisamos cada pedido y te respondemos por email.',
        ],
      },
    ],
  },
  privacidad: {
    titulo: 'Política de privacidad',
    seo: "Cómo cuida Sean's Store tus datos personales.",
    secciones: [
      {
        titulo: 'Qué datos pedimos',
        parrafos: [
          'Para preparar y entregar tu pedido te pedimos nombre, email, teléfono y, si elegís envío, la dirección. También guardamos las imágenes de diseño que subís.',
        ],
      },
      {
        titulo: 'Para qué los usamos',
        parrafos: [
          'Solo para producir y entregar tu pedido, avisarte cómo va y responder tus consultas. No los vendemos ni los compartimos, salvo con Mercado Pago para procesar el pago y con el servicio de emails que usamos para avisarte.',
        ],
      },
      {
        titulo: 'Tus derechos',
        parrafos: [
          'Podés pedir ver, corregir o borrar tus datos escribiéndonos por WhatsApp o por email (Ley 25.326 de Protección de los Datos Personales). La Agencia de Acceso a la Información Pública es el órgano de control de esta ley.',
        ],
      },
      {
        titulo: 'Cookies y datos del navegador',
        parrafos: [
          'La página guarda tu carrito en tu propio navegador para que no lo pierdas si cerrás la pestaña. No usamos cookies de publicidad.',
        ],
      },
    ],
  },
  cambios: {
    titulo: 'Cambios y devoluciones',
    seo: "Política de cambios y devoluciones de Sean's Store.",
    secciones: [
      {
        titulo: 'Productos personalizados',
        parrafos: [
          'Los productos hechos con tu diseño o según tus indicaciones son únicos, por eso no tienen cambio por gusto, talle o color elegido. Antes de estampar revisá bien el talle, el color y la imagen.',
        ],
      },
      {
        titulo: 'Fallas de fabricación',
        parrafos: [
          'Si tu producto llegó con una falla de fabricación o de estampado, escribinos por WhatsApp dentro de los 10 días de recibirlo, con una foto y el código del pedido. Lo revisamos y te lo rehacemos o te devolvemos el dinero.',
        ],
      },
      {
        titulo: 'Arrepentimiento de la compra',
        parrafos: [
          'Para pedir la cancelación de una compra online usá el Botón de arrepentimiento del pie de página. Te damos un código de trámite y te respondemos por email.',
        ],
      },
    ],
  },
}

export default legales
