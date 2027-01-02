// Front-end entry: starts each 3D watch when it gets close to the screen.
// Three.js is a separate chunk, so pages without the block never download it.
const roots = document.querySelectorAll( '.wppr-watch3d' );

const supportsWebGL = () => {
	try {
		return !! document.createElement( 'canvas' ).getContext( 'webgl2' );
	} catch {
		return false;
	}
};

const start = ( root ) => {
	const note = root.querySelector( '.wppr-watch3d__note' );
	if ( ! supportsWebGL() ) {
		note.textContent = '3D view needs WebGL, which is not available here.';
		note.hidden = false;
		return;
	}
	import( /* webpackChunkName: "watch-3d-viewer" */ './viewer' )
		.then( ( { mount } ) => mount( root ) )
		.catch( () => {
			note.textContent = 'Could not start the 3D viewer.';
			note.hidden = false;
		} );
};

if ( 'IntersectionObserver' in window ) {
	const observer = new window.IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					observer.unobserve( entry.target );
					start( entry.target );
				}
			} );
		},
		{ rootMargin: '200px' }
	);
	roots.forEach( ( root ) => observer.observe( root ) );
} else {
	roots.forEach( start );
}
