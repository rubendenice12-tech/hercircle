<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="description" content="hercircle aide les femmes à prendre soin de leur santé mentale : faire le point, trouver vite le bon professionnel, échanger entre femmes et être accompagnée face aux violences.">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div class="site">
	<a class="skip" href="#contenu">Aller au contenu</a>
	<header class="site__top" data-header>
		<div class="wrap site__bar">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>#accueil" class="site__logo"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/logo.png' ) ); ?>" alt="hercircle, accueil" width="820" height="220"></a>
			<nav id="site-nav" class="site__nav" aria-label="Navigation du site">
				<?php
				$home = is_front_page() ? '' : home_url( '/' );
				foreach ( array(
					'comment'        => 'Comment ça marche',
					'application'    => 'L’application',
					'ressources'     => 'Ressources',
					'entreprises'    => 'Entreprises',
					'professionnels' => 'Professionnels',
					'tarifs'         => 'Tarifs',
					'contact'        => 'Contact',
				) as $id => $label ) {
					printf( '<a href="%s#%s">%s</a>', esc_url( $home ), esc_attr( $id ), esc_html( $label ) );
				}
				?>
			</nav>
			<div class="site__tools">
				<button class="exit-btn" type="button" data-exit aria-label="Sortie rapide : quitter le site" title="Quitte le site tout de suite (ou appuyez 3 fois sur Échap)">Sortie rapide</button>
				<button class="theme-btn" type="button" data-theme-toggle aria-label="Changer de thème"><span aria-hidden="true">☾</span></button>
				<a class="btn btn--primary btn--sm" href="<?php echo hercircle_app(); ?>">Ouvrir l’application</a>
				<button class="site__burger" type="button" aria-expanded="false" aria-controls="site-nav" data-burger>Menu</button>
			</div>
		</div>
	</header>
