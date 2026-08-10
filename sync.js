/* ============================================================
   BYSABR — Supabase sync layer
   ------------------------------------------------------------
   Зеркалит общие данные магазина (товары, заказы, клиенты,
   сообщения, подписчики, категории, промокоды, пользователи)
   между всеми устройствами через одну таблицу `store` в Supabase.

   Как это работает:
   • При загрузке страницы тянем свежие данные из Supabase в
     localStorage, затем обновляем интерфейс.
   • Когда приложение пишет в один из общих ключей localStorage —
     мы автоматически отправляем изменение в Supabase.
   • Realtime: если данные изменились на другом устройстве, эта
     страница подхватит их без перезагрузки.

   Приватные для устройства данные (корзина, язык, недавние
   просмотры, текущая сессия) НЕ синхронизируются — это правильно.
   ============================================================ */
(function () {
    'use strict';

    var URL = window.SUPABASE_URL;
    var KEY = window.SUPABASE_ANON_KEY;

    // Не настроено — тихо выходим, сайт работает на localStorage.
    if (!URL || !KEY || /PASTE_YOUR/.test(URL) || /PASTE_YOUR/.test(KEY)) {
        console.info('[BYSABR sync] Supabase не настроен — работаем локально. Заполни supabase-config.js для синхронизации.');
        window.__bysabrSyncEnabled = false;
        return;
    }
    if (!window.supabase || !window.supabase.createClient) {
        console.warn('[BYSABR sync] Библиотека supabase-js не загрузилась (проверь подключение к CDN).');
        window.__bysabrSyncEnabled = false;
        return;
    }

    window.__bysabrSyncEnabled = true;
    var sb = window.supabase.createClient(URL, KEY);

    // Ключи, которые должны быть общими для всех устройств.
    var SHARED_KEYS = [
        'bysabr_admin_products',
        'bysabr_orders',
        'bysabr_customers',
        'bysabr_messages',
        'bysabr_newsletter_subscribers',
        'bysabr_subscribers',
        'bysabr_categories',
        'bysabr_promo_codes',
        'bysabr_users',
        'bysabr_arrivals',
        'bysabr_crm_leads',
        'bysabr_crm_notes',
        'bysabr_crm_segments',
        'bysabr_crm_tags',
        'bysabr_contact_email'
    ];

    // Ключи-массивы, которые пополняются с разных устройств: при записи
    // объединяем локальное с удалённым по id/email, чтобы не затирать
    // чужие записи (например заказы от разных клиентов).
    var MERGE_BY_ID = {
        'bysabr_orders': 'id',
        'bysabr_messages': 'id',
        'bysabr_customers': 'email',
        'bysabr_users': 'email',
        'bysabr_newsletter_subscribers': 'email',
        'bysabr_subscribers': 'email',
        'bysabr_crm_leads': 'id'
    };

    var isShared = function (k) { return SHARED_KEYS.indexOf(k) !== -1; };

    // Сохраняем оригинальные методы localStorage до подмены.
    var rawSet = window.localStorage.setItem.bind(window.localStorage);
    var rawGet = window.localStorage.getItem.bind(window.localStorage);
    var rawRemove = window.localStorage.removeItem.bind(window.localStorage);

    var applyingRemote = false; // защита от эха при записи удалённых данных

    // ---- слияние массивов по ключу ----
    function mergeArrays(localArr, remoteArr, idField) {
        var map = {};
        (remoteArr || []).forEach(function (it) {
            if (it && it[idField] != null) map[it[idField]] = it;
        });
        (localArr || []).forEach(function (it) {
            if (it && it[idField] != null) map[it[idField]] = it; // локальное новее — выигрывает
        });
        return Object.keys(map).map(function (k) { return map[k]; });
    }

    // ---- отправка ключа в Supabase (с дебаунсом) ----
    var pushTimers = {};
    function schedulePush(key) {
        clearTimeout(pushTimers[key]);
        pushTimers[key] = setTimeout(function () { pushKey(key); }, 400);
    }

    function pushKey(key) {
        var raw = rawGet(key);
        var value;
        try { value = raw == null ? null : JSON.parse(raw); }
        catch (e) { value = raw; } // не-JSON значения (например contact_email)

        var idField = MERGE_BY_ID[key];
        var chain = Promise.resolve(value);

        if (idField && Array.isArray(value)) {
            // сначала подтянем удалённое и объединим, чтобы не затереть чужое
            chain = sb.from('store').select('value').eq('key', key).maybeSingle()
                .then(function (res) {
                    var remote = res && res.data ? res.data.value : null;
                    var merged = mergeArrays(value, remote, idField);
                    // отразим объединённое обратно в localStorage
                    applyingRemote = true;
                    rawSet(key, JSON.stringify(merged));
                    applyingRemote = false;
                    return merged;
                });
        }

        chain.then(function (finalValue) {
            return sb.from('store').upsert(
                { key: key, value: finalValue, updated_at: new Date().toISOString() },
                { onConflict: 'key' }
            );
        }).then(function (res) {
            if (res && res.error) console.warn('[BYSABR sync] push error', key, res.error.message);
        }).catch(function (err) {
            console.warn('[BYSABR sync] push failed', key, err && err.message);
        });
    }

    // ---- подмена localStorage.setItem / removeItem ----
    window.localStorage.setItem = function (key, val) {
        rawSet(key, val);
        if (!applyingRemote && isShared(key)) schedulePush(key);
    };
    window.localStorage.removeItem = function (key) {
        rawRemove(key);
        if (!applyingRemote && isShared(key)) {
            // удаление трактуем как пустое значение
            sb.from('store').upsert(
                { key: key, value: null, updated_at: new Date().toISOString() },
                { onConflict: 'key' }
            ).then(function () {}, function () {});
        }
    };

    // ---- запись удалённого значения в localStorage без повторной отправки ----
    function writeLocal(key, value) {
        applyingRemote = true;
        if (value == null) rawRemove(key);
        else rawSet(key, typeof value === 'string' ? value : JSON.stringify(value));
        applyingRemote = false;
    }

    // ---- начальная загрузка из Supabase ----
    function pullAll() {
        return sb.from('store').select('key,value').then(function (res) {
            if (res.error) { console.warn('[BYSABR sync] pull error', res.error.message); return false; }
            var changed = false;
            (res.data || []).forEach(function (row) {
                if (!isShared(row.key)) return;
                var idField = MERGE_BY_ID[row.key];
                if (idField && Array.isArray(row.value)) {
                    var localArr = [];
                    try { localArr = JSON.parse(rawGet(row.key)) || []; } catch (e) {}
                    var merged = mergeArrays(localArr, row.value, idField);
                    writeLocal(row.key, merged);
                } else {
                    writeLocal(row.key, row.value);
                }
                changed = true;
            });
            return changed;
        }).catch(function (err) {
            console.warn('[BYSABR sync] pull failed', err && err.message);
            return false;
        });
    }

    // ---- обновление интерфейса после синхронизации ----
    function refreshUI() {
        try {
            if (typeof window.bysabrRefreshUI === 'function') window.bysabrRefreshUI();
        } catch (e) { console.warn('[BYSABR sync] refresh error', e); }
        document.dispatchEvent(new CustomEvent('bysabr:synced'));
    }

    // ---- realtime: изменения с других устройств ----
    function subscribeRealtime() {
        try {
            sb.channel('bysabr-store')
                .on('postgres_changes',
                    { event: '*', schema: 'public', table: 'store' },
                    function (payload) {
                        var row = payload.new || payload.old;
                        if (!row || !isShared(row.key)) return;
                        var val = payload.new ? payload.new.value : null;
                        var idField = MERGE_BY_ID[row.key];
                        if (idField && Array.isArray(val)) {
                            var localArr = [];
                            try { localArr = JSON.parse(rawGet(row.key)) || []; } catch (e) {}
                            writeLocal(row.key, mergeArrays(localArr, val, idField));
                        } else {
                            writeLocal(row.key, val);
                        }
                        refreshUI();
                    })
                .subscribe();
        } catch (e) { /* realtime может быть отключён — не критично */ }
    }

    // ---- старт ----
    pullAll().then(function () {
        refreshUI();
        subscribeRealtime();
        console.info('[BYSABR sync] синхронизация с Supabase активна.');
    });

    // на всякий случай обновим интерфейс и когда DOM готов
    document.addEventListener('DOMContentLoaded', function () {
        if (window.__bysabrPulled) refreshUI();
    });
})();
