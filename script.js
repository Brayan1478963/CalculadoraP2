document.addEventListener('DOMContentLoaded', function() {
    // Cache de elementos DOM
    const elements = {
        monto: document.getElementById('monto'),
        tipo: document.getElementById('tipo'),
        calcular: document.getElementById('calcular'),
        resetear: document.getElementById('resetear'),
        resultado: document.getElementById('resultado'),
        botonesResultado: document.querySelector('.botones-resultado'),
        errorMonto: document.getElementById('error-monto'),
        limitesSemanal: document.getElementById('limites-semanal'),
        limitesQuincenal: document.getElementById('limites-quincenal'),
        limitesMensual: document.getElementById('limites-mensual')
    };

    // Configuración optimizada
    const config = {
        semanal: { tasa: 0.015, label: "semana" },
        quincenal: { tasa: 0.04, label: "quincena" },
        mensual: { tasa: 0.10, label: "mes" }
    };

    const limites = {
        semanal: [
            { min: 0, max: 699 },      // 0 - 699
            { min: 700, max: 1499 },   // 700 - 1,499
            { min: 1500, max: 2000 },  // 1,500 - 2,000
            { min: 2001, max: 2500 },  // 2,001 - 2,500
            { min: 2501, max: 1000000 } // 2,501 a más
        ],
        quincenal: [
            { min: 0, max: 699 },
            { min: 700, max: 1499 },
            { min: 1500, max: 2000 },
            { min: 2001, max: 2500 },
            { min: 2501, max: 1000000 }
        ],
        mensual: [
            { min: 0, max: 699 },
            { min: 700, max: 1499 },
            { min: 1500, max: 2000 },
            { min: 2001, max: 2500 },
            { min: 2501, max: 1000000 }
        ]
    };

    // Debouncing para mejor rendimiento
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function mostrarCuadroLimites(tipo) {
        const cards = [elements.limitesSemanal, elements.limitesQuincenal, elements.limitesMensual];
        cards.forEach(card => card.style.display = 'none');
        
        const cardMap = {
            semanal: elements.limitesSemanal,
            quincenal: elements.limitesQuincenal,
            mensual: elements.limitesMensual
        };
        
        if (cardMap[tipo]) {
            cardMap[tipo].style.display = 'block';
        }
    }

    function actualizarEstadoBoton() {
        elements.calcular.disabled = !(elements.tipo.value && parseFloat(elements.monto.value) > 0);
    }

    function encontrarRangoCorrespondiente(monto, tipo) {
        const limitesTipo = limites[tipo];
        return limitesTipo.findIndex(limite => monto >= limite.min && monto <= limite.max);
    }

    function activarRangoCorrespondiente(monto, tipo) {
        const cardMap = {
            semanal: elements.limitesSemanal,
            quincenal: elements.limitesQuincenal,
            mensual: elements.limitesMensual
        };
        
        const limitesCard = cardMap[tipo];
        if (!limitesCard) return;

        const indiceRango = encontrarRangoCorrespondiente(monto, tipo);
        const limiteItems = limitesCard.querySelectorAll('.limite-item');

        limiteItems.forEach((item, index) => {
            const select = item.querySelector('.periodos-select');
            const isActive = index === indiceRango;
            
            item.classList.toggle('activo', isActive);
            item.classList.toggle('inactivo', !isActive);
            
            if (select) {
                select.disabled = !isActive;
                select.style.opacity = isActive ? '1' : '0.5';
                select.style.pointerEvents = isActive ? 'auto' : 'none';
            }
        });
    }

    function obtenerPeriodoSeleccionado(tipo) {
        const cardMap = {
            semanal: elements.limitesSemanal,
            quincenal: elements.limitesQuincenal,
            mensual: elements.limitesMensual
        };
        
        const itemActivo = cardMap[tipo]?.querySelector('.limite-item.activo');
        const select = itemActivo?.querySelector('.periodos-select');
        return select ? parseInt(select.value) : 1;
    }

    function redondearCentimos(numero) {
        return Math.ceil(numero * 10) / 10;
    }

    function resetearFormulario() {
        elements.monto.value = '';
        elements.tipo.value = '';
        elements.resultado.style.display = 'none';
        elements.botonesResultado.style.display = 'none';
        elements.errorMonto.style.display = 'none';

        [elements.limitesSemanal, elements.limitesQuincenal, elements.limitesMensual]
            .forEach(card => card.style.display = 'none');

        document.querySelectorAll('.periodos-select').forEach(select => {
            select.disabled = false;
            select.style.opacity = '1';
            select.style.pointerEvents = 'auto';
        });

        document.querySelectorAll('.limite-item').forEach(item => {
            item.classList.remove('activo', 'inactivo');
        });

        actualizarEstadoBoton();
        elements.monto.focus();
    }

    function actualizarLimites() {
        const monto = parseFloat(elements.monto.value);
        const tipo = elements.tipo.value;
        
        if (tipo && !isNaN(monto) && monto > 0) {
            mostrarCuadroLimites(tipo);
            setTimeout(() => activarRangoCorrespondiente(monto, tipo), 50);
        } else {
            [elements.limitesSemanal, elements.limitesQuincenal, elements.limitesMensual]
                .forEach(card => card.style.display = 'none');
        }
        
        actualizarEstadoBoton();
    }

    // Event listeners con debouncing
    elements.monto.addEventListener('input', debounce(function() {
        const monto = parseFloat(this.value);
        elements.errorMonto.style.display = (isNaN(monto) || monto <= 0) ? 'flex' : 'none';
        actualizarLimites();
    }, 200));

    elements.tipo.addEventListener('change', debounce(actualizarLimites, 100));
    elements.resetear.addEventListener('click', resetearFormulario);
    
    elements.calcular.addEventListener('click', function() {
        this.classList.add('calculando');
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculando...';
        
        setTimeout(() => {
            const monto = parseFloat(elements.monto.value);
            if (isNaN(monto) || monto <= 0) {
                elements.errorMonto.style.display = 'flex';
                elements.resultado.style.display = 'none';
                elements.botonesResultado.style.display = 'none';
                this.classList.remove('calculando');
                this.innerHTML = '<i class="fas fa-calculator"></i> Calcular';
                return;
            }
            
            elements.errorMonto.style.display = 'none';
            const tipo = elements.tipo.value;
            const periodos = obtenerPeriodoSeleccionado(tipo);
            const tasa = config[tipo].tasa;
            
            const interesTotal = tasa * periodos;
            const ganancia = monto * interesTotal;
            const total = monto + ganancia;
            const pagoRedondeado = redondearCentimos(total / periodos);
            
            // Actualizar resultados
            document.getElementById('periodos-resultado').textContent = periodos;
            document.getElementById('ganancia').textContent = `S/ ${ganancia.toFixed(2)}`;
            document.getElementById('total').textContent = `S/ ${total.toFixed(2)}`;
            document.getElementById('pago-periodo').textContent = `S/ ${pagoRedondeado.toFixed(2)} por ${config[tipo].label}`;
            
            elements.resultado.style.display = 'block';
            elements.botonesResultado.style.display = 'block';
            
            this.classList.remove('calculando');
            this.innerHTML = '<i class="fas fa-calculator"></i> Calcular';
            
            elements.resultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
        }, 600);
    });
    
    // Inicialización
    actualizarLimites();
});