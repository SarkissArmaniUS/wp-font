<?php
/**
 * Registers the Reactions block.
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
	 * Registers the block when the build output exists.
	 *
	 * @return void
	 */
	public static function register() {
		$dir = WPPR_PATH . 'build/reactions';

		if ( file_exists( $dir . '/block.json' ) ) {
			register_block_type( $dir );
		}
	}
}
