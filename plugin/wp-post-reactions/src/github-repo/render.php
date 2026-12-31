<?php
/**
 * Front-end output of the GitHub Repository block.
 *
 * Variables provided by WordPress: $attributes, $content, $block.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

$wppr_repo = isset( $attributes['repo'] ) ? (string) $attributes['repo'] : '';
$wppr_data = WPPR_GitHub::get_repo( $wppr_repo );
?>
<div <?php echo wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wppr-github' ) ) ); ?>>
	<?php if ( is_wp_error( $wppr_data ) ) : ?>
		<p class="wppr-github__hint"><?php echo esc_html( $wppr_data->get_error_message() ); ?></p>
	<?php else : ?>
		<div class="wppr-github__card">
			<a class="wppr-github__name" href="<?php echo esc_url( $wppr_data['url'] ); ?>"><?php echo esc_html( $wppr_data['name'] ); ?></a>
			<?php if ( '' !== $wppr_data['description'] ) : ?>
				<p class="wppr-github__desc"><?php echo esc_html( $wppr_data['description'] ); ?></p>
			<?php endif; ?>
			<ul class="wppr-github__meta">
				<li><?php echo esc_html( number_format_i18n( $wppr_data['stars'] ) ); ?> stars</li>
				<li><?php echo esc_html( number_format_i18n( $wppr_data['forks'] ) ); ?> forks</li>
				<?php if ( '' !== $wppr_data['language'] ) : ?>
					<li><?php echo esc_html( $wppr_data['language'] ); ?></li>
				<?php endif; ?>
			</ul>
		</div>
	<?php endif; ?>
</div>
