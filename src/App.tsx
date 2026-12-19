import { useCallback, useEffect, useState } from "react";
import { Pantalla43 } from "./components/Pantalla43";
import { cargarOpciones, guardarOpciones } from "./engine/guardado";
import { setSonidoHabilitado, setVolumenSfx } from "./engine/sonido";
import { BaseDatosClubes } from "./screens/BaseDatosClubes";
import { CargaIntro } from "./screens/CargaIntro";
import { PanelManager } from "./screens/PanelManager";
import "./styles/juego.css";
import type { OpcionesSistema, PartidaGuardada } from "./types/juego";

export function App() {
  const [opciones, setOpciones] = useState<OpcionesSistema>(() =>
    cargarOpciones()
  );
  const [partidaActiva, setPartidaActiva] = useState<PartidaGuardada | null>(
    null
  );
  const [mostrarBBDDDesdeManager, setMostrarBBDDDesdeManager] =
    useState<boolean>(false);
  const [saltarIntro, setSaltarIntro] = useState<boolean>(false);
  const [menuListo, setMenuListo] = useState<boolean>(false);

  useEffect(() => {
    setSonidoHabilitado(opciones.sonidoActivo);
    setVolumenSfx(opciones.volumenSfx);
  }, [opciones.sonidoActivo, opciones.volumenSfx]);

  const actualizarOpciones = useCallback((nuevas: OpcionesSistema) => {
    setOpciones(nuevas);
    setSonidoHabilitado(nuevas.sonidoActivo);
    setVolumenSfx(nuevas.volumenSfx);
    guardarOpciones(nuevas);
  }, []);

  const mostrarCopyright =
    mostrarBBDDDesdeManager || partidaActiva !== null || menuListo;

  return (
    <Pantalla43
      crtActivo={opciones.crtActivo}
      nivelTramado={opciones.nivelTramado}
      mostrarCopyright={mostrarCopyright}
    >
      {mostrarBBDDDesdeManager ? (
        <BaseDatosClubes onVolver={() => setMostrarBBDDDesdeManager(false)} />
      ) : partidaActiva ? (
        <PanelManager
          partidaInicial={partidaActiva}
          opciones={opciones}
          onActualizarOpciones={actualizarOpciones}
          onAbrirBaseDatos={() => setMostrarBBDDDesdeManager(true)}
          onVolverMenu={() => {
            setSaltarIntro(true);
            setPartidaActiva(null);
          }}
        />
      ) : (
        <CargaIntro
          opciones={opciones}
          onActualizarOpciones={actualizarOpciones}
          onIniciarPartida={(partida) => setPartidaActiva(partida)}
          onCambioEstadoMenuListo={setMenuListo}
          saltarIntroDirecto={saltarIntro}
        />
      )}
    </Pantalla43>
  );
}

export default App;
