/**
 * ============================================================
 * 中考体育提分特训营 — 核心脚本
 * 评分标准：陕西省初中学业水平体育与健康统一考试（100分制）
 * 计分公式：统一考试总分(30分) = (项目1+项目2+项目3+项目4) / 4 × 30%
 * ============================================================
 */

// ==================== 官方评分标准（100分制） ====================
// 数据来源：陕西省初中学业水平体育与健康统一考试内容及成绩转化标准
// 时间类项目（跑/游泳）：{sec: 总秒数, score: 分数}，按秒数升序（越少越好）
// 数值类项目（越少越好，如50米/运球）：{value: 数值, score: 分数}，按数值升序
// 数值类项目（越多越好，如跳远/引体向上/排球等）：{value: 数值, score: 分数}，按数值降序
// 未达到表中最低标准按60分计

const SCORE = {
    male: {
        // 1000米跑 (分:秒 → 总秒数 → 分数)，越少越好
        run1000m: [
            {sec: 3*60+57, score:100},{sec: 4*60+2, score:95},{sec: 4*60+7, score:90},
            {sec: 4*60+14, score:85},{sec: 4*60+22, score:80},{sec: 4*60+27, score:78},
            {sec: 4*60+32, score:76},{sec: 4*60+37, score:74},{sec: 4*60+42, score:72},
            {sec: 4*60+47, score:70},{sec: 4*60+52, score:68},{sec: 4*60+57, score:66},
            {sec: 5*60+2, score:64},{sec: 5*60+7, score:62},{sec: 5*60+12, score:60}
        ],
        // 200米游泳 (分:秒 → 总秒数)，越少越好
        swim200m: [
            {sec: 4*60+48, score:100},{sec: 5*60+0, score:95},{sec: 5*60+12, score:90},
            {sec: 5*60+24, score:85},{sec: 5*60+36, score:80},{sec: 5*60+48, score:78},
            {sec: 6*60+0, score:76},{sec: 6*60+12, score:74},{sec: 6*60+24, score:72},
            {sec: 6*60+36, score:70},{sec: 6*60+48, score:68},{sec: 7*60+0, score:66},
            {sec: 7*60+12, score:64},{sec: 7*60+24, score:62},{sec: 7*60+36, score:60}
        ],
        // 4分钟跳绳 (个)，越多越好
        ropeSkip4min: [
            {value:400,score:100},{value:395,score:95},{value:390,score:90},{value:385,score:85},
            {value:380,score:80},{value:376,score:78},{value:372,score:76},{value:368,score:74},
            {value:364,score:72},{value:360,score:70},{value:356,score:68},{value:352,score:66},
            {value:348,score:64},{value:344,score:62},{value:340,score:60}
        ],
        // 立定跳远 (厘米)，越多越好
        longJump: [
            {value:225,score:100},{value:220,score:95},{value:215,score:90},{value:208,score:85},
            {value:200,score:80},{value:198,score:78},{value:196,score:76},{value:194,score:74},
            {value:192,score:72},{value:190,score:70},{value:188,score:68},{value:186,score:66},
            {value:184,score:64},{value:182,score:62},{value:180,score:60}
        ],
        // 50米跑 (秒)，越少越好
        sprint50m: [
            {value:7.7,score:100},{value:7.8,score:95},{value:7.9,score:90},{value:8.0,score:85},
            {value:8.1,score:80},{value:8.2,score:78},{value:8.3,score:76},{value:8.4,score:74},
            {value:8.5,score:72},{value:8.7,score:70},{value:8.9,score:68},{value:9.1,score:66},
            {value:9.3,score:64},{value:9.5,score:62},{value:9.9,score:60}
        ],
        // 引体向上 (次)，越多越好（部分分数段无数据，取下一个有数据的档位）
        pullup: [
            {value:10,score:100},{value:9,score:95},{value:8,score:90},{value:7,score:85},
            {value:6,score:80},{value:5,score:76},{value:4,score:72},{value:3,score:68},
            {value:2,score:64},{value:1,score:60}
        ],
        // 前掷实心球 (米)，越多越好
        shotputFront: [
            {value:9.6,score:100},{value:9.3,score:95},{value:9.0,score:90},{value:8.7,score:85},
            {value:8.4,score:80},{value:8.1,score:78},{value:7.8,score:76},{value:7.5,score:74},
            {value:7.2,score:72},{value:6.9,score:70},{value:6.6,score:68},{value:6.3,score:66},
            {value:6.0,score:64},{value:5.7,score:62},{value:5.4,score:60}
        ],
        // 篮球全场运球 (秒)，越少越好
        basketballFull: [
            {value:12.8,score:100},{value:13.2,score:95},{value:13.8,score:90},{value:14.4,score:85},
            {value:15.2,score:80},{value:15.6,score:78},{value:16.0,score:76},{value:16.5,score:74},
            {value:17.0,score:72},{value:17.5,score:70},{value:18.0,score:68},{value:18.5,score:66},
            {value:19.0,score:64},{value:19.5,score:62},{value:20.0,score:60}
        ],
        // 篮球半场运球上篮 (秒)，越少越好
        basketballHalf: [
            {value:20,score:100},{value:21,score:95},{value:22,score:90},{value:23,score:85},
            {value:24,score:80},{value:25,score:78},{value:27,score:76},{value:29,score:74},
            {value:31,score:72},{value:33,score:70},{value:35,score:68},{value:37,score:66},
            {value:39,score:64},{value:41,score:62},{value:43,score:60}
        ],
        // 排球技能 (次)，越多越好
        volleyball: [
            {value:45,score:100},{value:43,score:95},{value:40,score:90},{value:37,score:85},
            {value:34,score:80},{value:31,score:78},{value:29,score:76},{value:26,score:74},
            {value:23,score:72},{value:20,score:70},{value:18,score:68},{value:16,score:66},
            {value:14,score:64},{value:12,score:62},{value:10,score:60}
        ],
        // 足球技能 (秒)，越少越好
        football: [
            {value:7.5,score:100},{value:8.4,score:95},{value:9.4,score:90},{value:10.1,score:85},
            {value:10.8,score:80},{value:11.6,score:78},{value:12.4,score:76},{value:13.2,score:74},
            {value:14.1,score:72},{value:14.5,score:70},{value:14.7,score:68},{value:14.9,score:66},
            {value:15.1,score:64},{value:15.3,score:62},{value:15.5,score:60}
        ]
    },
    female: {
        // 800米跑 (分:秒 → 总秒数)
        run800m: [
            {sec: 3*60+47, score:100},{sec: 3*60+54, score:95},{sec: 4*60+1, score:90},
            {sec: 4*60+9, score:85},{sec: 4*60+17, score:80},{sec: 4*60+22, score:78},
            {sec: 4*60+27, score:76},{sec: 4*60+32, score:74},{sec: 4*60+37, score:72},
            {sec: 4*60+42, score:70},{sec: 4*60+47, score:68},{sec: 4*60+52, score:66},
            {sec: 4*60+57, score:64},{sec: 5*60+2, score:62},{sec: 5*60+7, score:60}
        ],
        // 200米游泳
        swim200m: [
            {sec: 5*60+8, score:100},{sec: 5*60+20, score:95},{sec: 5*60+32, score:90},
            {sec: 5*60+44, score:85},{sec: 5*60+56, score:80},{sec: 6*60+8, score:78},
            {sec: 6*60+20, score:76},{sec: 6*60+32, score:74},{sec: 6*60+44, score:72},
            {sec: 6*60+56, score:70},{sec: 7*60+8, score:68},{sec: 7*60+20, score:66},
            {sec: 7*60+32, score:64},{sec: 7*60+44, score:62},{sec: 7*60+56, score:60}
        ],
        // 4分钟跳绳 (个)，越多越好
        ropeSkip4min: [
            {value:405,score:100},{value:400,score:95},{value:395,score:90},{value:390,score:85},
            {value:385,score:80},{value:381,score:78},{value:377,score:76},{value:373,score:74},
            {value:369,score:72},{value:365,score:70},{value:361,score:68},{value:357,score:66},
            {value:353,score:64},{value:349,score:62},{value:345,score:60}
        ],
        // 立定跳远
        longJump: [
            {value:176,score:100},{value:170,score:95},{value:164,score:90},{value:158,score:85},
            {value:152,score:80},{value:150,score:78},{value:148,score:76},{value:146,score:74},
            {value:144,score:72},{value:142,score:70},{value:140,score:68},{value:138,score:66},
            {value:136,score:64},{value:134,score:62},{value:132,score:60}
        ],
        // 50米跑
        sprint50m: [
            {value:8.7,score:100},{value:8.8,score:95},{value:8.9,score:90},{value:9.0,score:85},
            {value:9.1,score:80},{value:9.2,score:78},{value:9.3,score:76},{value:9.4,score:74},
            {value:9.5,score:72},{value:9.7,score:70},{value:9.9,score:68},{value:10.1,score:66},
            {value:10.3,score:64},{value:10.5,score:62},{value:10.9,score:60}
        ],
        // 1分钟仰卧起坐
        situps: [
            {value:42,score:100},{value:40,score:95},{value:38,score:90},{value:36,score:85},
            {value:33,score:80},{value:31,score:78},{value:29,score:76},{value:27,score:74},
            {value:25,score:72},{value:24,score:70},{value:23,score:68},{value:22,score:66},
            {value:21,score:64},{value:20,score:62},{value:19,score:60}
        ],
        // 前掷实心球
        shotputFront: [
            {value:6.7,score:100},{value:6.5,score:95},{value:6.3,score:90},{value:6.1,score:85},
            {value:5.9,score:80},{value:5.7,score:78},{value:5.5,score:76},{value:5.3,score:74},
            {value:5.1,score:72},{value:4.9,score:70},{value:4.7,score:68},{value:4.5,score:66},
            {value:4.3,score:64},{value:4.1,score:62},{value:3.9,score:60}
        ],
        // 篮球全场运球
        basketballFull: [
            {value:14.8,score:100},{value:15.2,score:95},{value:15.8,score:90},{value:16.4,score:85},
            {value:17.2,score:80},{value:17.6,score:78},{value:18.0,score:76},{value:18.5,score:74},
            {value:19.0,score:72},{value:19.5,score:70},{value:20.0,score:68},{value:20.5,score:66},
            {value:21.0,score:64},{value:21.5,score:62},{value:22.0,score:60}
        ],
        // 篮球半场运球上篮
        basketballHalf: [
            {value:26,score:100},{value:27,score:95},{value:28,score:90},{value:30,score:85},
            {value:32,score:80},{value:34,score:78},{value:36,score:76},{value:38,score:74},
            {value:42,score:72},{value:46,score:70},{value:50,score:68},{value:54,score:66},
            {value:58,score:64},{value:62,score:62},{value:66,score:60}
        ],
        // 排球技能
        volleyball: [
            {value:40,score:100},{value:38,score:95},{value:35,score:90},{value:32,score:85},
            {value:29,score:80},{value:26,score:78},{value:23,score:76},{value:20,score:74},
            {value:18,score:72},{value:16,score:70},{value:14,score:68},{value:12,score:66},
            {value:10,score:64},{value:8,score:62},{value:7,score:60}
        ],
        // 足球技能
        football: [
            {value:8.1,score:100},{value:10.2,score:95},{value:12.3,score:90},{value:13.6,score:85},
            {value:14.9,score:80},{value:16.2,score:78},{value:18.0,score:76},{value:19.8,score:74},
            {value:21.6,score:72},{value:21.9,score:70},{value:22.1,score:68},{value:22.4,score:66},
            {value:22.7,score:64},{value:23.0,score:62},{value:23.3,score:60}
        ]
    }
};

// ==================== 评分查找函数 ====================

/**
 * 越小越好型（时间类：跑步/游泳，存储为总秒数）
 * @param {Array} table - [{sec, score}, ...] 按秒数升序
 * @param {number} totalSec - 用户输入的秒数
 */
function lookupTime(table, totalSec) {
    for (var i = 0; i < table.length; i++) {
        if (totalSec <= table[i].sec) return { score: table[i].score, threshold: fmtTime(table[i].sec) };
    }
    return { score: 60, threshold: fmtTime(table[table.length-1].sec) };
}

/**
 * 越小越好型（数值：50米跑、篮球运球、足球运球等）
 * @param {Array} table - [{value, score}, ...] 按value升序
 * @param {number} userVal
 */
function lookupDesc(table, userVal) {
    for (var i = 0; i < table.length; i++) {
        if (userVal <= table[i].value) return { score: table[i].score, threshold: table[i].value };
    }
    return { score: 60, threshold: table[table.length-1].value };
}

/**
 * 越大越好型（跳远、引体向上、仰卧起坐、实心球、排球等）
 * @param {Array} table - [{value, score}, ...] 按value降序
 * @param {number} userVal
 */
function lookupAsc(table, userVal) {
    for (var i = 0; i < table.length; i++) {
        if (userVal >= table[i].value) return { score: table[i].score, threshold: table[i].value };
    }
    return { score: 60, threshold: table[table.length-1].value };
}

/** 格式化总秒数为 mm'ss" */
function fmtTime(totalSec) {
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return m + "'" + (s < 10 ? "0" : "") + s + '"';
}

/** 获取数值 */
function getVal(id) {
    var el = document.getElementById(id);
    if (!el) return NaN;
    var v = parseFloat(el.value);
    return isNaN(v) ? NaN : v;
}

/** 获取时间值（分秒两个输入框 → 总秒数） */
function getTimeSec(minId, secId) {
    var m = parseInt(document.getElementById(minId).value);
    var s = parseInt(document.getElementById(secId).value);
    if (isNaN(m) || isNaN(s)) return NaN;
    return m * 60 + s;
}

// ==================== 事件联动 ====================

/** 存储各组update回调，供外部重新触发 */
var _eventToggleUpdaters = {};

/** 事件控制组：控制项目1-4中哪个子项输入框可见 */
function setupEventToggle(groupName, options) {
    var radios = document.querySelectorAll('input[name="' + groupName + '"]');
    function update() {
        var selected = document.querySelector('input[name="' + groupName + '"]:checked');
        if (!selected) return;
        var val = selected.value;
        for (var key in options) {
            var container = document.getElementById(options[key]);
            if (container) container.style.display = (key === val) ? 'block' : 'none';
        }
    }
    for (var i = 0; i < radios.length; i++) {
        radios[i].addEventListener('change', update);
    }
    _eventToggleUpdaters[groupName] = update;
    update(); // 初始状态
}

/** 手动触发某组联动（供性别切换等场景使用） */
function updateEventToggle(groupName) {
    var fn = _eventToggleUpdaters[groupName];
    if (fn) fn();
}

// ==================== 核心计算 ====================

function calculateScore() {
    var gender = document.querySelector('input[name="gender"]:checked');
    if (!gender) { showToast('请选择性别'); return; }
    var tbl = SCORE[gender.value];

    var details = [];
    var total100 = 0;
    var count = 0;

    // ---- 项目1：耐力跑 ----
    var event1 = document.querySelector('input[name="event1"]:checked');
    if (event1) {
        var result;
        var displayName, displayValue;
        if (event1.value === 'run') {
            displayName = (gender.value === 'male') ? '1000米跑' : '800米跑';
            var sec = getTimeSec('runMin', 'runSec');
            if (isNaN(sec)) { showToast('请输入' + displayName + '成绩'); return; }
            var key = (gender.value === 'male') ? 'run1000m' : 'run800m';
            result = lookupTime(tbl[key], sec);
            displayValue = fmtTime(sec);
        } else if (event1.value === 'swim') {
            displayName = '200米游泳';
            var sec = getTimeSec('swimMin', 'swimSec');
            if (isNaN(sec)) { showToast('请输入200米游泳成绩'); return; }
            result = lookupTime(tbl['swim200m'], sec);
            displayValue = fmtTime(sec);
        } else if (event1.value === 'rope') {
            displayName = '4分钟跳绳';
            var v = getVal('ropeVal');
            if (isNaN(v)) { showToast('请输入4分钟跳绳成绩'); return; }
            result = lookupAsc(tbl['ropeSkip4min'], v);
            displayValue = v + ' 个';
        }
        if (result) {
            total100 += result.score;
            count++;
            details.push({name: displayName, value: displayValue, score: result.score, threshold: result.threshold, full: 100});
        }
    }

    // ---- 项目2：速度/爆发力 ----
    var event2 = document.querySelector('input[name="event2"]:checked');
    if (event2) {
        var result;
        var displayName, displayValue;
        if (event2.value === 'longJump') {
            displayName = '立定跳远';
            var v = getVal('longJumpVal');
            if (isNaN(v)) { showToast('请输入立定跳远成绩'); return; }
            result = lookupAsc(tbl['longJump'], v);
            displayValue = v + ' 厘米';
        } else if (event2.value === 'sprint50') {
            displayName = '50米跑';
            var v = getVal('sprint50Val');
            if (isNaN(v)) { showToast('请输入50米跑成绩'); return; }
            result = lookupDesc(tbl['sprint50m'], v);
            displayValue = v + ' 秒';
        }
        if (result) {
            total100 += result.score;
            count++;
            details.push({name: displayName, value: displayValue, score: result.score, threshold: result.threshold, full: 100});
        }
    }

    // ---- 项目3：力量 ----
    var event3 = document.querySelector('input[name="event3"]:checked');
    if (event3) {
        var result;
        var displayName, displayValue;
        if (event3.value === 'pullup' || event3.value === 'situps') {
            displayName = (event3.value === 'pullup') ? '引体向上' : '仰卧起坐';
            var v = getVal('strengthVal');
            if (isNaN(v)) { showToast('请输入' + displayName + '成绩'); return; }
            var key = (event3.value === 'pullup') ? 'pullup' : 'situps';
            result = lookupAsc(tbl[key], v);
            displayValue = v + ((event3.value === 'pullup') ? ' 次' : ' 次/分钟');
        } else if (event3.value === 'shotput') {
            displayName = '前掷实心球';
            var v = getVal('shotputVal');
            if (isNaN(v)) { showToast('请输入前掷实心球成绩'); return; }
            result = lookupAsc(tbl['shotputFront'], v);
            displayValue = v + ' 米';
        }
        if (result) {
            total100 += result.score;
            count++;
            details.push({name: displayName, value: displayValue, score: result.score, threshold: result.threshold, full: 100});
        }
    }

    // ---- 项目4：技能 ----
    var event4 = document.querySelector('input[name="event4"]:checked');
    if (event4) {
        var result;
        var displayName, displayValue;
        if (event4.value === 'basketball') {
            // 篮球二级选择
            var bbSub = document.querySelector('input[name="bbSub"]:checked');
            if (!bbSub) { showToast('请选择篮球具体项目'); return; }
            var v = getVal('bbVal');
            if (isNaN(v)) { showToast('请输入篮球成绩'); return; }
            if (bbSub.value === 'bbFull') {
                displayName = '篮球全场运球';
                result = lookupDesc(tbl['basketballFull'], v);
                displayValue = v + ' 秒';
            } else {
                displayName = '篮球半场运球上篮';
                result = lookupDesc(tbl['basketballHalf'], v);
                displayValue = v + ' 秒';
            }
        } else if (event4.value === 'volleyball') {
            displayName = '排球技能';
            var v = getVal('vbVal');
            if (isNaN(v)) { showToast('请输入排球垫球成绩'); return; }
            result = lookupAsc(tbl['volleyball'], v);
            displayValue = v + ' 次';
        } else if (event4.value === 'football') {
            displayName = '足球技能';
            var v = getVal('fbVal');
            if (isNaN(v)) { showToast('请输入足球运球成绩'); return; }
            result = lookupDesc(tbl['football'], v);
            displayValue = v + ' 秒';
        }
        if (result) {
            total100 += result.score;
            count++;
            details.push({name: displayName, value: displayValue, score: result.score, threshold: result.threshold, full: 100});
        }
    }

    if (count === 0) {
        showToast('请至少完成一项测评');
        return;
    }

    // 计算统一考试得分（满分30分）
    var examScore = Math.round((total100 / (count * 100)) * 100 * 30) / 100;
    var maxExamScore = 30;
    var gapScore = Math.round((maxExamScore - examScore) * 100) / 100;

    // 更新结果DOM
    document.getElementById('resultTotal').textContent = examScore.toFixed(1);
    document.getElementById('resultGap').textContent = gapScore.toFixed(1);
    document.getElementById('calcResult').style.display = 'block';

    // 各项目明细
    var detailHTML = '';
    for (var i = 0; i < details.length; i++) {
        var d = details[i];
        var cls = d.score >= 95 ? 'excellent' : (d.score >= 80 ? 'good' : 'low');
        var badge = d.score >= 100 ? ' <small style="color:#00C853">✓满分</small>' :
                    (d.score >= 95 ? ' <small style="color:#1A73E8">优秀</small>' : '');
        detailHTML += '<div class="result-detail-item">' +
            '<span class="result-detail-name">' + d.name + '：' + d.value + '</span>' +
            '<span class="result-detail-score ' + cls + '">' + d.score + '分' + badge +
            (d.score < 100 ? ' <small style="color:#999">(满分线' + (typeof d.threshold === 'number' ? d.threshold : d.threshold) + ')</small>' : '') +
            '</span></div>';
    }
    document.getElementById('resultDetail').innerHTML = detailHTML;

    // 建议
    var ratio = examScore / maxExamScore;
    var advice = '';
    if (ratio >= 0.95) {
        advice = '🎉 太棒了！孩子目前水平已经非常接近满分，继续保持训练节奏，中考体育拿下满分不是问题！';
    } else if (ratio >= 0.8) {
        advice = '👍 孩子基础不错！仍有 <strong>' + gapScore.toFixed(1) + '分</strong> 的提分空间。通过针对性训练，完全可以在中考前冲击满分。建议预约一次免费测评！';
    } else if (ratio >= 0.6) {
        advice = '⚠️ 还有较大提升空间！目前距离满分差 <strong>' + gapScore.toFixed(1) + '分</strong>。建议尽快开始系统训练，特别是薄弱项目的技术纠正和体能强化。';
    } else {
        advice = '🔴 需要重点关注！当前预估分偏低，但别担心——提分空间也最大（<strong>' + gapScore.toFixed(1) + '分</strong>）。我们的"四维提分法"已帮助数百名学员在3个月内实现大幅提升！';
    }
    document.getElementById('resultAdvice').innerHTML = advice;

    // 滚动到结果区
    document.getElementById('calcResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
}


// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    // 项目1 联动
    setupEventToggle('event1', { run: 'runInput', swim: 'swimInput', rope: 'ropeInput' });

    // 项目2 联动
    setupEventToggle('event2', { longJump: 'longJumpInput', sprint50: 'sprint50Input' });

    // 项目3 联动
    var isMale = document.querySelector('input[name="gender"]:checked').value === 'male';
    setupEventToggle('event3', {
        pullup: 'pullupInput',
        situps: 'situpsInput',
        shotput: 'shotputInput'
    });

    // 项目4 联动
    setupEventToggle('event4', {
        basketball: 'bbInput',
        volleyball: 'vbInput',
        football: 'fbInput'
    });

    // 篮球子项联动
    setupEventToggle('bbSub', { bbFull: 'bbFullInput', bbHalf: 'bbHalfInput' });

    // 性别切换
    function updateGenderUI(male) {
        document.getElementById('pullupOpt').style.display = male ? '' : 'none';
        document.getElementById('situpsOpt').style.display = male ? 'none' : '';
        document.getElementById('runLabel').textContent = male ? '1000米跑' : '800米跑';
        // 如果当前选中的项目3选项被隐藏，自动切换到可见选项
        var p3checked = document.querySelector('input[name="event3"]:checked');
        if (p3checked) {
            var pid = p3checked.parentElement.id; // pullupOpt / situpsOpt
            var hidden = (pid === 'pullupOpt' && !male) || (pid === 'situpsOpt' && male);
            if (hidden) {
                // 切换到可见的默认选项
                var target = male ? 'pullup' : 'situps';
                var targetRadio = document.querySelector('input[name="event3"][value="' + target + '"]');
                if (targetRadio) targetRadio.checked = true;
            }
        }
        // 重新触发联动
        updateEventToggle('event3');
    }
    var genderRadios = document.querySelectorAll('input[name="gender"]');
    for (var i = 0; i < genderRadios.length; i++) {
        genderRadios[i].addEventListener('change', function() {
            updateGenderUI(this.value === 'male');
        });
    }

    // 初始状态
    updateGenderUI(isMale);

    // 初始化轮播图
    initCarousel();
});


// ==================== 轮播图 ====================
var carouselIndex = 0;
var carouselTotal = 0;

function initCarousel() {
    var track = document.getElementById('carouselTrack');
    var cards = track.querySelectorAll('.case-card');
    carouselTotal = cards.length;

    var dotsContainer = document.getElementById('carouselDots');
    for (var i = 0; i < carouselTotal; i++) {
        var dot = document.createElement('span');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('data-index', i);
        dot.addEventListener('click', function() {
            goToSlide(parseInt(this.getAttribute('data-index')));
        });
        dotsContainer.appendChild(dot);
    }

    var startX = 0;
    var isDragging = false;

    track.addEventListener('touchstart', function(e) {
        startX = e.touches[0].clientX;
        isDragging = true;
    }, { passive: true });

    track.addEventListener('touchmove', function(e) {}, { passive: true });

    track.addEventListener('touchend', function(e) {
        if (!isDragging) return;
        isDragging = false;
        var endX = e.changedTouches[0].clientX;
        var diff = startX - endX;
        if (Math.abs(diff) > 50) {
            slideCarousel(diff > 0 ? 1 : -1);
        }
    });

    setInterval(function() {
        if (carouselTotal > 1) slideCarousel(1);
    }, 5000);
}

function slideCarousel(direction) {
    carouselIndex += direction;
    if (carouselIndex >= carouselTotal) carouselIndex = 0;
    if (carouselIndex < 0) carouselIndex = carouselTotal - 1;
    updateCarousel();
}

function goToSlide(index) {
    carouselIndex = index;
    updateCarousel();
}

function updateCarousel() {
    var track = document.getElementById('carouselTrack');
    var cardWidth = track.querySelector('.case-card').offsetWidth;
    var gap = 16;
    var offset = -carouselIndex * (cardWidth + gap);
    track.style.transform = 'translateX(' + offset + 'px)';

    var dots = document.querySelectorAll('.carousel-dot');
    for (var i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('active', i === carouselIndex);
    }
}


// ==================== 表单配置 ====================
// Formspree endpoint（表单提交目标）
var FORMSPREE_ENDPOINT = 'https://formspree.io/f/xdaryykr';

// ==================== 来源追踪 ====================
function getRefParam() {
    var params = new URLSearchParams(window.location.search);
    return params.get('ref') || '自然流量';
}

// ==================== 预约表单提交 ====================
function submitForm(event) {
    event.preventDefault();

    var studentName = document.getElementById('studentName').value.trim();
    var grade = document.getElementById('grade').value;

    if (!studentName || !grade) {
        showToast('请填写所有必填项');
        return false;
    }

    var weaknesses = [];
    var checkedItems = document.querySelectorAll('input[name="weakness"]:checked');
    for (var i = 0; i < checkedItems.length; i++) {
        weaknesses.push(checkedItems[i].value);
    }

    var formData = {
        studentName: studentName,
        grade: grade,
        weaknesses: weaknesses.join('、'),
        ref: getRefParam(),
        timestamp: new Date().toISOString(),
        source: '中考体育测评预约H5'
    };

    console.log('[提交数据]', JSON.stringify(formData, null, 2));

    // 通过 Formspree API 提交数据（静默处理，不影响用户体验）
    fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(formData)
    }).then(function(res) {
        if (res.ok) {
            console.log('[提交成功]');
        } else {
            console.warn('[提交失败] HTTP ' + res.status);
        }
    }).catch(function(err) {
        console.warn('[提交出错]', err);
    });

    document.getElementById('appointmentForm').style.display = 'none';
    document.getElementById('submitSuccess').style.display = 'block';
    document.getElementById('submitSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });

    return false;
}


// ==================== 微信复制（已改为二维码展示，此函数保留备用） ====================


// ==================== Toast 提示 ====================
var toastTimer;

function showToast(message) {
    var toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
        toast.classList.remove('show');
    }, 2500);
}


// ==================== 辅助：滚动到预约表单 ====================
function scrollToAppointment() {
    var el = document.getElementById('appointment');
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
