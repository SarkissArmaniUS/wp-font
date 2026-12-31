<?php
/**
 * Registers the plugin blocks.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Block registration. The block is built into build/ by `npm run build`.
 */
class WPPR_Block {

	/**
	 * Hooks block registration into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
	}

	/**
	 * Registers each block that exists in the build output.
	 *
	 * @return void
	 */
	public static function register() {
		foreach ( array( 'reactions', 'github-repo' ) as $name ) {
			$dir = WPPR_PATH . 'build/' . $name;

			if ( file_exists( $dir . '/block.json' ) ) {
				register_block_type( $dir );
			}
		}
	}
}
