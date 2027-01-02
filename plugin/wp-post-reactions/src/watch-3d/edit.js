import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

const SWATCHES = [
	[ 'wppr_case_color', __( 'Case', 'wp-post-reactions' ) ],
	[ 'wppr_dial_color', __( 'Dial', 'wp-post-reactions' ) ],
	[ 'wppr_strap_color', __( 'Strap', 'wp-post-reactions' ) ],
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { watchId, height } = attributes;
	const [ state, setState ] = useState( { watches: null, error: '' } );

	// The list of Watch posts comes from the REST route of the custom post type.
	useEffect( () => {
		let ignore = false;
		apiFetch( {
			path: '/wp/v2/watches?per_page=50&orderby=date&order=desc&_fields=id,title,meta',
		} )
			.then( ( watches ) => {
				if ( ! ignore ) {
					setState( { watches, error: '' } );
				}
			} )
			.catch( ( error ) => {
				if ( ! ignore ) {
					setState( { watches: [], error: error.message } );
				}
			} );
		return () => {
			ignore = true;
		};
	}, [] );

	const { watches, error } = state;
	// Watch 0 means "the newest watch", the same rule the front end uses.
	const shown =
		watches?.find( ( item ) => item.id === watchId ) ?? watches?.[ 0 ];

	return (
		<div { ...useBlockProps( { className: 'wppr-watch3d-edit' } ) }>
			<div className="wppr-watch3d-edit__fields">
				<label htmlFor={ `wppr-watch-${ clientId }` }>
					{ __( 'Watch', 'wp-post-reactions' ) }
					<select
						id={ `wppr-watch-${ clientId }` }
						value={ watchId }
						onChange={ ( event ) =>
							setAttributes( {
								watchId: Number( event.target.value ),
							} )
						}
					>
						<option value={ 0 }>
							{ __( 'Newest watch', 'wp-post-reactions' ) }
						</option>
						{ ( watches ?? [] ).map( ( item ) => (
							<option key={ item.id } value={ item.id }>
								{ item.title.rendered }
							</option>
						) ) }
					</select>
				</label>
				<label htmlFor={ `wppr-height-${ clientId }` }>
					{ __( 'Height (px)', 'wp-post-reactions' ) }
					<input
						id={ `wppr-height-${ clientId }` }
						type="range"
						min="320"
						max="760"
						step="20"
						value={ height }
						onChange={ ( event ) =>
							setAttributes( {
								height: Number( event.target.value ),
							} )
						}
					/>
				</label>
			</div>

			{ ! watches && ! error && (
				<p className="wppr-watch3d-edit__hint">
					{ __( 'Loading…', 'wp-post-reactions' ) }
				</p>
			) }
			{ error && <p className="wppr-watch3d-edit__hint">{ error }</p> }
			{ watches && ! shown && ! error && (
				<p className="wppr-watch3d-edit__hint">
					{ __(
						'No watches yet. Add one under Watches → Add New.',
						'wp-post-reactions'
					) }
				</p>
			) }
			{ shown && (
				<div
					className="wppr-watch3d-edit__preview"
					style={ { minHeight: height / 2 } }
				>
					<strong>{ shown.title.rendered }</strong>
					<ul className="wppr-watch3d-edit__swatches">
						{ SWATCHES.map( ( [ key, label ] ) => (
							<li key={ key }>
								<span
									className="wppr-watch3d-edit__dot"
									style={ {
										background: shown.meta?.[ key ],
									} }
								/>
								{ label }
							</li>
						) ) }
					</ul>
					<p className="wppr-watch3d-edit__hint">
						{ __(
							'The 3D model is shown on the page, not in the editor.',
							'wp-post-reactions'
						) }
					</p>
				</div>
			) }
		</div>
	);
}
