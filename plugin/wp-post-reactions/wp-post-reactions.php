<?php
/**
 * Plugin Name:       WP Post Reactions
 * Description:       Post reactions with a custom REST route, its own database table and a cached counter, plus a Watch post type for the 3D viewer.
 * Version:           0.1.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * License:           GPL-2.0-or-later
 * Text Domain:       wp-post-reactions
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

define( 'WPPR_VERSION', '0.1.0' );
define( 'WPPR_FILE', __FILE__ );
define( 'WPPR_PATH', plugin_dir_path( __FILE__ ) );

require_once WPPR_PATH . 'includes/class-wppr-installer.php';
require_once WPPR_PATH . 'includes/class-wppr-repository.php';
require_once WPPR_PATH . 'includes/class-wppr-cache.php';
require_once WPPR_PATH . 'includes/class-wppr-github.php';
require_once WPPR_PATH . 'includes/class-wppr-rest-controller.php';
require_once WPPR_PATH . 'includes/class-wppr-block.php';
require_once WPPR_PATH . 'includes/class-wppr-watch.php';

// Create the table on activation and keep it up to date after plugin updates.
register_activation_hook( WPPR_FILE, array( 'WPPR_Installer', 'activate' ) );
add_action( 'plugins_loaded', array( 'WPPR_Installer', 'maybe_upgrade' ) );

WPPR_REST_Controller::init();
WPPR_Block::init();
WPPR_Watch::init();
