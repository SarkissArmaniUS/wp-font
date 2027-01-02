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
		add_action( 'init', array( __CLASS__, 'register_patterns' ) );
	}

	/**
	 * Registers a ready-made page layout that uses the 3D Watch block.
	 *
	 * Insert it from the pattern inserter of a new page, then edit the text.
	 *
	 * @return void
	 */
	public static function register_patterns() {
		register_block_pattern_category(
			'wpfront',
			array( 'label' => __( 'Watch brand', 'wp-post-reactions' ) )
		);

		$features = array(
			array( 'Tough case', 'A thick bezel and guards around the buttons, made to take knocks.' ),
			array( 'World time ring', 'City codes around the dial show the time in other zones.' ),
			array( 'Analog and digital', 'Hands for a quick look, a digital display for the details.' ),
		);

		$columns = '';
		foreach ( $features as $feature ) {
			$columns .= '<!-- wp:column -->'
				. '<div class="wp-block-column">'
				. '<!-- wp:heading {"level":3} --><h3 class="wp-block-heading">' . esc_html( $feature[0] ) . '</h3><!-- /wp:heading -->'
				. '<!-- wp:paragraph --><p>' . esc_html( $feature[1] ) . '</p><!-- /wp:paragraph -->'
				. '</div>'
				. '<!-- /wp:column -->';
		}

		$content = '<!-- wp:columns {"verticalAlignment":"center","align":"wide"} -->'
			. '<div class="wp-block-columns alignwide are-vertically-aligned-center">'
			. '<!-- wp:column {"verticalAlignment":"center"} -->'
			. '<div class="wp-block-column is-vertically-aligned-center">'
			. '<!-- wp:paragraph --><p>KAIROS PRESENTS · CASIO G-SHOCK</p><!-- /wp:paragraph -->'
			. '<!-- wp:heading {"level":1} --><h1 class="wp-block-heading">Built to take a hit.</h1><!-- /wp:heading -->'
			. '<!-- wp:paragraph --><p>An interactive look at a rugged G-Shock style watch. Drag the watch to turn it around.</p><!-- /wp:paragraph -->'
			. '</div>'
			. '<!-- /wp:column -->'
			. '<!-- wp:column {"verticalAlignment":"center"} -->'
			. '<div class="wp-block-column is-vertically-aligned-center"><!-- wp:wpfront/watch-3d /--></div>'
			. '<!-- /wp:column -->'
			. '</div>'
			. '<!-- /wp:columns -->'
			. '<!-- wp:heading --><h2 class="wp-block-heading">What you see on the dial</h2><!-- /wp:heading -->'
			. '<!-- wp:columns {"align":"wide"} --><div class="wp-block-columns alignwide">' . $columns . '</div><!-- /wp:columns -->'
			. '<!-- wp:paragraph {"fontSize":"small"} --><p class="has-small-font-size">An unofficial concept made for a portfolio. Casio and G-Shock are trademarks of Casio Computer Co., Ltd., and this page is not connected with Casio.</p><!-- /wp:paragraph -->';

		register_block_pattern(
			'wpfront/showcase',
			array(
				'title'      => __( 'Watch showcase with 3D model', 'wp-post-reactions' ),
				'categories' => array( 'wpfront' ),
				'content'    => $content,
			)
		);
	}

	/**
	 * Registers each block that exists in the build output.
	 *
	 * @return void
	 */
	public static function register() {
		foreach ( array( 'reactions', 'github-repo', 'watch-3d' ) as $name ) {
			$dir = WPPR_PATH . 'build/' . $name;

			if ( file_exists( $dir . '/block.json' ) ) {
				register_block_type( $dir );
			}
		}
	}
}
