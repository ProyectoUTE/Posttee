// ===== VARIABLES GLOBALES =====
let currentStep = 1;
const totalSteps = 4;
const form = document.getElementById('reportForm');
const sections = document.querySelectorAll('.form-section');
const steps = document.querySelectorAll('.step');
let lastReportData = null; // Para guardar los datos del último reporte
let lastFileImage = null; // Para guardar la imagen adjunta en base64
let reportSubmitted = false;

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
    updateProgressIndicator();
});

function initializeForm() {
    showStep(1);
}

function setupEventListeners() {
    // Botones de navegación
    document.getElementById('nextBtn').addEventListener('click', nextStep);
    document.getElementById('prevBtn').addEventListener('click', previousStep);
    
    // Contador de caracteres
    document.getElementById('asunto').addEventListener('input', updateCounter);
    document.getElementById('description').addEventListener('input', updateCounter);
    
    // Carga de archivos
    setupFileUpload();
    
    // Envío de formulario
    form.addEventListener('submit', submitForm);
    
    // Botón crear nuevo reporte
    document.getElementById('newReportBtn')?.addEventListener('click', resetForm);
    
    // Botón descargar PDF
    document.getElementById('downloadPdfBtn')?.addEventListener('click', downloadPDF);
    
    // Validación en tiempo real
    setupRealtimeValidation();
    
    // Detectar cambio de tipo de problema
    setupTypeChangeListener();
    
    // Click en steps del sidebar
    steps.forEach((step, index) => {
        step.addEventListener('click', () => {
            const stepNum = index + 1;
            if (isStepValid(stepNum - 1)) {
                showStep(stepNum);
            }
        });
    });
}

// ===== NAVEGACIÓN ENTRE PASOS =====
function nextStep() {
    const currentStepIndex = currentStep - 1;
    
    // Validar el paso actual antes de avanzar
    if (!isStepValid(currentStepIndex)) {
        showValidationError(currentStep);
        return;
    }
    
    if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
        updateProgressIndicator();
    }
}

function previousStep() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
        updateProgressIndicator();
    }
}

function showStep(stepNumber) {
    // Ocultar todas las secciones
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar la sección actual
    const currentSection = document.getElementById(`section-${stepNumber}`);
    if (currentSection) {
        currentSection.classList.add('active');
    }
    
    currentStep = stepNumber;
    updateButtons();
    updateProgressIndicator();
}

function updateButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    // Mostrar/ocultar botón anterior
    if (currentStep === 1) {
        prevBtn.style.display = 'none';
    } else {
        prevBtn.style.display = 'flex';
    }
    
    // Mostrar/ocultar botón siguiente/enviar
    if (currentStep === totalSteps) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'flex';
    } else {
        nextBtn.style.display = 'flex';
        submitBtn.style.display = 'none';
    }
}

// ===== CAMBIO DINÁMICO DE TIPO DE REPORTE =====
function setupTypeChangeListener() {
    const typeRadios = document.querySelectorAll('input[name="tipoproblema"]');
    typeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const selectedType = e.target.value;
            updateDetailsSection(selectedType);
        });
    });
}

function updateDetailsSection(type) {
    // Ocultar todas las secciones de detalles
    const allDetailsContainers = document.querySelectorAll('.details-container');
    allDetailsContainers.forEach(container => {
        container.style.display = 'none';
        // Limpiar campos requeridos de contenedores ocultos
        container.querySelectorAll('input, select, textarea').forEach(field => {
            field.removeAttribute('required');
        });
    });
    
    // Mostrar la sección correspondiente
    const selectedContainer = document.getElementById(`details-${type}`);
    if (selectedContainer) {
        selectedContainer.style.display = 'block';
        // Marcar campos como requeridos en el contenedor visible
        selectedContainer.querySelectorAll('[data-required]').forEach(field => {
            if (field.dataset.required === type) {
                field.setAttribute('required', '');
            }
        });
        
        // Animación de entrada
        selectedContainer.style.animation = 'fadeIn 0.3s ease';
    }
}

function getSelectedType() {
    const selectedRadio = document.querySelector('input[name="tipoproblema"]:checked');
    return selectedRadio ? selectedRadio.value : null;
}

function isDetailsContainerValid(type) {
    const container = document.getElementById(`details-${type}`);
    if (!container) return false;
    
    const requiredFields = container.querySelectorAll('[data-required]');
    
    for (let field of requiredFields) {
        if (field.type === 'checkbox') {
            // Los checkboxes opcionales en detalles pueden estar vacíos
            continue;
        }
        if (field.value.trim() === '') {
            return false;
        }
    }
    
    return true;
}

// ===== VALIDACIÓN DE FORMULARIO =====
function isStepValid(stepIndex) {
    const stepNumber = stepIndex + 1;
    
    switch(stepNumber) {
        case 1:
            return document.querySelector('input[name="tipoproblema"]:checked') !== null;
        case 2:
            const asunto = document.getElementById('asunto').value.trim();
            const description = document.getElementById('description').value.trim();
            const prioridad = document.getElementById('prioridad').value;
            return asunto.length > 0 && description.length > 0 && prioridad.length > 0;
        case 3:
            const selectedType = getSelectedType();
            return selectedType && isDetailsContainerValid(selectedType);
        case 4:
            return document.getElementById('confirmacion').checked;
        default:
            return true;
    }
}

function showValidationError(stepNumber) {
    const errorMessages = {
        1: 'Por favor, selecciona un tipo de problema',
        2: 'Por favor, completa todos los campos de detalles',
        3: 'Por favor, completa todos los campos de ubicación',
        4: 'Por favor, confirma que la información es correcta'
    };
    
    showNotification(errorMessages[stepNumber], 'error');
}

function setupRealtimeValidation() {
    // Validar asunto
    document.getElementById('asunto').addEventListener('blur', function() {
        if (this.value.trim().length === 0) {
            this.classList.add('error');
        } else {
            this.classList.remove('error');
        }
    });
    
    // Validar descripción
    document.getElementById('description').addEventListener('blur', function() {
        if (this.value.trim().length === 0) {
            this.classList.add('error');
        } else {
            this.classList.remove('error');
        }
    });
}

// ===== CONTADOR DE CARACTERES =====
function updateCounter(event) {
    const input = event.target;
    const countSpan = document.getElementById(`${input.id}-count`);
    
    if (countSpan) {
        countSpan.textContent = input.value.length;
    }
}

// ===== CARGA DE ARCHIVOS =====
// ===== GESTIÓN DE ARCHIVOS MÚLTIPLES =====
let uploadedFiles = []; // Array para guardar múltiples archivos

function setupFileUpload() {
    const fileInput = document.getElementById('archivos');
    const fileUploadArea = document.querySelector('.file-upload-area');
    const fileList = document.getElementById('file-list');
    
    // Click en el área de carga
    fileUploadArea.addEventListener('click', () => fileInput.click());
    
    // Arrastrar y soltar
    fileUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileUploadArea.style.backgroundColor = 'rgba(79, 70, 229, 0.1)';
        fileUploadArea.style.borderColor = 'var(--primary)';
    });
    
    fileUploadArea.addEventListener('dragleave', () => {
        fileUploadArea.style.backgroundColor = '';
        fileUploadArea.style.borderColor = '';
    });
    
    fileUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        fileUploadArea.style.backgroundColor = '';
        fileUploadArea.style.borderColor = '';
        
        const files = e.dataTransfer.files;
        handleMultipleFiles(files);
    });
    
    // Seleccionar archivos
    fileInput.addEventListener('change', (e) => {
        handleMultipleFiles(e.target.files);
    });
    
    function handleMultipleFiles(files) {
        const maxSize = 10 * 1024 * 1024; // 10MB
        const allowedTypes = ['application/pdf', 'text/plain', 'image/jpeg', 'image/png', 
                            'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        
        let validFiles = [];
        let errorCount = 0;
        
        for (let file of files) {
            if (file.size > maxSize) {
                showNotification(`${file.name} excede 10MB`, 'error');
                errorCount++;
                continue;
            }
            
            if (!allowedTypes.includes(file.type)) {
                showNotification(`${file.name}: Tipo de archivo no permitido`, 'error');
                errorCount++;
                continue;
            }
            
            validFiles.push(file);
        }
        
        if (validFiles.length > 0) {
            uploadedFiles = uploadedFiles.concat(validFiles);
            updateFileList();
            showNotification(`${validFiles.length} archivo(s) agregado(s)`, 'success');
        }
        
        // Limpiar input para permitir seleccionar el mismo archivo nuevamente
        fileInput.value = '';
    }
    
    function updateFileList() {
        const fileItemsList = document.getElementById('file-items-list');
        
        if (uploadedFiles.length === 0) {
            fileList.style.display = 'none';
            return;
        }
        
        fileList.style.display = 'block';
        fileItemsList.innerHTML = '';
        
        uploadedFiles.forEach((file, index) => {
            const fileSize = (file.size / 1024).toFixed(2);
            const fileItem = document.createElement('li');
            fileItem.className = 'file-item';
            
            // Determinar icono según tipo de archivo
            let fileIcon = 'fa-file';
            if (file.type.startsWith('image/')) {
                fileIcon = 'fa-image';
            } else if (file.type === 'application/pdf') {
                fileIcon = 'fa-file-pdf';
            } else if (file.type === 'text/plain') {
                fileIcon = 'fa-file-alt';
            } else if (file.type.includes('word') || file.type.includes('document')) {
                fileIcon = 'fa-file-word';
            }
            
            // Para imágenes, crear preview
            let previewHTML = '';
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const preview = fileItem.querySelector('.file-item-preview');
                    if (preview) {
                        preview.innerHTML = `<img src="${e.target.result}" alt="${file.name}">`;
                    }
                };
                reader.readAsDataURL(file);
                previewHTML = '<div class="file-item-preview"></div>';
            }
            
            fileItem.innerHTML = `
                ${previewHTML}
                <div class="file-item-info">
                    <i class="fas ${fileIcon}"></i>
                    <div class="file-item-details">
                        <span class="file-item-name">${file.name}</span>
                        <span class="file-item-size">${fileSize} KB</span>
                    </div>
                </div>
                <div class="file-item-actions">
                    <button type="button" class="file-item-view" data-index="${index}" title="Ver/Descargar">
                        <i class="fas fa-download"></i>
                    </button>
                    <button type="button" class="file-item-remove" data-index="${index}" title="Eliminar">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            
            fileItem.querySelector('.file-item-remove').addEventListener('click', (e) => {
                e.preventDefault();
                removeFile(index);
            });
            
            fileItem.querySelector('.file-item-view').addEventListener('click', (e) => {
                e.preventDefault();
                previewFile(file, index);
            });
            
            fileItemsList.appendChild(fileItem);
        });
    }
    
    function removeFile(index) {
        uploadedFiles.splice(index, 1);
        updateFileList();
        showNotification('Archivo eliminado', 'info');
    }
    
    function previewFile(file, index) {
        if (file.type.startsWith('image/')) {
            // Crear modal para imagen
            const reader = new FileReader();
            reader.onload = function(e) {
                showImagePreview(e.target.result, file.name, file);
            };
            reader.readAsDataURL(file);
        } else if (file.type === 'application/pdf') {
            // Para PDF, mostrar preview o descargar
            const reader = new FileReader();
            reader.onload = function(e) {
                showPDFPreview(e.target.result, file.name, file);
            };
            reader.readAsArrayBuffer(file);
        } else if (file.type === 'text/plain') {
            // Para texto, mostrar en modal
            const reader = new FileReader();
            reader.onload = function(e) {
                showTextPreview(e.target.result, file.name, file);
            };
            reader.readAsText(file);
        } else {
            // Para otros archivos, descargar directamente
            downloadFile(file);
        }
    }
    
    function showImagePreview(imageSrc, fileName, file) {
        // Crear modal de imagen
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.innerHTML = `
            <div class="image-modal-content">
                <button class="image-modal-close">&times;</button>
                <img src="${imageSrc}" alt="${fileName}">
                <div class="image-modal-footer">
                    <p>${fileName}</p>
                    <button class="btn btn-primary image-modal-download">
                        <i class="fas fa-download"></i> Descargar
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelector('.image-modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('.image-modal-download').addEventListener('click', () => {
            downloadFile(file);
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    function showPDFPreview(pdfData, fileName, file) {
        // Crear modal para PDF
        const modal = document.createElement('div');
        modal.className = 'file-modal';
        modal.innerHTML = `
            <div class="file-modal-content">
                <button class="file-modal-close">&times;</button>
                <div class="file-modal-header">
                    <i class="fas fa-file-pdf"></i>
                    <span>${fileName}</span>
                </div>
                <div class="file-modal-body">
                    <p><i class="fas fa-info-circle"></i> Este es un archivo PDF. Haz clic en descargar para abrirlo con tu lector PDF.</p>
                </div>
                <div class="file-modal-footer">
                    <button class="btn btn-primary file-modal-download">
                        <i class="fas fa-download"></i> Descargar PDF
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelector('.file-modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('.file-modal-download').addEventListener('click', () => {
            downloadFile(file);
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    function showTextPreview(textContent, fileName, file) {
        // Crear modal para texto
        const modal = document.createElement('div');
        modal.className = 'file-modal';
        modal.innerHTML = `
            <div class="file-modal-content">
                <button class="file-modal-close">&times;</button>
                <div class="file-modal-header">
                    <i class="fas fa-file-alt"></i>
                    <span>${fileName}</span>
                </div>
                <div class="file-modal-body">
                    <pre id="text-content">${textContent.substring(0, 1000)}</pre>
                    ${textContent.length > 1000 ? '<p style="color: var(--text-secondary); font-size: 12px;">... (mostrando primeros 1000 caracteres)</p>' : ''}
                </div>
                <div class="file-modal-footer">
                    <button class="btn btn-primary file-modal-download">
                        <i class="fas fa-download"></i> Descargar
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelector('.file-modal-close').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('.file-modal-download').addEventListener('click', () => {
            downloadFile(file);
            modal.remove();
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    function downloadFile(file) {
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}

// ===== ENVÍO DEL FORMULARIO =====
async function submitForm(e) {
    e.preventDefault();
    
    // Validar último paso
    if (!isStepValid(4)) {
        showValidationError(4);
        return;
    }
    
    // Recopilar datos
    const formData = new FormData(form);
    const selectedType = getSelectedType();
    const sesionRaw = sessionStorage.getItem('postteeAlumno') || localStorage.getItem('postteeAlumno');
    const usuarioSesion = sesionRaw ? JSON.parse(sesionRaw) : null;
    const correoAlumno = usuarioSesion?.correo || 'anonimo@ute.edu.mx';
    const matriculaAlumno = correoAlumno.split('@')[0] || 'anonimo';

    const reportData = {
        tipo: formData.get('tipoproblema'),
        asunto: formData.get('asunto'),
        descripcion: formData.get('description'),
        prioridad: formData.get('prioridad'),
        archivos: uploadedFiles.length > 0 ? uploadedFiles.map(f => f.name).join(', ') : 'Sin archivos',
        fecha: new Date().toLocaleString('es-ES'),
        correo: correoAlumno,
        matricula: matriculaAlumno,
        detallesAdicionales: {}
    };
    
    // Recopilar detalles específicos según el tipo
    if (selectedType === 'infraestructura') {
        reportData.detallesAdicionales = {
            ubicacion: formData.get('ubicacion'),
            piso: formData.get('piso'),
            tipoInfraestructura: formData.get('tipo-infraestructura')
        };
    } else if (selectedType === 'servicios') {
        reportData.detallesAdicionales = {
            nombreServicio: formData.get('servicio-nombre'),
            url: formData.get('servicio-url'),
            funcionalidad: formData.get('servicio-funcionalidad'),
            severidad: formData.get('servicio-severidad')
        };
    } else if (selectedType === 'seguridad') {
        reportData.detallesAdicionales = {
            tipoIncidente: formData.get('seguridad-tipo-incidente'),
            seguridadDescripcion: formData.get('seguridad-descripcion'),
            ubicacion: formData.get('seguridad-ubicacion'),
            nivelRiesgo: formData.get('seguridad-nivel-riesgo'),
            datosComprometidos: formData.get('seguridad-datos-comprometidos') ? 'Sí' : 'No'
        };
    } else if (selectedType === 'otros') {
        reportData.detallesAdicionales = {
            categoria: formData.get('otros-categoria'),
            ubicacion: formData.get('otros-ubicacion'),
            responsable: formData.get('otros-responsable'),
            impacto: formData.get('otros-impacto')
        };
    }
    
    reportData.ubicacion = getReportLocation(reportData);
    reportData.ubicacionResumen = reportData.ubicacion;

    const firstImage = uploadedFiles.find(file => file.type.startsWith('image/'));
    if (firstImage) {
        try {
            const imageData = await readFileAsDataURL(firstImage);
            reportData.imagen = imageData.data;
            reportData.archivoImagen = imageData.name;
        } catch (error) {
            console.warn('No se pudo guardar la vista previa de imagen:', error);
        }
    }

    // Guardar el reporte en localStorage para referencia futura
    let listaReportes = JSON.parse(localStorage.getItem('reportesInstitucionales')) || [];
    reportData.ticket = 'TK-' + Math.floor(10000 + Math.random() * 90000);
    reportData.folio = reportData.ticket;
    reportData.estado = 'Pendiente';
    reportData.estatus = 'Pendiente';
    reportData.comentario = 'Reporte recibido. La mesa directiva revisará la solicitud.';
    reportData.timestamp = new Date().toLocaleString('es-ES');
    listaReportes.unshift(reportData);
    localStorage.setItem('reportesInstitucionales', JSON.stringify(listaReportes));
    reportSubmitted = true;
    
    // Simular envío
    showLoadingState();
    
    setTimeout(() => {
        showSuccessMessage(reportData);
    }, 1500);
}

function getReportLocation(reportData) {
    const detalles = reportData.detallesAdicionales || {};

    if (reportData.tipo === 'infraestructura') {
        return [detalles.ubicacion, detalles.piso].filter(Boolean).join(', ') || 'Sin ubicación especificada';
    }

    if (reportData.tipo === 'servicios') {
        return detalles.nombreServicio || detalles.url || 'Servicio no especificado';
    }

    if (reportData.tipo === 'seguridad') {
        return detalles.ubicacion || 'Ubicación de seguridad no especificada';
    }

    if (reportData.tipo === 'otros') {
        return detalles.ubicacion || detalles.categoria || 'Sin ubicación especificada';
    }

    return 'Sin ubicación especificada';
}

function showLoadingState() {
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
}

function showSuccessMessage(reportData) {
    const form = document.getElementById('reportForm');
    const successMessage = document.getElementById('successMessage');
    
    form.style.display = 'none';
    successMessage.style.display = 'block';
    
    document.getElementById('ticketNumber').textContent = reportData.ticket;
    
    // Guardar datos para descarga de PDF
    lastReportData = {
        ...reportData,
        timestamp: new Date().toLocaleString('es-ES')
    };
    
    // Guardar datos en localStorage para referencia
    localStorage.setItem('lastReport', JSON.stringify({
        ...lastReportData,
        timestamp: new Date().toISOString()
    }));
    
    // Scroll al mensaje de éxito
    successMessage.scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
    // Limpiar formulario
    form.reset();
    
    // Resetear interfaz
    document.getElementById('successMessage').style.display = 'none';
    form.style.display = 'flex';
    
    // Resetear campos
    document.getElementById('asunto-count').textContent = '0';
    document.getElementById('description-count').textContent = '0';
    document.getElementById('file-list').style.display = 'none';
    
    // Resetear archivos cargados
    uploadedFiles = [];
    document.getElementById('file-items-list').innerHTML = '';

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar Reporte';
    reportSubmitted = false;
    
    // Resetear imagen cargada
    lastFileImage = null;
    
    // Volver al paso 1
    currentStep = 1;
    showStep(1);
    updateProgressIndicator();
}

// ===== INDICADOR DE PROGRESO =====
function updateProgressIndicator() {
    steps.forEach((step, index) => {
        step.classList.remove('active');
        if (index + 1 === currentStep) {
            step.classList.add('active');
        }
    });
}

// ===== NOTIFICACIONES =====
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#EF4444' : '#10B981'};
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        font-size: 14px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 8px;
    `;
    
    const icon = type === 'error' ? '<i class="fas fa-exclamation-circle"></i>' : '<i class="fas fa-check-circle"></i>';
    notification.innerHTML = icon + ' ' + message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ===== ANIMACIONES CSS DINÁMICAS =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .form-section.active {
        animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);

// ===== UTILIDADES =====

// Guardar progreso automáticamente
function autoSaveProgress() {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    data.currentStep = currentStep;
    localStorage.setItem('reportProgress', JSON.stringify(data));
}

// Restaurar progreso guardado
function restoreSavedProgress() {
    const saved = localStorage.getItem('reportProgress');
    if (saved) {
        const data = JSON.parse(saved);
        // Restaurar campos
        Object.keys(data).forEach(key => {
            const element = form.elements[key];
            if (element) {
                if (element.type === 'radio') {
                    document.querySelector(`input[name="${key}"][value="${data[key]}"]`).checked = true;
                } else if (element.type === 'checkbox') {
                    element.checked = data[key] === 'on';
                } else {
                    element.value = data[key];
                }
            }
        });
    }
}

// Guardar automáticamente cada 30 segundos
setInterval(autoSaveProgress, 30000);

// Prevenir pérdida de datos
window.addEventListener('beforeunload', (e) => {
    if (reportSubmitted) {
        return;
    }

    if (form.querySelector('input[value]:not([value=""]):checked') || 
        document.getElementById('asunto').value.trim().length > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// ===== ACCESIBILIDAD =====

// Navegación con teclado
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target === document.getElementById('nextBtn')) {
        nextStep();
    }
    if (e.key === 'Escape') {
        // Cerrar cualquier modal o popup si existe
    }
});

// Agregar aria-labels
form.setAttribute('aria-label', 'Formulario de reporte de problema');
sections.forEach((section, index) => {
    section.setAttribute('aria-label', `Paso ${index + 1} de ${totalSteps}`);
});

console.log('✅ Formulario interactivo inicializado correctamente');

// ===== GENERADOR DE PDF =====
async function downloadPDF() {
    if (!lastReportData) {
        showNotification('No hay datos de reporte para descargar', 'error');
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        showNotification('La librería jsPDF no está disponible.', 'error');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 60;

    const primaryColor = [79, 70, 229];
    const secondaryColor = [16, 185, 129];
    const textColor = [31, 41, 55];

    function addSection(title) {
        if (yPosition > pageHeight - 120) {
            doc.addPage();
            yPosition = 60;
        }

        doc.setFillColor(...primaryColor);
        doc.rect(40, yPosition, pageWidth - 80, 22, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(title, 50, yPosition + 15);
        yPosition += 32;
        doc.setTextColor(...textColor);
    }

    function addField(label, value) {
        const textValue = value || 'N/A';
        const lines = doc.splitTextToSize(textValue, pageWidth - 90);

        if (yPosition + lines.length * 14 > pageHeight - 80) {
            doc.addPage();
            yPosition = 60;
        }

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`${label}:`, 50, yPosition);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.text(lines, 70, yPosition + 14);

        yPosition += lines.length * 14 + 16;
    }

    function addPdfImage(imageData, imageName) {
        try {
            const imageType = imageData.startsWith('data:image/png') ? 'PNG' : 'JPEG';
            const imageProps = doc.getImageProperties(imageData);
            let imgWidth = pageWidth - 90;
            let imgHeight = (imageProps.height * imgWidth) / imageProps.width;

            if (imgHeight > pageHeight - 140) {
                imgHeight = pageHeight - 140;
                imgWidth = (imageProps.width * imgHeight) / imageProps.height;
            }

            if (yPosition + imgHeight + 40 > pageHeight) {
                doc.addPage();
                yPosition = 60;
            }

            doc.addImage(imageData, imageType, 50, yPosition, imgWidth, imgHeight);
            yPosition += imgHeight + 20;

            doc.setFont('Helvetica', 'italic');
            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            doc.text(imageName || 'Imagen adjunta', 50, yPosition);
            yPosition += 20;
        } catch (error) {
            console.error('Error al agregar imagen al PDF:', error);
            addField('Imagen', imageName || 'No se pudo mostrar la imagen');
        }
    }

    function addFooter() {
        const pageCount = doc.internal.getNumberOfPages();
        for (let page = 1; page <= pageCount; page++) {
            doc.setPage(page);
            doc.setFont('Helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(130, 130, 130);
            doc.text(`Página ${page} de ${pageCount}`, pageWidth / 2, pageHeight - 35, { align: 'center' });
            doc.text(`Generado el ${new Date().toLocaleDateString('es-ES')}`, pageWidth / 2, pageHeight - 22, { align: 'center' });
        }
    }

    doc.setFillColor(...secondaryColor);
    doc.rect(0, 0, pageWidth, 60, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(255, 255, 255);
    doc.text('POSTTEE', 50, 38);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(12);
    doc.text('Reporte de Problema', 50, 55);

    addSection('INFORMACIÓN GENERAL');
    addField('Número de Ticket', lastReportData.ticket);
    addField('Fecha y Hora', lastReportData.timestamp);
    addField('Tipo de Reporte', capitalizeText(lastReportData.tipo));
    addField('Prioridad', capitalizeText(lastReportData.prioridad));

    addSection('DETALLES DEL REPORTE');
    addField('Asunto', lastReportData.asunto);
    addField('Descripción', lastReportData.descripcion);

    const detalles = lastReportData.detallesAdicionales || {};
    if (lastReportData.tipo === 'infraestructura') {
        addSection('DETALLES DE INFRAESTRUCTURA');
        addField('Ubicación Física', detalles.ubicacion);
        addField('Piso/Nivel', detalles.piso);
        addField('Tipo de Infraestructura', capitalizeText(detalles.tipoInfraestructura));
    } else if (lastReportData.tipo === 'servicios') {
        addSection('DETALLES DEL SERVICIO');
        addField('Nombre del Servicio', detalles.nombreServicio);
        addField('URL o Endpoint', detalles.url);
        addField('Funcionalidad Afectada', detalles.funcionalidad);
        addField('Severidad del Impacto', capitalizeText(detalles.severidad));
    } else if (lastReportData.tipo === 'seguridad') {
        addSection('DETALLES DE SEGURIDAD');
        addField('Tipo de Incidente', capitalizeText(detalles.tipoIncidente));
        addField('Descripción del Incidente', detalles.seguridadDescripcion || 'N/A');
        addField('Ubicación del Incidente', detalles.ubicacion);
        addField('Nivel de Riesgo', capitalizeText(detalles.nivelRiesgo));
        addField('Datos Comprometidos', detalles.datosComprometidos);
    } else if (lastReportData.tipo === 'otros') {
        addSection('DETALLES ADICIONALES');
        addField('Categoría del Problema', detalles.categoria);
        addField('Ubicación o Área', detalles.ubicacion);
        addField('Persona Responsable', detalles.responsable);
        addField('Impacto Estimado', capitalizeText(detalles.impacto));
    }

    addSection('ADJUNTOS');
    addField('Archivos Adjuntos', lastReportData.archivos);

    const imageFiles = uploadedFiles.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length > 0) {
        addSection('IMÁGENES ADJUNTAS');
        const imageDataList = await Promise.all(imageFiles.map(file => readFileAsDataURL(file)));
        imageDataList.forEach(image => addPdfImage(image.data, image.name));
    }

    addFooter();
    doc.save(`Reporte_${lastReportData.ticket}.pdf`);
    showNotification('PDF descargado exitosamente', 'success');
}

function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ name: file.name, data: reader.result, type: file.type });
        reader.onerror = () => reject(new Error('No se pudo leer el archivo')); 
        reader.readAsDataURL(file);
    });
}

function capitalizeText(text) {
    if (!text) return 'N/A';
    return text
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}
