<?php
/**
 * Transient cache for reaction counters.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Keeps counters for a few minutes so most reads skip the database.
 */
class WPPR_Cache {

	/**
	 * Lifetime of a cached counter in seconds.
	 */
	const TTL = 600;

	/**
	 * Transient name for a post.
	 *
	 * @param int $post_id Post ID.
	 * @return string
	 */
	private static function key( $post_id ) {
		return 'wppr_counts_' . (int) $post_id;
	}

	/**
	 * Counters from the cache, or from the database when the cache is empty.
	 *
	 * @param int $post_id Post ID.
	 * @return array<string,int>
	 */
	public static function get_counts( $post_id ) {
		$cached = get_transient( self::key( $post_id ) );
		if ( is_array( $cached ) ) {
			return $cached;
		}

		$counts = WPPR_Repository::get_counts( $post_id );
		set_transient( self::key( $post_id ), $counts, self::TTL );

		return $counts;
	}

	/**
	 * Drops the cached counters. Call after every change.
	 *
	 * @param int $post_id Post ID.
	 * @return void
	 */
	public static function flush( $post_id ) {
		delete_transient( self::key( $post_id ) );
	}
}
