/* Local editor persistence. Keep the existing jts-editor/kv format, including media.
   A successful write means the transaction committed, not just that put() succeeded. */
(function (root) {
  'use strict';
  function createStore(idb) {
    let opening;
    function open() {
      if (!opening) {
        opening = new Promise((resolve, reject) => {
          const req = idb.open('jts-editor', 1);
          req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv');
          };
          req.onsuccess = () => {
            const db = req.result;
            db.onversionchange = () => { db.close(); opening = null; };
            resolve(db);
          };
          req.onerror = () => reject(req.error);
          req.onblocked = () => reject(new Error('Draft database blocked'));
        }).catch(error => { opening = null; throw error; });
      }
      return opening;
    }
    async function transaction(mode, run) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('kv', mode);
        let request;
        tx.oncomplete = () => resolve(request && request.result);
        tx.onabort = () => reject(tx.error || new Error('Draft transaction aborted'));
        try { request = run(tx.objectStore('kv')); }
        catch (error) { try { tx.abort(); } catch (_) {} reject(error); }
      });
    }
    async function write(entries) {
      try {
        // Snapshot at invocation, even while the database is opening.
        const snapshot = typeof structuredClone === 'function' ? structuredClone(entries) : JSON.parse(JSON.stringify(entries));
        await transaction('readwrite', store => {
          for (const [key, value] of snapshot) store.put(value, key);
        });
        return true;
      } catch (_) { return false; }
    }
    const read = key => transaction('readonly', store => store.get(key));
    return {
      read,
      // List keys without loading private project or media contents.
      keys: () => transaction('readonly', store => store.getAllKeys()),
      async get(key) {
        try { return await read(key) || null; }
        catch (_) { return null; }
      },
      set: (key, value) => write([[key, value]]),
      save: (id, draft) => write([['draft:' + id, draft], ['last', id]]),
      // Preserve the previous full project and replace it in the same transaction.
      replace: (id, previous, next) => write([
        ...(previous ? [['backup:' + id, previous]] : []),
        ['draft:' + id, next], ['last', id]
      ])
    };
  }
  const keys = ['title','idle','saving','saved','failed','save','download','restore','confirm','jump','recovered'];
  const strings = {
    en: ['Your local draft','Saved only on this device. Download a project to keep a separate copy.','Saving on this device…','Saved on this device','Could not save on this device. Download your project to keep your changes.','Save locally','Download project','Restore previous version','Restore the previous version? Your current version will become the backup.','Jump to a section','Previous version restored'],
    zh: ['本机草稿','仅保存在本机。下载项目可另存一份备份。','正在保存到本机…','已保存到本机','本机保存失败。请下载项目以保留修改。','保存到本机','下载项目','恢复上一个版本','恢复上一个版本？当前版本将成为备份。','跳转到内容章节','已恢复上一个版本'],
    'zh-Hant': ['本機草稿','僅儲存在本機。下載專案可另存一份備份。','正在儲存到本機…','已儲存到本機','本機儲存失敗。請下載專案以保留修改。','儲存到本機','下載專案','還原上一個版本','還原上一個版本？目前版本將成為備份。','跳至內容章節','已還原上一個版本'],
    ms: ['Draf pada peranti','Disimpan pada peranti ini sahaja. Muat turun projek untuk menyimpan salinan berasingan.','Sedang menyimpan pada peranti…','Disimpan pada peranti ini','Tidak dapat menyimpan pada peranti. Muat turun projek untuk menyimpan perubahan.','Simpan pada peranti','Muat turun projek','Pulihkan versi sebelumnya','Pulihkan versi sebelumnya? Versi semasa akan menjadi sandaran.','Lompat ke bahagian','Versi sebelumnya dipulihkan'],
    id: ['Draf di perangkat','Hanya tersimpan di perangkat ini. Unduh proyek untuk menyimpan salinan terpisah.','Menyimpan di perangkat…','Tersimpan di perangkat ini','Gagal menyimpan di perangkat. Unduh proyek untuk menyimpan perubahan.','Simpan di perangkat','Unduh proyek','Pulihkan versi sebelumnya','Pulihkan versi sebelumnya? Versi saat ini akan menjadi cadangan.','Buka bagian','Versi sebelumnya dipulihkan'],
    es: ['Tu borrador local','Solo se guarda en este dispositivo. Descarga el proyecto para guardar una copia aparte.','Guardando en este dispositivo…','Guardado en este dispositivo','No se pudo guardar en el dispositivo. Descarga el proyecto para conservar tus cambios.','Guardar localmente','Descargar proyecto','Restaurar versión anterior','¿Restaurar la versión anterior? La versión actual será la copia de seguridad.','Ir a una sección','Versión anterior restaurada'],
    pt: ['Seu rascunho local','Salvo apenas neste dispositivo. Baixe o projeto para manter uma cópia separada.','Salvando neste dispositivo…','Salvo neste dispositivo','Não foi possível salvar no dispositivo. Baixe o projeto para guardar suas alterações.','Salvar localmente','Baixar projeto','Restaurar versão anterior','Restaurar a versão anterior? A versão atual será o backup.','Ir para uma seção','Versão anterior restaurada'],
    fr: ['Votre brouillon local','Enregistré uniquement sur cet appareil. Téléchargez le projet pour conserver une copie séparée.','Enregistrement sur cet appareil…','Enregistré sur cet appareil','Impossible d’enregistrer sur cet appareil. Téléchargez le projet pour conserver vos modifications.','Enregistrer localement','Télécharger le projet','Restaurer la version précédente','Restaurer la version précédente ? La version actuelle deviendra la sauvegarde.','Aller à une section','Version précédente restaurée'],
    de: ['Dein lokaler Entwurf','Nur auf diesem Gerät gespeichert. Lade das Projekt herunter, um eine separate Kopie zu behalten.','Wird auf diesem Gerät gespeichert…','Auf diesem Gerät gespeichert','Speichern fehlgeschlagen. Lade das Projekt herunter, um deine Änderungen zu behalten.','Lokal speichern','Projekt herunterladen','Vorherige Version wiederherstellen','Vorherige Version wiederherstellen? Die aktuelle Version wird zur Sicherung.','Zu einem Abschnitt springen','Vorherige Version wiederhergestellt'],
    ja: ['端末内の下書き','この端末にのみ保存されます。別のコピーを残すにはプロジェクトをダウンロードしてください。','端末に保存中…','この端末に保存済み','端末に保存できませんでした。変更を残すにはプロジェクトをダウンロードしてください。','端末に保存','プロジェクトをダウンロード','以前のバージョンを復元','以前のバージョンを復元しますか？現在のバージョンはバックアップになります。','セクションに移動','以前のバージョンを復元しました'],
    ko: ['기기 내 초안','이 기기에만 저장됩니다. 별도 사본을 보관하려면 프로젝트를 다운로드하세요.','기기에 저장 중…','이 기기에 저장됨','기기에 저장하지 못했습니다. 변경 사항을 보관하려면 프로젝트를 다운로드하세요.','기기에 저장','프로젝트 다운로드','이전 버전 복원','이전 버전을 복원할까요? 현재 버전은 백업으로 남습니다.','섹션으로 이동','이전 버전을 복원했습니다']
  };
  function copy(lang, key) {
    const index = keys.indexOf(key);
    return index < 0 ? key : (strings[lang] || strings.en)[index];
  }
  root.SOMLocalDrafts = { createStore, copy };
})(globalThis);
