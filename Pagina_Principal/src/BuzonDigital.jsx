const pages = [
  {
    title: "Inicio",
    description: "Presentacion general del buzon digital participativo.",
    href: "../PaginaInicio/Pagina de inicio.html",
  },
  {
    title: "Crear reporte",
    description: "Formulario con folio, categorias, adjuntos y comprobante PDF.",
    href: "../PaginaReporte/PaginaReporte.html",
  },
  {
    title: "Seguimiento",
    description: "Consulta de reportes por folio, asunto y estado.",
    href: "../PaginaSeguimiento/PaginaSeguimiento.html",
  },
  {
    title: "Administracion",
    description: "Panel para revisar reportes, cambiar estados y responder.",
    href: "../Admin/PaginaAdmin.html",
  },
  {
    title: "Super admin",
    description: "Gestion de usuarios y creacion de administradores.",
    href: "../SuperAdmin/PaginaSuperAdmin.html",
  },
];

function BuzonDigital() {
  return (
    <main id="center">
      <section className="hero">
        <span className="counter">POSTTEE</span>
        <h1>Buzon Digital Participativo</h1>
        <p>
          Flujo minimo listo para exposicion: registro, folio, seguimiento y
          gestion administrativa usando almacenamiento local del navegador.
        </p>
      </section>

      <section id="next-steps" aria-label="Paginas principales">
        {pages.map((page) => (
          <div key={page.title}>
            <h2>{page.title}</h2>
            <p>{page.description}</p>
            <ul>
              <li>
                <a href={page.href}>
                  <span aria-hidden="true">-&gt;</span>
                  Abrir
                </a>
              </li>
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}

export default BuzonDigital;
