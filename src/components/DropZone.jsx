import { useCallback, useState } from 'react';
import { STLLoader } from 'three-stdlib';

/**
 * Composant DropZone pour le chargement de fichiers STL
 */
export default function DropZone({ onFileLoaded, isDarkMode }) {
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const parseSTL = useCallback((arrayBuffer, name) => {
        setIsLoading(true);
        setError(null);

        try {
            const loader = new STLLoader();
            const geometry = loader.parse(arrayBuffer);

            // Calculer les normales si elles n'existent pas
            geometry.computeVertexNormals();

            setFileName(name);
            setIsLoading(false);

            if (onFileLoaded) {
                onFileLoaded(geometry, name);
            }
        } catch (err) {
            console.error('Erreur lors du parsing STL:', err);
            setError('Erreur lors de la lecture du fichier STL');
            setIsLoading(false);
        }
    }, [onFileLoaded]);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
            const file = files[0];

            // Vérifier l'extension
            if (!file.name.toLowerCase().endsWith('.stl')) {
                setError('Veuillez déposer un fichier .STL');
                return;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                parseSTL(event.target.result, file.name);
            };
            reader.onerror = () => {
                setError('Erreur lors de la lecture du fichier');
            };
            reader.readAsArrayBuffer(file);
        }
    }, [parseSTL]);

    const handleFileInput = useCallback((e) => {
        const files = e.target?.files;
        if (files && files.length > 0) {
            const file = files[0];

            const reader = new FileReader();
            reader.onload = (event) => {
                parseSTL(event.target.result, file.name);
            };
            reader.onerror = () => {
                setError('Erreur lors de la lecture du fichier');
            };
            reader.readAsArrayBuffer(file);
        }
    }, [parseSTL]);

    return (
        <div
            className={`dropzone ${isDragging ? 'dragging' : ''} ${isDarkMode ? 'dark' : 'light'}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <input
                type="file"
                accept=".stl"
                onChange={handleFileInput}
                className="file-input"
                id="stl-file-input"
            />

            <div className="dropzone-content">
                {isLoading ? (
                    <div className="loading">
                        <div className="spinner"></div>
                        <p>Chargement en cours...</p>
                    </div>
                ) : error ? (
                    <div className="error">
                        <span className="error-icon">⚠️</span>
                        <p>{error}</p>
                        <label htmlFor="stl-file-input" className="btn-retry">
                            Réessayer
                        </label>
                    </div>
                ) : fileName ? (
                    <div className="file-loaded">
                        <span className="success-icon">✓</span>
                        <p className="file-name">{fileName}</p>
                        <label htmlFor="stl-file-input" className="btn-change">
                            Changer de fichier
                        </label>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="upload-icon">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                        </div>
                        <p className="main-text">Déposer un fichier STL ici</p>
                        <p className="sub-text">ou</p>
                        <label htmlFor="stl-file-input" className="btn-browse">
                            Parcourir
                        </label>
                    </div>
                )}
            </div>
        </div>
    );
}
