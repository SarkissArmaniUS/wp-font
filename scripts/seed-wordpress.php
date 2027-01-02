<?php
/**
 * Seeds a local WordPress site with the demo content from public/*.json.
 *
 * Run from the Local "Site shell" (WP-CLI):
 *   wp eval-file /path/to/wp-font/scripts/seed-wordpress.php [dry] [cleanup] [media]
 *
 * Words (any order):
 *   dry      print what would happen, change nothing
 *   cleanup  move the default and test posts to the trash
 *   media    upload the .glb files to the media library and use those URLs
 *            (default: keep the relative /models/... paths, which always
 *            work with the React app because it serves them itself)
 *
 * Safe to run again: items are matched by slug and updated, not duplicated.
 *
 * @package wp-font
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit( 1 );
}

// Constants, because eval-file runs this file inside a function scope.
$wpf_args = isset( $args ) ? array_map( 'strval', $args ) : array();
define( 'WPF_DRY', in_array( 'dry', $wpf_args, true ) );
define( 'WPF_CLEANUP', in_array( 'cleanup', $wpf_args, true ) );
define( 'WPF_MEDIA', in_array( 'media', $wpf_args, true ) );
define( 'WPF_PUBLIC', dirname( __DIR__ ) . '/public' );

/**
 * Prints one line, marked when nothing is written.
 *
 * @param string $message Text to print.
 */
function wpf_say( $message ) {
	WP_CLI::log( ( WPF_DRY ? '[dry] ' : '' ) . $message );
}

/**
 * Reads a JSON file from public/ or stops with an error.
 *
 * @param string $file File name inside public/.
 * @return array
 */
function wpf_read_json( $file ) {
	$path = WPF_PUBLIC . '/' . $file;
	if ( ! is_readable( $path ) ) {
		WP_CLI::error( "Cannot read $path" );
	}
	$data = json_decode( (string) file_get_contents( $path ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
	if ( ! is_array( $data ) ) {
		WP_CLI::error( "Invalid JSON in $path" );
	}
	return $data;
}

// Allow the file types that WordPress blocks by default.
add_filter(
	'upload_mimes',
	function ( $mimes ) {
		$mimes['svg'] = 'image/svg+xml';
		$mimes['glb'] = 'model/gltf-binary';
		return $mimes;
	}
);
add_filter(
	'wp_check_filetype_and_ext',
	function ( $data, $file, $filename ) {
		$ext = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );
		if ( 'svg' === $ext ) {
			return array(
				'ext'             => 'svg',
				'type'            => 'image/svg+xml',
				'proper_filename' => false,
			);
		}
		if ( 'glb' === $ext ) {
			return array(
				'ext'             => 'glb',
				'type'            => 'model/gltf-binary',
				'proper_filename' => false,
			);
		}
		return $data;
	},
	10,
	3
);

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

/**
 * Uploads a file once, matched by its file name, and returns the attachment id.
 *
 * @param string $path      Absolute path of the source file.
 * @param string $alt       Alt text for images.
 * @param int    $parent_id Post to attach it to.
 * @return int Attachment id, or 0 in a dry run.
 */
function wpf_upload( $path, $alt = '', $parent_id = 0 ) {
	$name     = basename( $path );
	$existing = get_posts(
		array(
			'post_type'      => 'attachment',
			'post_status'    => 'inherit',
			'meta_key'       => '_wpf_seed_file', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'meta_value'     => $name, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			'posts_per_page' => 1,
			'fields'         => 'ids',
		)
	);
	if ( $existing ) {
		wpf_say( "media exists: $name" );
		return (int) $existing[0];
	}
	if ( ! is_readable( $path ) ) {
		WP_CLI::warning( "Missing file: $path" );
		return 0;
	}
	wpf_say( "upload: $name" );
	if ( WPF_DRY ) {
		return 0;
	}
	$tmp = wp_tempnam( $name );
	copy( $path, $tmp );
	$id = media_handle_sideload(
		array(
			'name'     => $name,
			'tmp_name' => $tmp,
		),
		$parent_id
	);
	if ( is_wp_error( $id ) ) {
		wp_delete_file( $tmp );
		WP_CLI::warning( "Upload failed for $name: " . $id->get_error_message() );
		return 0;
	}
	update_post_meta( $id, '_wpf_seed_file', $name );
	if ( '' !== $alt ) {
		update_post_meta( $id, '_wp_attachment_image_alt', sanitize_text_field( $alt ) );
	}
	return (int) $id;
}

/**
 * Finds a post by slug and type, or returns 0.
 *
 * @param string $slug Post slug.
 * @param string $type Post type.
 * @return int
 */
function wpf_find( $slug, $type ) {
	$post = get_page_by_path( $slug, OBJECT, $type );
	return $post ? (int) $post->ID : 0;
}

// 1. Categories.
$wpf_cat_ids = array();
foreach ( wpf_read_json( 'categories.json' ) as $cat ) {
	$term = term_exists( $cat['slug'], 'category' );
	if ( $term ) {
		$wpf_cat_ids[ $cat['id'] ] = (int) ( is_array( $term ) ? $term['term_id'] : $term );
		wpf_say( 'category exists: ' . $cat['name'] );
		continue;
	}
	wpf_say( 'category: ' . $cat['name'] );
	if ( WPF_DRY ) {
		continue;
	}
	$created = wp_insert_term( $cat['name'], 'category', array( 'slug' => $cat['slug'] ) );
	if ( is_wp_error( $created ) ) {
		WP_CLI::warning( $created->get_error_message() );
		continue;
	}
	$wpf_cat_ids[ $cat['id'] ] = (int) $created['term_id'];
}

// 2. Posts, oldest first so the newest ends up on top.
$wpf_posts = wpf_read_json( 'posts.json' );
usort(
	$wpf_posts,
	function ( $a, $b ) {
		return strcmp( $a['date'], $b['date'] );
	}
);
$wpf_seeded_slugs = array();
foreach ( $wpf_posts as $item ) {
	$slug               = $item['slug'];
	$wpf_seeded_slugs[] = $slug;
	$cats               = array();
	foreach ( $item['categories'] as $old_id ) {
		if ( isset( $wpf_cat_ids[ $old_id ] ) ) {
			$cats[] = $wpf_cat_ids[ $old_id ];
		}
	}
	$postarr = array(
		'post_type'     => 'post',
		'post_status'   => 'publish',
		'post_name'     => $slug,
		'post_title'    => wp_strip_all_tags( $item['title']['rendered'] ),
		'post_excerpt'  => trim( wp_strip_all_tags( $item['excerpt']['rendered'] ) ),
		'post_content'  => $item['content']['rendered'],
		'post_date'     => $item['date'],
		'post_category' => $cats,
	);
	$wpf_id      = wpf_find( $slug, 'post' );
	wpf_say( ( $wpf_id ? 'update post: ' : 'create post: ' ) . $slug );
	if ( WPF_DRY ) {
		continue;
	}
	if ( $wpf_id ) {
		$postarr['ID'] = $wpf_id;
		wp_update_post( $postarr );
	} else {
		$wpf_id = wp_insert_post( $postarr, true );
		if ( is_wp_error( $wpf_id ) ) {
			WP_CLI::warning( $wpf_id->get_error_message() );
			continue;
		}
	}
	$media = $item['_embedded']['wp:featuredmedia'][0] ?? null;
	if ( $media ) {
		$file = WPF_PUBLIC . $media['source_url'];
		$att  = wpf_upload( $file, $media['alt_text'], $wpf_id );
		if ( $att ) {
			set_post_thumbnail( $wpf_id, $att );
		}
	}
}

// 3. Watches, oldest first; the last one (Chronograph) is the newest.
$wpf_watches = array_reverse( wpf_read_json( 'watches.json' ) );
$wpf_count   = count( $wpf_watches );
foreach ( $wpf_watches as $index => $item ) {
	$slug = $item['slug'];
	$meta = $item['meta'];
	$wpf_id   = wpf_find( $slug, 'wpfront_watch' );
	wpf_say( ( $wpf_id ? 'update watch: ' : 'create watch: ' ) . $slug );

	$model_full = $meta['wppr_model_url'] ?? '';
	$model_lite = $meta['wppr_model_lite_url'] ?? '';

	if ( WPF_DRY ) {
		if ( WPF_MEDIA && $model_full ) {
			wpf_upload( WPF_PUBLIC . $model_full );
			wpf_upload( WPF_PUBLIC . $model_lite );
		}
		continue;
	}

	$postarr = array(
		'post_type'    => 'wpfront_watch',
		'post_status'  => 'publish',
		'post_name'    => $slug,
		'post_title'   => wp_strip_all_tags( $item['title']['rendered'] ),
		'post_excerpt' => trim( wp_strip_all_tags( $item['excerpt']['rendered'] ) ),
	);
	if ( $wpf_id ) {
		$postarr['ID'] = $wpf_id;
		wp_update_post( $postarr );
	} else {
		// Spread dates by a minute so the order is stable.
		$postarr['post_date'] = gmdate( 'Y-m-d H:i:s', time() - ( $wpf_count - $index ) * 60 + (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS ) );
		$wpf_id                   = wp_insert_post( $postarr, true );
		if ( is_wp_error( $wpf_id ) ) {
			WP_CLI::warning( $wpf_id->get_error_message() );
			continue;
		}
	}

	if ( WPF_MEDIA && $model_full ) {
		$full_id = wpf_upload( WPF_PUBLIC . $model_full, '', $wpf_id );
		$lite_id = wpf_upload( WPF_PUBLIC . $model_lite, '', $wpf_id );
		if ( $full_id ) {
			$meta['wppr_model_url'] = wp_get_attachment_url( $full_id );
		}
		if ( $lite_id ) {
			$meta['wppr_model_lite_url'] = wp_get_attachment_url( $lite_id );
		}
	}
	foreach ( $meta as $key => $value ) {
		update_post_meta( $wpf_id, $key, $value );
	}
}

// 4. Optional cleanup: trash default and test posts, never the seeded ones.
if ( WPF_CLEANUP ) {
	$candidates = get_posts(
		array(
			'post_type'      => 'post',
			'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'auto-draft' ),
			'posts_per_page' => -1,
		)
	);
	foreach ( $candidates as $wpf_post ) {
		if ( in_array( $wpf_post->post_name, $wpf_seeded_slugs, true ) ) {
			continue;
		}
		wpf_say( "trash post: #{$wpf_post->ID} \"{$wpf_post->post_title}\" ({$wpf_post->post_status})" );
		if ( ! WPF_DRY ) {
			wp_trash_post( $wpf_post->ID );
		}
	}
}

WP_CLI::success( WPF_DRY ? 'Dry run finished, nothing was changed.' : 'Done. Check the site and /wp-json/wp/v2/watches.' );
