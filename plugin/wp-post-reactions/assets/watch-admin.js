// Opens the media library for the model fields of a watch and puts the chosen file address into the field.
( function () {
	document.querySelectorAll( '.wppr-pick' ).forEach( function ( button ) {
		button.addEventListener( 'click', function () {
			const frame = window.wp.media( {
				title: button.textContent,
				multiple: false,
			} );

			frame.on( 'select', function () {
				const file = frame.state().get( 'selection' ).first().toJSON();
				document.getElementById( button.dataset.target ).value = file.url;
			} );

			frame.open();
		} );
	} );
} )();
