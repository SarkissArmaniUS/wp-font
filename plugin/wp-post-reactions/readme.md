# WP Post Reactions

WordPress plugin for the WP Front demo. Visitors react to a post; counts are stored in the plugin's own table and served through a custom REST route.

Status: work in progress. Done so far: plugin bootstrap, database table, coding standards.

## Planned features

- Own table `wp_wpfront_reactions` created with `dbDelta` on activation
- REST route `wpfront/v1/reactions/{post_id}` (read counts, add a reaction) with `permission_callback` and validation
- Cached counters with transients
- Gutenberg block "Reactions" (`block.json` + React)

## Development

Requires PHP 7.4+ and Composer.

```bash
composer install
composer lint        # WordPress coding standards (PHPCS)
composer lint:fix    # auto-fix what can be fixed
```

To try it in Local, symlink this folder into `wp-content/plugins` and activate the plugin in the admin.
