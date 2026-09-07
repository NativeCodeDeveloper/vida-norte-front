function obtenerDigitosTelefono(valor = "") {
    return String(valor ?? "").replace(/\D/g, "");
}

export function normalizarTelefonoChile(valor = "") {
    const digitos = obtenerDigitosTelefono(valor);

    if (/^569\d{8}$/.test(digitos)) return digitos;
    if (/^9\d{8}$/.test(digitos)) return `56${digitos}`;
    if (/^\d{8}$/.test(digitos)) return `569${digitos}`;

    return "";
}

export function formatearTelefonoChile(valor = "") {
    const telefonoNormalizado = normalizarTelefonoChile(valor);
    return telefonoNormalizado ? `+${telefonoNormalizado}` : "";
}

export function obtenerErrorTelefonoChile(valor = "") {
    const digitos = obtenerDigitosTelefono(valor);

    if (!digitos || normalizarTelefonoChile(digitos)) return "";

    if (digitos.startsWith("569")) {
        if (digitos.length < 11) return `Faltan ${11 - digitos.length} dígito(s)`;
        return `Sobran ${digitos.length - 11} dígito(s)`;
    }

    if (digitos.startsWith("9")) {
        if (digitos.length < 9) return `Faltan ${9 - digitos.length} dígito(s)`;
        return `Sobran ${digitos.length - 9} dígito(s)`;
    }

    if (digitos.length < 8) return `Faltan ${8 - digitos.length} dígito(s)`;
    if (digitos.length > 8) return "Formato no válido. Usa 8 dígitos o un móvil chileno completo.";

    return "";
}
