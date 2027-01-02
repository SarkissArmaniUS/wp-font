import {
	BoxGeometry,
	CircleGeometry,
	Color,
	CylinderGeometry,
	Group,
	Mesh,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { contrastColor, handAngles } from './clock';

// Builds a watch from basic shapes. The dial faces +Z and the strap runs along Y.
export function buildWatch( colors ) {
	const group = new Group();
	const geometries = [];
	const materials = [];
	const track = ( list, item ) => {
		list.push( item );
		return item;
	};
	const material = ( m ) => track( materials, m );
	const mesh = ( geometry, mat ) =>
		new Mesh( track( geometries, geometry ), mat );

	const metal = material(
		new MeshStandardMaterial( {
			color: colors.case,
			metalness: 0.95,
			roughness: 0.22,
		} )
	);
	const dialMat = material(
		new MeshStandardMaterial( {
			color: colors.dial,
			metalness: 0,
			roughness: 0.85,
			envMapIntensity: 0.35,
		} )
	);
	const strapMat = material(
		new MeshStandardMaterial( {
			color: colors.strap,
			metalness: 0.05,
			roughness: 0.8,
		} )
	);
	const inkMat = material(
		new MeshStandardMaterial( {
			color: contrastColor( colors.dial ),
			metalness: 0.3,
			roughness: 0.4,
		} )
	);
	const secondMat = material(
		new MeshStandardMaterial( {
			color: '#d63b2f',
			metalness: 0.2,
			roughness: 0.4,
		} )
	);
	const glassMat = material(
		new MeshPhysicalMaterial( {
			color: '#ffffff',
			metalness: 0,
			roughness: 0.05,
			transparent: true,
			opacity: 0.06,
			clearcoat: 1,
		} )
	);

	// Cylinders are turned so that their axis points at the viewer.
	const disc = ( radius, height, mat, z ) => {
		const m = mesh(
			new CylinderGeometry( radius, radius, height, 72 ),
			mat
		);
		m.rotation.x = Math.PI / 2;
		m.position.z = z;
		group.add( m );
		return m;
	};

	disc( 1, 0.34, metal, 0 );
	const bezel = mesh( new TorusGeometry( 0.92, 0.08, 20, 72 ), metal );
	bezel.position.z = 0.17;
	group.add( bezel );

	const dial = mesh( new CircleGeometry( 0.86, 72 ), dialMat );
	dial.position.z = 0.172;
	group.add( dial );
	disc( 0.85, 0.02, glassMat, 0.25 );

	// Hour markers: longer ones at 12, 3, 6 and 9.
	for ( let i = 0; i < 12; i += 1 ) {
		const big = i % 3 === 0;
		const angle = ( i / 12 ) * Math.PI * 2;
		const marker = mesh(
			new BoxGeometry( big ? 0.07 : 0.035, big ? 0.2 : 0.12, 0.02 ),
			inkMat
		);
		marker.position.set(
			Math.sin( angle ) * 0.7,
			Math.cos( angle ) * 0.7,
			0.19
		);
		marker.rotation.z = -angle;
		group.add( marker );
	}

	// Each hand sits in a pivot group at the center, so rotating the group turns the hand.
	const hand = ( length, width, tail, z, mat ) => {
		const geometry = new BoxGeometry( width, length + tail, 0.012 );
		geometry.translate( 0, ( length - tail ) / 2, 0 );
		const m = mesh( geometry, mat );
		m.position.z = z;
		const pivot = new Group();
		pivot.add( m );
		group.add( pivot );
		return pivot;
	};
	const hands = {
		hour: hand( 0.42, 0.07, 0.1, 0.205, inkMat ),
		minute: hand( 0.66, 0.05, 0.1, 0.22, inkMat ),
		second: hand( 0.74, 0.018, 0.2, 0.235, secondMat ),
	};
	disc( 0.05, 0.05, metal, 0.24 );

	const crown = mesh( new CylinderGeometry( 0.1, 0.1, 0.2, 24 ), metal );
	crown.rotation.z = Math.PI / 2;
	crown.position.x = 1.06;
	group.add( crown );

	// Lugs on all four corners of the case.
	for ( const x of [ -0.5, 0.5 ] ) {
		for ( const y of [ -1, 1 ] ) {
			const lug = mesh(
				new RoundedBoxGeometry( 0.18, 0.42, 0.26, 4, 0.05 ),
				metal
			);
			lug.position.set( x, y, 0 );
			group.add( lug );
		}
	}
	// Each strap half hangs on a hinge at the lugs, so it bends back from the case.
	const strapLength = 1.15;
	const stitchMat = material(
		new MeshStandardMaterial( {
			color: new Color( colors.strap ).offsetHSL( 0, 0, 0.2 ),
			roughness: 0.9,
			metalness: 0,
		} )
	);
	const holeMat = material(
		new MeshStandardMaterial( {
			color: '#0b0b0d',
			roughness: 1,
			metalness: 0,
		} )
	);
	for ( const side of [ 1, -1 ] ) {
		const hinge = new Group();
		hinge.position.set( 0, side * 0.98, -0.02 );
		hinge.rotation.x = -side * 0.28;
		const strap = mesh(
			new RoundedBoxGeometry( 0.78, strapLength, 0.12, 4, 0.05 ),
			strapMat
		);
		strap.position.y = side * ( strapLength / 2 );
		hinge.add( strap );

		// Stitching along both edges (child of the strap, so it follows the bend).
		for ( const x of [ -0.3, 0.3 ] ) {
			const stitch = mesh(
				new BoxGeometry( 0.012, strapLength - 0.12, 0.004 ),
				stitchMat
			);
			stitch.position.set( x, 0, 0.061 );
			strap.add( stitch );
		}
		// Buckle holes on the lower half only.
		if ( side === -1 ) {
			for ( let i = 0; i < 4; i += 1 ) {
				const hole = mesh( new CircleGeometry( 0.04, 24 ), holeMat );
				hole.position.set( 0, -0.1 - i * 0.12, 0.062 );
				strap.add( hole );
			}
		}
		group.add( hinge );
	}

	return {
		group,
		hands,
		// Moves the hands to the given time.
		setTime( date, options ) {
			const angles = handAngles( date, options );
			hands.hour.rotation.z = -angles.hour;
			hands.minute.rotation.z = -angles.minute;
			hands.second.rotation.z = -angles.second;
		},
		dispose() {
			geometries.forEach( ( g ) => g.dispose() );
			materials.forEach( ( m ) => m.dispose() );
		},
	};
}
