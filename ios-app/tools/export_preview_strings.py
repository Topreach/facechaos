"""Reuse reviewed Android translations and add iOS design-only interface copy."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[2]
languages = ("en", "ar", "fr", "es", "pt")
source = json.loads((root / "android-app/localization/ui.json").read_text(encoding="utf-8"))
extra = {
    "Open camera": ["Open camera", "فتح الكاميرا", "Ouvrir la caméra", "Abrir cámara", "Abrir câmera"],
    "Make a face.": ["Make a face.", "عبّر بوجهك.", "Faites une grimace.", "Haz una mueca.", "Faça uma careta."],
    "Make a moment.": ["Make a moment.", "اصنع لحظة ممتعة.", "Créez un souvenir.", "Crea un momento.", "Crie um momento."],
    "15 little games. One very expressive you.": ["15 little games. One very expressive you.", "15 لعبة ممتعة تتحكم بها بتعابيرك.", "15 petits jeux. Toute votre expressivité.", "15 juegos. Toda tu expresividad.", "15 jogos. Toda a sua expressão."],
    "Choose": ["Choose", "اختر", "Choisir", "Elegir", "Escolher"],
    "React": ["React", "تفاعل", "Réagir", "Reaccionar", "Reagir"],
    "Your camera opens next. Recording is always your choice.": ["Your camera opens next. Recording is always your choice.", "تفتح الكاميرا بعد ذلك. التسجيل دائماً باختيارك.", "La caméra s’ouvre ensuite. Vous choisissez d’enregistrer.", "La cámara se abrirá después. Tú eliges si grabar.", "A câmera abre a seguir. Você escolhe quando gravar."],
    "Choose your next little adventure.": ["Choose your next little adventure.", "اختر مغامرتك الممتعة التالية.", "Choisissez votre prochaine aventure.", "Elige tu próxima aventura.", "Escolha sua próxima aventura."],
    "All": ["All", "الكل", "Tous", "Todos", "Todos"],
    "Face": ["Face", "الوجه", "Visage", "Rostro", "Rosto"],
    "Sound": ["Sound", "الصوت", "Son", "Sonido", "Som"],
    "Head": ["Head", "الرأس", "Tête", "Cabeza", "Cabeça"],
    "Start": ["Start", "ابدأ", "Commencer", "Empezar", "Iniciar"],
    "Record": ["Record", "تسجيل", "Enregistrer", "Grabar", "Gravar"],
    "Pause": ["Pause", "إيقاف مؤقت", "Pause", "Pausar", "Pausar"],
    "Resume": ["Resume", "استئناف", "Reprendre", "Continuar", "Continuar"],
    "Close this game?": ["Close this game?", "إغلاق هذه اللعبة؟", "Fermer ce jeu ?", "¿Cerrar este juego?", "Fechar este jogo?"],
    "Your round will end. An active recording will be saved before you switch.": ["Your round will end. An active recording will be saved before you switch.", "ستنتهي الجولة. سيُحفظ التسجيل الجاري قبل التبديل.", "La partie se termine. L’enregistrement en cours sera sauvegardé avant de changer.", "La ronda terminará. La grabación activa se guardará antes de cambiar.", "A rodada termina. A gravação ativa será salva antes de trocar."],
    "Keep playing": ["Keep playing", "متابعة اللعب", "Continuer à jouer", "Seguir jugando", "Continuar jogando"],
    "Close game": ["Close game", "إغلاق اللعبة", "Fermer le jeu", "Cerrar juego", "Fechar jogo"],
    "Save to Photos": ["Save to Photos", "حفظ في الصور", "Enregistrer dans Photos", "Guardar en Fotos", "Salvar no Fotos"],
    "Camera access": ["Camera access", "الوصول إلى الكاميرا", "Accès caméra", "Acceso a la cámara", "Acesso à câmera"],
    "Your face is the controller.": ["Your face is the controller.", "وجهك هو أداة التحكم.", "Votre visage commande le jeu.", "Tu cara es el mando.", "Seu rosto controla o jogo."],
    "Face Chaos uses your camera for the selfie preview and facial controls. Recordings start only when you choose.": ["Face Chaos uses your camera for the selfie preview and facial controls. Recordings start only when you choose.", "تستخدم Face Chaos الكاميرا للمعاينة والتحكم بتعابير الوجه. يبدأ التسجيل باختيارك فقط.", "Face Chaos utilise la caméra pour l’aperçu et les expressions. Vous choisissez quand enregistrer.", "Face Chaos usa la cámara para la vista previa y las expresiones. Tú eliges cuándo grabar.", "Face Chaos usa a câmera para a prévia e expressões. Você escolhe quando gravar."],
    "Continue": ["Continue", "متابعة", "Continuer", "Continuar", "Continuar"],
    "Camera only": ["Camera only", "الكاميرا فقط", "Caméra seule", "Solo cámara", "Só câmera"],
    "No clips yet": ["No clips yet", "لا توجد مقاطع بعد", "Pas encore de vidéos", "Aún no hay vídeos", "Ainda não há vídeos"],
    "Ready": ["Ready", "استعد", "Prêt", "Prepárate", "Prepare-se"],
    "Keep your face comfortable. Relax between cues.": ["Keep your face comfortable. Relax between cues.", "حافظ على راحة وجهك واسترخِ بين الإشارات.", "Gardez un visage détendu entre les consignes.", "Mantén la cara relajada entre indicaciones.", "Relaxe o rosto entre os comandos."],
    "One purchase. More little moments.": ["One purchase. More little moments.", "شراء واحد. لحظات ممتعة أكثر.", "Un achat. Encore plus de moments.", "Una compra. Más momentos.", "Uma compra. Mais momentos."],
    "Unlock Pro": ["Unlock Pro", "فتح Pro", "Débloquer Pro", "Desbloquear Pro", "Desbloquear Pro"],
    "Restore purchases": ["Restore purchases", "استعادة المشتريات", "Restaurer les achats", "Restaurar compras", "Restaurar compras"]
}
import xml.etree.ElementTree as ET
# Reuse the native video labels while retaining platform-correct Photos copy below.
native_video = []
for folder in ("values", "values-ar", "values-fr", "values-es", "values-pt"):
    native_video.append({node.attrib["name"]: node.text for node in ET.parse(root / "android-app/app/src/main/res" / folder / "video_review.xml").getroot()})
for key, english in native_video[0].items():
    extra[english] = [strings[key] for strings in native_video]
extra.update({
    "Save creates a separate copy in Photos. Deleting an original in the app does not delete exported copies.": ["Save creates a separate copy in Photos. Deleting an original in the app does not delete exported copies.", "ينشئ الحفظ نسخة منفصلة في الصور. حذف الأصل في التطبيق لا يحذف النسخ المصدّرة.", "Enregistrer crée une copie dans Photos. Supprimer un original dans l’application ne supprime pas les copies exportées.", "Guardar crea una copia en Fotos. Eliminar el original en la aplicación no elimina las copias exportadas.", "Guardar cria uma cópia no Fotos. Eliminar o original na aplicação não elimina as cópias exportadas."],
    "Design preview: sample clips only. No video file is recorded, saved or shared.": ["Design preview: sample clips only. No video file is recorded, saved or shared.", "معاينة تصميم بمقاطع تجريبية فقط. لا يتم تسجيل أي فيديو أو حفظه أو مشاركته.", "Aperçu du design : exemples uniquement. Aucune vidéo enregistrée, sauvegardée ou partagée.", "Vista previa: solo ejemplos. No se graba, guarda ni comparte ningún archivo de vídeo.", "Prévia do design: apenas exemplos. Nenhum vídeo é gravado, guardado ou partilhado."],
    "Silent video. Save keeps a Photos copy; Share lets you choose where to post.": ["Silent video. Save keeps a Photos copy; Share lets you choose where to post.", "فيديو صامت. احفظ نسخة في الصور أو اختر مكان المشاركة.", "Vidéo sans son. Gardez une copie dans Photos ou choisissez où la partager.", "Vídeo sin sonido. Guarda una copia en Fotos o elige dónde compartirla.", "Vídeo sem som. Guarde uma cópia no Fotos ou escolha onde partilhar."]
})
result = {code: {values[0]: values[i] for values in source.values()} for i, code in enumerate(languages)}
for values in extra.values():
    for i, code in enumerate(languages):
        result[code][values[0]] = values[i]
out = root / "ios-app/DesignPreview"
out.joinpath("strings.js").write_text("window.FaceChaosStrings = " + json.dumps(result, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
out.joinpath("instructions.js").write_text("window.FaceChaosInstructions = " + json.dumps({str(i): dict(zip(languages, source["brief" + str(i)])) for i in range(15)}, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
print("Exported five interface languages and 75 localized game briefs")
