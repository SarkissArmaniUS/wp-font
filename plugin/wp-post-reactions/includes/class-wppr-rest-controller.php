<?php
/**
 * REST routes: wp-json/wpfront/v1/reactions/{post_id}.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Reads counters and lets visitors add, change or remove their reaction.
 */
class WPPR_REST_Controller {

	/**
	 * Route namespace.
	 */
	const API_NAMESPACE = 'wpfront/v1';

	/**
	 * Writes allowed per visitor in one window.
	 */
	const RATE_LIMIT = 20;

	/**
	 * Length of the rate limit window in seconds.
	 */
	const RATE_WINDOW = 60;

	/**
	 * Hooks route registration into WordPress.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Registers the reactions route with its three methods.
	 *
	 * @return void
	 */
	public static function register_routes() {
		$id_arg = array(
			'id' => array(
				'type'              => 'integer',
				'sanitize_callback' => 'absint',
			),
		);

		register_rest_route(
			self::API_NAMESPACE,
			'/reactions/(?P<id>\d+)',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_reactions' ),
					'permission_callback' => array( __CLASS__, 'can_access_post' ),
					'args'                => $id_arg,
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'set_reaction' ),
					'permission_callback' => array( __CLASS__, 'can_access_post' ),
					'args'                => $id_arg + array(
						'reaction' => array(
							'required'          => true,
							'type'              => 'string',
							'sanitize_callback' => 'sanitize_key',
							'validate_callback' => array( 'WPPR_Repository', 'is_valid_reaction' ),
						),
					),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( __CLASS__, 'remove_reaction' ),
					'permission_callback' => array( __CLASS__, 'can_access_post' ),
					'args'                => $id_arg,
				),
			)
		);

		// Editor preview for the GitHub block. Limited to people who can edit posts.
		register_rest_route(
			self::API_NAMESPACE,
			'/github-repo',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_github_repo' ),
				'permission_callback' => array( __CLASS__, 'can_edit_posts' ),
				'args'                => array(
					'repo' => array(
						'required'          => true,
						'type'              => 'string',
						'validate_callback' => array( 'WPPR_GitHub', 'is_valid_repo' ),
					),
				),
			)
		);
	}

	/**
	 * Permission check for editor-only routes.
	 *
	 * @return bool
	 */
	public static function can_edit_posts() {
		return current_user_can( 'edit_posts' );
	}

	/**
	 * GET: repository data from GitHub (cached).
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function get_github_repo( $request ) {
		return rest_ensure_response( WPPR_GitHub::get_repo( $request['repo'] ) );
	}

	/**
	 * Permission check. Reactions are anonymous by design, so any visitor may call
	 * the route, but only for published posts. Abuse is limited by one reaction per
	 * visitor and a rate limit on writes.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return true|WP_Error
	 */
	public static function can_access_post( $request ) {
		$post = get_post( (int) $request['id'] );

		if ( ! $post || 'post' !== $post->post_type || 'publish' !== $post->post_status ) {
			return new WP_Error(
				'wppr_post_not_found',
				__( 'Post not found.', 'wp-post-reactions' ),
				array( 'status' => 404 )
			);
		}

		return true;
	}

	/**
	 * GET: counters and the current visitor's reaction.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function get_reactions( $request ) {
		return rest_ensure_response( self::payload( (int) $request['id'] ) );
	}

	/**
	 * POST: add or change the visitor's reaction.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function set_reaction( $request ) {
		$post_id = (int) $request['id'];
		$visitor = self::visitor_hash();

		if ( self::is_rate_limited( $visitor ) ) {
			return self::error_too_many_requests();
		}

		if ( ! WPPR_Repository::save( $post_id, $request['reaction'], $visitor ) ) {
			return self::error_save_failed();
		}

		WPPR_Cache::flush( $post_id );

		return rest_ensure_response( self::payload( $post_id ) );
	}

	/**
	 * DELETE: remove the visitor's reaction.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function remove_reaction( $request ) {
		$post_id = (int) $request['id'];
		$visitor = self::visitor_hash();

		if ( self::is_rate_limited( $visitor ) ) {
			return self::error_too_many_requests();
		}

		if ( ! WPPR_Repository::remove( $post_id, $visitor ) ) {
			return self::error_save_failed();
		}

		WPPR_Cache::flush( $post_id );

		return rest_ensure_response( self::payload( $post_id ) );
	}

	/**
	 * Response body shared by all methods.
	 *
	 * @param int $post_id Post ID.
	 * @return array
	 */
	private static function payload( $post_id ) {
		return array(
			'post_id' => $post_id,
			'counts'  => WPPR_Cache::get_counts( $post_id ),
			'mine'    => WPPR_Repository::get_visitor_reaction( $post_id, self::visitor_hash() ),
		);
	}

	/**
	 * Anonymous visitor id: a keyed hash of IP and browser. The raw IP is never stored.
	 * Behind a proxy the IP may be the proxy's, which is fine for a demo.
	 *
	 * @return string 64 hex characters.
	 */
	private static function visitor_hash() {
		$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		$agent = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';

		return hash_hmac( 'sha256', $ip . '|' . $agent, wp_salt( 'auth' ) );
	}

	/**
	 * Simple per-visitor limiter for write requests, backed by a transient.
	 *
	 * @param string $visitor Visitor hash.
	 * @return bool True when the limit is reached.
	 */
	private static function is_rate_limited( $visitor ) {
		$key  = 'wppr_rl_' . substr( $visitor, 0, 20 );
		$hits = (int) get_transient( $key );

		if ( $hits >= self::RATE_LIMIT ) {
			return true;
		}

		set_transient( $key, $hits + 1, self::RATE_WINDOW );

		return false;
	}

	/**
	 * Error for too many writes.
	 *
	 * @return WP_Error
	 */
	private static function error_too_many_requests() {
		return new WP_Error(
			'wppr_rate_limited',
			__( 'Too many requests. Try again in a minute.', 'wp-post-reactions' ),
			array( 'status' => 429 )
		);
	}

	/**
	 * Error for a failed database write.
	 *
	 * @return WP_Error
	 */
	private static function error_save_failed() {
		return new WP_Error(
			'wppr_save_failed',
			__( 'Could not save the reaction.', 'wp-post-reactions' ),
			array( 'status' => 500 )
		);
	}
}
