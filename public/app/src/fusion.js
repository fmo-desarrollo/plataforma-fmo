/* Fusión de tres vías para los datos compartidos (D1). Cuando dos personas
   guardan la misma clave casi al tiempo, en lugar de rechazar al segundo se
   combinan los cambios de ambos respecto de la versión de la que partieron:
     base   = lo que este navegador tenía la última vez que sincronizó;
     local  = lo que tiene ahora (sus cambios);
     remoto = lo que hay en el servidor (los cambios de los demás).
   Reglas: lo que solo cambió un lado se toma de ese lado; los objetos se
   combinan campo a campo; las listas de objetos con id (o nombre) se combinan
   elemento a elemento (altas, bajas y cambios de cada lado); si ambos cambiaron
   el mismo valor simple, gana el cambio local (el de quien guarda ahora). */
(function () {
  const igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  const esObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const llave = x => (x && typeof x === 'object' && !Array.isArray(x)) ? (x.id != null ? 'id:' + x.id : x.nombre != null ? 'n:' + x.nombre : null) : null;
  const conLlave = arr => Array.isArray(arr) && arr.length > 0 && arr.every(x => llave(x) != null);
  const FALTA = undefined;

  function fusionar(base, local, remoto) {
    if (igual(local, base)) return remoto;
    if (igual(remoto, base)) return local;
    if (igual(local, remoto)) return local;
    if (esObj(local) && esObj(remoto)) {
      const b = esObj(base) ? base : {};
      const out = {};
      for (const k of new Set([...Object.keys(remoto), ...Object.keys(local)])) {
        const enL = k in local, enR = k in remoto, enB = k in b;
        if (enL && enR) out[k] = fusionar(b[k], local[k], remoto[k]);
        else if (enL) { if (!(enB && igual(local[k], b[k]))) out[k] = local[k]; }   // borrado remoto de algo que local no tocó
        else if (enR) { if (!(enB && igual(remoto[k], b[k]))) out[k] = remoto[k]; } // borrado local de algo que remoto no tocó
      }
      return out;
    }
    if (Array.isArray(local) && Array.isArray(remoto) && (conLlave(local) || conLlave(remoto)) &&
        local.every(x => llave(x) != null) && remoto.every(x => llave(x) != null)) {
      const b = Array.isArray(base) ? base : [];
      const mB = new Map(b.filter(x => llave(x) != null).map(x => [llave(x), x]));
      const mL = new Map(local.map(x => [llave(x), x]));
      const mR = new Map(remoto.map(x => [llave(x), x]));
      const out = [];
      const vistos = new Set();
      const resolver = k => {
        const xB = mB.get(k), xL = mL.get(k), xR = mR.get(k);
        if (xL !== FALTA && xR !== FALTA) return fusionar(xB, xL, xR);
        if (xL !== FALTA) return (xB !== FALTA && igual(xL, xB)) ? FALTA : xL; // remoto lo borró y local no lo cambió
        if (xR !== FALTA) return (xB !== FALTA && igual(xR, xB)) ? FALTA : xR; // local lo borró y remoto no lo cambió
        return FALTA;
      };
      // Orden: el del local (respeta altas al inicio), y luego lo nuevo del remoto.
      [...local, ...remoto].forEach(x => {
        const k = llave(x); if (vistos.has(k)) return; vistos.add(k);
        const v = resolver(k); if (v !== FALTA) out.push(v);
      });
      return out;
    }
    return local;
  }
  window.fmoFusionar = fusionar;
})();
