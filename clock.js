function rtclockin() {
    let today = new Date();
    let hour = today.getHours().toString().padStart(2, '0');
    let minute = today.getMinutes().toString().padStart(2, '0');
    let seconds = today.getSeconds().toString().padStart(2, '0');
    const rh = window.document.querySelector(".hourandminutes");
    const rm = window.document.querySelector(".seconds");

    rh.innerHTML = hour + ':' + minute;
    rm.innerHTML = seconds;
}

setInterval(rtclockin, 1000);

const SEC_MINUTES = 60;
const SEC_HOURS = SEC_MINUTES * 60;
const SEC_DATE = SEC_HOURS * 24;
const SEC_MONTH = SEC_DATE * 32;
const SEC_YEAR = SEC_MONTH * 12;

/**
 * Calculate to Eorzea time from real-world time with UNIX epoch time.
 * If argument is not present, current time is assigned.
 * example
 * ```ts
 * const et = eorzeatime();
 * ```
 */


function eorzeatime(t) {
    const epoch = ((t ?? (Date.now() / 1000)) * 144 / 7);

    const r1 = epoch % SEC_YEAR;
    const r2 = r1 % SEC_MONTH;
    const r3 = r2 % SEC_DATE;
    const r4 = r3 % SEC_HOURS;

    const year = Math.floor(epoch / SEC_YEAR) + 1;
    const month = Math.floor(r1 / SEC_MONTH) + 1;
    const date = Math.floor(r2 / SEC_DATE) + 1;
    const hours = Math.floor(r3 / SEC_HOURS);
    const minutes = Math.floor(r4 / SEC_MINUTES);
    const seconds = r4 % SEC_MINUTES;

    const evenMonth = month % 2 === 0;

    const monthState = evenMonth ? "Umbral" : "Astral";
    const monthWithState = (evenMonth ? month : month + 1) / 2;

    return { epoch, year, month, date, hours, minutes, seconds, monthState, monthWithState };
}

function etclockin() {
    const ettimer = window.document.querySelector(".ettimer");
    const etime = eorzeatime(Math.floor(Date.now() / 1000));
    const ehem = etime["hours"].toString().padStart(2, '0') + ':' + etime["minutes"].toString().padStart(2, '0');
    ettimer.innerHTML = ehem;
}

setInterval(etclockin, 1000);


// Input Local-time to Eorzea time

const inputltsent = window.document.querySelector(".inputltsent");
inputltsent.addEventListener("click", () => {

    const inputyear = window.document.querySelector(".inputyear");
    const inputmonth = window.document.querySelector(".inputmonth");
    const inputdate = window.document.querySelector(".inputdate");
    const inputhour = window.document.querySelector(".inputhour");
    const inputminute = window.document.querySelector(".inputminute");

    // --- 1. 入力値を取得（数値に変換） ---
    const y = parseInt(inputyear.value);
    const m = parseInt(inputmonth.value) - 1; // JSの月は0〜11
    const d = parseInt(inputdate.value);
    const h = parseInt(inputhour.value);
    const min = parseInt(inputminute.value);

    // --- 2. 正確なUnixタイムスタンプ（秒）を取得 ---
    // new Date() を使えば、うるう年も月の日数もブラウザが完璧に計算してくれます
    const inputDate = new Date(y, m, d, h, min);
    const lttime = Math.floor(inputDate.getTime() / 1000);

    const etime = eorzeatime(lttime);
    const etimeseiri = etime["hours"].toString().padStart(2, '0') + ':' + etime["minutes"].toString().padStart(2, '0');
    const calcetime = window.document.querySelector(".calcetime");
    if (isNaN(lttime)) {
        calcetime.innerHTML = "日時を入力してください";
        return;
    } else {
        calcetime.innerHTML = etimeseiri;
    }
});

/**
 * 指定したET（時・分）が、現実のいつになるかを逆算する
 */
function targetETtoRT(targetHour, targetMinute) {
    const now = Date.now();
    const etNow = eorzeatime(now / 1000);

    // 1. 目標のETを「今日の総秒数」に変換
    let targetEtSeconds = (targetHour * 3600) + (targetMinute * 60);
    // 2. 現在のETを「今日の総秒数」に変換
    let currentEtSeconds = (etNow.hours * 3600) + (etNow.minutes * 60) + etNow.seconds;

    // 3. 差分を計算（もし目標が現在より前なら、翌日の同時刻とする）
    let diffEtSeconds = targetEtSeconds - currentEtSeconds;
    if (diffEtSeconds <= 0) {
        diffEtSeconds += 24 * 3600; // ETの1日分を足す
    }

    // 4. ETの秒数を現実の秒数に変換（7 / 144 を掛ける）
    const diffRealSeconds = diffEtSeconds * (7 / 144);

    // 5. 現在の現実時間に足して、新しいDateオブジェクトを作る
    const targetRealDate = new Date(now + (diffRealSeconds * 1000));

    return targetRealDate;
}

const inputrtsent = window.document.querySelector(".inputrtsent");
inputrtsent.addEventListener("click", () => {

    const inputehour = window.document.querySelector(".inputehour");
    const inputeminute = window.document.querySelector(".inputeminute");
    const eh = parseInt(inputehour.value);
    const emin = parseInt(inputeminute.value);
    const targetRealDate = targetETtoRT(eh, emin);
    const mo = targetRealDate.getMonth() + 1; // 月は0-11なので+1
    const d = targetRealDate.getDate();
    const h = targetRealDate.getHours();
    const m = targetRealDate.getMinutes().toString().padStart(2, '0');
    const s = targetRealDate.getSeconds().toString().padStart(2, '0');
    const timeString = `${mo}月 ${d}日 ${h}時 ${m}分 ${s}秒`;
    const calcetime = window.document.querySelector(".calcertime");

    if (isNaN(eh) || isNaN(emin)) {
        calcetime.innerHTML = "日時を入力してください";
        return;
    } else {
        calcetime.innerHTML = timeString;
    }
});

const tabs = document.querySelectorAll('.tab-buttons');
const contents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // 1. すべてのボタンとコンテンツから active クラスを消す
        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.remove('active'));

        // 2. クリックされたボタンに active をつける
        tab.classList.add('active');

        // 3. 対応するコンテンツを表示する
        const targetId = tab.dataset.target;
        document.getElementById(targetId).classList.add('active');
    });
});