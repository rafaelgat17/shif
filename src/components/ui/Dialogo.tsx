import React from "react";
import { BotonCristal } from "./BotonCristal";
import { BotonSecundario } from "./BotonSecundario";
import { Ventana } from "./Ventana";

export interface DialogoProps {
  abierto: boolean;
  titulo: string;
  mensaje?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  onConfirmar: () => void;
  onCancelar?: () => void;
  varianteConfirmar?: "azul" | "verde" | "coral";
  children?: React.ReactNode;
}

export const Dialogo: React.FC<DialogoProps> = ({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = "Aceptar",
  textoCancelar = "Cancelar",
  onConfirmar,
  onCancelar,
  varianteConfirmar = "azul",
  children,
}) => {
  if (!abierto) return null;

  return (
    <div className="ds-dialogo-fondo" role="dialog" aria-modal="true" aria-label={titulo}>
      <Ventana
        titulo={titulo}
        onCerrar={onCancelar}
        className="ds-dialogo-caja"
        pie={
          <>
            {onCancelar && (
              <BotonSecundario onClick={onCancelar}>
                {textoCancelar}
              </BotonSecundario>
            )}
            <BotonCristal variante={varianteConfirmar} onClick={onConfirmar}>
              {textoConfirmar}
            </BotonCristal>
          </>
        }
      >
        {mensaje && <p className="ds-dialogo-mensaje">{mensaje}</p>}
        {children}
      </Ventana>
    </div>
  );
};
