from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import functools,json,zipfile,io,subprocess,tempfile,os,shutil
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
passed=[]
def check(name,condition=True):
 assert condition,name
 passed.append(name)
def start(page,t):
 if page.locator('#compose').is_visible():
  page.on('dialog',lambda d:d.accept())
  page.locator('nav [data-go=home]').click()
 if not page.locator('#home').is_visible(): page.locator('nav [data-go=home]').click()
 page.locator('nav [data-go=compose]').click()
 page.locator('[data-choice='+t+']').click()
 page.locator('#next').click()
def prepare(page):
 page.locator('#next').click()
 assert page.locator('[data-stage="2"]').is_visible()
 page.locator('#next').click()
 assert page.locator('[data-stage="3"]').is_visible()
 page.locator('#next').click()
 page.wait_for_selector('#manage:not([hidden])')
def pdf_bytes():
 try:
  from reportlab.pdfgen import canvas
  buf=io.BytesIO();c=canvas.Canvas(buf);c.drawString(100,700,'CESE - test PDF');c.save();return buf.getvalue()
 except ImportError:return b'%PDF-1.4\n%test\n%%EOF'
with sync_playwright() as p:
 executable=os.environ.get('CHROMIUM_EXECUTABLE') or ('/tmp/chromium' if Path('/tmp/chromium').exists() else None)
 b=p.chromium.launch(executable_path=executable,args=['--no-sandbox'])
 context=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,accept_downloads=True)
 page=context.new_page()
 page_errors=[];page.on('pageerror',lambda e:page_errors.append(str(e)))
 page.goto(url)
 page.wait_for_function("document.querySelector('#draftCount').innerText==='0'")
 check('01 accueil mobile sans overflow',page.evaluate('document.documentElement.scrollWidth===innerWidth'))
 check('02 vision officielle',page.get_by_text('PRÉPARER L’ÉPOUSE À LA RENCONTRE DE L’ÉPOUX.').is_visible())
 page.screenshot(path='/tmp/CESE-Media-V1-Accueil-Mobile.png',full_page=True)
 # PDF format validation and actual storage
 start(page,'doc');page.locator('#title').fill('Document PDF de test')
 page.locator('#file').set_input_files({'name':'incorrect.pdf','mimeType':'application/pdf','buffer':b'fake pdf'})
 page.wait_for_function("document.querySelector('#formStatus').textContent.includes('Format non reconnu')")
 check('03 faux PDF rejeté',page.locator('#fileList').inner_text()=='')
 page.locator('#next').click()
 check('04 PDF requis', 'Ajoutez un fichier PDF' in page.locator('#formStatus').inner_text())
 real_pdf=pdf_bytes()
 page.locator('#file').set_input_files({'name':'étude.pdf','mimeType':'application/pdf','buffer':real_pdf})
 page.wait_for_function("document.querySelector('#fileList').textContent.includes('étude.pdf')")
 page.locator('#body').fill('Enseignement de test')
 page.screenshot(path='/tmp/CESE-Media-V1-Formulaire-Mobile.png',full_page=True)
 page.locator('#next').click()
 check('05 aperçu PDF original téléchargeable',page.locator('#previewExtra a').get_attribute('download')=='étude.pdf')
 page.locator('#next').click()
 check('06 YouTube désactivé pour PDF',page.locator('[data-channel=youtube]').is_disabled())
 check('07 comptes non reliés', 'NON RELIÉ' in page.locator('#channelChoices').inner_text())
 page.locator('#scheduledAt').fill('2027-01-03T09:00')
 page.locator('#next').click()
 page.wait_for_selector('#manage:not([hidden])')
 check('08 dossier prêt, sans envoi', 'NON PUBLIÉ AUTOMATIQUEMENT' in page.locator('#library').inner_text())
 page.reload();page.locator('nav [data-go=manage]').click()
 page.wait_for_function("document.querySelector('#library').textContent.includes('Document PDF de test')")
 check('09 persistance IndexedDB après fermeture UI', 'Document PDF de test' in page.locator('#library').inner_text())
 page.get_by_role('button',name='Modifier',exact=True).first.click()
 check('10 fichier réel persisté après reload', 'étude.pdf' in page.locator('#fileList').inner_text())
 page.locator('#savePartial').click();page.wait_for_selector('#manage:not([hidden])')
 check('11 retour brouillon', 'BROUILLON LOCAL' in page.locator('#library').inner_text())
 with page.expect_download() as dl:page.get_by_role('button',name='Exporter le dossier ZIP',exact=True).first.click()
 d=dl.value;d.save_as('/tmp/CESE-Media-test-export.zip')
 with zipfile.ZipFile('/tmp/CESE-Media-test-export.zip') as z:
  check('12 archive ZIP valide et CRC',z.testzip() is None)
  meta=json.loads(z.read('publication.json'))
  name=meta['files'][0]['path']
  check('13 contenu PDF identique à l’original',z.read(name)==real_pdf)
  check('14 export état honnête',meta['automaticallyPublished'] is False and meta['plannedAtLocal']=='2027-01-03T09:00')
 page.wait_for_function("document.querySelector('#manageStatus').textContent.includes('téléchargé')")
 page.locator('[data-tab=published]').click()
 check('15 historique export', 'Dernier export' in page.locator('#library').inner_text())
 # text and verse 
 start(page,'verse');page.locator('#title').fill('Verset de test');page.locator('#next').click()
 check('16 référence + texte requis','référence et le texte' in page.locator('#formStatus').inner_text())
 page.locator('#reference').fill('Jean 3:16');page.locator('#body').fill('Texte autorisé de test');prepare(page)
 check('17 verset enregistré', 'Verset de test' in page.locator('#library').inner_text())
 start(page,'text');page.locator('#title').fill('Prédication test');page.locator('#body').fill('Contenu écrit');prepare(page)
 check('18 prédication écrite', 'Prédication test' in page.locator('#library').inner_text())
 # album photo and consent
 start(page,'album');page.locator('#title').fill('Album test');page.locator('#albumSelect').select_option('dedication')
 page.locator('#file').set_input_files([str(ROOT/'reveillon.jpg'),str(ROOT/'decembre.webp')])
 page.wait_for_function("document.querySelector('#fileList').children.length===2")
 page.locator('#next').click();check('19 accord parental requis','autorisation' in page.locator('#formStatus').inner_text())
 page.locator('#consent').check();page.locator('#next').click()
 check('20 album multi-images et aperçu',page.locator('#previewExtra img').count()==1)
 page.locator('#next').click();page.locator('#next').click();page.wait_for_selector('#manage:not([hidden])')
 check('21 album sauvegardé','Album test' in page.locator('#library').inner_text())
 # video actual MP4 fixture from CESE authorized asset
 start(page,'video');page.locator('#title').fill('Culte vidéo test')
 fixture_dir=tempfile.TemporaryDirectory(prefix='cese-test-')
 file=Path(fixture_dir.name)/'silent-test.mp4'
 subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i','color=c=navy:s=320x240:r=25:d=1','-an','-c:v','libx264','-pix_fmt','yuv420p','-y',str(file)],check=True)
 page.locator('#file').set_input_files(str(file));page.wait_for_function("document.querySelector('#fileList').children.length===1")
 page.locator('#next').click();check('22 lecteur vidéo réel',page.locator('#previewVisual video').is_visible())
 page.locator('#next').click();check('23 destinations vidéo correctement disponibles',page.locator('[data-channel=youtube]').is_enabled() and page.locator('[data-channel=tiktok]').is_enabled())
 page.locator('[data-channel=youtube]').check();page.locator('[data-channel=tiktok]').check()
 page.locator('#next').click();page.wait_for_selector('#manage:not([hidden])')
 check('24 vidéo prête avec comptes CESE', '@ce..saintet.leter' in page.locator('#library').inner_text() and '@cesekinshasa' in page.locator('#library').inner_text())
 # story with optional text and consent
 start(page,'story');page.locator('#title').fill('Témoignage test');page.locator('#body').fill('Texte avec accord');page.locator('#consent').check();prepare(page)
 check('25 témoignage prêt', 'Témoignage test' in page.locator('#library').inner_text())
 # book
 start(page,'book');page.locator('#title').fill('Livre PDF test')
 page.locator('#file').set_input_files({'name':'livre.pdf','mimeType':'application/pdf','buffer':real_pdf})
 page.wait_for_function("document.querySelector('#fileList').children.length===1");prepare(page)
 check('26 livre PDF prêt','Livre PDF test' in page.locator('#library').inner_text())
 page.locator('#filter').fill('Album test');check('27 recherche dossiers',page.locator('#library article').count()==1)
 page.locator('#filter').fill('')
 page.screenshot(path='/tmp/CESE-Media-V1-Gestion-Mobile.png',full_page=True)
 page.locator('nav [data-go=settings]').click()
 check('28 compte exact + état API', '@cesekinshasa' in page.locator('#accountCards').inner_text() and 'API non reliée' in page.locator('#accountCards').inner_text())
 check('29 hors antenne honnête', page.locator('nav [data-go=live]').click() is None and page.get_by_text('HORS ANTENNE',exact=True).is_visible())
 page.locator('nav [data-go=home]').click()
 check('30 aucun overflow après workflow',page.evaluate('document.documentElement.scrollWidth===innerWidth'))
 page.set_viewport_size({'width':1440,'height':900})
 check('31 desktop sans overflow',page.evaluate('document.documentElement.scrollWidth===innerWidth'))
 page.screenshot(path='/tmp/CESE-Media-V1-Accueil-Desktop.png',full_page=True)
 page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller")
 context.set_offline(True);page.reload(wait_until='domcontentloaded');page.wait_for_selector('#home:not([hidden])')
 check('32 PWA recharge hors connexion',page.get_by_text('Votre studio.').is_visible())
 page.locator('nav [data-go=manage]').click();page.wait_for_function("document.querySelector('#library').textContent.includes('Culte vidéo test')")
 check('33 documents accessibles hors connexion', 'Culte vidéo test' in page.locator('#library').inner_text())
 check('34 aucun crash JS',not page_errors)
 b.close();fixture_dir.cleanup()
server.shutdown()
print('\n'.join('PASS '+x for x in passed));print(f'RÉSULTAT: {len(passed)}/{len(passed)} vérifications réussies.')
