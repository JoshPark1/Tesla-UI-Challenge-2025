import { useEffect } from 'react';
import { useGLTF } from '@react-three/drei';

export function ModelY(props) {
  const gltf = useGLTF('/model-y.glb');
  // const { animations } = gltf;
  // console.log(animations); //There are no animations

  useEffect(() => {
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;

        // I want to set this if any parts of the model should receive shadows
        child.receiveShadow = true;
      }
    });
  }, [gltf]);

  return <primitive object={gltf.scene} {...props} />;
}

useGLTF.preload('/model-y.glb');
