<?php
/**
 * Front-end output of the 3D Watch block.
 *
 * The markup is complete without JavaScript (name, price, text). view.js then
 * adds the 3D viewer inside the stage element.
 *
 * Variables provided by WordPress: $attributes, $content, $block.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

$wppr_id = isset( $attributes['watchId'] ) ? (int) $attributes['watchId'] : 0;

// Watch 0 means the newest published watch.
if ( $wppr_id > 0 ) {
	$wppr_watch = get_post( $wppr_id );
} else {
	$wppr_found = get_posts(
		array(
			'post_type'      => WPPR_Watch::POST_TYPE,
			'post_status'    => 'publish',
			'posts_per_page' => 1,
			'orderby'        => 'date',
			'order'          => 'DESC',
		)
	);
	$wppr_watch = $wppr_found ? $wppr_found[0] : null;
}

if ( ! $wppr_watch || WPPR_Watch::POST_TYPE !== $wppr_watch->post_type || 'publish' !== $wppr_watch->post_status ) {
	return;
}

$wppr_defaults = WPPR_Watch::fields();

/**
 * Reads one meta value, falling back to the field default.
 *
 * @param int    $post_id Watch id.
 * @param string $key     Meta key.
 * @param array  $fields  Field definitions.
 * @return mixed
 */
$wppr_meta = static function ( $post_id, $key, $fields ) {
	$value = get_post_meta( $post_id, $key, true );
	return ( '' === $value || false === $value ) ? $fields[ $key ]['default'] : $value;
};

// Only full web addresses work here: a path like /models/... belongs to the React app, not to WordPress.
$wppr_url = static function ( $value ) {
	$value = trim( (string) $value );
	return preg_match( '#^https?://#i', $value ) ? esc_url_raw( $value ) : '';
};

$wppr_height = isset( $attributes['height'] ) ? max( 320, min( 760, (int) $attributes['height'] ) ) : 520;
$wppr_price  = (float) $wppr_meta( $wppr_watch->ID, 'wppr_price', $wppr_defaults );
$wppr_credit = (string) $wppr_meta( $wppr_watch->ID, 'wppr_model_credit', $wppr_defaults );
$wppr_text   = has_excerpt( $wppr_watch ) ? get_the_excerpt( $wppr_watch ) : '';

$wppr_data = array(
	'data-case-color'  => sanitize_hex_color( (string) $wppr_meta( $wppr_watch->ID, 'wppr_case_color', $wppr_defaults ) ),
	'data-dial-color'  => sanitize_hex_color( (string) $wppr_meta( $wppr_watch->ID, 'wppr_dial_color', $wppr_defaults ) ),
	'data-strap-color' => sanitize_hex_color( (string) $wppr_meta( $wppr_watch->ID, 'wppr_strap_color', $wppr_defaults ) ),
	'data-model'       => $wppr_url( $wppr_meta( $wppr_watch->ID, 'wppr_model_url', $wppr_defaults ) ),
	'data-lite'        => $wppr_url( $wppr_meta( $wppr_watch->ID, 'wppr_model_lite_url', $wppr_defaults ) ),
	'style'            => '--wppr-height:' . $wppr_height . 'px',
);
?>
<figure <?php echo wp_kses_data( get_block_wrapper_attributes( array_merge( array( 'class' => 'wppr-watch3d' ), $wppr_data ) ) ); ?>>
	<div
		class="wppr-watch3d__stage"
		role="img"
		aria-label="<?php echo esc_attr( sprintf( /* translators: %s: watch name */ __( '3D model of %s. Drag to turn it around.', 'wp-post-reactions' ), get_the_title( $wppr_watch ) ) ); ?>"
	></div>
	<p class="wppr-watch3d__note" aria-live="polite" hidden></p>
	<figcaption class="wppr-watch3d__caption">
		<span class="wppr-watch3d__name"><?php echo esc_html( get_the_title( $wppr_watch ) ); ?></span>
		<?php if ( $wppr_price > 0 ) : ?>
			<span class="wppr-watch3d__price">$<?php echo esc_html( number_format_i18n( $wppr_price, floor( $wppr_price ) === $wppr_price ? 0 : 2 ) ); ?></span>
		<?php endif; ?>
		<?php if ( '' !== $wppr_text ) : ?>
			<span class="wppr-watch3d__text"><?php echo esc_html( $wppr_text ); ?></span>
		<?php endif; ?>
		<?php if ( '' !== $wppr_credit ) : ?>
			<small class="wppr-watch3d__credit"><?php echo esc_html( $wppr_credit ); ?></small>
		<?php endif; ?>
	</figcaption>
</figure>
