import "./styles/juego.css";
import { Pantalla43 } from "./components/Pantalla43";
import { CargaIntro } from "./screens/CargaIntro";

export function App() {
  return (
    <Pantalla43>
      <CargaIntro />
    </Pantalla43>
  );
}

export default App;