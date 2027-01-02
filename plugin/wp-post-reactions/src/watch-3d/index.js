import { registerBlockType } from '@wordpress/blocks';

import './style.scss';
import './editor.scss';
import Edit from './edit';
import metadata from './block.json';

// Dynamic block: the front end is rendered by render.php and animated by view.js.
registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );
