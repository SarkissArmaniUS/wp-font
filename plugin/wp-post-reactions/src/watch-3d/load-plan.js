// Decides how to load a model that has a lighter version, based on the visitor's connection.
// Only Chromium browsers expose the connection, so others get the full model right away.
export function pickLoadPlan(
	hasLite,
	connection = globalThis.navigator?.connection
) {
	if ( ! hasLite ) {
		return 'full';
	}
	if ( connection?.saveData ) {
		return 'lite-only';
	}
	if ( [ 'slow-2g', '2g', '3g' ].includes( connection?.effectiveType ) ) {
		return 'lite-then-full';
	}
	return 'full';
}
