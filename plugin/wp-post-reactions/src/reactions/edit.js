import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

export const REACTIONS = [
	{ key: 'like', icon: '👍', label: __( 'Like', 'wp-post-reactions' ) },
	{ key: 'love', icon: '❤️', label: __( 'Love', 'wp-post-reactions' ) },
	{
		key: 'insight',
		icon: '💡',
		label: __( 'Insightful', 'wp-post-reactions' ),
	},
];

const EMPTY_COUNTS = { like: 0, love: 0, insight: 0 };

export default function Edit( { attributes, setAttributes, context } ) {
	const postId = context.postId;
	const [ counts, setCounts ] = useState( EMPTY_COUNTS );

	// Show the real counters when the post is published; keep zeros otherwise.
	useEffect( () => {
		if ( ! postId ) {
			return;
		}
		apiFetch( { path: `/wpfront/v1/reactions/${ postId }` } )
			.then( ( data ) => setCounts( data.counts ) )
			.catch( () => setCounts( EMPTY_COUNTS ) );
	}, [ postId ] );

	return (
		<div { ...useBlockProps() }>
			<RichText
				tagName="h3"
				className="wppr-reactions__heading"
				value={ attributes.heading }
				onChange={ ( heading ) => setAttributes( { heading } ) }
				placeholder={ __( 'Heading', 'wp-post-reactions' ) }
				allowedFormats={ [] }
			/>
			<ul className="wppr-reactions__list">
				{ REACTIONS.map( ( { key, icon, label } ) => (
					<li key={ key } className="wppr-reactions__item">
						<span aria-hidden="true">{ icon }</span>
						<span>{ label }</span>
						<strong>{ counts[ key ] }</strong>
					</li>
				) ) }
			</ul>
		</div>
	);
}
