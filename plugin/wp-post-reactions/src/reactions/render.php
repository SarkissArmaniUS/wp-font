<?php
/**
 * Front-end output of the Reactions block.
 *
 * Variables provided by WordPress: $attributes, $content, $block.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

$wppr_post_id = isset( $block->context['postId'] ) ? (int) $block->context['postId'] : (int) get_the_ID();

if ( ! $wppr_post_id ) {
	return;
}

$wppr_counts = WPPR_Cache::get_counts( $wppr_post_id );
$wppr_items  = array(
	'like'    => array(
		'icon'  => '👍',
		'label' => __( 'Like', 'wp-post-reactions' ),
	),
	'love'    => array(
		'icon'  => '❤️',
		'label' => __( 'Love', 'wp-post-reactions' ),
	),
	'insight' => array(
		'icon'  => '💡',
		'label' => __( 'Insightful', 'wp-post-reactions' ),
	),
);
?>
<div <?php echo wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wppr-reactions' ) ) ); ?>>
	<h3 class="wppr-reactions__heading"><?php echo esc_html( $attributes['heading'] ); ?></h3>
	<ul class="wppr-reactions__list">
		<?php foreach ( $wppr_items as $wppr_key => $wppr_item ) : ?>
			<li class="wppr-reactions__item">
				<span aria-hidden="true"><?php echo esc_html( $wppr_item['icon'] ); ?></span>
				<span><?php echo esc_html( $wppr_item['label'] ); ?></span>
				<strong><?php echo esc_html( (string) $wppr_counts[ $wppr_key ] ); ?></strong>
			</li>
		<?php endforeach; ?>
	</ul>
</div>
