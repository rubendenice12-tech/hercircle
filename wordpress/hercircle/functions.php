<?php
/**
 * Thème hercircle : site vitrine (partie 7.3 du dossier).
 * L'application web, le chatbot et l'API restent sur https://hercircle-eight.vercel.app.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'HERCIRCLE_VERSION', '1.4.0' );
define( 'HERCIRCLE_APP', 'https://hercircle-eight.vercel.app' );

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'html5', array( 'style', 'script', 'search-form', 'gallery', 'caption' ) );
	add_theme_support( 'site-icon' );
	register_nav_menus( array( 'principal' => 'Menu principal' ) );
} );

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'hercircle-fonts', 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Tenor+Sans&display=swap', array(), null );
	wp_enqueue_style( 'hercircle', get_theme_file_uri( 'assets/hercircle.css' ), array(), HERCIRCLE_VERSION );
	wp_enqueue_style( 'hercircle-wp', get_theme_file_uri( 'assets/wordpress.css' ), array( 'hercircle' ), HERCIRCLE_VERSION );
	wp_enqueue_script( 'hercircle', get_theme_file_uri( 'assets/site.js' ), array(), HERCIRCLE_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
} );

// Thème enregistré appliqué avant l'affichage (évite un flash clair en mode nuit).
add_action( 'wp_head', function () {
	?>
	<meta name="theme-color" content="#752E57">
	<link rel="apple-touch-icon" href="<?php echo esc_url( get_theme_file_uri( 'assets/apple-touch-icon.png' ) ); ?>">
	<?php if ( ! has_site_icon() ) : ?>
		<link rel="icon" type="image/png" href="<?php echo esc_url( get_theme_file_uri( 'assets/icon-192.png' ) ); ?>">
	<?php endif; ?>
	<script>
	try {
		var t = localStorage.getItem('hc-site-theme') || 'auto';
		var d = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
		document.documentElement.dataset.theme = d ? 'dark' : 'light';
	} catch (e) {}
	</script>
	<?php
}, 1 );

add_filter( 'document_title_separator', function () {
	return '·';
} );

/** Adresse de l'application (lien absolu vers Vercel). */
function hercircle_app( $path = '/app' ) {
	return esc_url( HERCIRCLE_APP . $path );
}

/**
 * Contenu de la page d'accueil fourni par le thème (blocs « HTML personnalisé »).
 * Sert à créer la page « Accueil » et de secours si elle est vide.
 */
function hercircle_default_home() {
	$html = file_get_contents( get_theme_file_path( 'content/accueil.html' ) );
	return str_replace( '{{APP}}', HERCIRCLE_APP, $html );
}

// Modèle de blocs : permet de réinsérer la page d'accueil depuis l'éditeur.
add_action( 'init', function () {
	register_block_pattern( 'hercircle/accueil', array(
		'title'       => 'hercircle : page d’accueil complète',
		'description' => 'Les sections du site vitrine : accueil, chiffres, Relais, confiance, témoignages, ressources, entreprises, professionnels, tarifs, FAQ, contact.',
		'categories'  => array( 'featured' ),
		'content'     => hercircle_default_home(),
	) );
} );

/**
 * À l'activation du thème : crée la page « Accueil » à partir du contenu du thème
 * et la définit comme page d'accueil.
 */
function hercircle_install_home() {
	$existing = get_page_by_path( 'accueil' );
	if ( $existing ) {
		$id = $existing->ID;
	} else {
		kses_remove_filters();
		$id = wp_insert_post( array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => 'Accueil',
			'post_name'    => 'accueil',
			'post_content' => hercircle_default_home(),
		) );
		kses_init_filters();
	}
	if ( $id && ! is_wp_error( $id ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $id );
	}
}
add_action( 'after_switch_theme', 'hercircle_install_home' );

/** Page « Mentions légales », créée à partir du contenu du thème. */
function hercircle_install_legal() {
	if ( get_page_by_path( 'mentions-legales' ) ) {
		return;
	}
	wp_insert_post( array(
		'post_type'    => 'page',
		'post_status'  => 'publish',
		'post_title'   => 'Mentions légales et confidentialité',
		'post_name'    => 'mentions-legales',
		'post_content' => file_get_contents( get_theme_file_path( 'content/mentions-legales.html' ) ),
	) );
}
add_action( 'after_switch_theme', 'hercircle_install_legal' );

/** Adresse de la page « Mentions légales ». */
function hercircle_legal_url() {
	$page = get_page_by_path( 'mentions-legales' );
	return $page ? get_permalink( $page ) : home_url( '/mentions-legales/' );
}
