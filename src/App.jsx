import { useState, useCallback, useEffect, useRef } from 'react';
import Viewer from './components/Viewer';
import DropZone from './components/DropZone';
import { calculateVolume, calculateBoundingBox, calculateWeight, calculateSurfaceArea, calculateCost, MATERIALS } from './utils/geometry';

function App() {
    // État pour le fichier STL
    const [geometry, setGeometry] = useState(null);
    const [fileName, setFileName] = useState(null);

    // Ref pour le reset de la vue
    const resetViewRef = useRef(null);

    // État pour les statistiques
    const [stats, setStats] = useState({
        volume: 0,
        dimensions: { x: 0, y: 0, z: 0 },
        weight: 0,
        surfaceArea: 0,
        cost: 0
    });

    // État pour les paramètres
    const [material, setMaterial] = useState('PLA');
    const [infill, setInfill] = useState(20);
    const [isDarkMode, setIsDarkMode] = useState(true);

    // Charger la préférence de thème
    useEffect(() => {
        const savedTheme = localStorage.getItem('stl-vision-theme');
        if (savedTheme !== null) {
            setIsDarkMode(savedTheme === 'dark');
        }
    }, []);

    // Sauvegarder la préférence de thème
    useEffect(() => {
        localStorage.setItem('stl-vision-theme', isDarkMode ? 'dark' : 'light');
        document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
    }, [isDarkMode]);

    // Recalculer le poids et coût quand les paramètres changent
    useEffect(() => {
        if (stats.volume > 0) {
            const mat = MATERIALS[material];
            const weight = calculateWeight(stats.volume, mat.density, infill);
            const cost = calculateCost(weight, mat.pricePerKg);
            setStats(prev => ({ ...prev, weight, cost }));
        }
    }, [material, infill, stats.volume]);

    // Callback pour le chargement de fichier
    const handleFileLoaded = useCallback((geo, name) => {
        setGeometry(geo);
        setFileName(name);

        // Calculer les statistiques
        const volume = calculateVolume(geo);
        const dimensions = calculateBoundingBox(geo);
        const surfaceArea = calculateSurfaceArea(geo);
        const mat = MATERIALS[material];
        const weight = calculateWeight(volume, mat.density, infill);
        const cost = calculateCost(weight, mat.pricePerKg);

        setStats({ volume, dimensions, weight, surfaceArea, cost });
    }, [material, infill]);

    // Centrer la vue
    const handleCenterView = useCallback(() => {
        if (resetViewRef.current) {
            resetViewRef.current();
        }
    }, []);

    // Formater les valeurs pour l'affichage
    const formatVolume = (vol) => {
        const cm3 = vol / 1000; // mm³ vers cm³
        return cm3.toFixed(2);
    };

    const formatSurfaceArea = (area) => {
        const cm2 = area / 100; // mm² vers cm²
        return cm2.toFixed(2);
    };

    const formatDimension = (dim) => dim.toFixed(1);
    const formatWeight = (w) => w.toFixed(1);
    const formatCost = (c) => c.toFixed(2);

    return (
        <div className={`app ${isDarkMode ? 'dark' : 'light'}`}>
            {/* Header */}
            <header className="header">
                <div className="logo">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path d="M2 17l10 5 10-5" />
                        <path d="M2 12l10 5 10-5" />
                    </svg>
                    <h1>STL Vision</h1>
                </div>
                <div className="header-actions">
                    {geometry && (
                        <button
                            className="btn-center"
                            onClick={handleCenterView}
                            title="Centrer la vue"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                            </svg>
                            Centrer
                        </button>
                    )}
                    <button
                        className="theme-toggle"
                        onClick={() => setIsDarkMode(!isDarkMode)}
                        title={isDarkMode ? 'Mode clair' : 'Mode sombre'}
                    >
                        {isDarkMode ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="5" />
                                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                            </svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </svg>
                        )}
                    </button>
                </div>
            </header>

            <main className="main">
                {/* Sidebar */}
                <aside className="sidebar">
                    {/* Zone de drop */}
                    <section className="panel">
                        <h2>Fichier</h2>
                        <DropZone onFileLoaded={handleFileLoaded} isDarkMode={isDarkMode} />
                    </section>

                    {/* Statistiques */}
                    {geometry && (
                        <>
                            <section className="panel stats-panel">
                                <h2>Dimensions</h2>
                                <div className="stat-grid">
                                    <div className="stat-item">
                                        <span className="stat-label">X</span>
                                        <span className="stat-value">{formatDimension(stats.dimensions.x)} mm</span>
                                    </div>
                                    <div className="stat-item">
                                        <span className="stat-label">Y</span>
                                        <span className="stat-value">{formatDimension(stats.dimensions.y)} mm</span>
                                    </div>
                                    <div className="stat-item">
                                        <span className="stat-label">Z</span>
                                        <span className="stat-value">{formatDimension(stats.dimensions.z)} mm</span>
                                    </div>
                                </div>
                            </section>

                            <section className="panel stats-panel">
                                <h2>Mesures</h2>
                                <div className="stat-grid-2">
                                    <div className="stat-item">
                                        <span className="stat-label">Volume</span>
                                        <span className="stat-value">{formatVolume(stats.volume)} cm³</span>
                                    </div>
                                    <div className="stat-item">
                                        <span className="stat-label">Surface</span>
                                        <span className="stat-value">{formatSurfaceArea(stats.surfaceArea)} cm²</span>
                                    </div>
                                </div>
                            </section>

                            <section className="panel">
                                <h2>Estimation</h2>

                                {/* Sélection matériau */}
                                <div className="form-group">
                                    <label htmlFor="material">Matériau</label>
                                    <select
                                        id="material"
                                        value={material}
                                        onChange={(e) => setMaterial(e.target.value)}
                                    >
                                        {Object.entries(MATERIALS).map(([key, mat]) => (
                                            <option key={key} value={key}>
                                                {mat.name} ({mat.pricePerKg}€/kg)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Slider remplissage */}
                                <div className="form-group">
                                    <label htmlFor="infill">Remplissage: {infill}%</label>
                                    <input
                                        type="range"
                                        id="infill"
                                        min="0"
                                        max="100"
                                        step="5"
                                        value={infill}
                                        onChange={(e) => setInfill(Number(e.target.value))}
                                    />
                                </div>

                                <div className="estimation-results">
                                    <div className="stat-row">
                                        <span className="stat-label-inline">Poids</span>
                                        <span className="stat-value-inline">{formatWeight(stats.weight)} g</span>
                                    </div>
                                    <div className="stat-row cost-row">
                                        <span className="stat-label-inline">Coût filament</span>
                                        <span className="stat-value-inline cost">{formatCost(stats.cost)} €</span>
                                    </div>
                                </div>
                            </section>
                        </>
                    )}
                </aside>

                {/* Zone de visualisation 3D */}
                <div className="viewer-wrapper">
                    {geometry ? (
                        <Viewer
                            geometry={geometry}
                            isDarkMode={isDarkMode}
                            onResetViewRef={resetViewRef}
                        />
                    ) : (
                        <div className="viewer-placeholder">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                <path d="M2 17l10 5 10-5" />
                                <path d="M2 12l10 5 10-5" />
                            </svg>
                            <p>Chargez un fichier STL pour commencer</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;
