import { LanguageCode } from '../types/studio';
const en = {
 pause: 'Pause', resume: 'Resume', cancel: 'Cancel batch', cancelling: 'Cancelling after the current image…', paused: 'Paused after the current image.',
 exportError: 'Export failed. Please try again or choose another format.', clipboardError: 'Copy failed. Try downloading the image instead.',
 cloudTitle: 'Enable cloud processing?', cloudDescription: 'Cloud mode sends your photos to the third-party Hugging Face space not-lain/background-removal. Its availability and handling of uploads are outside this app’s control. Local engines keep photos on your device.',
 cloudAccept: 'Allow uploads for this session', cloudCancel: 'Keep processing locally', cloudActive: 'Cloud mode: photos are sent to Hugging Face.', localActive: 'Local mode: photos stay on this device.',
 save: 'Save project', saving: 'Saving…', saved: 'Project saved on this device.', load: 'Resume saved project', loading: 'Loading…', noProject: 'No saved project on this device.', projectError: 'Could not save or open the project. Check available browser storage.',
 storageNote: 'One project is saved locally in this browser. Saving replaces the previous project.', adaptive: 'Image resolution adapts to this device’s available memory.', cancelDone: 'Batch cancelled. Completed images are kept; remaining images can be restarted.',
};
type WorkspaceText = typeof en;
const fr: WorkspaceText = {
 pause: 'Pause', resume: 'Reprendre', cancel: 'Annuler le lot', cancelling: 'Annulation après l’image en cours…', paused: 'Pause après l’image en cours.',
 exportError: 'Échec de l’export. Réessayez ou choisissez un autre format.', clipboardError: 'Échec de la copie. Téléchargez plutôt l’image.',
 cloudTitle: 'Activer le traitement cloud ?', cloudDescription: 'Le mode cloud envoie vos photos à l’espace tiers Hugging Face not-lain/background-removal. Sa disponibilité et le traitement des fichiers échappent au contrôle de cette application. Les moteurs locaux gardent vos photos sur votre appareil.',
 cloudAccept: 'Autoriser les envois pour cette session', cloudCancel: 'Continuer en local', cloudActive: 'Mode cloud : les photos sont envoyées à Hugging Face.', localActive: 'Mode local : les photos restent sur cet appareil.',
 save: 'Enregistrer le projet', saving: 'Enregistrement…', saved: 'Projet enregistré sur cet appareil.', load: 'Reprendre le projet enregistré', loading: 'Chargement…', noProject: 'Aucun projet enregistré sur cet appareil.', projectError: 'Impossible d’enregistrer ou d’ouvrir le projet. Vérifiez l’espace disponible dans le navigateur.',
 storageNote: 'Un projet est conservé dans ce navigateur. Enregistrer remplace le projet précédent.', adaptive: 'La résolution des images s’adapte à la mémoire disponible sur cet appareil.', cancelDone: 'Lot annulé. Les résultats terminés sont conservés ; les autres images peuvent être relancées.',
};
const ar: WorkspaceText = {
 pause: 'إيقاف مؤقت', resume: 'متابعة', cancel: 'إلغاء الدفعة', cancelling: 'سيتم الإلغاء بعد الصورة الحالية…', paused: 'إيقاف مؤقت بعد الصورة الحالية.',
 exportError: 'فشل التصدير. حاول مجدداً أو اختر صيغة أخرى.', clipboardError: 'فشل النسخ. حاول تنزيل الصورة.',
 cloudTitle: 'تفعيل المعالجة السحابية؟', cloudDescription: 'يرسل الوضع السحابي صورك إلى مساحة Hugging Face الخارجية not-lain/background-removal. توافر الخدمة وطريقة تعاملها مع الصور خارج سيطرة هذا التطبيق. المحركات المحلية تبقي الصور على جهازك.',
 cloudAccept: 'السماح بالإرسال لهذه الجلسة', cloudCancel: 'المتابعة محلياً', cloudActive: 'وضع سحابي: يتم إرسال الصور إلى Hugging Face.', localActive: 'وضع محلي: تبقى الصور على هذا الجهاز.',
 save: 'حفظ المشروع', saving: 'جارٍ الحفظ…', saved: 'تم حفظ المشروع على هذا الجهاز.', load: 'استئناف المشروع المحفوظ', loading: 'جارٍ التحميل…', noProject: 'لا يوجد مشروع محفوظ على هذا الجهاز.', projectError: 'تعذر حفظ أو فتح المشروع. تحقق من مساحة تخزين المتصفح.',
 storageNote: 'يُحفظ مشروع واحد في هذا المتصفح. الحفظ يستبدل المشروع السابق.', adaptive: 'تتكيف دقة الصور مع ذاكرة هذا الجهاز.', cancelDone: 'تم إلغاء الدفعة. حُفظت النتائج المكتملة ويمكن إعادة تشغيل الصور المتبقية.',
};
const pt: WorkspaceText = {
 pause: 'Pausar', resume: 'Continuar', cancel: 'Cancelar lote', cancelling: 'Cancelando após a imagem atual…', paused: 'Pausa após a imagem atual.',
 exportError: 'Falha ao exportar. Tente novamente ou escolha outro formato.', clipboardError: 'Falha ao copiar. Tente baixar a imagem.',
 cloudTitle: 'Ativar processamento na nuvem?', cloudDescription: 'O modo nuvem envia suas fotos ao espaço externo Hugging Face not-lain/background-removal. A disponibilidade e o tratamento dos arquivos estão fora do controle deste aplicativo. Os motores locais mantêm as fotos no dispositivo.',
 cloudAccept: 'Permitir envios nesta sessão', cloudCancel: 'Continuar localmente', cloudActive: 'Modo nuvem: fotos são enviadas ao Hugging Face.', localActive: 'Modo local: fotos ficam neste dispositivo.',
 save: 'Salvar projeto', saving: 'Salvando…', saved: 'Projeto salvo neste dispositivo.', load: 'Retomar projeto salvo', loading: 'Carregando…', noProject: 'Nenhum projeto salvo neste dispositivo.', projectError: 'Não foi possível salvar ou abrir o projeto. Verifique o armazenamento do navegador.',
 storageNote: 'Um projeto é salvo neste navegador. Salvar substitui o projeto anterior.', adaptive: 'A resolução das imagens se adapta à memória deste dispositivo.', cancelDone: 'Lote cancelado. Resultados concluídos são mantidos; as outras imagens podem ser reiniciadas.',
};
export const WORKSPACE_TEXT: Record<LanguageCode, WorkspaceText> = { en, fr, ar, pt };
