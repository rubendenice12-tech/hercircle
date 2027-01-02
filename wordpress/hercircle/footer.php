	<footer class="site__foot">
		<div class="wrap">
			<div class="foot-grid">
				<div>
					<img src="<?php echo esc_url( get_theme_file_uri( 'assets/logo.png' ) ); ?>" alt="hercircle" class="foot-logo" width="820" height="220">
					<p class="foot-alert"><strong>hercircle n’est pas un service d’urgence.</strong> En cas de danger immédiat, appelez le 15, le 17 ou le 112. Le 3114 (détresse) et le 3919 (violences) sont gratuits, jour et nuit.</p>
				</div>
				<div>
					<h3>Le service</h3>
					<ul>
						<li><a href="<?php echo hercircle_app(); ?>">Ouvrir l’application</a></li>
						<li><a href="<?php echo hercircle_app( '/app/point' ); ?>">Faire le point</a></li>
						<li><a href="<?php echo hercircle_app( '/app/violences' ); ?>">Violences</a></li>
						<li><a href="<?php echo hercircle_app( '/app/ressources' ); ?>">Ressources</a></li>
					</ul>
				</div>
				<div>
					<h3>En savoir plus</h3>
					<ul>
						<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>#entreprises">Entreprises et mutuelles</a></li>
						<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>#professionnels">Professionnels</a></li>
						<li><a href="https://github.com/rubendenice12-tech/hercircle">Code source</a></li>
						<li><a href="<?php echo esc_url( hercircle_legal_url() ); ?>">Mentions légales</a></li>
					</ul>
				</div>
			</div>
			<p class="muted small">Prototype réalisé dans le cadre de la SAE « Développement d’un projet digital », BUT Techniques de Commercialisation, IUT de Cannes, 2026-2027. Site réalisé avec WordPress. Données fictives.</p>
		</div>
	</footer>
</div>
<?php wp_footer(); ?>
</body>
</html>
