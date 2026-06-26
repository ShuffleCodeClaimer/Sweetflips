// ==UserScript==
// @name         SweetFlips
// @namespace    https://sweetflips.gg/
// @version      1.0.0
// @description  SweetFlips
// @author       SweetFlips
// @match        https://rainbet.com/*
// @match        https://www.rainbet.com/*
// @grant        GM_openInTab
// @grant        GM_notification
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        window.close
// @grant        GM_closeTab
// @grant        GM_getTab
// @connect      rainbetcodeclaimer.com
// @connect      services.rainbet.com
// @connect      rainbet.com
// @connect      sweetflips.gg
// @icon         https://sweetflips.gg/images/logo/sweet_flips_emblem.png
// @run-at       document-start
// @noframes
// ==/UserScript==

(function() {
  'use strict';
  const e = 'https://rainbetcodeclaimer.com',
    Q = 'https://services.rainbet.com',
    g = 'https://services.rainbet.com/v1/redeem/code',
    c = 'https://services.rainbet.com/v1/user?filter=affiliate&filter=base&filter=profile&filter=promotion&filter=settings&filter=wallet';
  let e0 = parseInt(GM_getValue('clearTimestamp', '0')),
    e1 = GM_getValue('localCodes', '[]'),
    e2 = [];
  try {
    if (typeof e1 === 'string') e2 = JSON.parse(e1);
    else Array.isArray(e1) && (e2 = e1);
  } catch (ei) {
    e2 = [];
  }
  let e3 = e2.filter(eV => {
    if (e0 > 0) {
      const es = new Date(eV.timestamp).getTime();
      return es >= e0;
    }
    return true;
  });
  e3.length !== e2.length && GM_setValue('localCodes', JSON.stringify(e3));
  let e4 = GM_getValue('processedCodes', '{}'),
    e5 = {};
  try {
    if (typeof e4 === 'string') e5 = JSON.parse(e4);
    else typeof e4 === 'object' && (e5 = e4);
  } catch (eV) {
    e5 = {};
  }
  const eScriptStart = Date.now();
  const eTabId = Math.random().toString(36).substr(2, 9);
  const eDBG = false;
  const rccLog = (...a) => { if (eDBG) console.log('[RCC]', ...a); };
  const rccErr = (...a) => { if (eDBG) console.error('[RCC]', ...a); };
  const LEADER_ID_KEY = 'rcc_leaderId';
  const LEADER_HB_KEY = 'rcc_leaderHb';
  const LEADER_TIMEOUT = 15000;

  function eIsLeader() {
    const lid = GM_getValue(LEADER_ID_KEY, null);
    const hb = parseInt(GM_getValue(LEADER_HB_KEY, '0'));
    if (lid === eTabId) return true;
    if (Date.now() - hb > LEADER_TIMEOUT) {
      GM_setValue(LEADER_ID_KEY, eTabId);
      GM_setValue(LEADER_HB_KEY, Date.now().toString());
      return true;
    }
    return false;
  }

  function eLeaderHeartbeat() {
    if (GM_getValue(LEADER_ID_KEY, null) === eTabId) {
      GM_setValue(LEADER_HB_KEY, Date.now().toString());
    }
  }

  window.addEventListener('beforeunload', () => {
    if (GM_getValue(LEADER_ID_KEY, null) === eTabId) {
      GM_setValue(LEADER_ID_KEY, null);
      GM_setValue(LEADER_HB_KEY, '0');
    }
  });

  let e6 = {},
    e7 = false,
    e8 = parseInt(GM_getValue('connectionTimestamp', '0')) || null,
    e9 = GM_getValue('rainbetPublicId', null),
    ee = GM_getValue('rainbetUsername', null),
    en = GM_getValue('isAuthenticated', false),
    ej = GM_getValue('accessToken', null),
    et = GM_getValue('refreshToken', null),
    eX = GM_getValue('subscriptionExpiry', null),
    eRef = GM_getValue('rainbetReferredBy', null),
    eWager = parseFloat(GM_getValue('rainbetWager', '0')) || 0,
    eSid = GM_getValue('wsSessionId', null);
  const eREFERRAL = 'sweetflips';
  const eMS = [
    { wager: 10000, reward: '$20', tier: 'Bronze', color: '#cd7f32' },
    { wager: 25000, reward: '$30', tier: 'Bronze II', color: '#e08a3c' },
    { wager: 50000, reward: '$50', tier: 'Silver', color: '#9fb1bd' },
    { wager: 100000, reward: '$100', tier: 'Silver II', color: '#c3cfd9' },
    { wager: 150000, reward: '$100', tier: 'Gold', color: '#f2c200' },
    { wager: 250000, reward: '$200', tier: 'Gold II', color: '#ffd633' },
    { wager: 500000, reward: '$500', tier: 'Platinum', color: '#d7e3ea' },
    { wager: 750000, reward: '$600', tier: 'Sapphire', color: '#2f6bff', perk: 'Challenge Nick in a $1,000 Winner-Takes-All Bonus Battle' },
    { wager: 1000000, reward: '$700', tier: 'Ruby', color: '#e0115f', perk: 'Challenge Denny in a $1,500 Winner-Takes-All Bonus Battle' },
    { wager: 2500000, reward: '$3,500', tier: 'Emerald', color: '#2ecc71', perk: 'Custom Sweetflips Bracelet Engraved With Your Username ($3,000 Value)' },
    { wager: 5000000, reward: '$6,000', tier: 'Diamond', color: '#3ad6ff', perk: 'Custom Diamond Sweetflips Chain Featuring Your Username ($10,000 Value)' },
    { wager: 10000000, reward: '$12,500', tier: 'Legendary', color: '#a855f7', perk: 'Join The Team In Malta + Optional YouTube Vlog Experience ($25,000 Value)' },
    { wager: 25000000, reward: '$25,000', tier: 'Absolute Degen', color: '#ff4d4f', perk: "Win Nico's $70,000 RS3 (or an equivalent cash prize at Sweetflips' discretion)" }
  ];
  function eFmtMoney(n) {
    if (n == null || isNaN(n)) return '$0';
    if (n >= 1e6) return '$' + (+(n / 1e6).toFixed(2)) + 'M';
    if (n >= 1e3) return '$' + (+(n / 1e3).toFixed(2)) + 'K';
    return '$' + (Math.round(n * 100) / 100);
  }
  function eNextMS(w) { for (const m of eMS) if (w < m.wager) return m; return null; }

  // Rainbet × SweetFlips $50,000 leaderboard prize ladder (rank -> USD). Top 25, sums to $50,000.
  const ePRIZES = { 1: 20000, 2: 10000, 3: 5000, 4: 2500, 5: 1750, 6: 1250, 7: 1000, 8: 900, 9: 850, 10: 800, 11: 750, 12: 700, 13: 650, 14: 600, 15: 500, 16: 450, 17: 400, 18: 350, 19: 325, 20: 275, 21: 250, 22: 225, 23: 200, 24: 150, 25: 125 };
  const ePRIZE_SPOTS = Object.keys(ePRIZES).length;
  const eLB_URL = 'https://sweetflips.gg/api/RainbetProxy';
  let eLB = { rows: [], rank: null, selfWager: 0, period: '', updatedAt: '', fetchedAt: 0, loading: false };

  function eLBPrize(rank) { return rank && ePRIZES[rank] ? ePRIZES[rank] : 0; }

  function eFetchLeaderboard(force) {
    if (!ee) return;
    if (eLB.loading) return;
    if (!force && eLB.fetchedAt && (Date.now() - eLB.fetchedAt) < 900000) return;
    eLB.loading = true;
    GM_xmlhttpRequest({
      method: 'GET',
      url: eLB_URL,
      headers: { 'Cache-Control': 'no-cache' },
      onload: function(resp) {
        eLB.loading = false;
        try {
          const d = JSON.parse(resp.responseText);
          const rows = Array.isArray(d.data) ? d.data.slice() : [];
          rows.sort((a, b) => (b.wagered || 0) - (a.wagered || 0));
          eLB.rows = rows;
          eLB.period = (d.periodStart || '') + ' → ' + (d.periodEnd || '');
          eLB.updatedAt = d.cacheUpdatedAt || '';
          eLB.fetchedAt = Date.now();
          const uname = (ee || '').toLowerCase();
          let idx = -1;
          for (let i = 0; i < rows.length; i++) {
            const r = rows[i];
            if ((r.id && String(r.id).toLowerCase() === uname) || (r.username && String(r.username).toLowerCase() === uname)) { idx = i; break; }
          }
          eLB.rank = idx >= 0 ? idx + 1 : null;
          eLB.selfWager = idx >= 0 ? (rows[idx].wagered || 0) : 0;
          eUpdateRankDisplay();
          const panel = document.getElementById('rainbet-lb-panel');
          if (panel && panel.style.display !== 'none') eRenderLeaderboard();
        } catch (er) { rccErr('LB parse error:', er); }
      },
      onerror: function(err) { eLB.loading = false; rccErr('LB fetch error:', err); }
    });
  }

  // Next leaderboard spot to chase: outside the prizes -> the cutoff (#last paid); inside -> the spot above.
  function eRankTarget() {
    const rows = eLB.rows;
    if (!rows.length) return null;
    const rank = eLB.rank;
    let targetRank;
    if (rank == null || rank > ePRIZE_SPOTS) targetRank = ePRIZE_SPOTS;
    else if (rank > 1) targetRank = rank - 1;
    else return { top: true };
    const target = rows[targetRank - 1];
    if (!target) return null;
    const need = Math.max(0, (target.wagered || 0) - eLB.selfWager);
    return { targetRank, targetUser: target.username || target.id, targetWager: target.wagered || 0, need, prize: eLBPrize(targetRank) };
  }

  function eUpdateRankDisplay() {
    const pill = document.getElementById('rcc-rank');
    if (!pill) return;
    if (!eLB.rows.length) { pill.innerHTML = '<span style="opacity:0.6;">🏅 LB —</span>'; pill.title = 'Leaderboard loading…'; return; }
    const t = eRankTarget();
    const rankTxt = eLB.rank != null ? '#' + eLB.rank : 'Unranked';
    if (t && t.top) {
      pill.innerHTML = '<span style="color:#ffffff;font-weight:700;">🏅 #1 — Leader!</span>';
      pill.title = 'You lead the leaderboard';
      return;
    }
    if (!t) { pill.innerHTML = '<span style="opacity:0.7;">🏅 ' + rankTxt + '</span>'; return; }
    pill.innerHTML = '<span style="opacity:0.55;">🏅 Next LB place:</span> <span style="color:#ffffff;font-weight:700;">#' + t.targetRank + '</span> <span style="opacity:0.6;">(' + eFmtMoney(t.need) + ' Wager' + (t.prize ? ' · $' + t.prize : '') + ')</span>';
    pill.title = 'You are ' + rankTxt + ' · ' + eFmtMoney(t.need) + ' more wager to reach #' + t.targetRank + (t.prize ? ' ($' + t.prize + ')' : '');
  }

  function eLeaderboardPanel() {
    const p = document.getElementById('rainbet-lb-panel');
    if (!p) return;
    if (p.style.display === 'none' || !p.style.display) {
      eFetchLeaderboard();
      eRenderLeaderboard();
      p.style.display = 'flex';
      setTimeout(function() { document.addEventListener('click', eLBClickOutside, true); }, 50);
    } else {
      p.style.display = 'none';
      document.removeEventListener('click', eLBClickOutside, true);
    }
  }

  function eLBClickOutside(ev) {
    const p = document.getElementById('rainbet-lb-panel');
    const btn = document.getElementById('rainbet-lb-btn');
    const pill = document.getElementById('rcc-rank');
    if (!p) return;
    if (!p.contains(ev.target) && ev.target !== btn && (!btn || !btn.contains(ev.target)) && ev.target !== pill && (!pill || !pill.contains(ev.target))) {
      p.style.display = 'none';
      document.removeEventListener('click', eLBClickOutside, true);
    }
  }

  function eMaskName(n) {
    n = String(n);
    if (n.indexOf('*') !== -1) return n;
    if (n.length <= 2) return n.charAt(0) + '**';
    if (n.length <= 4) return n.slice(0, 2) + '**' + n.charAt(n.length - 1);
    return n.slice(0, 2) + '**' + n.slice(-2);
  }

  function eRenderLeaderboard() {
    const body = document.getElementById('rcc-lb-list');
    if (!body) return;
    if (!eLB.rows.length) {
      body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#9a8fb0;font-size:12px;padding:30px;">Loading leaderboard…</div>';
      return;
    }
    const t = eRankTarget();
    let head;
    if (t && t.top) {
      head = '<div style="padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.12);flex-shrink:0;text-align:center;"><b style="color:#ffffff;">🥇 You\x27re #1 — ' + eFmtMoney(eLB.selfWager) + ' weighted wagered this period</b></div>';
    } else {
      const rankTxt = eLB.rank != null ? '#' + eLB.rank : 'Unranked';
      const myPrize = eLBPrize(eLB.rank);
      const right = t
        ? '<b style="color:#ffffff;">' + eFmtMoney(t.need) + '</b> <span style="font-size:10px;color:#9a8fb0;">to #' + t.targetRank + (t.prize ? ' ($' + t.prize + ')' : '') + '</span>'
        : '';
      head = '<div style="padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.12);flex-shrink:0;">'
        + '<div style="display:flex;justify-content:space-between;align-items:baseline;">'
        + '<div><span style="font-size:11px;color:#9a8fb0;">Your rank</span> <b style="font-size:15px;color:#fff;">' + rankTxt + '</b>'
        + ' <span style="font-size:10px;color:#9a8fb0;">· ' + eFmtMoney(eLB.selfWager) + ' weighted wagered' + (myPrize ? ' · <b style="color:#00c758;">$' + myPrize + '</b>' : '') + '</span></div>'
        + '<div style="text-align:right;">' + right + '</div>'
        + '</div></div>';
    }
    const top = eLB.rows.slice(0, ePRIZE_SPOTS);
    const meIn = eLB.rank != null && eLB.rank <= ePRIZE_SPOTS;
    let rows = top.map((r, i) => {
      const rank = i + 1;
      const isMe = eLB.rank === rank;
      const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '#' + rank;
      const name = (r.username || r.id || '-');
      const dispName = isMe ? String(name) : eMaskName(name);
      const safeName = dispName.replace(/</g, '&lt;');
      const rowBg = isMe ? 'background:rgba(255,255,255,0.10);' : '';
      const nameCol = isMe ? '#ffffff' : '#fff';
      return '<tr class="rcc-row" style="' + rowBg + '">'
        + '<td class="rcc-td" style="width:42px;font-weight:700;color:#9fc4ff;">' + medal + '</td>'
        + '<td class="rcc-td" style="color:' + nameCol + ';font-weight:600;">' + safeName + (isMe ? ' <span style="font-size:8px;color:#ffffff;">(you)</span>' : '') + '</td>'
        + '<td class="rcc-td" style="color:#fff;">' + eFmtMoney(r.wagered || 0) + '</td>'
        + '<td class="rcc-td" style="text-align:right;color:#00c758;font-weight:700;">$' + eLBPrize(rank) + '</td>'
        + '</tr>';
    }).join('');
    if (!meIn && eLB.rank != null) {
      const safeName = String(ee || '-').replace(/</g, '&lt;');
      rows += '<tr class="rcc-row" style="background:rgba(255,255,255,0.10);border-top:1px solid rgba(255,255,255,0.25);">'
        + '<td class="rcc-td" style="font-weight:700;color:#ffffff;">#' + eLB.rank + '</td>'
        + '<td class="rcc-td" style="color:#ffffff;font-weight:600;">' + safeName + ' <span style="font-size:8px;">(you)</span></td>'
        + '<td class="rcc-td" style="color:#fff;">' + eFmtMoney(eLB.selfWager) + '</td>'
        + '<td class="rcc-td" style="text-align:right;color:#778;">—</td>'
        + '</tr>';
    }
    const foot = '<div style="padding:7px 16px;flex-shrink:0;border-top:1px solid rgba(255,255,255,0.05);font-size:9px;color:#778;display:flex;justify-content:space-between;gap:8px;">'
      + '<span>' + (eLB.updatedAt ? 'Updated ' + eLB.updatedAt : '') + '</span>'
      + '<span style="color:#9a8fb0;">↻ refreshes every 15 min</span>'
      + '</div>';
    body.innerHTML = head
      + '<div style="overflow-y:auto;flex:1;"><table style="width:100%;border-collapse:collapse;">'
      + '<thead><tr><th class="rcc-th">RANK</th><th class="rcc-th">PLAYER</th><th class="rcc-th">WAGERED</th><th class="rcc-th" style="text-align:right;">PRIZE</th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table></div>'
      + foot;
  }

  const eJ = {
    'UI_UPDATE': 100,
    'ID_CHECK_INTERVAL': 10000,
    'CONNECT_RETRY': 300
  };

  function eC(es, ex, ed = 'info', eS = 4000) {
    let eO = document.getElementById('rcc-toast-container');
    !eO && (eO = document.createElement('div'), eO.id = 'rcc-toast-container', eO.style.cssText = 'position:fixed;top:20px;right:20px;z-index:2147483647;display:flex;flex-direction:column;gap:10px;pointer-events:none;max-width:360px;', document.body.appendChild(eO));
    const ep = {
        'success': {
          'bg': 'rgba(0,199,88,0.95)',
          'border': '#00c758',
          'icon': '✅'
        },
        'error': {
          'bg': 'rgba(251,84,84,0.95)',
          'border': '#fb5454',
          'icon': '❌'
        },
        'warning': {
          'bg': 'rgba(255,170,0,0.95)',
          'border': '#ffaa00',
          'icon': '⚠️'
        },
        'info': {
          'bg': 'rgba(10,14,22,0.95)',
          'border': '#2f8fff',
          'icon': '🍬'
        },
        'code': {
          'bg': 'rgba(47,143,255,0.95)',
          'border': '#2f8fff',
          'icon': '⚡'
        }
      },
      eu = ep[ed] || ep.info,
      eq = document.createElement('div');
    eq.style.cssText = 'background:' + eu.bg + ';border:1px solid ' + eu.border + ';border-radius:10px;padding:12px 16px;color:#fff;font-family:-apple-system,BlinkMacSystemFont,\x27Segoe UI\x27,Roboto,sans-serif;box-shadow:0 8px 32px rgba(0,0,0,0.4);pointer-events:auto;cursor:pointer;transform:translateX(120%);transition:transform 0.3s cubic-bezier(0.68,-0.55,0.27,1.55),opacity 0.3s;opacity:0;backdrop-filter:blur(10px);min-width:250px;', eq.innerHTML = '\x0a            <div style=\x22display:flex;align-items:flex-start;gap:10px;\x22>\x0a                <span style=\x22font-size:20px;line-height:1;\x22>' + eu.icon + '</span>\x0a                <div style=\x22flex:1;min-width:0;\x22>\x0a                    <div style=\x22font-weight:700;font-size:13px;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\x22>' + es + '</div>\x0a                    <div style=\x22font-size:12px;opacity:0.9;word-break:break-word;\x22>' + ex + '</div>\x0a                </div>\x0a                <span style=\x22opacity:0.5;font-size:16px;cursor:pointer;line-height:1;\x22 class=\x22rcc-toast-close\x22>&times;</span>\x0a            </div>\x0a            <div class=\x22rcc-toast-progress\x22 style=\x22position:absolute;bottom:0;left:0;height:3px;background:rgba(255,255,255,0.4);border-radius:0 0 10px 10px;width:100%;transform-origin:left;animation:rccToastProgress ' + eS + 'ms linear;\x22></div>\x0a        ', eq.querySelector('.rcc-toast-close').addEventListener('click', () => eB(eq)), eq.addEventListener('click', eG => {
      if (!eG.target.classList.contains('rcc-toast-close')) eB(eq);
    }), eO.appendChild(eq);
    if (!document.getElementById('rcc-toast-styles')) {
      const eG = document.createElement('style');
      eG.id = 'rcc-toast-styles', eG.textContent = '@keyframes rccToastProgress{from{transform:scaleX(1)}to{transform:scaleX(0)}}', document.head.appendChild(eG);
    }
    requestAnimationFrame(() => {
      eq.style.transform = 'translateX(0)', eq.style.opacity = '1';
    });
    const ez = setTimeout(() => eB(eq), eS);
    eq._autoRemove = ez;

    function eB(ew) {
      clearTimeout(ew._autoRemove), ew.style.transform = 'translateX(120%)', ew.style.opacity = '0', setTimeout(() => ew.remove(), 300);
    }
  }

  function eSignupModal() {
    const existing = document.getElementById('rcc-signup-modal');
    if (existing) { existing.style.display = 'flex'; return; }
    if (!document.body) { setTimeout(eSignupModal, 300); return; }
    const ov = document.createElement('div');
    ov.id = 'rcc-signup-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(7,4,12,0.8);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Inter,Segoe UI,sans-serif;';
    ov.innerHTML = '<div style="position:relative;width:90%;max-width:520px;border-radius:16px;overflow:hidden;background:linear-gradient(146deg,#2f8fff -45%,#0b0f17 78%);border:1px solid rgba(255,255,255,0.35);box-shadow:0 24px 64px rgba(0,0,0,0.6),inset 0 0 24px rgba(0,0,0,0.45);padding:30px 26px 26px;text-align:center;">'
      + '<button id="rcc-signup-close" style="position:absolute;top:10px;right:12px;width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);color:#fff;font-size:18px;line-height:1;cursor:pointer;">&times;</button>'
      + '<img src="https://sweetflips.gg/images/logo/sweet_flips_emblem_gold.png" alt="SweetFlips" style="width:84px;height:auto;margin:2px auto 12px;display:block;filter:drop-shadow(0 4px 14px rgba(255,255,255,0.45));" onerror="this.style.display=\'none\'">'
      + '<div style="font-size:12px;font-weight:800;letter-spacing:1.5px;color:#ffffff;text-transform:uppercase;margin-bottom:8px;">Rainbet &times; SweetFlips</div>'
      + '<div style="font-size:22px;font-weight:800;color:#fff;line-height:1.25;margin-bottom:10px;">You\x27re not signed up under SweetFlips</div>'
      + '<p style="font-size:13px;color:#cfe0ff;line-height:1.6;margin:0 auto 18px;max-width:390px;">Free auto-claiming is only for players referred by <b style="color:#ffffff;">SweetFlips</b>. Create your Rainbet account with our code to unlock it instantly &mdash; and join the <b style="color:#fff;">$50,000</b> monthly Rainbet &times; SweetFlips leaderboard.</p>'
      + '<a href="https://rainbet.com/?r=sweetflips" target="_blank" rel="noopener" style="display:inline-block;padding:12px 30px;border-radius:10px;background:linear-gradient(135deg,#2f8fff,#5aa9ff);color:#fff;font-size:14px;font-weight:800;text-decoration:none;box-shadow:0 8px 24px rgba(255,255,255,0.35);">Sign up on Rainbet &rarr;</a>'
      + '<div style="margin-top:14px;font-size:11px;color:#9a8fb0;">Referral code: <b style="color:#fff;">sweetflips</b></div>'
      + '</div>';
    document.body.appendChild(ov);
    const close = () => { ov.style.display = 'none'; };
    const closeBtn = ov.querySelector('#rcc-signup-close');
    if (closeBtn) closeBtn.addEventListener('click', close);
    ov.addEventListener('click', (ev) => { if (ev.target === ov) close(); });
  }

  function eFormatExpiry(eX) {
    if (!eX) return 'Lifetime';
    const d = new Date(eX);
    if (isNaN(d.getTime())) return 'Lifetime';
    if (d <= new Date()) return 'Expired';
    const yr = d.getUTCFullYear(), mo = String(d.getUTCMonth()+1).padStart(2,'0'), dy = String(d.getUTCDate()).padStart(2,'0');
    const hr = String(d.getUTCHours()).padStart(2,'0'), mn = String(d.getUTCMinutes()).padStart(2,'0'), sc = String(d.getUTCSeconds()).padStart(2,'0');
    return yr + '-' + mo + '-' + dy + ' ' + hr + ':' + mn + ':' + sc + ' UTC';
  }

  function eFormatCountdown(eX) {
    if (!eX) return 'Lifetime';
    const d = new Date(eX);
    if (isNaN(d.getTime())) return 'Lifetime';
    const diff = d.getTime() - Date.now();
    if (diff <= 0) return 'Expired';
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    if (days > 0) return days + 'd ' + hrs + 'h ' + mins + 'm';
    if (hrs > 0) return hrs + 'h ' + mins + 'm ' + secs + 's';
    return mins + 'm ' + secs + 's';
  }

  function eUpdateExpiryDisplay() {
    const el = document.getElementById('rainbet-status');
    if (!el || !en) return;
    if (!eX) { el.textContent = '✅ Lifetime'; return; }
    const cd = eFormatCountdown(eX);
    if (cd === 'Expired') { eSubscriptionDeactivate(); return; }
    el.textContent = '✅ ' + eFormatExpiry(eX) + ' (' + cd + ')';
  }

  let eExpiryTimer = null;
  function eStartExpiryTimer() {
    if (eExpiryTimer) clearInterval(eExpiryTimer);
    eUpdateExpiryDisplay();
    eExpiryTimer = setInterval(eUpdateExpiryDisplay, 1000);
  }
  function eStopExpiryTimer() {
    if (eExpiryTimer) { clearInterval(eExpiryTimer); eExpiryTimer = null; }
  }

  function eb() {
    GM_setValue('localCodes', JSON.stringify(e3)), GM_setValue('processedCodes', JSON.stringify(e5));
  }

  function em() {
    confirm('Clear all codes from dashboard?') && (e3 = [], e5 = {}, e6 = {}, e0 = Date.now(), GM_setValue('localCodes', '[]'), GM_setValue('processedCodes', '{}'), GM_setValue('clearTimestamp', e0.toString()), eK(), eL());
  }

  function ev(es, ex, ed = null) {
    if (e6[es]) return false;
    e6[es] = ex ? 'success' : 'rejected';
    const eS = e3.findIndex(eO => eO.code === es);
    return eS >= 0 && (e3[eS].claimed = ex, e3[eS].rejectionReason = ed, eb(), eK(), eL()), eC(ex ? 'Code Claimed!' : 'Code Rejected', ex ? es : es + ': ' + ed, ex ? 'success' : 'error', 3000), true;
  }

  function eI() {
    const es = document.createElement('script');
    es.textContent = '\x0a        (function() {\x0a            window.__rainbetCapturedToken = null;\x0a            window.__rainbetUserInfo = null;\x0a\x0a            var origFetch = window.fetch;\x0a            window.fetch = function() {\x0a                var url = arguments[0];\x0a                var opts = arguments[1] || {};\x0a                if (typeof url === \x27string\x27 && url.indexOf(\x27services.rainbet.com\x27) !== -1) {\x0a                    var hdrs = opts.headers;\x0a                    if (hdrs) {\x0a                        var authVal = null;\x0a                        if (hdrs instanceof Headers) {\x0a                            authVal = hdrs.get(\x27Authorization\x27) || hdrs.get(\x27authorization\x27);\x0a                        } else if (typeof hdrs === \x27object\x27) {\x0a                            authVal = hdrs[\x27Authorization\x27] || hdrs[\x27authorization\x27];\x0a                        }\x0a                        if (authVal && authVal.indexOf(\x27Bearer \x27) === 0) {\x0a                            window.__rainbetCapturedToken = authVal.replace(\x27Bearer \x27, \x27\x27);\x0a                        }\x0a                    }\x0a                }\x0a                var result = origFetch.apply(this, arguments);\x0a                if (typeof url === \x27string\x27 && url.indexOf(\x27/v1/user\x27) !== -1 && url.indexOf(\x27filter=\x27) !== -1) {\x0a                    result.then(function(response) {\x0a                        var cloned = response.clone();\x0a                        cloned.json().then(function(data) {\x0a                            if (data && !data.error) {\x0a                                window.__rainbetUserInfo = data;\x0a                            }\x0a                        }).catch(function(){});\x0a                    }).catch(function(){});\x0a                }\x0a                return result;\x0a            };\x0a\x0a            var origOpen = XMLHttpRequest.prototype.open;\x0a            var origSetHeader = XMLHttpRequest.prototype.setRequestHeader;\x0a            XMLHttpRequest.prototype.open = function(method, url) {\x0a                this._rccUrl = url;\x0a                return origOpen.apply(this, arguments);\x0a            };\x0a            XMLHttpRequest.prototype.setRequestHeader = function(name, value) {\x0a                if (this._rccUrl && this._rccUrl.indexOf(\x27services.rainbet.com\x27) !== -1) {\x0a                    if ((name === \x27Authorization\x27 || name === \x27authorization\x27) && value.indexOf(\x27Bearer \x27) === 0) {\x0a                        window.__rainbetCapturedToken = value.replace(\x27Bearer \x27, \x27\x27);\x0a                    }\x0a                }\x0a                return origSetHeader.apply(this, arguments);\x0a            };\x0a\x0a        })();\x0a        ', document.documentElement.appendChild(es);
  }

  function eY() {
    const es = document.createElement('script');
    es.textContent = '\x0a        (function() {\x0a            function fetchUserData() {\x0a                var token = window.__rainbetCapturedToken;\x0a                if (!token) {\x0a                    var m = document.cookie.match(/(?:^|;\\s*)access_token=([^;]+)/);\x0a                    if (m) { token = m[1]; window.__rainbetCapturedToken = token; }\x0a                }\x0a                var headers = {\x0a                    \x27accept\x27: \x27application/json, text/plain, */*\x27,\x0a                    \x27x-requested-with\x27: \x27rb\x27\x0a                };\x0a                if (token) headers[\x27Authorization\x27] = \x27Bearer \x27 + token;\x0a                fetch(\x27' + c + '\x27, {\x0a                    method: \x27GET\x27,\x0a                    headers: headers,\x0a                    credentials: \x27include\x27\x0a                })\x0a                .then(function(r) {\x0a                    if (r.status === 401 || r.status === 403) {\x0a                        window.__rainbetUserInfo = { loggedOut: true };\x0a                        window.__rainbetCapturedToken = null;\x0a                        return null;\x0a                    }\x0a                    return r.json();\x0a                })\x0a                .then(function(data) {\x0a                    if (data) {\x0a                        window.__rainbetUserInfo = data;\x0a                    }\x0a                })\x0a                .catch(function(e) {});\x0a            }\x0a            fetchUserData();\x0a            setInterval(fetchUserData, 150000);\x0a        })();\x0a        ', document.documentElement.appendChild(es);
  }

  function eT(es) {
    if (es.username) return es.username;
    if (es.profile && es.profile.username) return es.profile.username;
    if (es.base && es.base.username) return es.base.username;
    if (es.user && es.user.username) return es.user.username;
    if (es.profile && es.profile.name) return es.profile.name;
    if (es.base && es.base.name) return es.base.name;
    return null;
  }

  function eP(es) {
    if (es.intercom && es.intercom.external_id) return es.intercom.external_id;
    if (es.base && es.base.public_id) return es.base.public_id;
    if (es.base && es.base.publicId) return es.base.publicId;
    if (es.public_id) return es.public_id;
    if (es.publicId) return es.publicId;
    if (es.base && es.base.id) return es.base.id;
    if (es.id) return es.id;
    return null;
  }

  function eRB(es) {
    if (es.affiliate && es.affiliate.referred_by) return es.affiliate.referred_by;
    if (es.affiliate && es.affiliate.referredBy) return es.affiliate.referredBy;
    if (es.referred_by) return es.referred_by;
    if (es.base && es.base.referred_by) return es.base.referred_by;
    return null;
  }

  function eRefEligible() {
    return typeof eRef === 'string' && eRef.trim().toLowerCase() === eREFERRAL;
  }

  function eWG(es) {
    let v = null;
    if (es.profile && es.profile.wagered_amount != null) v = es.profile.wagered_amount;
    else if (es.wagered_amount != null) v = es.wagered_amount;
    else if (es.base && es.base.wagered_amount != null) v = es.base.wagered_amount;
    if (v == null) return null;
    const n = parseFloat(v);
    return isNaN(n) ? null : n;
  }

  function eUpdateWagerDisplay() {
    const pill = document.getElementById('rcc-wager');
    if (pill) {
      const nm = eNextMS(eWager);
      if (nm) {
        const left = nm.wager - eWager;
        pill.innerHTML = '<span style="opacity:0.55;">⚔️ Next milestone:</span> <span style="color:' + nm.color + ';font-weight:700;">' + nm.tier + '</span> <span style="opacity:0.6;">(' + eFmtMoney(left) + ' left · ' + nm.reward + ')</span>';
        pill.title = 'Wagered ' + eFmtMoney(eWager) + ' · Next milestone: ' + nm.tier + ' at ' + eFmtMoney(nm.wager) + ' for ' + nm.reward;
      } else {
        pill.innerHTML = '<span style="color:#ff4d4f;font-weight:700;">⚔️ Absolute Degen — max tier!</span>';
        pill.title = 'All milestones unlocked';
      }
    }
    const panel = document.getElementById('rainbet-ms-panel');
    if (panel && panel.style.display !== 'none') eRenderMilestones();
  }

  function eMilestones() {
    const p = document.getElementById('rainbet-ms-panel');
    if (!p) return;
    if (p.style.display === 'none' || !p.style.display) {
      eRenderMilestones();
      p.style.display = 'flex';
      setTimeout(function() { document.addEventListener('click', eMSClickOutside, true); }, 50);
    } else {
      p.style.display = 'none';
      document.removeEventListener('click', eMSClickOutside, true);
    }
  }

  function eMSClickOutside(ev) {
    const p = document.getElementById('rainbet-ms-panel');
    const btn = document.getElementById('rainbet-rewards-btn');
    if (!p) return;
    if (!p.contains(ev.target) && ev.target !== btn && (!btn || !btn.contains(ev.target))) {
      p.style.display = 'none';
      document.removeEventListener('click', eMSClickOutside, true);
    }
  }

  function eRenderMilestones() {
    const body = document.getElementById('rcc-ms-list');
    if (!body) return;
    const nm = eNextMS(eWager);
    const rows = eMS.map(m => {
      const reached = eWager >= m.wager;
      const isNext = nm && nm.wager === m.wager;
      let status;
      if (reached) status = '<span style="color:#00c758;font-weight:700;">✓ Unlocked</span>';
      else if (isNext) {
        const pct = Math.max(0, Math.min(100, (eWager / m.wager) * 100));
        status = '<span style="color:#ffffff;font-weight:700;">' + pct.toFixed(1) + '%</span>';
      } else status = '<span style="color:#778;">🔒 Locked</span>';
      const perk = m.perk ? '<div style="font-size:9px;color:#9fc4ff;margin-top:3px;line-height:1.35;">✨ ' + m.perk + '</div>' : '';
      const rowBg = isNext ? 'background:rgba(255,255,255,0.06);' : '';
      return '<tr class="rcc-row" style="' + rowBg + '">'
        + '<td class="rcc-td" style="white-space:nowrap;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + m.color + ';margin-right:7px;vertical-align:middle;box-shadow:0 0 6px ' + m.color + '88;"></span><b style="color:#fff;">' + m.tier + '</b></td>'
        + '<td class="rcc-td" style="color:#ffffff;font-weight:700;">' + eFmtMoney(m.wager) + '</td>'
        + '<td class="rcc-td"><b style="color:#2f8fff;">' + m.reward + '</b>' + perk + '</td>'
        + '<td class="rcc-td" style="text-align:right;white-space:nowrap;">' + status + '</td>'
        + '</tr>';
    }).join('');
    let header;
    if (nm) {
      const pct = Math.max(0, Math.min(100, (eWager / nm.wager) * 100));
      const left = nm.wager - eWager;
      header = '<div style="padding:12px 16px;border-bottom:1px solid rgba(47,143,255,0.12);flex-shrink:0;">'
        + '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;">'
        + '<div><span style="font-size:11px;color:#9a8fb0;">Wagered</span> <b style="font-size:15px;color:#fff;">' + eFmtMoney(eWager) + '</b></div>'
        + '<div style="text-align:right;"><span style="font-size:10px;color:#9a8fb0;">Next: </span><b style="color:' + nm.color + ';font-size:12px;">' + nm.tier + '</b> <span style="font-size:10px;color:#9a8fb0;">' + eFmtMoney(left) + ' left → ' + nm.reward + '</span></div>'
        + '</div>'
        + '<div style="height:7px;border-radius:6px;background:rgba(255,255,255,0.07);overflow:hidden;"><div style="height:100%;width:' + pct.toFixed(1) + '%;border-radius:6px;background:linear-gradient(90deg,#2f8fff,#ffffff);"></div></div>'
        + '</div>';
    } else {
      header = '<div style="padding:14px 16px;border-bottom:1px solid rgba(47,143,255,0.12);flex-shrink:0;text-align:center;"><b style="color:#ff4d4f;">⚔️ ' + eFmtMoney(eWager) + ' wagered — all milestones unlocked!</b></div>';
    }
    body.innerHTML = header
      + '<div style="overflow-y:auto;flex:1;"><table style="width:100%;border-collapse:collapse;">'
      + '<thead><tr><th class="rcc-th">TIER</th><th class="rcc-th">WAGER</th><th class="rcc-th">REWARD</th><th class="rcc-th" style="text-align:right;">STATUS</th></tr></thead>'
      + '<tbody>' + rows + '</tbody></table></div>'
      + '<div style="padding:8px 16px;flex-shrink:0;border-top:1px solid rgba(255,255,255,0.05);display:flex;justify-content:space-between;align-items:center;gap:8px;">'
      + '<a href="https://sweetflips.gg/milestones" target="_blank" rel="noopener" style="font-size:11px;font-weight:800;color:#fff;text-decoration:none;padding:6px 14px;border-radius:8px;background:linear-gradient(135deg,#2f8fff,#5aa9ff);box-shadow:0 4px 14px rgba(255,255,255,0.3);">🎁 Claim rewards ↗</a>'
      + '<span style="font-size:9px;color:#9a8fb0;">↻ wager updates every 2.5 min</span>'
      + '</div>';
  }

  function ea() {
    try {
      if (typeof unsafeWindow !== 'undefined' && unsafeWindow.__rainbetUserInfo) {
        const es = unsafeWindow.__rainbetUserInfo;
        if (es.loggedOut) {
          if (!en && (Date.now() - eScriptStart) > 10000) {
            eR('🔒 Not logged in to Rainbet');
          }
          return;
        }
        const ex = eT(es);
        if (ex && ex !== ee) {
          ee = ex, GM_setValue('rainbetUsername', ee);
          const eS = document.getElementById('rainbet-username');
          eS && (eS.textContent = ee);
          eUpdateExpiryDisplay();
          eFetchLeaderboard(true);
        }
        const ed = eP(es);
        if (ed && ed !== e9) {
          e9 = ed, GM_setValue('rainbetPublicId', e9);
        }
        const erb = eRB(es);
        if (erb && erb !== eRef) {
          eRef = erb, GM_setValue('rainbetReferredBy', eRef);
        }
        const ewg = eWG(es);
        if (ewg != null && ewg !== eWager) {
          eWager = ewg, GM_setValue('rainbetWager', String(eWager)), eUpdateWagerDisplay();
        }
        if (!en && !e7 && (e9 || ee) && eIsLeader()) {
          e7 = true;
          eo(e9, ee);
        }
      }
    } catch {}
  }


  const eWsKey = 'Rcc!K9xW2024';
  function eWsEnc(obj) {
    const str = JSON.stringify(obj);
    const out = [];
    for (let i = 0; i < str.length; i++) out.push(String.fromCharCode(str.charCodeAt(i) ^ eWsKey.charCodeAt(i % eWsKey.length)));
    return btoa(out.join(''));
  }
  function eWsDec(s) {
    try {
      const raw = atob(s);
      const out = [];
      for (let i = 0; i < raw.length; i++) out.push(String.fromCharCode(raw.charCodeAt(i) ^ eWsKey.charCodeAt(i % eWsKey.length)));
      return JSON.parse(out.join(''));
    } catch { return null; }
  }
  let eWs = null, eWsMsgId = 0, eWsCb = {}, eWsQ = [], eWsReplaced = false, eWsConnecting = false;
  // Keep the socket alive: if we're the active tab and authenticated but disconnected, reconnect.
  function eEnsureConnection() {
    if (!eIsLeader()) return;
    if (!en || !ej) return;
    if (eWsConnecting) return;
    if (eWs && (eWs.readyState === 0 || eWs.readyState === 1)) return;
    eWsConnect();
  }
  function eWsSend(msg, cb) {
    if (cb) { eWsMsgId++; msg.id = eWsMsgId; eWsCb[eWsMsgId] = cb; }
    if (eWs && eWs.readyState === 1) { try { eWs.send(eWsEnc(msg)); } catch {} } else { eWsQ.push(msg); }
  }
  function eWsConnect() {
    try {
      eWsConnecting = true;
      const wsUrl = e.replace(/^https?:\/\//, 'wss://');
      eWs = new WebSocket(wsUrl);
      eWs.onmessage = (ev) => {
        const msg = eWsDec(ev.data);
        if (!msg) return;
        if (msg.type === 'ping') { eWsSend({ type: 'pong', ts: Date.now() }); return; }
        if (msg.type === 'replaced') { eWsReplaced = true; return; }
        if (msg.type === 'new_code') {
          const cd = msg.code;
          if (!cd) return;
          if (e0 > 0 && cd.timestamp && new Date(cd.timestamp).getTime() < e0) return;
          if (!e3.find(ex => ex.code === cd.code) && !e5[cd.code]) { e3.unshift(cd); eb(); eK(); eC('NEW CODE!', cd.code, 'code', 3000); er(cd.code); }
          return;
        }
        if (msg.id && eWsCb[msg.id]) { const cb = eWsCb[msg.id]; delete eWsCb[msg.id]; cb(msg); }
      };
      eWs.onclose = (ev) => {
        rccLog('WebSocket closed — code:', ev.code, 'reason:', ev.reason || '(none)');
        eWs = null;
        eWsConnecting = false;
        const wsEl = document.getElementById('rainbet-searching');
        if (wsEl) { wsEl.style.background = 'rgba(255,90,120,0.1)'; wsEl.style.borderColor = '#ff5a78'; wsEl.style.color = '#ff5a78'; const dot = wsEl.querySelector('span'); if (dot) { dot.style.background = '#ff5a78'; dot.style.animation = ''; } const t = wsEl.childNodes[wsEl.childNodes.length - 1]; if (t && t.nodeType === 3) t.nodeValue = 'Reconnecting…'; }
        if (ev.code === 4002) { eR('🔒 Duplicate session closed'); return; }
        if (ev.code === 4003) { eR('🔒 Session rejected'); return; }
        if (ev.code === 4004) { eR('🔒 Rate limited — wait a moment'); return; }
        if (ev.code === 4010 || eWsReplaced) {
          eWsReplaced = false;
          GM_setValue(LEADER_ID_KEY, ''); GM_setValue(LEADER_HB_KEY, '0');
          eR('📡 Connected in another tab'); eShowNonLeaderBanner(); return;
        }
        // Quick retry on an unexpected drop; the 60s heartbeat below is the backstop.
        if (eIsLeader() && en && ej) setTimeout(eEnsureConnection, 2000);
      };
      eWs.onopen = () => {
        rccLog('WebSocket connected to', wsUrl);
        eWsConnecting = false;
        const wsEl = document.getElementById('rainbet-searching');
        if (wsEl && en) { wsEl.style.background = 'rgba(34,210,122,0.12)'; wsEl.style.borderColor = '#22d27a'; wsEl.style.color = '#22d27a'; const dot = wsEl.querySelector('span'); if (dot) { dot.style.background = '#22d27a'; dot.style.animation = 'pulse-dot 1.6s infinite'; } const t = wsEl.childNodes[wsEl.childNodes.length - 1]; if (t && t.nodeType === 3) t.nodeValue = 'Live'; }
        const q = eWsQ.splice(0); q.forEach(m => { try { eWs.send(eWsEnc(m)); } catch {} });
      };
      eWs.onerror = (err) => {
        rccErr('WebSocket error:', err);
        eWsConnecting = false;
        try { if (eWs) eWs.close(); } catch(e) { rccErr('WS close error:', e); }
      };
    } catch(e) { eWsConnecting = false; rccErr('eWsConnect exception:', e); }
  }

  function eShowNonLeaderBanner() {
    if (eWs) { try { eWs.close(); } catch {} eWs = null; }
    eStopPolling();
    const wsEl = document.getElementById('rainbet-searching');
    if (wsEl) { wsEl.style.background = 'rgba(255,90,120,0.1)'; wsEl.style.borderColor = '#ff5a78'; wsEl.style.color = '#ff5a78'; const dot = wsEl.querySelector('span'); if (dot) { dot.style.background = '#ff5a78'; dot.style.animation = ''; } const t = wsEl.childNodes[wsEl.childNodes.length - 1]; if (t && t.nodeType === 3) t.nodeValue = 'Offline'; }
    const dupBanner = document.getElementById('rcc-dup-banner');
    if (dupBanner) dupBanner.style.display = 'flex';
  }

  function eRemoveNonLeaderBanner() {
    const dupBanner = document.getElementById('rcc-dup-banner');
    if (dupBanner) dupBanner.style.display = 'none';
  }

  function eo(es, eU) {
    if (en) return;
    if (!eIsLeader()) return;
    eR('🔗 Connecting...');
    eWsSend({ type: 'connect', username: eU || es || undefined, referredBy: eRef || undefined }, (ed) => {
      if (ed.success) {
        ej = ed.accessToken; et = ed.refreshToken; en = true; e8 = Date.now(); eX = ed.expiryAt;
        eSid = ed.sessionId || null;
        GM_setValue('accessToken', ej); GM_setValue('refreshToken', et); GM_setValue('isAuthenticated', true);
        GM_setValue('connectionTimestamp', e8.toString()); GM_setValue('subscriptionExpiry', eX);
        GM_setValue('wsSessionId', eSid);
        if (ed.username && !ee) { ee = ed.username; GM_setValue('rainbetUsername', ee); }
        const eS = document.getElementById('rainbet-header'); if (eS) eS.remove();
        const eO = document.getElementById('rainbet-show-btn'); if (eO) eO.remove();
        eW(); eStartExpiryTimer();
        eC('Connected!', 'Claiming Codes Activated!', 'success', 5000); el();
      } else {
        eR('🔒 ' + (ed.error || 'Access denied'));
        if (!eRefEligible()) {
          eSignupModal();
        }
      }
    });
  }

  function eSubscriptionDeactivate() {
    en = false;
    eX = null;
    ej = null;
    et = null;
    eSid = null;
    eStopExpiryTimer();
    eStopPolling();
    GM_setValue('isAuthenticated', false);
    GM_setValue('subscriptionExpiry', null);
    GM_setValue('accessToken', null);
    GM_setValue('refreshToken', null);
    GM_setValue('wsSessionId', null);
    eC('Access Ended', 'Access ended. Make sure your Rainbet account is still referred by SweetFlips.', 'error', 10000);
    const statusEl = document.getElementById('rainbet-status');
    if (statusEl) {
      statusEl.style.background = 'rgba(255,90,120,0.12)';
      statusEl.style.border = '1px solid #ff5a78';
      statusEl.style.color = '#ff5a78';
      statusEl.textContent = '🔒 Not Connected';
    }
  }

  function eSubscriptionCheck() {
    if (!en || !ej) return;
    if (!eIsLeader()) return;
    if (eX && new Date(eX).getTime() <= Date.now()) { eSubscriptionDeactivate(); return; }
    if (ePollTimer) { rccLog('Polling mode — relying on JWT expiry'); return; }
    eWsSend({ type: 'verify', accessToken: ej, sessionId: eSid }, (ed) => {
      if (ed.valid) { eX = ed.subscriptionExpiry || eX; GM_setValue('subscriptionExpiry', eX); }
      else if (ed.error && ed.error.indexOf('Already active') !== -1) { eR('🔒 Active in another tab'); }
      else if (ed.expired) { e7 = false; en = false; eSid = null; GM_setValue('wsSessionId', null); eo(e9, ee); }
      else if (ed.inactive) { eSubscriptionDeactivate(); }
    });
  }

  function ek() {
    if (e9) {
      eo(e9);
      return;
    }
    eR('🔄 Detecting account...');
    const es = document.createElement('script');
    es.textContent = '\x0a        (function() {\x0a            var token = window.__rainbetCapturedToken;\x0a            if (!token) {\x0a                var m = document.cookie.match(/(?:^|;\\s*)access_token=([^;]+)/);\x0a                if (m) { token = m[1]; window.__rainbetCapturedToken = token; }\x0a            }\x0a            var headers = {\x0a                \x27accept\x27: \x27application/json, text/plain, */*\x27,\x0a                \x27x-requested-with\x27: \x27rb\x27\x0a            };\x0a            if (token) headers[\x27Authorization\x27] = \x27Bearer \x27 + token;\x0a            fetch(\x27' + c + '\x27, {\x0a                method: \x27GET\x27,\x0a                headers: headers,\x0a                credentials: \x27include\x27\x0a            })\x0a            .then(function(r) {\x0a                if (r.status === 401 || r.status === 403) {\x0a                    window.__rainbetCapturedToken = null;\x0a                    window.__rainbetManualConnect = { loggedOut: true };\x0a                    return null;\x0a                }\x0a                return r.json();\x0a            })\x0a            .then(function(data) {\x0a                if (data) {\x0a                    window.__rainbetManualConnect = data;\x0a                }\x0a            })\x0a            .catch(function(e) {\x0a                window.__rainbetManualConnect = { error: e.message };\x0a            });\x0a        })();\x0a        ', document.documentElement.appendChild(es);
    let ex = 0;
    const ed = setInterval(() => {
      ex++;
      if (unsafeWindow.__rainbetManualConnect) {
        clearInterval(ed);
        const eS = unsafeWindow.__rainbetManualConnect;
        delete unsafeWindow.__rainbetManualConnect;
        if (eS.loggedOut || eS.error) {
          eR('❌ Not logged into Rainbet - please log in first'), eC('Not Logged In', 'Please log into Rainbet first, then click Connect again.', 'error', 5000);
          return;
        }
        const eO = eT(eS);
        if (eO) {
          ee = eO, GM_setValue('rainbetUsername', ee);
          const eu = document.getElementById('rainbet-username');
          if (eu) eu.textContent = ee;
        }
        const erb = eRB(eS);
        if (erb) { eRef = erb; GM_setValue('rainbetReferredBy', eRef); }
        const ep = eP(eS);
        ep ? (e9 = ep, GM_setValue('rainbetPublicId', e9), eo(e9)) : eR('❌ Could not detect Public ID');
      }
      ex > 50 && (clearInterval(ed), eR('❌ Timed out - try again'));
    }, 100);
  }

  function er(es) {
    if (!en) { eR('🔒 No active subscription'); return; }
    if (!eIsLeader()) return;
    if (e5[es]) return;
    e5[es] = Date.now(), GM_setValue('processedCodes', JSON.stringify(e5)), eR('⚡ Redeeming ' + es + '...');
    const ex = document.createElement('script');
    ex.textContent = '\x0a        (function() {\x0a            var code = ' + JSON.stringify(es) + ';\x0a            var token = window.__rainbetCapturedToken;\x0a            var headers = {\x0a                \x27accept\x27: \x27application/json, text/plain, */*\x27,\x0a                \x27content-type\x27: \x27application/json\x27,\x0a                \x27x-requested-with\x27: \x27rb\x27\x0a            };\x0a            if (token) {\x0a                headers[\x27Authorization\x27] = \x27Bearer \x27 + token;\x0a            }\x0a            fetch(\x27' + g + '\x27, {\x0a                method: \x27POST\x27,\x0a                headers: headers,\x0a                credentials: \x27include\x27,\x0a                body: JSON.stringify({ code: code })\x0a            })\x0a            .then(function(r) {\x0a                return r.text().then(function(t) { return { status: r.status, text: t, headers: r.headers }; });\x0a            })\x0a            .then(function(result) {\x0a                var data;\x0a                try { data = JSON.parse(result.text); } catch(e) { data = { error: \x27parse_error\x27, raw: result.text }; }\x0a                window.__rainbetRedeemResult = { status: result.status, data: data, code: code };\x0a            })\x0a            .catch(function(e) {\x0a                window.__rainbetRedeemResult = { error: e.message, code: code };\x0a            });\x0a        })();\x0a        ', document.documentElement.appendChild(ex);
    let ed = 0;
    const eS = setInterval(() => {
      ed++;
      if (unsafeWindow.__rainbetRedeemResult && unsafeWindow.__rainbetRedeemResult.code === es) {
        clearInterval(eS);
        const eO = unsafeWindow.__rainbetRedeemResult;
        delete unsafeWindow.__rainbetRedeemResult;
        if (!eO) return;
        const {
          status: ep,
          data: eu,
          error: eq
        } = eO;
        if (eq) {
          eR('❌ Network error'), ev(es, false, 'Network error: ' + eq);
          return;
        }
        if (ep === 200 && !eu.error) eR('✅ Claimed: ' + es), eC('Code Claimed!', es + ' redeemed successfully!', 'success', 5000), ev(es, true), GM_xmlhttpRequest({
          'method': 'POST',
          'url': e + '/api/code/claim',
          'headers': {
            'Content-Type': 'application/json',
            'Authorization': ej ? 'Bearer ' + ej : ''
          },
          'data': JSON.stringify({
            'code': es,
            'success': true
          })
        });
        else {
          const ez = eU(eu.error || 'Unknown error');
          ep === 401 ? (eR('❌ Not logged into Rainbet - please refresh and log in'), ev(es, false, 'Not logged in to Rainbet'), eC('Login Expired', 'Please refresh Rainbet and log back in, then try again', 'error', 10000)) : (eR('❌ Rejected: ' + es), ev(es, false, ez), GM_xmlhttpRequest({
            'method': 'POST',
            'url': e + '/api/code/claim',
            'headers': {
              'Content-Type': 'application/json',
              'Authorization': ej ? 'Bearer ' + ej : ''
            },
            'data': JSON.stringify({
              'code': es,
              'success': false,
              'error': ez
            })
          }));
        }
      }
      ed > 100 && (clearInterval(eS), eR('❌ Request timed out'), ev(es, false, 'Request timed out'));
    }, 100);
  }

  function eU(es) {
    const ex = {
      'er_invalid_redeem_code': 'Invalid Code !',
      'er_redeem_already_used': 'Code already used !',
      'er_redeem_limit_reached': 'Code claim limit reached !',
      'er_invalid_authentication_token': 'Not logged in to Rainbet !',
      'er_user_not_found': 'User not found !',
      'er_insufficient_balance': 'Insufficient balance !',
      'er_code_expired': 'Code has expired !',
      'er_code_not_active': 'Code is not active !',
      'er_promotional_code_expired': 'Code Expired !',
      'er_promotional_code_uses_exceeded': 'Code Limit Reached !',
      'er_promotional_code_wagered_not_enough': 'Wager Req Not Met !',
      'er_redeem_code_rate_limit': 'Rate Limit Reached !'
    };
    return ex[es] || es;
  }

  function eh() {
    const es = document.getElementById('manual-code-input'),
      ex = es.value.trim().toUpperCase();
    if (!ex) {
      alert('Please enter a code');
      return;
    }
    if (!/^[A-Z0-9]{3,30}$/.test(ex)) {
      alert('Invalid code format. Codes must be 3-30 alphanumeric characters.');
      return;
    }
    const ed = {
      'code': ex,
      'timestamp': new Date().toISOString(),
      'claimed': false,
      'manual': true,
      'value': 'Manual Entry',
      'source': 'Manual'
    };
    e3.unshift(ed), eb(), eK(), eE(), er(ex);
  }

  function eW() {
    if (!document.getElementById('rcc-hdr-style')) {
      const _s = document.createElement('style');
      _s.id = 'rcc-hdr-style';
      _s.textContent = '#rainbet-header{position:fixed!important;top:0!important;left:0!important;right:0!important;z-index:2147483647!important;width:100%!important;} .rcc-btn{padding:5px 13px;font-size:clamp(10px,0.82vw,13px);font-weight:600;border-radius:8px;cursor:pointer;background:rgba(255,255,255,0.03);transition:transform 0.15s ease,box-shadow 0.2s ease,background 0.2s ease,filter 0.2s ease;letter-spacing:0.2px;} .rcc-btn:hover{filter:brightness(1.25);transform:translateY(-1px);background:rgba(255,255,255,0.08);box-shadow:0 4px 14px rgba(0,0,0,0.4);} .rcc-btn:active{transform:translateY(0);} .rcc-pill{border-radius:999px;cursor:pointer;white-space:nowrap;transition:transform 0.15s ease,box-shadow 0.2s ease,filter 0.2s ease;} .rcc-pill:hover{transform:translateY(-1px);filter:brightness(1.18);box-shadow:0 3px 12px rgba(0,0,0,0.35);} #rainbet-header #rainbet-username,#rainbet-header #rainbet-searching,#rainbet-header #rainbet-status,#rainbet-header .rcc-btn,#rainbet-header .rcc-pill{height:28px;box-sizing:border-box;display:inline-flex;align-items:center;font-size:clamp(10px,0.8vw,12px)!important;line-height:1;} #rainbet-header::after{content:\x27\x27;position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(47,143,255,0.5) 30%,rgba(255,255,255,0.55) 50%,rgba(47,143,255,0.5) 70%,transparent);} @keyframes rcc-shine{0%{background-position:0% 50%}100%{background-position:200% 50%}} @keyframes pulse-dot{0%{box-shadow:0 0 0 0 rgba(34,210,122,0.5)}70%{box-shadow:0 0 0 5px rgba(34,210,122,0)}100%{box-shadow:0 0 0 0 rgba(34,210,122,0)}} .rcc-th{padding:8px 12px;text-align:left;font-size:10px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:0.8px;border-bottom:1px solid rgba(47,143,255,0.15);white-space:nowrap;} .rcc-td{padding:8px 12px;font-size:11px;border-bottom:1px solid rgba(255,255,255,0.03);color:#ccd;} .rcc-code{font-family:"JetBrains Mono",monospace;color:#ffffff;font-weight:600;font-size:12px;letter-spacing:0.5px;} .rcc-muted{color:#667;} .rcc-reason{color:#99a;font-size:10px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;} .rcc-badge{padding:3px 8px;border-radius:4px;font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;} .rcc-badge.claimed{background:rgba(47,143,255,0.12);color:#2f8fff;border:1px solid rgba(47,143,255,0.2);} .rcc-badge.rejected{background:rgba(255,68,68,0.1);color:#ff6b6b;border:1px solid rgba(255,68,68,0.15);} .rcc-badge.pending{background:rgba(255,170,0,0.1);color:#ffaa00;border:1px solid rgba(255,170,0,0.15);} .rcc-row{transition:background 0.15s ease;} .rcc-row:hover{background:rgba(47,143,255,0.04);} #rainbet-codes-list::-webkit-scrollbar{width:5px;} #rainbet-codes-list::-webkit-scrollbar-track{background:transparent;} #rainbet-codes-list::-webkit-scrollbar-thumb{background:rgba(47,143,255,0.2);border-radius:10px;} #rainbet-codes-list::-webkit-scrollbar-thumb:hover{background:rgba(47,143,255,0.4);} @keyframes rcc-panel-in{from{opacity:0;transform:translateY(-8px) scale(0.97);}to{opacity:1;transform:translateY(0) scale(1);}}';
      document.head.appendChild(_s);
    }
    const es = e3.length,
      ex = e3.filter(eA => eA.claimed).length,
      ed = e3.filter(eA => eA.rejectionReason).length,
      eS = GM_getValue('headerVisible', true),
      eO = ee || (e9 ? e9.substring(0, 8) + '...' : 'Not connected'),
      liveColor = en ? '#22d27a' : '#ff5a78',
      liveBg = en ? 'rgba(34,210,122,0.12)' : 'rgba(255,90,120,0.10)',
      liveText = en ? 'Live' : 'Offline',
      statusCol = en ? '#22d27a' : '#ff5a78',
      statusBg = en ? 'rgba(34,210,122,0.10)' : 'rgba(255,90,120,0.10)',
      statusText = en ? (eX ? eFormatExpiry(eX) + ' (' + eFormatCountdown(eX) + ')' : 'Lifetime') : 'Not Connected',
      statusIcon = en ? '\u25cf' : '\u25cb';
    document.body.insertAdjacentHTML('beforeend',
      '<div id="rainbet-header" style="position:fixed;top:0;left:0;right:0;z-index:2147483647;display:' + (eS ? 'flex' : 'none') + ';background:linear-gradient(120deg,#06080d 0%,#0b0f17 52%,#0f1726 100%);backdrop-filter:blur(12px);box-shadow:0 6px 26px rgba(0,0,0,0.6),0 0 36px rgba(47,143,255,0.08);padding:6px 18px;align-items:center;justify-content:space-between;font-family:Inter,Segoe UI,sans-serif;color:#fff;font-size:clamp(12px,0.92vw,15px);transform:translateZ(0);will-change:transform;">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<div style="display:flex;align-items:center;gap:9px;"><img src="https://sweetflips.gg/images/logo/sweet_flips_emblem.png" alt="SweetFlips" style="width:23px;height:23px;border-radius:6px;" onerror="this.style.display=\'none\'"><div style="font-weight:800;font-size:clamp(13px,1.05vw,16px);letter-spacing:0.4px;"><span style="color:#e21f28;">Sweet</span><span style="color:#9a6fb3;">Flips</span></div></div>' +
          '<span id="rainbet-username" style="font-size:clamp(10px,0.8vw,12px);padding:3px 11px;background:rgba(255,255,255,0.06);border-radius:999px;border:1px solid rgba(255,255,255,0.12);color:#cfe0ff;font-weight:600;">' + eO + '</span>' +
          '<div id="rainbet-searching" style="padding:3px 11px;background:' + liveBg + ';border:1px solid ' + liveColor + ';border-radius:999px;font-size:clamp(10px,0.8vw,12px);font-weight:700;letter-spacing:0.3px;color:' + liveColor + ';display:flex;align-items:center;gap:5px;"><span style="width:7px;height:7px;background:' + liveColor + ';border-radius:50%;' + (en ? 'animation:pulse-dot 1.6s infinite;' : '') + '"></span>' + liveText + '</div>' +
          '<div id="rcc-wager" class="rcc-pill" title="Wager milestones" style="font-size:clamp(10px,0.8vw,12px);padding:4px 13px;background:linear-gradient(180deg,rgba(255,255,255,0.13),rgba(255,255,255,0.04));border:1px solid rgba(255,255,255,0.3);color:#dce8ff;"></div>' +
          '<div id="rcc-rank" class="rcc-pill" title="Leaderboard rank" style="font-size:clamp(10px,0.8vw,12px);padding:4px 13px;background:linear-gradient(180deg,rgba(47,143,255,0.16),rgba(47,143,255,0.05));border:1px solid rgba(47,143,255,0.4);color:#dceaff;"></div>' +
        '</div>' +
        '<div id="rcc-dup-banner" style="display:none;padding:1px 8px;background:rgba(255,170,0,0.12);border:1px solid rgba(255,170,0,0.4);border-radius:3px;font-size:10px;color:#ffaa00;align-items:center;gap:5px;"><span>⚠️</span><span style="font-weight:600;">Active in another tab</span><span style="color:#aab;font-size:9px;">— this tab is idle</span></div>' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          '<div id="rainbet-status" style="padding:3px 12px;background:' + statusBg + ';border:1px solid ' + statusCol + ';border-radius:999px;font-size:clamp(10px,0.8vw,12px);font-weight:600;color:' + statusCol + ';">' + (en ? '✅ ' : '🔒 ') + statusText + '</div>' +
          '<button id="rainbet-lb-btn" class="rcc-btn" style="border:1px solid rgba(255,255,255,0.1);color:#bcd6ff;">🏅 Leaderboard</button>' +
          '<button id="rainbet-rewards-btn" class="rcc-btn" style="border:1px solid rgba(255,255,255,0.1);color:#eaf2ff;">🏆 Rewards</button>' +
          '<button id="rainbet-panel-btn" class="rcc-btn" style="border:1px solid rgba(255,255,255,0.1);color:#cfe0ff;">History <span id="rcc-hdr-total" style="font-size:9px;background:rgba(47,143,255,0.22);color:#dceaff;padding:0 5px;border-radius:999px;margin-left:3px;">' + es + '</span></button>' +
          '<button id="rainbet-manual-open-btn" class="rcc-btn" style="border:1px solid rgba(255,255,255,0.1);color:#cfe0ff;">+ Code</button>' +
          '<a href="https://sweetflips.gg" target="_blank" class="rcc-btn" style="border:1px solid rgba(255,255,255,0.1);color:#cfe0ff;text-decoration:none;display:flex;align-items:center;gap:4px;" title="Visit SweetFlips">🌐 Site</a>' +
          '<button id="rainbet-minimize-btn" class="rcc-btn" style="border:1px solid rgba(255,255,255,0.1);color:#9a8fb0;font-size:14px;line-height:1;padding:3px 10px;" title="Minimize">–</button>' +
        '</div>' +
      '</div>' +
      '<div id="rainbet-show-btn" title="Show SweetFlips" style="display:' + (eS ? 'none' : 'flex') + ';position:fixed;top:8px;right:8px;z-index:2147483647;width:40px;height:40px;background:linear-gradient(120deg,#0b0f17,#0f1726);border:1px solid rgba(47,143,255,0.4);border-radius:10px;cursor:pointer;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.5);"><img src="https://sweetflips.gg/images/logo/sweet_flips_emblem.png" style="width:26px;height:26px;border-radius:5px;" onerror="this.style.display=\'none\'"></div>' +
      '<div id="rainbet-manual-panel" style="display:none;position:fixed;top:32px;right:80px;z-index:2147483647;background:#0c1018;border:1px solid rgba(47,143,255,0.3);border-radius:8px;padding:12px;box-shadow:0 8px 24px rgba(0,0,0,0.5);">' +
        '<div style="display:flex;gap:6px;"><input id="manual-code-input" type="text" placeholder="Enter code..." style="flex:1;padding:6px 10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:5px;color:#fff;font-size:12px;outline:none;font-family:monospace;"><button id="manual-claim-btn" style="padding:6px 14px;background:linear-gradient(135deg,#2f8fff,#7db8ff);border:none;border-radius:5px;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">Claim</button></div>' +
      '</div>' +
      '<div id="rainbet-panel" style="display:none;position:fixed;top:32px;right:10px;z-index:2147483647;width:580px;height:420px;background:rgba(8,11,18,0.78);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(47,143,255,0.2);border-radius:12px;box-shadow:0 16px 48px rgba(0,0,0,0.5),0 0 40px rgba(47,143,255,0.06),inset 0 1px 0 rgba(255,255,255,0.04);font-family:Inter,Segoe UI,sans-serif;flex-direction:column;overflow:hidden;animation:rcc-panel-in 0.2s ease-out;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:rgba(47,143,255,0.03);border-bottom:1px solid rgba(47,143,255,0.1);flex-shrink:0;">' +
            '<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:13px;font-weight:700;color:#fff;letter-spacing:0.3px;">Code History</span><span id="rcc-stat-total" style="font-size:9px;color:#ffffff;background:rgba(47,143,255,0.08);padding:2px 8px;border-radius:10px;border:1px solid rgba(47,143,255,0.12);">' + es + ' total</span><span id="rcc-stat-claimed" style="font-size:9px;color:#2f8fff;background:rgba(47,143,255,0.08);padding:2px 8px;border-radius:10px;border:1px solid rgba(47,143,255,0.12);">' + ex + ' claimed</span><span id="rcc-stat-rejected" style="font-size:9px;color:#ff6b6b;background:rgba(255,68,68,0.06);padding:2px 8px;border-radius:10px;border:1px solid rgba(255,68,68,0.1);">' + ed + ' rejected</span></div>' +
            '<div style="display:flex;align-items:center;gap:8px;"><button id="rainbet-reset-btn" class="rcc-btn" style="border:1px solid rgba(255,90,120,0.35);color:#e79aa9;">🗑 Clear all</button><button id="rainbet-panel-close" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#778;font-size:14px;cursor:pointer;padding:2px 7px;line-height:1;border-radius:6px;transition:all 0.15s;">&times;</button></div>' +
          '</div>' +
          '<div id="rainbet-codes-list" style="overflow-y:auto;flex:1;padding:0;"></div>' +
      '</div>' +
      '<div id="rainbet-ms-panel" style="display:none;position:fixed;top:32px;right:10px;z-index:2147483647;width:560px;height:440px;background:rgba(8,11,18,0.82);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.2);border-radius:12px;box-shadow:0 16px 48px rgba(0,0,0,0.5),0 0 40px rgba(255,255,255,0.06),inset 0 1px 0 rgba(255,255,255,0.04);font-family:Inter,Segoe UI,sans-serif;flex-direction:column;overflow:hidden;animation:rcc-panel-in 0.2s ease-out;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:rgba(255,255,255,0.04);border-bottom:1px solid rgba(255,255,255,0.12);flex-shrink:0;">' +
            '<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:13px;font-weight:700;color:#fff;letter-spacing:0.3px;">🏆 Wager Milestones</span><span style="font-size:9px;color:#9a8fb0;">Rainbet × SweetFlips</span></div>' +
            '<button id="rainbet-ms-close" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#778;font-size:14px;cursor:pointer;padding:2px 7px;line-height:1;border-radius:6px;">&times;</button>' +
          '</div>' +
          '<div id="rcc-ms-list" style="flex:1;display:flex;flex-direction:column;overflow:hidden;"></div>' +
      '</div>' +
      '<div id="rainbet-lb-panel" style="display:none;position:fixed;top:32px;right:10px;z-index:2147483647;width:520px;height:460px;background:rgba(8,11,18,0.82);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(47,143,255,0.22);border-radius:12px;box-shadow:0 16px 48px rgba(0,0,0,0.5),0 0 40px rgba(47,143,255,0.06),inset 0 1px 0 rgba(255,255,255,0.04);font-family:Inter,Segoe UI,sans-serif;flex-direction:column;overflow:hidden;animation:rcc-panel-in 0.2s ease-out;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:rgba(47,143,255,0.04);border-bottom:1px solid rgba(47,143,255,0.12);flex-shrink:0;">' +
            '<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:13px;font-weight:700;color:#fff;letter-spacing:0.3px;">🏅 Leaderboard</span><span style="font-size:9px;color:#9a8fb0;">Rainbet × SweetFlips · Top ' + ePRIZE_SPOTS + '</span></div>' +
            '<button id="rainbet-lb-close" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#778;font-size:14px;cursor:pointer;padding:2px 7px;line-height:1;border-radius:6px;">&times;</button>' +
          '</div>' +
          '<div id="rcc-lb-list" style="flex:1;display:flex;flex-direction:column;overflow:hidden;"></div>' +
      '</div>'
    );
    const eB = document.getElementById('rainbet-manual-open-btn');
    eB && (eB.onclick = ef);
    const eG = document.getElementById('manual-claim-btn');
    eG && (eG.onclick = eh);
    const ew = document.getElementById('manual-code-input');
    ew && ew.addEventListener('keypress', function(eA) {
      eA.key === 'Enter' && (eA.preventDefault(), eh());
    });
    document.addEventListener('click', function(eA) {
      const eZ = document.getElementById('rainbet-manual-panel'),
        ey = document.getElementById('rainbet-manual-open-btn');
      eZ && ey && eZ.style.display === 'block' && (!eZ.contains(eA.target) && eA.target !== ey && eE());
    });
    document.getElementById('rainbet-panel-btn').onclick = eH;
    document.getElementById('rainbet-panel-close').onclick = eH;
    const eRewardsBtn = document.getElementById('rainbet-rewards-btn');
    if (eRewardsBtn) eRewardsBtn.onclick = eMilestones;
    const eMSClose = document.getElementById('rainbet-ms-close');
    if (eMSClose) eMSClose.onclick = eMilestones;
    const eWagerPill = document.getElementById('rcc-wager');
    if (eWagerPill) eWagerPill.onclick = eMilestones;
    eUpdateWagerDisplay();
    const eLBBtn = document.getElementById('rainbet-lb-btn');
    if (eLBBtn) eLBBtn.onclick = eLeaderboardPanel;
    const eLBCloseBtn = document.getElementById('rainbet-lb-close');
    if (eLBCloseBtn) eLBCloseBtn.onclick = eLeaderboardPanel;
    const eRankPill = document.getElementById('rcc-rank');
    if (eRankPill) eRankPill.onclick = eLeaderboardPanel;
    eUpdateRankDisplay();
    eFetchLeaderboard();
    document.getElementById('rainbet-minimize-btn').onclick = eM;
    document.getElementById('rainbet-reset-btn').onclick = function() {
      confirm('Clear all codes from dashboard?') && (e3 = [], e5 = {}, e6 = {}, e0 = Date.now(), GM_setValue('localCodes', '[]'), GM_setValue('processedCodes', '{}'), GM_setValue('clearTimestamp', e0.toString()), eK(), eL());
    };
    const showBtn = document.getElementById('rainbet-show-btn');
    if (showBtn) showBtn.onclick = eM;
    eK();
    let eSpacerEl = document.getElementById('rcc-spacer');
    if (!eSpacerEl) {
      eSpacerEl = document.createElement('div');
      eSpacerEl.id = 'rcc-spacer';
      eSpacerEl.style.cssText = 'display:block;width:100%;flex-shrink:0;';
      document.body.insertAdjacentElement('afterbegin', eSpacerEl);
    }
    function eUpdateSpacer() {
      const hdr = document.getElementById('rainbet-header');
      const spc = document.getElementById('rcc-spacer');
      if (!hdr || !spc) return;
      const h = hdr.getBoundingClientRect().height || hdr.offsetHeight || 0;
      spc.style.height = (hdr.style.display === 'none' ? 0 : h) + 'px';
    }
    setTimeout(eUpdateSpacer, 50);
    setTimeout(eUpdateSpacer, 300);
    if (window.ResizeObserver) {
      const eRO = new ResizeObserver(eUpdateSpacer);
      const hdr = document.getElementById('rainbet-header');
      if (hdr) eRO.observe(hdr);
    }
  }

  function eUpdateStats() {
    const total = e3.length;
    const claimed = e3.filter(eA => eA.claimed).length;
    const rejected = e3.filter(eA => eA.rejectionReason).length;
    const hdrTotal = document.getElementById('rcc-hdr-total');
    if (hdrTotal) hdrTotal.textContent = total;
    const statTotal = document.getElementById('rcc-stat-total');
    if (statTotal) statTotal.textContent = total + ' total';
    const statClaimed = document.getElementById('rcc-stat-claimed');
    if (statClaimed) statClaimed.textContent = claimed + ' claimed';
    const statRejected = document.getElementById('rcc-stat-rejected');
    if (statRejected) statRejected.textContent = rejected + ' rejected';
  }

  function eK() {
    eUpdateStats();
    const es = document.getElementById('rainbet-codes-list');
    if (!es) return;
    if (e3.length === 0) {
      es.innerHTML = '\x0a        <div style=\x22display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:40px 20px;text-align:center;\x22>\x0a          <div style=\x22font-size:36px;margin-bottom:14px;opacity:0.6;\x22>🕐</div>\x0a          <div style=\x22font-weight:700;font-size:14px;color:#aab;margin-bottom:6px;letter-spacing:0.3px;\x22>No codes yet</div>\x0a          <div style=\x22font-size:11px;color:#556;max-width:260px;line-height:1.5;\x22>Codes from Telegram will appear here automatically when detected</div>\x0a        </div>';
      return;
    }
    const rows = e3.map(eO => {
      let ep = '', eu = '', reason = eO.rejectionReason || '-';
      if (eO.claimed) { ep = 'CLAIMED'; eu = 'claimed'; }
      else if (eO.rejectionReason) { ep = 'REJECTED'; eu = 'rejected'; }
      else { ep = 'PENDING'; eu = 'pending'; }
      let received = '-';
      if (eO.timestamp) {
        const rd = new Date(eO.timestamp);
        received = rd.toLocaleDateString([], {month:'short',day:'numeric'}) + ' ' + rd.toTimeString().slice(0,8) + '.' + String(rd.getMilliseconds()).padStart(3,'0');
      }
      const val = eO.value || eO.amount || '-';
      return '<tr class=\x22rcc-row ' + eu + '\x22>\x0a        <td class=\x22rcc-td rcc-code\x22>' + eO.code + '</td>\x0a        <td class=\x22rcc-td rcc-muted\x22>' + received + '</td>\x0a        <td class=\x22rcc-td\x22 style=\x22color:#ffffff;\x22>' + val + '</td>\x0a        <td class=\x22rcc-td\x22><span class=\x22rcc-badge ' + eu + '\x22>' + ep + '</span></td>\x0a        <td class=\x22rcc-td rcc-reason\x22>' + reason + '</td>\x0a      </tr>';
    }).join('');
    es.innerHTML = '\x0a      <table style=\x22width:100%; border-collapse:collapse;\x22>\x0a        <thead><tr class=\x22rcc-th-row\x22>\x0a          <th class=\x22rcc-th\x22>CODE</th>\x0a          <th class=\x22rcc-th\x22>RECEIVED</th>\x0a          <th class=\x22rcc-th\x22>VALUE</th>\x0a          <th class=\x22rcc-th\x22>STATUS</th>\x0a          <th class=\x22rcc-th\x22>REASON</th>\x0a        </tr></thead>\x0a        <tbody>' + rows + '</tbody>\x0a      </table>';
  }

  function eL() {
    const es = document.getElementById('rainbet-header');
    if (!es) {
      const ex = document.getElementById('rainbet-show-btn');
      if (ex) ex.remove();
      eW();
    }
  }

  function eR(es) {}

  function eH() {
    const es = document.getElementById('rainbet-panel');
    if (!es) return;
    if (es.style.display === 'none' || !es.style.display) {
      es.style.display = 'flex';
      eK();
      setTimeout(function() {
        document.addEventListener('click', eHClickOutside, true);
      }, 50);
    } else {
      es.style.display = 'none';
      document.removeEventListener('click', eHClickOutside, true);
    }
  }
  function eHClickOutside(ev) {
    const es = document.getElementById('rainbet-panel');
    const btn = document.getElementById('rainbet-panel-btn');
    if (!es) return;
    if (!es.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) {
      es.style.display = 'none';
      document.removeEventListener('click', eHClickOutside, true);
    }
  }

  function ef() {
    const es = document.getElementById('rainbet-manual-panel'),
      ex = document.getElementById('manual-code-input');
    es && (es.style.display === 'none' || !es.style.display ? (es.style.display = 'block', ex && (ex.value = '', setTimeout(() => ex.focus(), 100))) : es.style.display = 'none');
  }

  function eE() {
    const es = document.getElementById('rainbet-manual-panel');
    if (es) es.style.display = 'none';
  }

  function eM() {
    const es = document.getElementById('rainbet-header'),
      ex = document.getElementById('rainbet-show-btn'),
      ed = document.getElementById('rainbet-panel');
    if (es.style.display === 'none') {
      es.style.display = 'flex';
      ex.style.display = 'none';
      GM_setValue('headerVisible', true);
      setTimeout(() => {
        const spc = document.getElementById('rcc-spacer');
        if (spc) spc.style.height = (es.getBoundingClientRect().height || es.offsetHeight || 40) + 'px';
        eFixRainbetNav();
      }, 80);
    } else {
      es.style.display = 'none';
      ex.style.display = 'flex';
      ed.style.display = 'none';
      const spc = document.getElementById('rcc-spacer');
      if (spc) spc.style.height = '0';
      GM_setValue('headerVisible', false);
      Array.from(document.querySelectorAll('body *')).forEach(el => {
        if (el.id && (el.id.startsWith('rainbet') || el.id.startsWith('rcc'))) return;
        if (el.closest && (el.closest('#rainbet-header') || el.closest('#rcc-spacer') || el.closest('#rainbet-show-btn'))) return;
        const cs = window.getComputedStyle(el);
        if (cs.position !== 'fixed') return;
        const rect = el.getBoundingClientRect();
        if (rect.width < window.innerWidth * 0.25) return;
        el.style.removeProperty('top');
      });
    }
  }

  function el() {
    let es = '';
    setInterval(() => {
      const ex = GM_getValue('lastClaimResult', '');
      if (ex && ex !== es) {
        es = ex;
        try {
          const ed = JSON.parse(ex);
          const eS = e3.findIndex(eO => eO.code === ed.code);
          eS >= 0 && (e3[eS].claimed = ed.success, e3[eS].rejectionReason = ed.success ? null : ed.message, eb(), eK(), eL());
        } catch {}
      }
    }, 500);
  }

  function eDevTools() {
    // disabled
  }

  let ePollTimer = null;
  let ePollSince = 0;

  function eStartPolling() {
    if (ePollTimer) return;
    ePollSince = Date.now() - 5 * 60 * 1000;
    const wsEl = document.getElementById('rainbet-searching');
    if (wsEl) { wsEl.style.background = 'rgba(34,210,122,0.12)'; wsEl.style.borderColor = '#22d27a'; wsEl.style.color = '#22d27a'; const dot = wsEl.querySelector('span'); if (dot) { dot.style.background = '#22d27a'; dot.style.animation = 'pulse-dot 1.6s infinite'; } const t = wsEl.childNodes[wsEl.childNodes.length - 1]; if (t && t.nodeType === 3) t.nodeValue = 'Live'; }
    ePollTimer = setInterval(ePollOnce, 200);
    ePollOnce();
  }

  function eStopPolling() {
    if (ePollTimer) { clearInterval(ePollTimer); ePollTimer = null; }
  }

  let ePollInFlight = false;
  function ePollOnce() {
    if (!en || !ej) return;
    if (ePollInFlight) return;
    ePollInFlight = true;
    GM_xmlhttpRequest({
      method: 'GET',
      url: e + '/api/poll?since=' + ePollSince,
      headers: { 'Authorization': 'Bearer ' + ej, 'Content-Type': 'application/json' },
      onload: function(resp) {
        ePollInFlight = false;
        try {
          const data = JSON.parse(resp.responseText);
          if (resp.status === 401) {
            rccLog('Poll 401 — token expired, re-authenticating');
            en = false; ej = null; eStopPolling(); eHttpConnect(ee || e9); return;
          }
          if (resp.status !== 200) {
            rccErr('Poll error HTTP', resp.status);
            return;
          }
          if (data.serverTime) ePollSince = data.serverTime - 500;
          if (data.codes && data.codes.length > 0) {
            rccLog('Poll received', data.codes.length, 'code(s)');
            data.codes.forEach(cd => {
              if (!cd || !cd.code) return;
              if (e0 > 0 && cd.timestamp && cd.timestamp < e0) return;
              if (!e3.find(ex => ex.code === cd.code) && !e5[cd.code]) {
                e3.unshift(cd); eb(); eK(); eC('NEW CODE!', cd.code, 'code', 3000); er(cd.code);
              }
            });
          }
        } catch(e) { rccErr('Poll parse error:', e); }
      },
      onerror: function(err) { ePollInFlight = false; rccErr('Poll network error:', err); }
    });
  }

  function eHttpConnect(username) {
    if (en || !username) return;
    eR('🔗 Connecting via HTTP...');
    GM_xmlhttpRequest({
      method: 'POST',
      url: e + '/api/auth/connect',
      headers: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ username: username, referredBy: eRef || undefined }),
      onload: function(resp) {
        try {
          const ed = JSON.parse(resp.responseText);
          if (ed.success && ed.accessToken) {
            rccLog('HTTP connect success, user:', ed.username);
            ej = ed.accessToken; et = ed.refreshToken; en = true; e8 = Date.now(); eX = ed.expiryAt;
            GM_setValue('accessToken', ej); GM_setValue('refreshToken', et); GM_setValue('isAuthenticated', true);
            GM_setValue('connectionTimestamp', e8.toString()); GM_setValue('subscriptionExpiry', eX);
            if (ed.username && !ee) { ee = ed.username; GM_setValue('rainbetUsername', ee); }
            const eS = document.getElementById('rainbet-header');
            if (eS) eS.remove();
            const eO = document.getElementById('rainbet-show-btn');
            if (eO) eO.remove();
            eW(); eStartExpiryTimer();
            eC('Connected!', 'Claiming Codes Activated!', 'success', 5000);
            el(); eStartPolling();
          } else {
            rccErr('HTTP connect failed:', resp.status, ed.error || ed);
            eR('🔒 ' + (ed.error || 'No active subscription'));
            if (!eRefEligible()) eSignupModal();
          }
        } catch(e) { rccErr('HTTP connect parse error:', e); }
      },
      onerror: function(err) { rccErr('HTTP connect network error:', err); eR('❌ Connection failed - check your network'); }
    });
  }

  function es() {
    eI(), eY(), document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => setTimeout(eF, 500)) : setTimeout(eF, 500);
  } es();

  function eFixRainbetNav() {
    const hdr = document.getElementById('rainbet-header');
    if (!hdr || hdr.style.display === 'none') return;
    const h = hdr.getBoundingClientRect().height || hdr.offsetHeight;
    if (!h) return;
    Array.from(document.querySelectorAll('body *')).forEach(el => {
      if (el.id && (el.id.startsWith('rainbet') || el.id.startsWith('rcc'))) return;
      if (el.closest && (el.closest('#rainbet-header') || el.closest('#rcc-spacer') || el.closest('#rainbet-show-btn'))) return;
      const cs = window.getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.top !== '0px') return;
      const rect = el.getBoundingClientRect();
      if (rect.width < window.innerWidth * 0.25) return;
      el.style.setProperty('top', h + 'px', 'important');
    });
  }

  function eStartLeaderSession() {
    if (!eWs) eWsConnect();
    eSubscriptionCheck();
    if (en && (e9 || ee)) {
      eStartExpiryTimer();
      el();
    } else {
      eR('🔄 Detecting Rainbet account...');
      if (ee && !e7) { e7 = true; eo(e9 || null, ee); }
    }
  }

  function eF() {
    eW(), ea(), setInterval(ea, eJ.ID_CHECK_INTERVAL);
    setInterval(function() { eFetchLeaderboard(); }, 900000);
    setTimeout(eFixRainbetNav, 800);
    setTimeout(eFixRainbetNav, 2500);
    eDevTools();
    setInterval(eLeaderHeartbeat, 5000);
    setInterval(eEnsureConnection, 60000);
    if (!eIsLeader()) {
      eR('📡 Connected in another tab');
      eShowNonLeaderBanner();
      setInterval(() => {
        if (eIsLeader()) {
          eRemoveNonLeaderBanner();
          eStartLeaderSession();
          if (en) el();
        }
      }, 8000);
      return;
    }
    eWsConnect();
    eSubscriptionCheck();
    setInterval(eSubscriptionCheck, 15 * 60 * 1000);
    if (en && (e9 || ee)) {
      eStartExpiryTimer();
      el();
    } else {
      eR('🔄 Detecting Rainbet account...');
      if (ee && !e7) { e7 = true; eo(e9 || null, ee); }
    }
  }
}());
