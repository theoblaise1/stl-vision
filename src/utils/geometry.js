/**
 * Calcule le volume d'une géométrie en utilisant la méthode des tétraèdres signés
 * @param {BufferGeometry} geometry - La géométrie Three.js
 * @returns {number} Volume en unités cubiques
 */
export function calculateVolume(geometry) {
    if (!geometry || !geometry.attributes || !geometry.attributes.position) {
        return 0;
    }

    const position = geometry.attributes.position;
    let volume = 0;

    // Parcourir chaque triangle (3 vertices par face)
    for (let i = 0; i < position.count; i += 3) {
        // Obtenir les trois sommets du triangle
        const v1 = {
            x: position.getX(i),
            y: position.getY(i),
            z: position.getZ(i)
        };
        const v2 = {
            x: position.getX(i + 1),
            y: position.getY(i + 1),
            z: position.getZ(i + 1)
        };
        const v3 = {
            x: position.getX(i + 2),
            y: position.getY(i + 2),
            z: position.getZ(i + 2)
        };

        // Calcul du volume du tétraèdre signé formé par le triangle et l'origine
        // Volume = (1/6) * |v1 · (v2 × v3)|
        volume += signedVolumeOfTriangle(v1, v2, v3);
    }

    return Math.abs(volume);
}

/**
 * Calcule le volume signé d'un tétraèdre formé par un triangle et l'origine
 */
function signedVolumeOfTriangle(v1, v2, v3) {
    return (
        v1.x * (v2.y * v3.z - v2.z * v3.y) +
        v1.y * (v2.z * v3.x - v2.x * v3.z) +
        v1.z * (v2.x * v3.y - v2.y * v3.x)
    ) / 6.0;
}

/**
 * Calcule la surface totale d'une géométrie (somme des aires des triangles)
 * @param {BufferGeometry} geometry - La géométrie Three.js
 * @returns {number} Surface en unités carrées (mm²)
 */
export function calculateSurfaceArea(geometry) {
    if (!geometry || !geometry.attributes || !geometry.attributes.position) {
        return 0;
    }

    const position = geometry.attributes.position;
    let totalArea = 0;

    // Parcourir chaque triangle (3 vertices par face)
    for (let i = 0; i < position.count; i += 3) {
        // Obtenir les trois sommets du triangle
        const v1 = {
            x: position.getX(i),
            y: position.getY(i),
            z: position.getZ(i)
        };
        const v2 = {
            x: position.getX(i + 1),
            y: position.getY(i + 1),
            z: position.getZ(i + 1)
        };
        const v3 = {
            x: position.getX(i + 2),
            y: position.getY(i + 2),
            z: position.getZ(i + 2)
        };

        // Calculer l'aire du triangle avec le produit vectoriel
        // Vecteurs des côtés
        const ax = v2.x - v1.x, ay = v2.y - v1.y, az = v2.z - v1.z;
        const bx = v3.x - v1.x, by = v3.y - v1.y, bz = v3.z - v1.z;

        // Produit vectoriel
        const cx = ay * bz - az * by;
        const cy = az * bx - ax * bz;
        const cz = ax * by - ay * bx;

        // Aire = 1/2 * |produit vectoriel|
        totalArea += 0.5 * Math.sqrt(cx * cx + cy * cy + cz * cz);
    }

    return totalArea;
}

/**
 * Calcule la bounding box d'une géométrie
 * @param {BufferGeometry} geometry - La géométrie Three.js
 * @returns {Object} Dimensions {x, y, z} en unités
 */
export function calculateBoundingBox(geometry) {
    if (!geometry) {
        return { x: 0, y: 0, z: 0 };
    }

    geometry.computeBoundingBox();
    const box = geometry.boundingBox;

    if (!box) {
        return { x: 0, y: 0, z: 0 };
    }

    return {
        x: box.max.x - box.min.x,
        y: box.max.y - box.min.y,
        z: box.max.z - box.min.z
    };
}

/**
 * Calcule le poids estimé en grammes
 * @param {number} volumeMM3 - Volume en mm³
 * @param {number} density - Densité en g/cm³
 * @param {number} infill - Pourcentage de remplissage (0-100)
 * @returns {number} Poids en grammes
 */
export function calculateWeight(volumeMM3, density, infill) {
    // Convertir mm³ en cm³
    const volumeCM3 = volumeMM3 / 1000;

    // Formule : Volume * Densité * (Remplissage * 0.85 + 0.15)
    // 0.15 représente les murs, top et bottom layers
    const infillFactor = (infill / 100) * 0.85 + 0.15;

    return volumeCM3 * density * infillFactor;
}

/**
 * Calcule le coût estimé en euros
 * @param {number} weightG - Poids en grammes
 * @param {number} pricePerKg - Prix du filament en €/kg
 * @returns {number} Coût en euros
 */
export function calculateCost(weightG, pricePerKg) {
    return (weightG / 1000) * pricePerKg;
}

/**
 * Densités et prix des matériaux
 */
export const MATERIALS = {
    PLA: { name: 'PLA', density: 1.24, pricePerKg: 20 },
    ABS: { name: 'ABS', density: 1.04, pricePerKg: 22 },
    PETG: { name: 'PETG', density: 1.27, pricePerKg: 25 },
    TPU: { name: 'TPU', density: 1.21, pricePerKg: 35 }
};
