// Onglet « Coffre-fort » : garder des photos (blessures, messages…) pour pouvoir porter plainte plus tard.
// Les photos restent sur l'appareil, chiffrées avec un code ; elles n'apparaissent pas dans l'application sans ce code.
// Le coffre se verrouille dès qu'on quitte l'écran. Voir src/lib/vault.js.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as vault from '../lib/vault.js';
import { useStore, useToast } from '../lib/store.jsx';

const fmt = (iso) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function Vault() {
  const { state } = useStore();
  const toast = useToast();
  const [status, setStatus] = useState('loading'); // loading | new | locked | open | unsupported
  const [code, setCode] = useState('');
  const [code2, setCode2] = useState('');
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const keyRef = useRef(null);
  const fileRef = useRef(null);
  const title = state.settings.discreet ? 'Mes documents' : 'Mon coffre-fort';

  useEffect(() => {
    if (!vault.isSupported()) { setStatus('unsupported'); return undefined; }
    vault.getMeta().then((m) => setStatus(m ? 'locked' : 'new')).catch(() => setStatus('unsupported'));
    return () => { keyRef.current = null; };
  }, []);

  // Libère les images déchiffrées quand la liste change ou que l'écran se ferme.
  useEffect(() => () => items.forEach((i) => URL.revokeObjectURL(i.url)), [items]);

  async function refresh() {
    setItems(await vault.list(keyRef.current));
  }

  async function createVault(e) {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code)) return setError('Choisissez un code de 6 chiffres.');
    if (code !== code2) return setError('Les deux codes ne sont pas identiques.');
    setBusy(true);
    keyRef.current = await vault.create(code);
    setCode(''); setCode2(''); setBusy(false);
    setStatus('open');
    setItems([]);
    toast('Coffre-fort créé sur cet appareil');
  }

  async function open(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const key = await vault.unlock(code);
    setBusy(false);
    setCode('');
    if (!key) return setError('Code incorrect.');
    keyRef.current = key;
    setStatus('open');
    await refresh();
  }

  function lock() {
    keyRef.current = null;
    setItems([]);
    setStatus('locked');
  }

  async function add(e) {
    const files = [...(e.target.files || [])].filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    for (const f of files) await vault.addPhoto(keyRef.current, f, note.trim());
    setNote('');
    await refresh();
    setBusy(false);
    toast(files.length > 1 ? `${files.length} photos ajoutées au coffre` : 'Photo ajoutée au coffre');
  }

  async function del(id) {
    if (!window.confirm('Supprimer définitivement cette photo du coffre ?')) return;
    await vault.remove(id);
    await refresh();
    toast('Photo supprimée', 'info');
  }

  async function wipe() {
    await vault.wipe();
    keyRef.current = null;
    setItems([]); setForgot(false); setStatus('new');
    toast('Coffre vidé', 'info');
  }

  return (
    <div className="screen screen--narrow">
      <p className="eyebrow"><Link to="/app/violences">Violences</Link> · Coffre-fort</p>
      <h1>{title}</h1>
      <p className="lead">Gardez ici des photos qui pourront servir si vous portez plainte : blessures, messages, objets abîmés. Elles restent sur cet appareil, protégées par un code, et n’apparaissent nulle part ailleurs dans hercircle.</p>

      {status === 'unsupported' && <p className="error" role="alert">Ce navigateur ne permet pas d’utiliser le coffre-fort. Essayez avec un navigateur récent, hors navigation privée.</p>}

      {status === 'new' && (
        <form className="card" onSubmit={createVault} aria-labelledby="new-title">
          <h2 id="new-title" className="h3">Créer mon coffre</h2>
          <p className="small">Choisissez un code de 6 chiffres, différent de celui de votre téléphone. Ne le notez pas à un endroit que quelqu’un pourrait voir.</p>
          <div className="vault-codes">
            <label className="field"><span>Code</span><input type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></label>
            <label className="field"><span>Confirmer le code</span><input type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} value={code2} onChange={(e) => setCode2(e.target.value.replace(/\D/g, ''))} /></label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <p className="small muted">Important : sans ce code, personne ne peut rouvrir le coffre, pas même hercircle.</p>
          <button className="btn btn--primary" disabled={busy}>Créer le coffre</button>
        </form>
      )}

      {status === 'locked' && (
        <form className="card" onSubmit={open} aria-labelledby="lock-title">
          <h2 id="lock-title" className="h3">🔒 Coffre verrouillé</h2>
          <label className="field"><span>Votre code</span><input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            <button className="btn btn--primary" disabled={busy || code.length !== 6}>{busy ? 'Ouverture…' : 'Ouvrir'}</button>
            <button type="button" className="link-btn" onClick={() => setForgot(true)}>Code oublié ?</button>
          </div>
          {forgot && (
            <div className="card" role="alertdialog" aria-labelledby="forgot-title">
              <h3 id="forgot-title" className="h3">Code oublié</h3>
              <p className="small">Le code ne peut pas être récupéré. La seule solution est de vider le coffre : toutes les photos qu’il contient seront supprimées.</p>
              <div className="row">
                <button type="button" className="btn btn--danger" onClick={wipe}>Vider le coffre</button>
                <button type="button" className="btn btn--soft" onClick={() => setForgot(false)}>Annuler</button>
              </div>
            </div>
          )}
        </form>
      )}

      {status === 'open' && (
        <>
          <section className="card" aria-labelledby="add-title">
            <div className="card__head">
              <h2 id="add-title" className="h3">Ajouter une photo</h2>
              <button className="btn btn--soft btn--sm" onClick={lock}>🔒 Verrouiller</button>
            </div>
            <label className="field">
              <span>Note (facultatif) : ce qui s’est passé, où, qui était là</span>
              <textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex. : bleu au bras après la dispute du 28 décembre." />
            </label>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={add} />
            <button className="btn btn--primary" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? 'Chiffrement…' : 'Choisir ou prendre une photo'}</button>
            <p className="small muted" style={{ marginBottom: 0 }}>Astuce : après l’avoir ajoutée ici, vous pouvez supprimer la photo de la galerie de votre téléphone.</p>
          </section>

          <section aria-labelledby="list-title">
            <h2 id="list-title" className="h3" style={{ margin: '24px 0 12px' }}>{items.length ? `${items.length} photo${items.length > 1 ? 's' : ''}` : 'Aucune photo pour l’instant'}</h2>
            <ul className="vault-list">
              {items.map((it) => (
                <li key={it.id} className="card vault-item">
                  <img src={it.url} alt={it.note || 'Photo du coffre'} />
                  <div>
                    <p className="small" style={{ margin: 0 }}><strong>Ajoutée le {fmt(it.addedAt)}</strong></p>
                    {it.takenAt && <p className="small muted" style={{ margin: 0 }}>Fichier daté du {fmt(it.takenAt)}</p>}
                    {it.note && <p className="small">{it.note}</p>}
                    <div className="row" style={{ marginBottom: 0 }}>
                      <a className="btn btn--soft btn--sm" href={it.url} download={it.name || 'photo.jpg'}>Enregistrer une copie</a>
                      <button className="btn btn--ghost btn--sm" onClick={() => del(it.id)}>Supprimer</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <div className="card soft" style={{ marginTop: 24 }}>
        <h2 className="h3">À savoir</h2>
        <ul className="pma-list">
          <li>Les photos ne quittent pas cet appareil. Si vous effacez les données du navigateur ou changez de téléphone, elles disparaissent : enregistrez une copie en lieu sûr ou confiez-la à une personne de confiance.</li>
          <li>Les photos aident, mais ne suffisent pas toujours. Un certificat médical et une plainte restent les étapes les plus utiles.</li>
          <li>Si quelqu’un contrôle votre téléphone, activez le mode discret dans le <Link to="/app/profil">profil</Link> et utilisez « Sortie rapide ».</li>
        </ul>
      </div>
      <p className="note" style={{ marginTop: 20 }}>Prototype étudiant : le coffre fonctionne réellement sur votre appareil, mais il n’a pas été audité par un expert en sécurité. Pour une situation réelle, demandez conseil au 3919.</p>
    </div>
  );
}
