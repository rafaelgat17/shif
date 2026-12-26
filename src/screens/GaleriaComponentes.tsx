import React, { useState } from "react";
import {
  BarraAtributo,
  BarraProgreso,
  BotonCristal,
  BotonSecundario,
  Deslizador,
  Dialogo,
  Dinero,
  Estrellas,
  InsigniaHistorico,
  Interruptor,
  Lista,
  MiniColores,
  Panel,
  Pestanas,
  Tabla,
  Ventana,
} from "../components/ui";
import type { ColumnaTabla, EstadoVisual, TipoAtributo } from "../components/ui";
import type { MonedaJuego } from "../types/juego";

interface FilaDemo {
  id: string;
  nombre: string;
  municipio: string;
  estrellas: number;
  principal: string;
  secundario: string;
  presupuesto: number;
  estadoFila?: EstadoVisual;
}

const FILAS_FICTICIAS: FilaDemo[] = [
  {
    id: "f1",
    nombre: "Club Ficticio Normal",
    municipio: "Villa Demo Norte",
    estrellas: 3.5,
    principal: "#1a7fd6",
    secundario: "#ffffff",
    presupuesto: 1250000,
    estadoFila: "normal",
  },
  {
    id: "f2",
    nombre: "Club Ficticio Hover",
    municipio: "Villa Demo Este",
    estrellas: 4,
    principal: "#1b9e4b",
    secundario: "#ffd859",
    presupuesto: 2400000,
    estadoFila: "hover",
  },
  {
    id: "f3",
    nombre: "Club Ficticio Activo",
    municipio: "Villa Demo Centro",
    estrellas: 4.5,
    principal: "#f05a3c",
    secundario: "#ffffff",
    presupuesto: -180000,
    estadoFila: "activo",
  },
  {
    id: "f4",
    nombre: "Club Ficticio Desactivado",
    municipio: "Villa Demo Sur",
    estrellas: 2,
    principal: "#5b87ad",
    secundario: "#cfe0ee",
    presupuesto: 95000,
    estadoFila: "desactivado",
  },
];

const ATRIBUTOS_DEMO: { tipo: TipoAtributo; valor: number }[] = [
  { tipo: "velocidad", valor: 86 },
  { tipo: "resistencia", valor: 74 },
  { tipo: "agresividad", valor: 62 },
  { tipo: "regate", valor: 79 },
  { tipo: "pase", valor: 68 },
  { tipo: "tiro", valor: 82 },
  { tipo: "entrada", valor: 55 },
  { tipo: "porteria", valor: 24 },
];

export const GaleriaComponentes: React.FC = () => {
  const [moneda, setMoneda] = useState<MonedaJuego>("EUR");
  const [pestanaActiva, setPestanaActiva] = useState<string>("p1");
  const [listaActiva, setListaActiva] = useState<string>("l3");
  const [valorDeslizador, setValorDeslizador] = useState<number>(65);
  const [interruptorDemo, setInterruptorDemo] = useState<boolean>(true);
  const [dialogoAbierto, setDialogoAbierto] = useState<boolean>(false);

  const columnas: ColumnaTabla<FilaDemo>[] = [
    {
      clave: "colores",
      titulo: "Colores",
      renderizar: (f) => (
        <MiniColores principal={f.principal} secundario={f.secundario} />
      ),
    },
    { clave: "nombre", titulo: "Club (ficticio)", renderizar: (f) => f.nombre },
    { clave: "municipio", titulo: "Localidad", renderizar: (f) => f.municipio },
    {
      clave: "estrellas",
      titulo: "Nivel",
      renderizar: (f) => <Estrellas valor={f.estrellas} tamano={14} mostrarValor />,
    },
    {
      clave: "presupuesto",
      titulo: "Caja",
      alineacion: "right",
      renderizar: (f) => <Dinero euros={f.presupuesto} moneda={moneda} colorearSigno />,
    },
  ];

  const volverAlJuego = () => {
    window.location.hash = "";
  };

  return (
    <div
      className="ds-scope"
      style={{
        position: "fixed",
        inset: 0,
        overflowY: "auto",
        background:
          "linear-gradient(180deg, #dff0ff 0%, #f5fbff 42%, #e9f7ee 100%)",
        padding: "20px",
      }}
    >
      <div style={{ maxWidth: 1080, margin: "0 auto", display: "grid", gap: 16 }}>
        <Ventana
          titulo="Galería del sistema de diseño SHIF (Web 2.0 - solo desarrollo)"
          pie={
            <>
              <BotonSecundario
                onClick={() => setMoneda(moneda === "EUR" ? "PTA" : "EUR")}
              >
                Moneda: {moneda}
              </BotonSecundario>
              <BotonCristal variante="verde" onClick={volverAlJuego}>
                Volver al juego
              </BotonCristal>
            </>
          }
        >
          <p style={{ margin: 0, color: "var(--ds-texto-suave)" }}>
            Todos los datos mostrados son ficticios para validar los componentes en
            sus estados normal, hover, activo y desactivado.
          </p>
        </Ventana>

        <Panel titulo="1. Botón de cristal (normal, hover, activo, desactivado)">
          <div style={{ display: "grid", gap: 10 }}>
            {(["azul", "verde", "coral"] as const).map((variante) => (
              <div
                key={variante}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span style={{ width: 64, fontWeight: 700, textTransform: "capitalize" }}>
                  {variante}
                </span>
                <BotonCristal variante={variante} estadoVisual="normal">
                  Normal
                </BotonCristal>
                <BotonCristal variante={variante} estadoVisual="hover">
                  Hover
                </BotonCristal>
                <BotonCristal variante={variante} estadoVisual="activo">
                  Activo
                </BotonCristal>
                <BotonCristal variante={variante} estadoVisual="desactivado">
                  Desactivado
                </BotonCristal>
              </div>
            ))}
          </div>
        </Panel>

        <Panel titulo="2. Botón secundario (normal, hover, activo, desactivado)">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <BotonSecundario estadoVisual="normal">Normal</BotonSecundario>
            <BotonSecundario estadoVisual="hover">Hover</BotonSecundario>
            <BotonSecundario estadoVisual="activo">Activo</BotonSecundario>
            <BotonSecundario estadoVisual="desactivado">
              Desactivado
            </BotonSecundario>
          </div>
        </Panel>

        <Panel titulo="3. Paneles y ventana con barra de título">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}
          >
            <Panel titulo="Panel base">Contenido limpio en blanco.</Panel>
            <Panel titulo="Panel azul" variante="azul">
              Fondo azul cristal suave.
            </Panel>
            <Panel titulo="Panel verde" variante="destacado">
              Fondo verde optimista.
            </Panel>
            <Panel titulo="Panel hundido" variante="hundido">
              Contenedor interior rebajado.
            </Panel>
          </div>
          <div style={{ marginTop: 12 }}>
            <Ventana
              titulo="Ventana de ejemplo"
              onCerrar={() => {}}
              pie={
                <>
                  <BotonSecundario>Cancelar</BotonSecundario>
                  <BotonCristal>Guardar</BotonCristal>
                </>
              }
            >
              Ventana con barra de título de cristal, botón cerrar y pie de acciones.
            </Ventana>
          </div>
        </Panel>

        <Panel titulo="4. Pestañas (normal, hover, activa, desactivada)">
          <Pestanas
            activaId={pestanaActiva}
            onCambiar={setPestanaActiva}
            opciones={[
              {
                id: "p1",
                etiqueta: "Activa",
                contenido: "Contenido de la pestaña activa.",
              },
              {
                id: "p2",
                etiqueta: "Normal",
                contenido: "Contenido de la pestaña normal.",
              },
              {
                id: "p3",
                etiqueta: "Hover",
                estadoVisual: "hover",
                contenido: "Contenido de la pestaña en estado hover.",
              },
              {
                id: "p4",
                etiqueta: "Desactivada",
                desactivada: true,
              },
            ]}
          />
        </Panel>

        <Panel titulo="5. Lista (normal, hover, activa, desactivada)">
          <Lista
            seleccionadoId={listaActiva}
            onSeleccionar={setListaActiva}
            items={[
              { id: "l1", etiqueta: "Opción normal", secundario: "Normal" },
              {
                id: "l2",
                etiqueta: "Opción hover",
                secundario: "Hover",
                estadoVisual: "hover",
              },
              {
                id: "l3",
                etiqueta: "Opción activa",
                secundario: "Activa",
                estadoVisual: "activo",
              },
              {
                id: "l4",
                etiqueta: "Opción desactivada",
                secundario: "Desactivada",
                desactivado: true,
              },
            ]}
          />
        </Panel>

        <Panel titulo="6. Tabla (normal, hover, activa, desactivada)">
          <Tabla
            columnas={columnas}
            filas={FILAS_FICTICIAS}
            obtenerEstadoFila={(f) => f.estadoFila}
          />
        </Panel>

        <Panel titulo="7. Barra de progreso">
          <div style={{ display: "grid", gap: 10 }}>
            <BarraProgreso etiqueta="Moral de la plantilla (verde)" valor={78} />
            <BarraProgreso etiqueta="Aforo ocupado (azul)" valor={62} color="azul" />
            <BarraProgreso etiqueta="Riesgo de lesión (coral)" valor={44} color="coral" />
            <BarraProgreso
              etiqueta="Progreso de temporada (amarillo)"
              valor={88}
              color="amarillo"
            />
            <BarraProgreso
              etiqueta="Desactivada"
              valor={50}
              desactivado
            />
          </div>
        </Panel>

        <Panel titulo="8. Deslizador e interruptor (normal, hover, activo, desactivado)">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div style={{ display: "grid", gap: 10 }}>
              <Deslizador
                etiqueta="Normal (interactivo)"
                valor={valorDeslizador}
                sufijo="%"
                onChange={setValorDeslizador}
              />
              <Deslizador
                etiqueta="Hover"
                valor={55}
                sufijo="%"
                estadoVisual="hover"
                onChange={() => {}}
              />
              <Deslizador
                etiqueta="Activo"
                valor={80}
                sufijo="%"
                estadoVisual="activo"
                onChange={() => {}}
              />
              <Deslizador
                etiqueta="Desactivado"
                valor={30}
                sufijo="%"
                estadoVisual="desactivado"
                onChange={() => {}}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Interruptor
                activo={interruptorDemo}
                etiqueta="Normal (interactivo)"
                onChange={setInterruptorDemo}
              />
              <Interruptor
                activo={false}
                etiqueta="Hover"
                estadoVisual="hover"
                onChange={() => {}}
              />
              <Interruptor
                activo={true}
                etiqueta="Activo"
                estadoVisual="activo"
                onChange={() => {}}
              />
              <Interruptor
                activo={false}
                etiqueta="Desactivado"
                estadoVisual="desactivado"
                onChange={() => {}}
              />
            </div>
          </div>
        </Panel>

        <Panel titulo="9. Cuadro de diálogo">
          <BotonCristal onClick={() => setDialogoAbierto(true)}>
            Abrir cuadro de diálogo
          </BotonCristal>
          <Dialogo
            abierto={dialogoAbierto}
            titulo="Confirmación de ejemplo"
            mensaje="Este cuadro de diálogo confirma una acción ficticia usando los estilos web 2.0."
            textoConfirmar="Confirmar"
            textoCancelar="Cerrar"
            varianteConfirmar="verde"
            onConfirmar={() => setDialogoAbierto(false)}
            onCancelar={() => setDialogoAbierto(false)}
          />
        </Panel>

        <Panel titulo="10. Componentes específicos del juego">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 16,
            }}
          >
            <Panel titulo="BarraAtributo (arcoíris Adenda 6.1)" variante="hundido">
              <div style={{ display: "grid", gap: 6 }}>
                {ATRIBUTOS_DEMO.map((a) => (
                  <BarraAtributo key={a.tipo} atributo={a.tipo} valor={a.valor} />
                ))}
              </div>
            </Panel>

            <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
              <Panel titulo="MiniColores (Adenda 3.2)" variante="hundido">
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <MiniColores principal="#1a7fd6" secundario="#ffffff" />
                  <MiniColores principal="#1b9e4b" secundario="#ffd859" />
                  <MiniColores principal="#f05a3c" secundario="#132a3e" />
                </div>
              </Panel>

              <Panel titulo="InsigniaHistorico" variante="hundido">
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <InsigniaHistorico />
                  <InsigniaHistorico texto="Club Histórico" />
                </div>
              </Panel>

              <Panel titulo="Estrellas (con medias estrellas)" variante="hundido">
                <div style={{ display: "grid", gap: 6 }}>
                  <Estrellas valor={0.5} mostrarValor />
                  <Estrellas valor={2.5} mostrarValor />
                  <Estrellas valor={3.5} mostrarValor />
                  <Estrellas valor={5} mostrarValor />
                </div>
              </Panel>

              <Panel titulo="Dinero (EUR / PTA)" variante="hundido">
                <div style={{ display: "grid", gap: 4 }}>
                  <Dinero euros={2500000} moneda={moneda} colorearSigno />
                  <Dinero euros={48500} moneda={moneda} />
                  <Dinero euros={-120000} moneda={moneda} colorearSigno />
                </div>
              </Panel>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
};
