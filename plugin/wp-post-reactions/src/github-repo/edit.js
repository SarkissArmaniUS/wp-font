import { __ } from '@wordpress/i18n';
import { useBlockProps, PlainText } from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export default function Edit( { attributes, setAttributes } ) {
	const { repo } = attributes;
	const valid = REPO_PATTERN.test( repo );
	const [ result, setResult ] = useState( {
		repo: '',
		data: null,
		error: '',
	} );

	// Load a preview from the plugin route, debounced while typing.
	useEffect( () => {
		if ( ! valid ) {
			return;
		}
		let ignore = false;
		const timer = setTimeout( () => {
			apiFetch( {
				path: `/wpfront/v1/github-repo?repo=${ encodeURIComponent( repo ) }`,
			} )
				.then( ( data ) => {
					if ( ! ignore ) {
						setResult( { repo, data, error: '' } );
					}
				} )
				.catch( ( error ) => {
					if ( ! ignore ) {
						setResult( { repo, data: null, error: error.message } );
					}
				} );
		}, 500 );

		return () => {
			ignore = true;
			clearTimeout( timer );
		};
	}, [ repo, valid ] );

	// The stored result counts only while it belongs to the current repo.
	const current = result.repo === repo ? result : null;

	return (
		<div { ...useBlockProps( { className: 'wppr-github' } ) }>
			<PlainText
				className="wppr-github__input"
				value={ repo }
				onChange={ ( value ) =>
					setAttributes( { repo: value.trim() } )
				}
				placeholder="owner/name"
				aria-label={ __(
					'GitHub repository (owner/name)',
					'wp-post-reactions'
				) }
			/>
			{ ! valid && (
				<p className="wppr-github__hint">
					{ __( 'Use the format owner/name.', 'wp-post-reactions' ) }
				</p>
			) }
			{ valid && ! current && (
				<p className="wppr-github__hint">
					{ __( 'Loading…', 'wp-post-reactions' ) }
				</p>
			) }
			{ current?.error && (
				<p className="wppr-github__hint">{ current.error }</p>
			) }
			{ current?.data && (
				<div className="wppr-github__card">
					<strong className="wppr-github__name">
						{ current.data.name }
					</strong>
					{ current.data.description && (
						<p className="wppr-github__desc">
							{ current.data.description }
						</p>
					) }
					<ul className="wppr-github__meta">
						<li>{ current.data.stars } stars</li>
						<li>{ current.data.forks } forks</li>
						{ current.data.language && (
							<li>{ current.data.language }</li>
						) }
					</ul>
				</div>
			) }
		</div>
	);
}
