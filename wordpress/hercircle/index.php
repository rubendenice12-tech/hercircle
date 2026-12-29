<?php
/* Pages et articles ordinaires, mis en forme avec la charte hercircle. */
get_header();
?>
<main id="contenu" class="section">
	<div class="wrap" style="max-width:780px">
		<?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?>
			<article <?php post_class( 'article' ); ?>>
				<h1><?php the_title(); ?></h1>
				<?php the_content(); ?>
			</article>
		<?php endwhile; else : ?>
			<h1>Page introuvable</h1>
			<p><a class="btn btn--primary" href="<?php echo esc_url( home_url( '/' ) ); ?>">Retour à l’accueil</a></p>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
