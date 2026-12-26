import { useCallback, useEffect, useState } from "react";
import { Pantalla43 } from "./components/Pantalla43";
import { cargarOpciones, guardarOpciones } from "./engine/guardado";
import { setSonidoHabilitado, setVolumenSfx } from "./engine/sonido";
import { BaseDatosClubes } from "./screens/BaseDatosClubes";
import { CargaIntro } from "./screens/CargaIntro";
import { GaleriaComponentes } from "./screens/GaleriaComponentes";
import { PanelManager } from "./screens/PanelManager";
import "./styles/juego.css";
import type { OpcionesSistema, PartidaGuardada } from "./types/juego";

export function App() {
  const [mostrarGaleriaDev, setMostrarGaleriaDev] = useState<boolean>(
    () =>
      import.meta.env.DEV && window.location.hash === "#/galeria"
  );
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
    if (!import.meta.env.DEV) return;
    const onHashChange = () => {
      setMostrarGaleriaDev(window.location.hash === "#/galeria");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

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

  if (mostrarGaleriaDev) {
    return <GaleriaComponentes />;
  }

  const mostrarCopyright =
    mostrarBBDDDesdeManager || partidaActiva !== null || menuListo;

  return (
    <Pantalla43
      crtActivo={opciones.crtActivo}
      paletaWin98Activa={opciones.paletaWin98Activa}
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
