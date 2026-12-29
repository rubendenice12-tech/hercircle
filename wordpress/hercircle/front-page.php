<?php
/* Page d'accueil : contenu de la page « Accueil » (blocs), ou contenu du thème si elle est vide. */
get_header();
?>
<main id="contenu">
	<?php
	$content = '';
	if ( have_posts() ) {
		the_post();
		$content = trim( get_the_content() );
	}
	echo $content ? apply_filters( 'the_content', $content ) : do_blocks( hercircle_default_home() ); // phpcs:ignore WordPress.Security.EscapeOutput
	?>
</main>
<?php
get_footer();
