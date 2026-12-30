<?php
/**
 * Creates and upgrades the plugin database table.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Database installer.
 */
class WPPR_Installer {

	/**
	 * Bump when the table structure changes.
	 */
	const DB_VERSION = '1';

	/**
	 * Option that stores the installed structure version.
	 */
	const OPTION_NAME = 'wppr_db_version';

	/**
	 * Full table name with the site prefix.
	 *
	 * @return string
	 */
	public static function table_name() {
		global $wpdb;
		return $wpdb->prefix . 'wpfront_reactions';
	}

	/**
	 * Activation hook.
	 *
	 * @return void
	 */
	public static function activate() {
		self::create_table();
	}

	/**
	 * Runs the table update only when the stored version is outdated.
	 *
	 * @return void
	 */
	public static function maybe_upgrade() {
		if ( get_option( self::OPTION_NAME ) !== self::DB_VERSION ) {
			self::create_table();
		}
	}

	/**
	 * Creates or updates the table with dbDelta.
	 *
	 * One visitor has one reaction per post (unique key).
	 *
	 * @return void
	 */
	private static function create_table() {
		global $wpdb;

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		$table   = self::table_name();
		$charset = $wpdb->get_charset_collate();

		// dbDelta is picky: one field per line and two spaces after PRIMARY KEY.
		$sql = "CREATE TABLE {$table} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			post_id bigint(20) unsigned NOT NULL,
			reaction varchar(20) NOT NULL,
			visitor_hash char(64) NOT NULL,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY visitor_post (post_id,visitor_hash),
			KEY post_reaction (post_id,reaction)
		) {$charset};";

		dbDelta( $sql );
		update_option( self::OPTION_NAME, self::DB_VERSION );
	}
}
