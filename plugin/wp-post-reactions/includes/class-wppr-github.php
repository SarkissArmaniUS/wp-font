<?php
/**
 * GitHub API client with caching, used by the GitHub Repository block.
 *
 * @package WPPostReactions
 */

defined( 'ABSPATH' ) || exit;

/**
 * Fetches public repository data and keeps it in transients.
 */
class WPPR_GitHub {

	/**
	 * Base URL of the repositories endpoint.
	 */
	const API_URL = 'https://api.github.com/repos/';

	/**
	 * Cache lifetime of a successful response in seconds.
	 */
	const CACHE_TTL = 3600;

	/**
	 * Cache lifetime of a failed response in seconds.
	 */
	const ERROR_TTL = 300;

	/**
	 * Checks the "owner/name" format before anything is sent to GitHub.
	 *
	 * @param mixed $repo Value to check.
	 * @return bool
	 */
	public static function is_valid_repo( $repo ) {
		return is_string( $repo ) && 1 === preg_match( '/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/D', $repo );
	}

	/**
	 * Repository data from the cache, or from GitHub when the cache is empty.
	 *
	 * @param string $repo Repository as owner/name.
	 * @return array|WP_Error Data with name, description, url, stars, forks, language, updated.
	 */
	public static function get_repo( $repo ) {
		if ( ! self::is_valid_repo( $repo ) ) {
			return new WP_Error(
				'wppr_invalid_repo',
				__( 'Use the format owner/name.', 'wp-post-reactions' ),
				array( 'status' => 400 )
			);
		}

		$key    = 'wppr_gh_' . md5( strtolower( $repo ) );
		$cached = get_transient( $key );

		if ( is_array( $cached ) ) {
			if ( isset( $cached['error'] ) ) {
				return new WP_Error( 'wppr_github_error', $cached['error'], array( 'status' => $cached['status'] ) );
			}
			return $cached;
		}

		$result = self::fetch( $repo );

		if ( is_wp_error( $result ) ) {
			// Cache failures briefly so a broken repo does not hit the API on every page view.
			$error_data = $result->get_error_data();
			set_transient(
				$key,
				array(
					'error'  => $result->get_error_message(),
					'status' => isset( $error_data['status'] ) ? (int) $error_data['status'] : 502,
				),
				self::ERROR_TTL
			);
			return $result;
		}

		set_transient( $key, $result, self::CACHE_TTL );

		return $result;
	}

	/**
	 * Requests the repository from GitHub and keeps only the fields the block needs.
	 *
	 * @param string $repo Repository as owner/name.
	 * @return array|WP_Error
	 */
	private static function fetch( $repo ) {
		$headers = array(
			'Accept'     => 'application/vnd.github+json',
			'User-Agent' => 'wp-post-reactions',
		);

		// An optional token (set in wp-config.php) raises the limit from 60 to 5000 requests per hour.
		if ( defined( 'WPPR_GITHUB_TOKEN' ) && WPPR_GITHUB_TOKEN ) {
			$headers['Authorization'] = 'Bearer ' . WPPR_GITHUB_TOKEN;
		}

		$response = wp_remote_get(
			self::API_URL . $repo,
			array(
				'timeout' => 5,
				'headers' => $headers,
			)
		);

		if ( is_wp_error( $response ) ) {
			return self::error( 'wppr_github_unreachable', __( 'GitHub is not reachable right now.', 'wp-post-reactions' ), 502 );
		}

		$code = (int) wp_remote_retrieve_response_code( $response );

		if ( 404 === $code ) {
			return self::error( 'wppr_github_not_found', __( 'Repository not found.', 'wp-post-reactions' ), 404 );
		}

		if ( 403 === $code || 429 === $code ) {
			return self::error( 'wppr_github_rate_limited', __( 'GitHub rate limit reached. Try again later.', 'wp-post-reactions' ), 429 );
		}

		$data = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( 200 !== $code || ! is_array( $data ) || empty( $data['full_name'] ) ) {
			return self::error( 'wppr_github_bad_response', __( 'Unexpected response from GitHub.', 'wp-post-reactions' ), 502 );
		}

		return array(
			'name'        => (string) $data['full_name'],
			'description' => isset( $data['description'] ) ? (string) $data['description'] : '',
			'url'         => 'https://github.com/' . $data['full_name'],
			'stars'       => isset( $data['stargazers_count'] ) ? (int) $data['stargazers_count'] : 0,
			'forks'       => isset( $data['forks_count'] ) ? (int) $data['forks_count'] : 0,
			'language'    => isset( $data['language'] ) ? (string) $data['language'] : '',
			'updated'     => isset( $data['pushed_at'] ) ? (string) $data['pushed_at'] : '',
		);
	}

	/**
	 * Builds an error with an HTTP status.
	 *
	 * @param string $code    Error code.
	 * @param string $message Message for people.
	 * @param int    $status  HTTP status.
	 * @return WP_Error
	 */
	private static function error( $code, $message, $status ) {
		return new WP_Error( $code, $message, array( 'status' => $status ) );
	}
}
