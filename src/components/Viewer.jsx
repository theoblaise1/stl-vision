import { useRef, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, GizmoHelper, GizmoViewport } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Composant pour afficher le modèle STL
 */
function Model({ geometry, onModelLoaded, isDarkMode }) {
    const meshRef = useRef();
    const [modelHeight, setModelHeight] = useState(0);

    useEffect(() => {
        if (geometry && meshRef.current) {
            // Cloner la géométrie pour la manipuler
            const geo = geometry.clone();

            // Appliquer une rotation de -90° sur X pour redresser les modèles Z-up
            geo.rotateX(-Math.PI / 2);

            // Centrer la géométrie
            geo.computeBoundingBox();
            const box = geo.boundingBox;
            const center = new THREE.Vector3();
            box.getCenter(center);
            geo.translate(-center.x, -center.y, -center.z);

            // Recalculer la bounding box après centrage
            geo.computeBoundingBox();
            const height = geo.boundingBox.max.y - geo.boundingBox.min.y;
            setModelHeight(height);

            // Mettre à jour la géométrie du mesh
            meshRef.current.geometry = geo;

            // Notifier le parent
            if (onModelLoaded) {
                onModelLoaded({
                    height,
                    geometry: geo
                });
            }
        }
    }, [geometry, onModelLoaded]);

    if (!geometry) return null;

    // Couleur adaptée au thème : plus claire en dark mode, plus sombre en light mode
    const modelColor = isDarkMode ? '#3da0ff' : '#1a6fd4';

    return (
        <mesh ref={meshRef} position={[0, 0, 0]}>
            <meshStandardMaterial
                color={modelColor}
                side={THREE.DoubleSide}
                flatShading={false}
            />
        </mesh>
    );
}

/**
 * Composant pour la grille dynamique
 */
function DynamicGrid({ modelHeight, isDarkMode }) {
    // Positionner la grille sous l'objet
    const gridY = modelHeight ? -modelHeight / 2 : 0;

    return (
        <Grid
            position={[0, gridY, 0]}
            args={[400, 400]}
            cellSize={10}
            cellThickness={0.5}
            cellColor={isDarkMode ? '#404040' : '#c0c0c0'}
            sectionSize={50}
            sectionThickness={1}
            sectionColor={isDarkMode ? '#606060' : '#909090'}
            fadeDistance={500}
            fadeStrength={1}
            followCamera={false}
            infiniteGrid={false}
        />
    );
}

/**
 * Setup de la caméra avec les contrôles style Thingiverse
 */
function CameraController({ modelHeight, onResetView }) {
    const { camera } = useThree();
    const controlsRef = useRef();

    // Fonction de reset de la vue
    const resetView = () => {
        const distance = Math.max(150, modelHeight * 2);
        camera.position.set(distance * 0.7, distance * 0.5, distance * 0.7);
        camera.lookAt(0, 0, 0);

        if (controlsRef.current) {
            controlsRef.current.target.set(0, 0, 0);
            controlsRef.current.update();
        }
    };

    useEffect(() => {
        // Positionner la caméra pour avoir une bonne vue initiale
        resetView();
    }, [camera, modelHeight]);

    // Exposer la fonction resetView au parent
    useEffect(() => {
        if (onResetView) {
            onResetView.current = resetView;
        }
    }, [onResetView, modelHeight]);

    return (
        <OrbitControls
            ref={controlsRef}
            enableDamping={true}
            dampingFactor={0.1}
            rotateSpeed={0.8}
            panSpeed={0.8}
            zoomSpeed={1.2}
            mouseButtons={{
                LEFT: THREE.MOUSE.ROTATE,
                MIDDLE: THREE.MOUSE.DOLLY,
                RIGHT: THREE.MOUSE.PAN
            }}
            minDistance={10}
            maxDistance={1000}
            target={[0, 0, 0]}
        />
    );
}

/**
 * Indicateur d'axes (Gizmo) en bas à gauche
 */
function AxesIndicator() {
    return (
        <GizmoHelper alignment="bottom-left" margin={[60, 60]}>
            <GizmoViewport
                axisColors={['#ff4444', '#44ff44', '#4488ff']}
                labelColor="white"
                hideNegativeAxes={false}
            />
        </GizmoHelper>
    );
}

/**
 * Composant principal Viewer 3D
 */
export default function Viewer({ geometry, isDarkMode, onResetViewRef }) {
    const [modelHeight, setModelHeight] = useState(0);

    const handleModelLoaded = (data) => {
        setModelHeight(data.height);
    };

    return (
        <div className="viewer-container">
            <Canvas
                camera={{ fov: 45, near: 0.1, far: 2000, position: [150, 100, 150] }}
                style={{ background: isDarkMode ? '#1a1a2e' : '#f0f0f5' }}
            >
                {/* Éclairage */}
                <ambientLight intensity={0.4} />
                <pointLight position={[100, 200, 100]} intensity={1} />
                <pointLight position={[-100, 100, -100]} intensity={0.5} />
                <directionalLight position={[0, 200, 0]} intensity={0.3} />

                {/* Modèle 3D */}
                <Model geometry={geometry} onModelLoaded={handleModelLoaded} isDarkMode={isDarkMode} />

                {/* Grille */}
                <DynamicGrid modelHeight={modelHeight} isDarkMode={isDarkMode} />

                {/* Contrôles caméra style Thingiverse */}
                <CameraController modelHeight={modelHeight} onResetView={onResetViewRef} />

                {/* Indicateur d'axes */}
                <AxesIndicator />
            </Canvas>
        </div>
    );
}
