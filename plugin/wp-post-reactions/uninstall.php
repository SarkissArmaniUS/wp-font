<?php
/**
 * Removes plugin data when the plugin is deleted from the admin.
 *
 * @package WPPostReactions
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

/**
 * Drops the table and the stored version.
 *
 * @return void
 */
function wppr_uninstall() {
	global $wpdb;

	$table = $wpdb->prefix . 'wpfront_reactions';

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
	$wpdb->query( "DROP TABLE IF EXISTS {$table}" );
	delete_option( 'wppr_db_version' );
}

wppr_uninstall();
