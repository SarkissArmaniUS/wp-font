<?php
/**
 * Reads and writes reactions in the plugin table.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Data access layer. All queries use $wpdb->prepare.
 */
class WPPR_Repository {

	/**
	 * Allowed reaction types.
	 */
	const REACTIONS = array( 'like', 'love', 'insight' );

	/**
	 * Checks that a reaction type is allowed.
	 *
	 * @param mixed $reaction Value to check.
	 * @return bool
	 */
	public static function is_valid_reaction( $reaction ) {
		return is_string( $reaction ) && in_array( $reaction, self::REACTIONS, true );
	}

	/**
	 * Counts per reaction type for a post. Every type is present, zero by default.
	 *
	 * @param int $post_id Post ID.
	 * @return array<string,int>
	 */
	public static function get_counts( $post_id ) {
		global $wpdb;

		$table = WPPR_Installer::table_name();

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Cached one level up by WPPR_Cache.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				'SELECT reaction, COUNT(*) AS total FROM %i WHERE post_id = %d GROUP BY reaction',
				$table,
				$post_id
			),
			ARRAY_A
		);

		$counts = array_fill_keys( self::REACTIONS, 0 );
		foreach ( (array) $rows as $row ) {
			if ( isset( $counts[ $row['reaction'] ] ) ) {
				$counts[ $row['reaction'] ] = (int) $row['total'];
			}
		}

		return $counts;
	}

	/**
	 * The reaction this visitor has on a post, or null.
	 *
	 * @param int    $post_id      Post ID.
	 * @param string $visitor_hash Visitor hash.
	 * @return string|null
	 */
	public static function get_visitor_reaction( $post_id, $visitor_hash ) {
		global $wpdb;

		$table = WPPR_Installer::table_name();

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Per-visitor value, not worth caching.
		$reaction = $wpdb->get_var(
			$wpdb->prepare(
				'SELECT reaction FROM %i WHERE post_id = %d AND visitor_hash = %s',
				$table,
				$post_id,
				$visitor_hash
			)
		);

		return null === $reaction ? null : (string) $reaction;
	}

	/**
	 * Saves a reaction. A visitor has one reaction per post, so a new one replaces the old one.
	 *
	 * @param int    $post_id      Post ID.
	 * @param string $reaction     Reaction type.
	 * @param string $visitor_hash Visitor hash.
	 * @return bool True on success.
	 */
	public static function save( $post_id, $reaction, $visitor_hash ) {
		global $wpdb;

		$table = WPPR_Installer::table_name();

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Write query.
		$result = $wpdb->query(
			$wpdb->prepare(
				'INSERT INTO %i (post_id, reaction, visitor_hash, created_at)
				VALUES (%d, %s, %s, %s)
				ON DUPLICATE KEY UPDATE reaction = VALUES(reaction), created_at = VALUES(created_at)',
				$table,
				$post_id,
				$reaction,
				$visitor_hash,
				gmdate( 'Y-m-d H:i:s' )
			)
		);

		return false !== $result;
	}

	/**
	 * Removes the visitor's reaction from a post.
	 *
	 * @param int    $post_id      Post ID.
	 * @param string $visitor_hash Visitor hash.
	 * @return bool True on success.
	 */
	public static function remove( $post_id, $visitor_hash ) {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Write query.
		$result = $wpdb->delete(
			WPPR_Installer::table_name(),
			array(
				'post_id'      => $post_id,
				'visitor_hash' => $visitor_hash,
			),
			array( '%d', '%s' )
		);

		return false !== $result;
	}
}
