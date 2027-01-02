// Light ink on dark backgrounds and dark ink on light ones, so markers and hands stay readable.
export function contrastColor( hex ) {
	const full =
		hex.length === 4
			? `#${ [ ...hex.slice( 1 ) ].map( ( c ) => c + c ).join( '' ) }`
			: hex;
	const [ r, g, b ] = [ 1, 3, 5 ].map( ( i ) =>
		parseInt( full.slice( i, i + 2 ), 16 )
	);
	const luminance = ( 0.299 * r + 0.587 * g + 0.114 * b ) / 255;
	return luminance < 0.5 ? '#f2eee3' : '#1b1f2a';
}

// Hand angles in radians, clockwise from 12 o'clock. Without "smooth" the second hand ticks.
export function handAngles( date, { smooth = true } = {} ) {
	const seconds =
		date.getSeconds() + ( smooth ? date.getMilliseconds() / 1000 : 0 );
	const minutes = date.getMinutes() + seconds / 60;
	const hours = ( date.getHours() % 12 ) + minutes / 60;
	const full = Math.PI * 2;
	return {
		hour: ( hours / 12 ) * full,
		minute: ( minutes / 60 ) * full,
		second: ( seconds / 60 ) * full,
	};
}
