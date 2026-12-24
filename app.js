// 정미록 (2027 정미년 AI 신년운세·사주 리포트) v2 고전환 프론트엔드 스크립트
window.SAJU_CONFIG = {
  API_BASE: "https://koreapass-payment-confirm.volcano-nukki-txvxjeuy.workers.dev/saju",
  TOSS_CLIENT_KEY: "live_gck_c19ztgMZdrb6SNrfrMcmP3xQ7OdUOc2szP",
  PRODUCTS: {
    lite: {
      code: "lite",
      price: 2900,
      name: "2027 정미년 핵심 요약 리포트",
    },
    basic: {
      code: "basic",
      price: 9900,
      name: "2027 정미년 AI 신년운세 심층 리포트",
    },
    premium: {
      code: "premium",
      price: 14900,
      name: "2027 신년운세 + 1:1 궁합·커리어 합본 리포트",
    },
    upgrade_basic: {
      code: "upgrade_basic",
      price: 7000,
      name: "2027 정미년 심층 풀 리포트 업그레이드 (차액 결제)",
    },
  },
};

const EL_COLOR_MAP = {
  목: "#34d399",
  화: "#fb7185",
  토: "#fbbf24",
  금: "#cbd5e1",
  수: "#60a5fa",
};

// 공용 초간단 쉬운 번역 엔진
window.SAJU_EASY = (function () {
  const TRAIT = {
    목: "새로운 일을 시작하고 앞장서는 힘",
    화: "표현하고 분위기를 띄우는 힘",
    토: "차분하게 중심 잡고 정리하는 힘",
    금: "딱 끊어 정리하고 기준 세우는 힘",
    수: "흐름을 읽고 아이디어를 내는 힘",
  };
  const HABIT = {
    목: "미뤄둔 일 1개만 오늘 10분 시작하기",
    화: "마음에 둔 사람에게 먼저 안부 보내기",
    토: "일요일 밤 다음 주 일정 3개만 적어두기",
    금: "안 쓰는 구독·지출 2개만 이번 주 끊기",
    수: "큰 결정 전 하루 쉬고 다음 날 다시 보기",
  };

  function bindToggle(btnId, boxId, text) {
    const btn = document.getElementById(btnId);
    const box = document.getElementById(boxId);
    if (!btn || !box) return;
    box.textContent = text;
    box.style.display = "none";
    btn.textContent = "💡 더 쉽게 설명하기";
    btn.onclick = () => {
      const open = box.style.display !== "none";
      box.style.display = open ? "none" : "block";
      btn.textContent = open ? "💡 더 쉽게 설명하기" : "쉬운 설명 접기 ▴";
    };
  }

  function buildEasyTexts(saju, report) {
    const name = saju?.inputSummary?.name || "나";
    const dom = saju?.elements?.dominant || "토";
    const lack = saju?.elements?.lacking || "토";
    const domTrait = TRAIT[dom] || TRAIT.토;
    const lackTrait = TRAIT[lack] || TRAIT.토;
    const lackHabit = HABIT[lack] || HABIT.토;
    const km = saju?.year2027?.keyMonths || {};
    const peaks = Array.isArray(km.peakMonths) ? km.peakMonths.map((x) => `${x.month}월`) : [];
    const cauts = Array.isArray(km.cautionMonths) ? km.cautionMonths.map((x) => `${x.month}월`) : [];
    const peakStr = peaks.length ? peaks.join("·") : "하반기";
    const cautStr = cauts.length ? cauts.join("·") : "변수 달";
    const cautMonth = km.cautionMonths?.[0]?.month || "상반기 주의";
    const q = report?.customAnswer?.question || "2027년 고민";

    return {
      free: `💡 쉽게 말하면: ${name}님은 '${domTrait}'이 장점이고, '${lackTrait}'만 챙기면 2027년이 훨씬 풀려요. 오늘 당장 '${lackHabit}'부터 가볍게 시작해 보세요.`,
      summary: `💡 쉽게 말하면: ${name}님은 평소 '${domTrait}'이 강하고 '${lackTrait}'만 보태면 훨씬 편해져요. 2027년엔 ${peakStr}에 적극적으로 움직이고, ${cautStr}에 큰돈 쓰기·화내기만 피하면 성공이에요.`,
      qa: `💡 쉽게 말하면: 고민하신 "${q}"은(는) ${cautMonth}월엔 잠시 멈추고 ${peakStr}에 맞춰 실행하는 게 가장 유리해요. 오늘 당장 '${lackHabit}'부터 10분만 해보세요.`,
      months: `💡 쉽게 말하면: ${peakStr} = 제안·이직·계약·새 일 시작하기 좋은 달 / ${cautStr} = 큰돈 결제·투자·감정 싸움을 꼭 피해야 할 달이에요. 맨 위 '📅 폰 달력 저장'을 눌러두면 안 까먹어요.`,
      core: `💡 쉽게 말하면: 타고난 성향 중 '${domTrait}'이 가장 크고 '${lackTrait}'이 적어요. 부족한 걸 채우는 '${lackHabit}'을 일주일에 두 번만 해도 한 해가 훨씬 안정됩니다.`,
    };
  }

  function bindReportEasyToggles(doc) {
    if (!doc || !doc.saju) return;
    const t = buildEasyTexts(doc.saju, doc.report || {});
    bindToggle("btn-easy-summary", "easy-box-summary", t.summary);
    bindToggle("btn-easy-qa", "easy-box-qa", t.qa);
    bindToggle("btn-easy-months", "easy-box-months", t.months);
    bindToggle("btn-easy-core", "easy-box-core", t.core);
  }

  return { bindToggle, buildEasyTexts, bindReportEasyToggles };
})();

function sajuHit(ev, extra = {}) {
  try {
    const src =
      new URLSearchParams(location.search).get("src") ||
      localStorage.getItem("saju27_src") ||
      "direct";
    fetch(`${window.SAJU_CONFIG.API_BASE}/hit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ev, src, ...extra }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

function renderPillarsHtml(pillars) {
  if (!pillars) return "";
  const list = [
    pillars.hour || {
      role: "시주",
      hanja: "時미상",
      ko: "시간 미상",
      stemEl: "-",
      branchEl: "삼주 분석",
    },
    pillars.day,
    pillars.month,
    pillars.year,
  ];
  return `<div class="pillars-grid">
    ${list
      .map(
        (p) => `
      <div class="pillar-box">
        <div class="pillar-role">${p.role}</div>
        <div class="pillar-hanja">${p.hanja}</div>
        <div class="pillar-ko">${p.ko}</div>
        <div class="pillar-el">${p.stemEl === "-" ? p.branchEl : `${p.stemEl} · ${p.branchEl}`}</div>
      </div>`
      )
      .join("")}
  </div>`;
}

function renderElementBarsHtml(elements) {
  if (!elements || !elements.ratios) return "";
  const order = ["목", "화", "토", "금", "수"];
  return `<div class="el-bars">
    ${order
      .map((el) => {
        const pct = elements.ratios[el] ?? 0;
        const color = EL_COLOR_MAP[el] || "#d9b46a";
        return `<div class="el-row">
          <span>${el} (${elements.counts?.[el] ?? 0})</span>
          <div class="el-track"><div class="el-fill" style="width:${pct}%;background:${color};"></div></div>
          <span style="text-align:right;color:var(--muted);">${pct}%</span>
        </div>`;
      })
      .join("")}
  </div>`;
}

// Canvas 1080x1350 SNS 캐릭터 사주 카드 PNG 다운로드
function downloadSajuShareCard({ name, dayMasterLabel, characterTitle, characterCode, keyword, oneLiner, pillars, ratios }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#171426");
  grad.addColorStop(0.55, "#0d1018");
  grad.addColorStop(1, "#221622");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.strokeStyle = "rgba(217, 180, 106, 0.58)";
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 996, 1266);

  ctx.fillStyle = "#d9b46a";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("2027 정미년(丁未年) · 정미록 사주 캐릭터 카드", 92, 114);

  ctx.fillStyle = "#f3efe6";
  ctx.font = "bold 44px serif";
  ctx.fillText(`${name || "나"}님의 캐릭터: ${characterTitle || dayMasterLabel || ""}`, 92, 184);

  ctx.fillStyle = "#4ecdc4";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(`${characterCode || ""} · ${dayMasterLabel || ""} · ${keyword || ""}`, 92, 240);

  const cols = [
    pillars?.hour || { role: "시주", hanja: "時미상", ko: "삼주" },
    pillars?.day || { role: "일주", hanja: "--", ko: "" },
    pillars?.month || { role: "월주", hanja: "--", ko: "" },
    pillars?.year || { role: "년주", hanja: "--", ko: "" },
  ];
  cols.forEach((p, idx) => {
    const x = 92 + idx * 228;
    const y = 294;
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fillRect(x, y, 206, 206);
    ctx.strokeStyle = "rgba(217, 180, 106, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 206, 206);

    ctx.fillStyle = "#b5afa2";
    ctx.font = "23px sans-serif";
    ctx.fillText(p.role, x + 78, y + 44);

    ctx.fillStyle = "#f2d594";
    ctx.font = "bold 54px serif";
    ctx.fillText(p.hanja, x + 42, y + 122);

    ctx.fillStyle = "#f3efe6";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(p.ko, x + 72, y + 172);
  });

  ctx.fillStyle = "#d9b46a";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("원국 오행 분포", 92, 574);
  ["목", "화", "토", "금", "수"].forEach((el, idx) => {
    const y = 612 + idx * 54;
    const pct = ratios?.[el] ?? 0;
    ctx.fillStyle = "#f3efe6";
    ctx.font = "26px sans-serif";
    ctx.fillText(`${el}`, 92, y + 24);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(156, y + 4, 704, 24);
    ctx.fillStyle = EL_COLOR_MAP[el] || "#d9b46a";
    ctx.fillRect(156, y + 4, Math.max(8, (704 * pct) / 100), 24);
    ctx.fillStyle = "#b5afa2";
    ctx.fillText(`${pct}%`, 884, y + 24);
  });

  ctx.fillStyle = "rgba(217, 180, 106, 0.12)";
  ctx.fillRect(92, 912, 896, 224);
  ctx.fillStyle = "#f2d594";
  ctx.font = "bold 31px serif";
  const text = String(oneLiner || "");
  const lines = [];
  let cur = "";
  for (const ch of text) {
    cur += ch;
    if (cur.length >= 25) {
      lines.push(cur);
      cur = "";
    }
  }
  if (cur) lines.push(cur);
  lines.slice(0, 4).forEach((ln, i) => {
    ctx.fillText(ln, 124, 978 + i * 48);
  });

  ctx.fillStyle = "#b5afa2";
  ctx.font = "22px sans-serif";
  ctx.fillText("정미록 2027 · 내 사주 캐릭터 3초 무료 확인 (참고용 콘텐츠)", 92, 1222);
  ctx.fillText("https://gn9418148-lgtm.github.io/saju-2027/", 92, 1258);

  const link = document.createElement("a");
  link.download = `saju2027_character_${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  sajuHit("share_card");
}

// RFC 5545 표준 2027 기회월·주의월·분기 전략 스마트폰 캘린더(.ics) 생성·다운로드
function downloadSajuCalendarIcs(doc) {
  const saju = doc?.saju || {};
  const rep = doc?.report || {};
  const name = saju.inputSummary?.name || "나";
  const km = rep.keyMonthsHighlight || saju.year2027?.keyMonths || {};
  const peaks = Array.isArray(km.peakMonths) ? km.peakMonths : [];
  const cautions = Array.isArray(km.cautionMonths) ? km.cautionMonths : [];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const esc = (s) =>
    String(s || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");

  const pad2 = (n) => String(n).padStart(2, "0");
  const nextDayStr = (m) => `2027${pad2(m)}02`;
  const events = [];

  peaks.forEach((p, idx) => {
    events.push({
      uid: `peak-${p.month}-${doc.reportId || idx}@jeongmirok`,
      dtstart: `2027${pad2(p.month)}01`,
      dtend: nextDayStr(p.month),
      summary: `[정미록] 2027 기회월 TOP ${idx + 1} (${p.month}월 · ${p.score}점)`,
      desc: `${name}님의 2027 정미년 핵심 기회월입니다. ${km.peakSummary || ""}`,
    });
  });

  cautions.forEach((c, idx) => {
    events.push({
      uid: `caution-${c.month}-${doc.reportId || idx}@jeongmirok`,
      dtstart: `2027${pad2(c.month)}01`,
      dtend: nextDayStr(c.month),
      summary: `[정미록] 2027 주의월 체크 (${c.month}월 · ${c.score}점)`,
      desc: `${name}님의 2027 정미년 변수 관리월입니다. 큰 지출·계약은 재확인하세요. ${km.cautionSummary || ""}`,
    });
  });

  if (Array.isArray(rep.yearTheme2027?.quarters)) {
    const qStartMonths = [1, 4, 7, 10];
    rep.yearTheme2027.quarters.forEach((q, idx) => {
      const m = qStartMonths[idx] || 1;
      events.push({
        uid: `quarter-${idx + 1}-${doc.reportId || "q"}@jeongmirok`,
        dtstart: `2027${pad2(m)}01`,
        dtend: nextDayStr(m),
        summary: `[정미록] ${q.q} 전략: ${q.focus}`,
        desc: q.note || "",
      });
    });
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jeongmirok 2027//Saju Calendar//KO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const ev of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ev.dtstart}`,
      `DTEND;VALUE=DATE:${ev.dtend}`,
      `SUMMARY:${esc(ev.summary)}`,
      `DESCRIPTION:${esc(ev.desc)}`,
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");

  const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "jeongmirok_2027_calendar.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// --- 메인 페이지 전용 로직 ---
document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("free-saju-form")) return;

  const params = new URLSearchParams(location.search);
  const srcParam = params.get("src");
  if (srcParam) {
    try {
      localStorage.setItem("saju27_src", srcParam.replace(/[^a-z0-9_-]/gi, "").slice(0, 20));
    } catch {}
  }
  sajuHit("visit");

  // 공유 초대 배너 (?share=ID 또는 ?from=이름&ch=캐릭터)
  const shareId = params.get("share");
  const fromName = params.get("from");
  const fromChar = params.get("ch");
  if (shareId) {
    fetch(`${window.SAJU_CONFIG.API_BASE}/share?id=${encodeURIComponent(shareId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.share) {
          const box = document.getElementById("share-banner");
          const title = document.getElementById("share-banner-title");
          const desc = document.getElementById("share-banner-desc");
          if (box && title && desc) {
            title.textContent = `${d.share.name}님의 2027 사주 캐릭터: [${d.share.characterTitle || d.share.dayMasterLabel}]`;
            desc.textContent = `키워드 «${d.share.keyword}» — 아래에서 내 2027 사주 캐릭터와 기회월도 3초 만에 확인해 보세요.`;
            box.style.display = "block";
          }
        }
      })
      .catch(() => {});
  } else if (fromName || fromChar) {
    const box = document.getElementById("share-banner");
    const title = document.getElementById("share-banner-title");
    const desc = document.getElementById("share-banner-desc");
    if (box && title && desc) {
      title.textContent = `${fromName || "친구"}님이 2027 사주 캐릭터 [${fromChar || "정미년"}] 결과를 보냈어요`;
      desc.textContent = "내 생년월일을 넣고 2027 사주 캐릭터와 궁합 힌트를 3초 만에 확인해 보세요!";
      box.style.display = "block";
    }
  }

  let selectedConcern = "overall";
  let selectedPlan = "basic";
  let lastFreeData = null;
  let isCheckoutInView = false;

  // 고민 테마 칩
  const concernChips = document.querySelectorAll(".concern-chip");
  concernChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedConcern = chip.dataset.concern || "overall";
      concernChips.forEach((c) => c.classList.toggle("active", c === chip));
      sajuHit("concern_pick");
      if (selectedConcern === "love") {
        selectPlan("premium", false);
      }
    });
  });

  // 생년월일 1.5초 초고속 듀얼 입력 (8자리 숫자 직접 입력 + 연/월/일 빠른 선택 양방향 동기화)
  function daysInMonth(year, month) {
    if (!year || !month) return 31;
    return new Date(year, month, 0).getDate();
  }

  function formatBirthDigits(digits) {
    if (digits.length > 6) return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
    if (digits.length > 4) return `${digits.slice(0, 4)}-${digits.slice(4, 6)}`;
    return digits;
  }

  function setupFastBirthInput({ hiddenId, textId, yearId, monthId, dayId, hintId, defaultHint, required }) {
    const hiddenEl = document.getElementById(hiddenId);
    const textEl = document.getElementById(textId);
    const yearEl = document.getElementById(yearId);
    const monthEl = document.getElementById(monthId);
    const dayEl = document.getElementById(dayId);
    const hintEl = document.getElementById(hintId);
    if (!hiddenEl || !textEl || !yearEl || !monthEl || !dayEl || !hintEl) {
      return {
        setDate: () => {},
        isPartial: () => false,
        focus: () => {},
      };
    }

    function setHint(msg, mode) {
      hintEl.textContent = msg;
      hintEl.classList.remove("ok", "err");
      if (mode) hintEl.classList.add(mode);
    }

    function fillDayOptions(selectedDay) {
      const y = Number(yearEl.value) || 2000;
      const m = Number(monthEl.value) || 1;
      const maxD = daysInMonth(y, m);
      dayEl.innerHTML = "";
      const ph = document.createElement("option");
      ph.value = "";
      ph.textContent = "일";
      dayEl.appendChild(ph);
      for (let d = 1; d <= maxD; d++) {
        const opt = document.createElement("option");
        opt.value = String(d).padStart(2, "0");
        opt.textContent = `${d}일`;
        dayEl.appendChild(opt);
      }
      if (selectedDay) {
        const clamped = Math.min(Number(selectedDay), maxD);
        dayEl.value = String(clamped).padStart(2, "0");
      }
    }

    // 연도 역순 옵션 (2026-1920)
    yearEl.innerHTML = "";
    const yPh = document.createElement("option");
    yPh.value = "";
    yPh.textContent = "연도";
    yearEl.appendChild(yPh);
    for (let y = 2026; y >= 1920; y--) {
      const opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = `${y}년`;
      yearEl.appendChild(opt);
    }

    // 월 옵션 (1-12월)
    monthEl.innerHTML = "";
    const mPh = document.createElement("option");
    mPh.value = "";
    mPh.textContent = "월";
    monthEl.appendChild(mPh);
    for (let m = 1; m <= 12; m++) {
      const opt = document.createElement("option");
      opt.value = String(m).padStart(2, "0");
      opt.textContent = `${m}월`;
      monthEl.appendChild(opt);
    }

    fillDayOptions("");
    setHint(defaultHint, "");

    function isValidDateParts(y, m, d) {
      if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
      if (y < 1920 || y > 2027) return false;
      if (m < 1 || m > 12) return false;
      const maxD = daysInMonth(y, m);
      return d >= 1 && d <= maxD;
    }

    function applyValidIso(y, m, d) {
      const mm = String(m).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      const iso = `${y}-${mm}-${dd}`;
      hiddenEl.value = iso;
      textEl.value = iso;
      yearEl.value = y >= 1920 && y <= 2026 ? String(y) : "";
      monthEl.value = mm;
      fillDayOptions(dd);
      setHint(`✅ ${y}년 ${m}월 ${d}일 (양력)`, "ok");
    }

    function syncFromText() {
      const digits = (textEl.value || "").replace(/\D/g, "").slice(0, 8);
      textEl.value = formatBirthDigits(digits);
      if (digits.length === 8) {
        const y = Number(digits.slice(0, 4));
        const m = Number(digits.slice(4, 6));
        const d = Number(digits.slice(6, 8));
        if (isValidDateParts(y, m, d)) {
          applyValidIso(y, m, d);
        } else {
          hiddenEl.value = "";
          setHint("올바른 양력 날짜를 입력해 주세요 (예: 19900515)", "err");
        }
      } else {
        hiddenEl.value = "";
        setHint(defaultHint, "");
      }
    }

    function syncFromSelects() {
      const prevDay = dayEl.value;
      fillDayOptions(prevDay);
      const yStr = yearEl.value;
      const mStr = monthEl.value;
      const dStr = dayEl.value;
      if (yStr && mStr && dStr) {
        const y = Number(yStr);
        const m = Number(mStr);
        const d = Number(dStr);
        if (isValidDateParts(y, m, d)) {
          applyValidIso(y, m, d);
          return;
        }
      }
      hiddenEl.value = "";
      if (!textEl.value || textEl.value.replace(/\D/g, "").length === 8) {
        textEl.value = "";
      }
      setHint(defaultHint, "");
    }

    textEl.addEventListener("input", syncFromText);
    yearEl.addEventListener("change", syncFromSelects);
    monthEl.addEventListener("change", syncFromSelects);
    dayEl.addEventListener("change", syncFromSelects);

    return {
      setDate(isoStr) {
        const m = String(isoStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) {
          hiddenEl.value = "";
          textEl.value = "";
          yearEl.value = "";
          monthEl.value = "";
          fillDayOptions("");
          setHint(defaultHint, "");
          return;
        }
        const y = Number(m[1]);
        const mo = Number(m[2]);
        const d = Number(m[3]);
        if (isValidDateParts(y, mo, d)) {
          applyValidIso(y, mo, d);
        }
      },
      isPartial() {
        const rawDigits = (textEl.value || "").replace(/\D/g, "");
        return rawDigits.length > 0 && !hiddenEl.value;
      },
      focus() {
        textEl.focus();
      },
    };
  }

  const mainBirthCtrl = setupFastBirthInput({
    hiddenId: "birth-date",
    textId: "birth-date-text",
    yearId: "birth-year",
    monthId: "birth-month",
    dayId: "birth-day",
    hintId: "birth-date-hint",
    defaultHint: "예: 19900515 숫자 8자리 또는 아래 선택",
    required: true,
  });

  const partnerBirthCtrl = setupFastBirthInput({
    hiddenId: "partner-birth-date",
    textId: "partner-birth-date-text",
    yearId: "partner-birth-year",
    monthId: "partner-birth-month",
    dayId: "partner-birth-day",
    hintId: "partner-birth-date-hint",
    defaultHint: "비워두면 내 원국 기준 최적 파트너 성향을 분석합니다.",
    required: false,
  });

  // 무료 폼 기본값 복원
  try {
    const saved = JSON.parse(localStorage.getItem("saju27_birth_draft") || "null");
    if (saved) {
      if (saved.name) document.getElementById("birth-name").value = saved.name;
      if (saved.birthDate) mainBirthCtrl.setDate(saved.birthDate);
      if (saved.birthTime) document.getElementById("birth-time").value = saved.birthTime;
      if (saved.gender) document.getElementById("birth-gender").value = saved.gender;
      if (saved.customQuestion && document.getElementById("custom-question")) {
        document.getElementById("custom-question").value = saved.customQuestion;
      }
      if (saved.concern) {
        selectedConcern = saved.concern;
        concernChips.forEach((c) => c.classList.toggle("active", c.dataset.concern === selectedConcern));
      }
    }
  } catch {}

  document.querySelectorAll(".q-sample-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const inp = document.getElementById("custom-question");
      if (inp) {
        inp.value = chip.textContent.trim();
        inp.focus();
      }
    });
  });

  function getBirthForm() {
    const name = (document.getElementById("birth-name").value || "").trim() || "의뢰인";
    const birthDate = document.getElementById("birth-date").value || "";
    const birthTime = document.getElementById("birth-time").value || "unknown";
    const gender = document.getElementById("birth-gender").value || "unspecified";
    const customQuestion = (document.getElementById("custom-question")?.value || "").trim().slice(0, 80);
    return { name, birthDate, birthTime, gender, concern: selectedConcern, customQuestion };
  }

  function saveBirthForm(data) {
    try {
      localStorage.setItem("saju27_birth_draft", JSON.stringify(data));
    } catch {}
  }

  // 3단계 도파민 로딩 애니메이션
  const loadingBox = document.getElementById("loading-steps");
  const freeResultEl = document.getElementById("free-result");
  const freeForm = document.getElementById("free-saju-form");
  const freeBtn = document.getElementById("btn-free-submit");

  async function runDopamineLoading(fetchPromise) {
    const s1 = document.getElementById("lstep-1");
    const s2 = document.getElementById("lstep-2");
    const s3 = document.getElementById("lstep-3");
    [s1, s2, s3].forEach((el) => {
      el.classList.remove("active", "done");
    });
    loadingBox.style.display = "block";
    freeResultEl.style.display = "none";

    s1.classList.add("active");
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));

    const timerSeq = (async () => {
      await delay(550);
      s1.classList.remove("active");
      s1.classList.add("done");
      s2.classList.add("active");
      await delay(650);
      s2.classList.remove("active");
      s2.classList.add("done");
      s3.classList.add("active");
      await delay(450);
      s3.classList.remove("active");
      s3.classList.add("done");
    })();

    const [resData] = await Promise.all([fetchPromise, timerSeq]);
    loadingBox.style.display = "none";
    return resData;
  }

  freeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = getBirthForm();
    if (!form.birthDate) {
      alert("생년월일을 8자리 숫자로 입력하거나 연·월·일을 선택해 주세요. (예: 19900515)");
      mainBirthCtrl.focus();
      return;
    }
    saveBirthForm(form);
    freeBtn.disabled = true;
    freeBtn.textContent = "정밀 만세력 분석 중...";
    sajuHit("free_run");

    try {
      const fetchPromise = fetch(`${window.SAJU_CONFIG.API_BASE}/free`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(async (res) => {
        const data = await res.json();
        return { ok: res.ok && data.ok, data };
      });

      const result = await runDopamineLoading(fetchPromise);
      if (!result.ok) {
        alert(result.data?.message || "운세를 불러오는 중 오류가 발생했습니다.");
        return;
      }
      lastFreeData = result.data;
      renderFreeResult(result.data);
    } catch {
      loadingBox.style.display = "none";
      alert("네트워크 상태를 확인한 뒤 다시 시도해 주세요.");
    } finally {
      freeBtn.disabled = false;
      freeBtn.textContent = "무료로 내 2027 운세 보기";
    }
  });

  function renderFreeResult(data) {
    const { saju, reading } = data;
    const ch = saju.character || {};
    const sealBox = document.getElementById("char-seal-box");
    if (sealBox && ch.badgeColor) sealBox.style.borderColor = ch.badgeColor;
    document.getElementById("char-seal-hanja").textContent = saju.dayMaster.hanja;
    document.getElementById("char-seal-code").textContent = ch.code || saju.dayMaster.ko;

    document.getElementById("free-keyword").textContent = `${reading.concernLabel || ""} · ${reading.keyword}`;
    document.getElementById("free-oneliner").textContent = reading.oneLiner;
    document.getElementById("free-concern-hook").textContent = reading.concernHook || "";

    const roastEl = document.getElementById("free-roast-list");
    roastEl.innerHTML = (reading.roastPoints || ch.roastPoints || [])
      .map((line) => `<li>${line}</li>`)
      .join("");

    document.getElementById("free-pillars").innerHTML = renderPillarsHtml(saju.pillars);
    document.getElementById("free-elements").innerHTML = renderElementBarsHtml(saju.elements);
    document.getElementById("free-summary").textContent = reading.summary;
    document.getElementById("free-lucky").textContent = `균형 팁: ${reading.luckyHint}`;
    if (window.SAJU_EASY) {
      const easyTxt = window.SAJU_EASY.buildEasyTexts(saju, reading).free;
      window.SAJU_EASY.bindToggle("btn-free-easy", "free-easy-box", easyTxt);
    }

    // 블러 페이월 4카드 렌더링
    const blurGrid = document.getElementById("blur-cards-grid");
    const locked = reading.lockedPreview || [];
    blurGrid.innerHTML = locked
      .map(
        (item) => `
      <button type="button" class="blur-card" data-plan-rec="${item.recommendedPlan || "basic"}">
        <div class="blur-badge">${item.badge}</div>
        <div class="blur-title">🔒 ${item.title}</div>
        <p class="blur-lead">${item.visibleLead}</p>
        <div class="blur-wrap">
          <div class="blur-secret">${item.blurredText}</div>
          <div class="blur-lock-pill"><span>눌러서 잠금 해제하기</span></div>
        </div>
      </button>`
      )
      .join("");

    blurGrid.querySelectorAll(".blur-card").forEach((card) => {
      card.addEventListener("click", () => {
        sajuHit("blur_tap");
        const rec = card.dataset.planRec || "basic";
        selectPlan(rec, true, true);
      });
    });

    freeResultEl.style.display = "block";
    updateStickyCta();
    freeResultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Sticky CTA 제어
  const stickyEl = document.getElementById("sticky-cta");
  const checkoutEl = document.getElementById("checkout-section");
  function updateStickyCta() {
    if (!stickyEl) return;
    const show = Boolean(lastFreeData) && !isCheckoutInView;
    stickyEl.classList.toggle("visible", show);
    if (lastFreeData) {
      const name = lastFreeData.saju?.inputSummary?.name || "나";
      document.getElementById("sticky-cta-title").textContent = `🔓 ${name}님의 2027 기회월·주의월 잠금 해제`;
    }
  }
  if ("IntersectionObserver" in window && checkoutEl) {
    const obs = new IntersectionObserver(
      (entries) => {
        isCheckoutInView = entries.some((e) => e.isIntersecting);
        updateStickyCta();
      },
      { threshold: 0.1 }
    );
    obs.observe(checkoutEl);
  }
  document.getElementById("btn-sticky-go")?.addEventListener("click", () => {
    checkoutEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // 카드 PNG 다운로드 / 바이럴 문구 복사
  document.getElementById("btn-download-card").addEventListener("click", () => {
    if (!lastFreeData) return;
    downloadSajuShareCard({
      name: lastFreeData.saju.inputSummary.name,
      dayMasterLabel: lastFreeData.saju.dayMaster.label,
      characterTitle: lastFreeData.saju.character?.title || "",
      characterCode: lastFreeData.saju.character?.code || "",
      keyword: lastFreeData.reading.keyword,
      oneLiner: lastFreeData.reading.oneLiner,
      pillars: lastFreeData.saju.pillars,
      ratios: lastFreeData.saju.elements.ratios,
    });
  });

  document.getElementById("btn-copy-share").addEventListener("click", async () => {
    const name = lastFreeData?.saju?.inputSummary?.name || "나";
    const title = lastFreeData?.saju?.character?.title || "2027 정미년";
    const code = lastFreeData?.saju?.character?.code || "정미";
    const shareUrl = `${location.origin}${location.pathname}?from=${encodeURIComponent(name)}&ch=${encodeURIComponent(code)}&src=share_free`;
    const copyMsg = `내 2027 정미년 사주 캐릭터는 [${title} · ${code}]이래 👀 너는 뭐 나오는지 3초 만에 봐봐 👉 ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(copyMsg);
      alert("캐릭터 공유 문구와 링크가 복사되었습니다. 카톡·스레드·인스타에 바로 붙여넣어 보세요!");
      sajuHit("share_copy");
    } catch {
      prompt("아래 문구를 복사해 공유해 주세요:", copyMsg);
    }
  });

  // 샘플 모달 (3탭)
  const modal = document.getElementById("sample-modal");
  const sampleBody = document.getElementById("sample-modal-body");
  const SAMPLE_CONTENT = {
    lite: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 경금 원석 · 2027 핵심 요약 리포트 (2,900원)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>내 캐릭터 심층 진단:</b> 애매한 걸 못 참는 칼 같은 결단 원석 (금 38% · 화 25% · 목 0%)</p>
      <p style="font-size:13.5px;"><b>1. 2027 기회월 2개 & 주의월 2개:</b> 기회월 <b>8월(89점)·12월(88점)</b>에 승부수를 띄우고, 주의월 <b>1월(75점)·4월(77점)</b>에는 큰 지출과 감정적 결정을 늦추는 전략.</p>
      <p style="font-size:13.5px;"><b>2. 귀인 유형 vs 주의 인물:</b> 목(木) 기운의 차분한 기록형 파트너가 핵심 조력자, 속도만 앞세우는 사람은 서면 확인 필수.</p>
    `,
    basic: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 경금 원석 · 2027 심층 신년운세 풀 리포트 (9,900원)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>2,900원 핵심 요약 전체 포함 + 12개월 전체 흐름·4대 영역·PDF 저장</b></p>
      <p style="font-size:13.5px;"><b>1. 12개월 점수 그래프 & 월별 실천 팁:</b> 1월(75점 기초점검)부터 8월(89점 전환신호)·12월(88점 매듭)까지 전 구간 제공.</p>
      <p style="font-size:13.5px;"><b>2. 분기별(1-4분기) + 재물·직장·관계·컨디션 4대 영역:</b> 결제 즉시 전용 페이지에서 확인하고 PDF로 저장합니다.</p>
    `,
    premium: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 1:1 궁합 + 커리어 합본 리포트 (14,900원)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>9,900원 풀 리포트 전체 포함 + 추가 2대 심층 섹션</b></p>
      <p style="font-size:13.5px;"><b>3. 상대방과의 1:1 사주 궁합 분석:</b> 본인 원국과 상대방 원국의 오행 보완도·호흡 점수(예: 91점), 갈등을 줄이는 대화 타이밍, 2027 추천 공동 시기를 제공합니다.</p>
      <p style="font-size:13.5px;"><b>4. 2027 커리어·수익 포지셔닝 플랜:</b> 상반기 포트폴리오 정리 전략, 하반기 조건 협상 포인트, 잘 맞는 협업 파트너 유형까지 구체적으로 정리합니다.</p>
    `,
  };

  function openSampleModal(tab = "basic") {
    sampleBody.innerHTML = SAMPLE_CONTENT[tab] || SAMPLE_CONTENT.basic;
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    modal.classList.add("open");
    sajuHit("sample_open");
  }

  document.getElementById("btn-open-sample").addEventListener("click", () => openSampleModal("basic"));
  document.getElementById("btn-open-sample-2")?.addEventListener("click", () => openSampleModal(selectedPlan));
  document.getElementById("btn-close-sample").addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.addEventListener("click", () => openSampleModal(b.dataset.tab));
  });

  // 토스 라이브 결제위젯 초기화
  const customerKey =
    localStorage.getItem("saju27_cust_key") ||
    `SJ_CUST_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
  try {
    localStorage.setItem("saju27_cust_key", customerKey);
  } catch {}

  let paymentWidget = null;
  let paymentMethodWidget = null;
  try {
    if (typeof PaymentWidget !== "undefined") {
      paymentWidget = PaymentWidget(window.SAJU_CONFIG.TOSS_CLIENT_KEY, customerKey);
      paymentMethodWidget = paymentWidget.renderPaymentMethods(
        "#payment-method",
        { value: window.SAJU_CONFIG.PRODUCTS.basic.price },
        { variantKey: "DEFAULT" }
      );
      paymentWidget.renderAgreement("#agreement");
    }
  } catch (e) {
    console.log("PaymentWidget init error", e);
  }

  // 3단 상품 전환 (2,900원 <-> 9,900원 <-> 14,900원)
  const planCards = document.querySelectorAll(".plan-card");
  const partnerBox = document.getElementById("partner-form-box");
  const payBtn = document.getElementById("btn-toss-pay");
  const widgetAnchor = document.getElementById("checkout-widget-anchor");
  const widgetShell = document.getElementById("toss-widget-shell");

  function scrollAndPulseWidget() {
    if (widgetAnchor) {
      widgetAnchor.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (widgetShell) {
      widgetShell.classList.remove("highlight-pulse");
      void widgetShell.offsetWidth;
      widgetShell.classList.add("highlight-pulse");
      setTimeout(() => widgetShell.classList.remove("highlight-pulse"), 900);
    }
  }

  function selectPlan(planKey, trackHit = true, scrollToWidget = false) {
    selectedPlan = window.SAJU_CONFIG.PRODUCTS[planKey] ? planKey : "basic";
    const prod = window.SAJU_CONFIG.PRODUCTS[selectedPlan];
    planCards.forEach((c) => c.classList.toggle("active", c.dataset.plan === selectedPlan));
    partnerBox.style.display = selectedPlan === "premium" ? "block" : "none";
    const priceStr = prod.price.toLocaleString("ko-KR");
    payBtn.textContent = `${priceStr}원 결제하고 리포트 즉시 열람하기`;
    if (widgetAnchor) {
      widgetAnchor.textContent = `✅ 선택한 상품: ${prod.name} · ${priceStr}원 — 아래에서 결제수단을 고르세요`;
    }
    if (paymentMethodWidget && paymentMethodWidget.updateAmount) {
      try {
        paymentMethodWidget.updateAmount(prod.price);
      } catch {}
    }
    if (trackHit) {
      sajuHit(`plan_${prod.price}`);
    }
    if (scrollToWidget) {
      if (selectedPlan === "premium" && partnerBox) {
        partnerBox.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        scrollAndPulseWidget();
      }
    }
  }

  selectPlan(selectedPlan, false, false);

  planCards.forEach((card) => {
    card.addEventListener("click", () => selectPlan(card.dataset.plan, true, true));
  });

  document.getElementById("btn-go-widget-from-partner")?.addEventListener("click", () => {
    scrollAndPulseWidget();
  });

  // 결제 요청
  payBtn.addEventListener("click", () => {
    const birthData = getBirthForm();
    if (!birthData.birthDate) {
      alert("생년월일을 8자리 숫자로 입력하거나 연·월·일을 선택해 주세요. (예: 19900515)");
      mainBirthCtrl.focus();
      return;
    }

    const prod = window.SAJU_CONFIG.PRODUCTS[selectedPlan];
    let partnerData = null;
    if (selectedPlan === "premium") {
      if (partnerBirthCtrl.isPartial()) {
        alert("상대방 생년월일을 8자리 숫자로 끝까지 입력하거나 비워두세요. (예: 19910820)");
        partnerBirthCtrl.focus();
        return;
      }
      const pDate = document.getElementById("partner-birth-date").value || "";
      if (pDate) {
        partnerData = {
          name: (document.getElementById("partner-name").value || "").trim() || "상대방",
          birthDate: pDate,
          birthTime: document.getElementById("partner-birth-time").value || "unknown",
          gender: document.getElementById("partner-gender").value || "unspecified",
        };
      }
    }

    saveBirthForm(birthData);
    try {
      localStorage.setItem(
        "saju27_pending_order",
        JSON.stringify({
          productType: selectedPlan,
          concern: selectedConcern,
          customQuestion: birthData.customQuestion || "",
          price: prod.price,
          birthData,
          partnerData,
        })
      );
    } catch {}

    const src = (localStorage.getItem("saju27_src") || "").replace(/[^a-z0-9]/gi, "").slice(0, 10);
    const orderId =
      "SJ27_" +
      Date.now() +
      "_" +
      Math.random().toString(36).substring(2, 6).toUpperCase() +
      (src ? "_" + src : "");

    if (!paymentWidget) {
      alert("결제 위젯을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    sajuHit("payreq");
    const baseUrl = location.origin + location.pathname.replace(/[^/]*$/, "");
    const sp = new URLSearchParams({
      plan: selectedPlan,
      cn: selectedConcern,
      bn: birthData.name || "의뢰인",
      bd: birthData.birthDate,
      bt: birthData.birthTime || "unknown",
      bg: birthData.gender || "unspecified",
    });
    if (birthData.customQuestion) {
      sp.set("cq", birthData.customQuestion);
    }
    if (partnerData && partnerData.birthDate) {
      sp.set("pn", partnerData.name || "상대방");
      sp.set("pbd", partnerData.birthDate);
      sp.set("pbt", partnerData.birthTime || "unknown");
      sp.set("pbg", partnerData.gender || "unspecified");
    }
    paymentWidget
      .requestPayment({
        orderId,
        orderName: prod.name,
        customerName: birthData.name || "정미록 고객",
        successUrl: `${baseUrl}success.html?${sp.toString()}`,
        failUrl: `${baseUrl}fail.html`,
      })
      .catch((err) => {
        if (err && err.code !== "USER_CANCEL") {
          alert(err.message || "결제 요청 중 오류가 발생했습니다.");
        }
      });
  });
});
