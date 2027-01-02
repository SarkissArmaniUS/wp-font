import {
	ACESFilmicToneMapping,
	PerspectiveCamera,
	PMREMGenerator,
	Scene,
	WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildWatch } from './three/buildWatch';
import { loadWatchModel } from './three/loadWatchModel';
import { pickLoadPlan } from './load-plan';

// Starts the 3D viewer inside one block element. The data comes from data-* attributes.
export function mount( root ) {
	const stage = root.querySelector( '.wppr-watch3d__stage' );
	const note = root.querySelector( '.wppr-watch3d__note' );
	const { caseColor, dialColor, strapColor, model, lite } = root.dataset;
	const colors = {
		case: caseColor,
		dial: dialColor,
		strap: strapColor,
	};
	const reduced =
		window.matchMedia?.( '(prefers-reduced-motion: reduce)' ).matches ??
		false;

	const setNote = ( text, withButton ) => {
		note.replaceChildren( text );
		note.hidden = ! text;
		if ( withButton ) {
			const button = document.createElement( 'button' );
			button.type = 'button';
			button.className = 'wppr-watch3d__btn';
			button.textContent = 'Load full quality';
			button.addEventListener( 'click', withButton );
			note.append( ' ', button );
		}
	};

	const renderer = new WebGLRenderer( { antialias: true, alpha: true } );
	renderer.setPixelRatio( Math.min( window.devicePixelRatio || 1, 2 ) );
	renderer.toneMapping = ACESFilmicToneMapping;
	stage.replaceChildren( renderer.domElement );

	// A studio-like environment gives the metal something to reflect.
	const pmrem = new PMREMGenerator( renderer );
	const scene = new Scene();
	scene.environment = pmrem.fromScene( new RoomEnvironment(), 0.04 ).texture;

	const camera = new PerspectiveCamera( 30, 1, 0.1, 50 );
	camera.position.set( 0, 0, 8.4 );

	const controls = new OrbitControls( camera, renderer.domElement );
	controls.enablePan = false;
	// Scrolling the page should not zoom the watch by accident.
	controls.enableZoom = false;
	controls.enableDamping = ! reduced;

	const resize = () => {
		const { clientWidth, clientHeight } = stage;
		if ( ! clientWidth || ! clientHeight ) {
			return;
		}
		renderer.setSize( clientWidth, clientHeight, false );
		camera.aspect = clientWidth / clientHeight;
		camera.updateProjectionMatrix();
	};
	new window.ResizeObserver( resize ).observe( stage );
	resize();

	let current = null;
	const swap = ( next ) => {
		if ( current ) {
			scene.remove( current.group );
			current.dispose();
		}
		current = next;
		scene.add( next.group );
	};
	const showBuilt = () => swap( buildWatch( colors ) );

	// Rendering pauses while the block is off screen.
	let visible = true;
	new window.IntersectionObserver( ( [ entry ] ) => {
		visible = entry.isIntersecting;
	} ).observe( stage );

	let last = 0;
	const loop = ( time ) => {
		window.requestAnimationFrame( loop );
		if ( ! visible || ! current ) {
			last = time;
			return;
		}
		const seconds = Math.min( ( time - last ) / 1000, 0.1 );
		last = time;
		current.setTime?.( new Date(), { smooth: ! reduced } );
		current.update?.( seconds );
		current.group.rotation.set(
			-0.12,
			reduced ? 0 : Math.sin( time / 1700 ) * 0.35,
			0
		);
		controls.update();
		renderer.render( scene, camera );
	};
	window.requestAnimationFrame( loop );

	const fail = ( error ) => {
		// eslint-disable-next-line no-console
		console.warn(
			'Could not load the 3D model, showing a simple watch',
			error
		);
		showBuilt();
		setNote( 'Could not load the model file, showing a simple watch.' );
	};

	const loadFull = async () => {
		setNote(
			'Slow connection: lighter textures for now, the full quality is loading…'
		);
		try {
			swap( await loadWatchModel( model ) );
			setNote( '' );
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.warn( 'Could not load the full model', error );
			setNote(
				'Could not load the full quality, keeping the lighter textures.'
			);
		}
	};

	if ( ! model ) {
		// No model file: the watch is built from the colors set in WordPress.
		showBuilt();
		root.dataset.ready = 'built';
		return;
	}

	setNote( 'Loading 3D model…' );
	const plan = pickLoadPlan( Boolean( lite ) );
	const first = plan === 'full' ? model : lite;
	loadWatchModel( first )
		.then( ( loaded ) => {
			swap( loaded );
			root.dataset.ready = 'model';
			if ( plan === 'full' ) {
				setNote( '' );
			} else if ( plan === 'lite-then-full' ) {
				loadFull();
			} else {
				setNote(
					'Data saver is on, so lighter textures are shown.',
					loadFull
				);
			}
		} )
		.catch( ( error ) => {
			fail( error );
			root.dataset.ready = 'built';
		} );
}
