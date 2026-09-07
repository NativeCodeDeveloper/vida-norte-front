"use client";

/**
 * PhoneInput.jsx
 * Input especializado para teléfono móvil chileno.
 * - Acepta 8 dígitos, 9 dígitos con 9 inicial o el formato completo +569XXXXXXXX
 * - Normaliza automáticamente al formato +569XXXXXXXX cuando el número es válido
 * - Detecta dígitos faltantes, sobrantes y formatos que no son móviles chilenos
 *
 * Uso:
 *   <PhoneInput
 *     value={telefono}                           // "+56912345678", "912345678" o "12345678"
 *     onChange={(full) => setTelefono(full)}     // devuelve "+56912345678"
 *   />
 */

import { useEffect, useState } from "react";
import {
    formatearTelefonoChile,
    obtenerErrorTelefonoChile,
} from "@/lib/telefonoChile";

export function PhoneInput({
    value = "",
    onChange,
    className = "",
    label = "",
    disabled = false,
}) {
    const [telefonoIngresado, setTelefonoIngresado] = useState(() => String(value ?? ""));
    const [tocado, setTocado] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setTelefonoIngresado(String(value ?? ""));
    }, [value]);

    function manejarCambio(evento) {
        const entrada = evento.target.value.replace(/[^\d+]/g, "");

        setTelefonoIngresado(entrada);
        onChange?.(entrada);
        if (tocado) setError(obtenerErrorTelefonoChile(entrada));
    }

    function manejarPerdidaFoco() {
        const telefonoFormateado = formatearTelefonoChile(telefonoIngresado);
        const siguienteError = obtenerErrorTelefonoChile(telefonoIngresado);

        setTocado(true);
        setError(siguienteError);

        if (telefonoFormateado) {
            setTelefonoIngresado(telefonoFormateado);
            onChange?.(telefonoFormateado);
        }
    }

    const tieneError = tocado && !!error;
    const esValido = tocado && !!formatearTelefonoChile(telefonoIngresado);

    return (
        <div className="space-y-1">
            {label && (
                <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {label}
                </label>
            )}
            <div className="flex overflow-hidden rounded-xl border border-slate-200 transition-all focus-within:border-violet-300 focus-within:ring-2 focus-within:ring-violet-100 has-[input:focus]">
                <input
                    type="tel"
                    value={telefonoIngresado}
                    onChange={manejarCambio}
                    onBlur={manejarPerdidaFoco}
                    placeholder="+56 9 1234 5678"
                    maxLength={16}
                    disabled={disabled}
                    inputMode="numeric"
                    autoComplete="tel"
                    className={`h-10 flex-1 min-w-0 bg-white px-3 text-[13px] text-slate-800 outline-none placeholder:text-slate-400 ${
                        tieneError ? "bg-red-50" : esValido ? "bg-emerald-50/30" : ""
                    } ${className}`}
                />
                {esValido && (
                    <div className="flex items-center pr-3 bg-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                        </svg>
                    </div>
                )}
            </div>
            {tieneError && (
                <p className="flex items-center gap-1 text-[11px] font-medium text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                    </svg>
                    {error}
                </p>
            )}
            {!tocado && (
                <p className="text-[11px] text-slate-400">
                    Usa 12345678, 912345678 o +56912345678
                </p>
            )}
        </div>
    );
}
