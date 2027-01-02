import { AnimationMixer, Box3, Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// Size of the longest side, a bit smaller than the viewer so the whole watch fits.
const TARGET_SIZE = 3.7;

// Frees the geometry, materials and textures of a loaded model.
function disposeObject( root ) {
	root.traverse( ( node ) => {
		if ( ! node.isMesh ) {
			return;
		}
		node.geometry.dispose();
		const materials = Array.isArray( node.material )
			? node.material
			: [ node.material ];
		materials.forEach( ( material ) => {
			Object.values( material ).forEach(
				( value ) => value?.isTexture && value.dispose()
			);
			material.dispose();
		} );
	} );
}

// Loads a glTF/GLB watch, centers it and scales it to the same size as the built watch.
export async function loadWatchModel( url ) {
	// Models are compressed with meshopt, which the loader decodes with this small helper.
	const loader = new GLTFLoader().setMeshoptDecoder( MeshoptDecoder );
	const gltf = await loader.loadAsync( url );
	const scene = gltf.scene;

	const box = new Box3().setFromObject( scene );
	const size = box.getSize( new Vector3() );
	scene.position.copy( box.getCenter( new Vector3() ) ).multiplyScalar( -1 );

	const group = new Group();
	group.scale.setScalar( TARGET_SIZE / Math.max( size.x, size.y, size.z ) );
	group.add( scene );

	// Plays the animations of the file, for example a moving second hand.
	const mixer = new AnimationMixer( scene );
	gltf.animations.forEach( ( clip ) => mixer.clipAction( clip ).play() );

	return {
		group,
		update: ( seconds ) => mixer.update( seconds ),
		dispose() {
			mixer.stopAllAction();
			disposeObject( scene );
		},
	};
}
