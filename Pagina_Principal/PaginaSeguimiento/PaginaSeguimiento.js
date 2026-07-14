document.addEventListener("DOMContentLoaded", function() {
    const STORAGE_KEY = "reportesInstitucionales";
    const gridContainer = document.getElementById("reportesGrid");
    const searchInput = document.getElementById("ticketSearchInput");
    const filterButtons = document.querySelectorAll(".btn-filter");
    const noResultsMessage = document.getElementById("noResultsMessage");
    const clearAllBtn = document.getElementById("clearAllBtn");

    let listaReportes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    let filtroEstadoActual = "all";

    function normalizeStatus(status) {
        if (status === "En proceso") return "En Proceso";
        return status || "Pendiente";
    }

    function escapeHtml(value) {
        return String(value || "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }

    function getTicket(reporte) {
        return reporte.ticket || reporte.folio || "Sin folio";
    }

    function getUbicacion(reporte) {
        if (reporte.ubicacionResumen || reporte.ubicacion) {
            return reporte.ubicacionResumen || reporte.ubicacion;
        }

        const detalles = reporte.detallesAdicionales || {};
        if (reporte.tipo === "infraestructura") {
            return [detalles.ubicacion, detalles.piso].filter(Boolean).join(", ");
        }

        if (reporte.tipo === "servicios") {
            return detalles.nombreServicio || detalles.url;
        }

        if (reporte.tipo === "seguridad") {
            return detalles.ubicacion;
        }

        return detalles.ubicacion || detalles.categoria || "Sin ubicacion especificada";
    }

    function getProgress(status) {
        const normalized = normalizeStatus(status);
        if (normalized === "En Proceso") return "55%";
        if (normalized === "Resuelto") return "100%";
        if (normalized === "Rechazado") return "100%";
        return "18%";
    }

    function getBadgeClass(status) {
        const normalized = normalizeStatus(status);
        if (normalized === "En Proceso") return "en-proceso";
        if (normalized === "Resuelto") return "resuelto";
        if (normalized === "Rechazado") return "rechazado";
        return "pendiente";
    }

    function filtrarYRenderizar() {
        const textoBusqueda = searchInput.value.toLowerCase().trim();
        let reportesFiltrados = listaReportes;

        if (filtroEstadoActual !== "all") {
            reportesFiltrados = reportesFiltrados.filter(reporte => normalizeStatus(reporte.estado || reporte.estatus) === filtroEstadoActual);
        }

        if (textoBusqueda !== "") {
            reportesFiltrados = reportesFiltrados.filter(reporte => {
                const ticket = getTicket(reporte).toLowerCase();
                const asunto = String(reporte.asunto || reporte.titulo || "").toLowerCase();
                return ticket.includes(textoBusqueda) || asunto.includes(textoBusqueda);
            });
        }

        if (reportesFiltrados.length === 0) {
            gridContainer.innerHTML = "";
            noResultsMessage.style.display = "block";
            return;
        }

        noResultsMessage.style.display = "none";
        gridContainer.innerHTML = "";

        reportesFiltrados.forEach(reporte => {
            const ticket = getTicket(reporte);
            const estado = normalizeStatus(reporte.estado || reporte.estatus);
            const progresoPorcentaje = getProgress(estado);
            const badgeClass = getBadgeClass(estado);
            const asunto = reporte.asunto || reporte.titulo || "Reporte sin asunto";
            const descripcion = reporte.descripcion || reporte.resumen || "Sin descripcion detallada.";
            const ubicacion = getUbicacion(reporte);
            const fecha = reporte.fecha || reporte.timestamp || "Sin fecha";
            const comentario = reporte.comentario || "La mesa directiva aun no ha agregado retroalimentacion.";

            const evidenciaHtml = reporte.imagen ? `
                <div class="evidencia-preview-container" style="margin-top: 10px; border-top: 1px dashed #e2e8f0; padding-top: 8px;">
                    <small style="color: #64748b;"><strong>Evidencia adjunta:</strong></small>
                    <div class="preview-thumbnail" style="margin-top: 5px; max-height: 120px; overflow: hidden; border-radius: 6px; border: 1px solid #e2e8f0;">
                        <img src="${reporte.imagen}" alt="Evidencia del reporte ${escapeHtml(ticket)}" style="width: 100%; height: auto; display: block;">
                    </div>
                </div>
            ` : "";

            const cardHTML = `
                <div class="reporte-card">
                    <div class="card-top">
                        <span class="ticket-tag">${escapeHtml(ticket)}</span>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span class="status-badge ${badgeClass}">${escapeHtml(estado)}</span>
                            <button class="btn-delete-card" data-ticket="${escapeHtml(ticket)}" title="Eliminar reporte">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <h3>${escapeHtml(asunto)}</h3>

                    <div style="background: #e2e8f0; border-radius: 50px; height: 6px; margin: 10px 0 15px 0; overflow:hidden;">
                        <div style="background: #6366f1; height: 100%; width: ${progresoPorcentaje}; transition: width 0.3s ease;"></div>
                    </div>

                    <p class="reporte-meta"><strong><i class="far fa-calendar"></i> Fecha:</strong> ${escapeHtml(fecha)}</p>
                    <p class="reporte-meta"><strong><i class="fas fa-map-marker-alt"></i> Ubicacion:</strong> ${escapeHtml(ubicacion)}</p>
                    <p class="reporte-desc">${escapeHtml(descripcion)}</p>
                    <p class="reporte-meta"><strong><i class="fas fa-comment-dots"></i> Respuesta:</strong> ${escapeHtml(comentario)}</p>
                    ${evidenciaHtml}
                </div>
            `;

            gridContainer.insertAdjacentHTML("beforeend", cardHTML);
        });

        asignarEventosEliminar();
    }

    function asignarEventosEliminar() {
        document.querySelectorAll(".btn-delete-card").forEach(btn => {
            btn.addEventListener("click", function() {
                const ticketAEliminar = this.getAttribute("data-ticket");

                if (confirm(`Estas seguro de que deseas eliminar el reporte ${ticketAEliminar}?`)) {
                    listaReportes = listaReportes.filter(reporte => getTicket(reporte) !== ticketAEliminar);
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(listaReportes));
                    filtrarYRenderizar();
                }
            });
        });
    }

    searchInput.addEventListener("input", filtrarYRenderizar);

    filterButtons.forEach(btn => {
        btn.addEventListener("click", function() {
            const activeButton = document.querySelector(".btn-filter.active");
            if (activeButton) activeButton.classList.remove("active");
            this.classList.add("active");
            filtroEstadoActual = this.getAttribute("data-filter");
            filtrarYRenderizar();
        });
    });

    clearAllBtn.addEventListener("click", function() {
        if (confirm("Seguro que quieres borrar todos los reportes? Esta accion no se puede deshacer.")) {
            listaReportes = [];
            localStorage.removeItem(STORAGE_KEY);
            filtrarYRenderizar();
        }
    });

    filtrarYRenderizar();
});
