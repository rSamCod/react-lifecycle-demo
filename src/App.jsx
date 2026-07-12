import React, { useReducer, useEffect, useMemo, useState } from 'react';

// --- 1. DEFINICIÓN DEL REDUCER (Máquina de Estados) ---
// Centraliza toda la lógica de cómo cambian los datos de la deuda
const estadoInicial = {
  saldo: null,
  cargando: true,
  procesandoPago: false,
  error: null
};

function manejadorDeuda(estado, accion) {
  switch (accion.type) {
    case 'INICIAR_CONSULTA':
      return { ...estado, cargando: true, error: null };
    case 'DATOS_RECIBIDOS':
      return { ...estado, cargando: false, saldo: accion.payload };
    case 'INICIAR_PAGO':
      return { ...estado, procesandoPago: true };
    case 'PAGO_EXITOSO':
      return { 
        ...estado, 
        procesandoPago: false, 
        saldo: (estado.saldo - accion.payload).toFixed(2) 
      };
    case 'ERROR':
      return { ...estado, cargando: false, procesandoPago: false, error: accion.payload };
    default:
      return estado;
  }
}

// --- 2. COMPONENTE PRINCIPAL ---
const ExpedienteCorporativo = ({ idCliente }) => {
  // En lugar de múltiples useState, usamos un solo useReducer
  const [estado, dispatch] = useReducer(manejadorDeuda, estadoInicial);
  const [montoInput, setMontoInput] = useState('');

  // --- EL CICLO DE VIDA (Tu requerimiento académico) ---
  useEffect(() => {
    // 🟢 FASE 1: MONTAJE
    console.log(`\n🟢 [MONTAJE] Instanciando expediente del cliente ${idCliente}...`);
    dispatch({ type: 'INICIAR_CONSULTA' });

    const redSimulada = setTimeout(() => {
      // 🟡 FASE 2: ACTUALIZACIÓN (Recepción de datos)
      console.log(`🟡 [ACTUALIZACIÓN] Servidor respondió. Renderizando saldo inicial.`);
      dispatch({ type: 'DATOS_RECIBIDOS', payload: 2850.50 });
    }, 1500);

    // 🔴 FASE 3: DESMONTAJE
    return () => {
      console.log(`🔴 [DESMONTAJE] Destruyendo vista del cliente ${idCliente}. Liberando memoria.`);
      clearTimeout(redSimulada);
    };
  }, [idCliente]);

  // --- DEMOSTRACIÓN DE useMemo (Optimización) ---
  // Este cálculo solo se repite si el 'estado.saldo' cambia. 
  // Evita cálculos innecesarios si el usuario solo está escribiendo en el input.
  const calificacionCrediticia = useMemo(() => {
    if (estado.saldo === null) return '';
    console.log("⚙️ [MEMO] Calculando calificación crediticia (Proceso pesado simulado)...");
    return estado.saldo > 2000 ? 'Riesgo Alto' : 'Riesgo Moderado';
  }, [estado.saldo]);

  // --- LÓGICA DEL FORMULARIO ---
  const procesarTransaccion = (e) => {
    e.preventDefault();
    const abono = parseFloat(montoInput);
    
    if (isNaN(abono) || abono <= 0 || abono > estado.saldo) return;

    // 🟡 FASE 2: ACTUALIZACIÓN (Inicio de transacción)
    console.log(`🟡 [ACTUALIZACIÓN] Transacción iniciada: Abono de $${abono}`);
    dispatch({ type: 'INICIAR_PAGO' });

    setTimeout(() => {
      // 🟡 FASE 2: ACTUALIZACIÓN (Transacción completada)
      console.log(`🟡 [ACTUALIZACIÓN] Transacción exitosa. Re-renderizando nuevo saldo.`);
      dispatch({ type: 'PAGO_EXITOSO', payload: abono });
      setMontoInput('');
    }, 1000);
  };

  // --- ESTILOS CORPORATIVOS SAMUEL S.A. ---
  const styles = {
    card: { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '30px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
    header: { borderBottom: '2px solid #f8fafc', paddingBottom: '10px', marginBottom: '20px' },
    title: { margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: 'bold', letterSpacing: '1px' },
    badge: { fontSize: '0.75rem', padding: '4px 8px', borderRadius: '12px', backgroundColor: '#fee2e2', color: '#991b1b', fontWeight: 'bold', float: 'right' },
    balanceBox: { backgroundColor: '#f1f5f9', padding: '20px', borderRadius: '4px', borderLeft: '4px solid #0284c7', marginBottom: '20px' },
    balanceAmount: { fontSize: '2.5rem', fontWeight: 'bold', margin: '5px 0 0 0', color: '#0f172a' },
    input: { flex: 1, padding: '10px', border: '1px solid #cbd5e1', borderRadius: '4px' },
    button: { backgroundColor: '#0284c7', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: estado.procesandoPago ? 'wait' : 'pointer', opacity: estado.procesandoPago ? 0.7 : 1, fontWeight: 'bold' }
  };

  if (estado.cargando) return <div style={styles.card}><p style={{ color: '#64748b' }}>Accediendo al servidor central...</p></div>;

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.badge}>{calificacionCrediticia}</span>
        <h4 style={styles.title}>CLIENTE #{idCliente}</h4>
      </div>
      
      <div style={styles.balanceBox}>
        <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem', fontWeight: 'bold' }}>SALDO PENDIENTE</p>
        <p style={styles.balanceAmount}>${estado.saldo}</p>
      </div>

      <form onSubmit={procesarTransaccion} style={{ display: 'flex', gap: '10px' }}>
        <input 
          type="number" 
          step="0.01" 
          value={montoInput} 
          onChange={(e) => setMontoInput(e.target.value)} 
          placeholder="Monto a liquidar" 
          style={styles.input}
          disabled={estado.procesandoPago}
        />
        <button type="submit" style={styles.button} disabled={estado.procesandoPago}>
          {estado.procesandoPago ? 'Autorizando...' : 'Registrar Pago'}
        </button>
      </form>
    </div>
  );
};

// --- EL DASHBOARD ---
export default function App() {
  const [mostrar, setMostrar] = useState(true);
  const [id, setId] = useState(1010);

  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui', backgroundColor: '#e2e8f0', minHeight: '100vh' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h2 style={{ margin: 0, color: '#0f172a' }}>SAMUEL S.A.</h2>
          <div>
            <button onClick={() => setMostrar(!mostrar)} style={{ marginRight: '10px', padding: '8px 16px', cursor: 'pointer' }}>
              {mostrar ? 'Cerrar Sistema' : 'Abrir Sistema'}
            </button>
            <button onClick={() => setId(id + 5)} style={{ padding: '8px 16px', cursor: 'pointer' }}>
              Auditar Siguiente
            </button>
          </div>
        </div>
        
        {mostrar ? <ExpedienteCorporativo idCliente={id} /> : <p>Sistema fuera de línea.</p>}
      </div>
    </div>
  );
}