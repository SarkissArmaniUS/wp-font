<?php
/**
 * Watch post type with the fields used by the 3D viewer.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the "Watch" post type, its REST meta fields and the admin box.
 *
 * The type is not public: it has no front-end pages, only the admin screen and REST.
 */
class WPPR_Watch {

	const POST_TYPE    = 'wpfront_watch';
	const NONCE_ACTION = 'wppr_save_watch';
	const NONCE_NAME   = 'wppr_watch_nonce';

	/**
	 * Meta key => field type and default value.
	 *
	 * @return array<string, array<string, mixed>>
	 */
	public static function fields() {
		return array(
			'wppr_price'        => array(
				'type'    => 'number',
				'default' => 0,
			),
			'wppr_case_color'   => array(
				'type'    => 'color',
				'default' => '#c9ccd1',
			),
			'wppr_dial_color'   => array(
				'type'    => 'color',
				'default' => '#f4f1ea',
			),
			'wppr_strap_color'  => array(
				'type'    => 'color',
				'default' => '#5b3a29',
			),
			'wppr_model_url'    => array(
				'type'    => 'url',
				'default' => '',
			),
			'wppr_model_credit' => array(
				'type'    => 'text',
				'default' => '',
			),
		);
	}

	/**
	 * Hooks the post type into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_action( 'add_meta_boxes', array( __CLASS__, 'add_box' ) );
		add_action( 'save_post_' . self::POST_TYPE, array( __CLASS__, 'save' ) );
	}

	/**
	 * Registers the post type and its meta fields.
	 *
	 * @return void
	 */
	public static function register() {
		register_post_type(
			self::POST_TYPE,
			array(
				'labels'       => array(
					'name'          => __( 'Watches', 'wp-post-reactions' ),
					'singular_name' => __( 'Watch', 'wp-post-reactions' ),
					'add_new_item'  => __( 'Add New Watch', 'wp-post-reactions' ),
					'edit_item'     => __( 'Edit Watch', 'wp-post-reactions' ),
				),
				'public'       => false,
				'show_ui'      => true,
				'show_in_rest' => true,
				'rest_base'    => 'watches',
				'menu_icon'    => 'dashicons-clock',
				'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail' ),
			)
		);

		foreach ( self::fields() as $key => $field ) {
			register_post_meta(
				self::POST_TYPE,
				$key,
				array(
					'type'              => 'number' === $field['type'] ? 'number' : 'string',
					'single'            => true,
					'default'           => $field['default'],
					'show_in_rest'      => true,
					'sanitize_callback' => array( __CLASS__, 'sanitize_' . $field['type'] ),
				)
			);
		}
	}

	/**
	 * Keeps a valid hex color or falls back to an empty string.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	public static function sanitize_color( $value ) {
		return (string) sanitize_hex_color( (string) $value );
	}

	/**
	 * Keeps a safe web address or an empty string.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	public static function sanitize_url( $value ) {
		return esc_url_raw( (string) $value );
	}

	/**
	 * Keeps plain text on one line.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	public static function sanitize_text( $value ) {
		return sanitize_text_field( (string) $value );
	}

	/**
	 * Keeps a price as a non-negative number with two decimals.
	 *
	 * @param mixed $value Raw value.
	 * @return float
	 */
	public static function sanitize_number( $value ) {
		return max( 0, round( (float) $value, 2 ) );
	}

	/**
	 * Adds the settings box to the edit screen.
	 *
	 * @return void
	 */
	public static function add_box() {
		add_meta_box(
			'wppr_watch_details',
			__( 'Watch details', 'wp-post-reactions' ),
			array( __CLASS__, 'render_box' ),
			self::POST_TYPE,
			'side'
		);
	}

	/**
	 * Prints the fields of the settings box.
	 *
	 * @param WP_Post $post Current watch.
	 * @return void
	 */
	public static function render_box( $post ) {
		wp_nonce_field( self::NONCE_ACTION, self::NONCE_NAME );

		$labels      = array(
			'wppr_price'        => __( 'Price (USD)', 'wp-post-reactions' ),
			'wppr_case_color'   => __( 'Case color', 'wp-post-reactions' ),
			'wppr_dial_color'   => __( 'Dial color', 'wp-post-reactions' ),
			'wppr_strap_color'  => __( 'Strap color', 'wp-post-reactions' ),
			'wppr_model_url'    => __( '3D model file URL (.glb or .gltf, optional)', 'wp-post-reactions' ),
			'wppr_model_credit' => __( '3D model credit (optional)', 'wp-post-reactions' ),
		);
		$input_types = array(
			'number' => 'number',
			'color'  => 'color',
			'url'    => 'url',
			'text'   => 'text',
		);

		foreach ( self::fields() as $key => $field ) {
			$stored = get_post_meta( $post->ID, $key, true );
			$value  = '' === $stored ? $field['default'] : $stored;
			$type   = $input_types[ $field['type'] ];
			$extra  = 'number' === $field['type'] ? ' min="0" step="0.01"' : '';

			printf(
				'<p><label for="%1$s"><strong>%2$s</strong></label><br><input type="%3$s" id="%1$s" name="%1$s" value="%4$s"%5$s></p>',
				esc_attr( $key ),
				esc_html( $labels[ $key ] ),
				esc_attr( $type ),
				esc_attr( $value ),
				$extra // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed strings from the code above.
			);
		}
	}

	/**
	 * Saves the fields of the settings box.
	 *
	 * @param int $post_id Watch ID.
	 * @return void
	 */
	public static function save( $post_id ) {
		if ( ! isset( $_POST[ self::NONCE_NAME ] ) ) {
			return;
		}

		$nonce = sanitize_text_field( wp_unslash( $_POST[ self::NONCE_NAME ] ) );

		if ( ! wp_verify_nonce( $nonce, self::NONCE_ACTION ) ) {
			return;
		}

		if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
			return;
		}

		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		foreach ( array_keys( self::fields() ) as $key ) {
			if ( isset( $_POST[ $key ] ) ) {
				// The registered sanitize callback validates the value again.
				update_post_meta( $post_id, $key, sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) );
			}
		}
	}
}
