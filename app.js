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
    lite_duo: {
      code: "lite_duo",
      price: 4900,
      name: "2027 정미년 핵심 요약 1+1 (가족·연인 2인)",
      isDuo: true,
    },
    basic: {
      code: "basic",
      price: 9900,
      name: "2027 정미년 AI 신년운세 심층 리포트",
    },
    basic_duo: {
      code: "basic_duo",
      price: 14900,
      name: "2027 정미년 심층 풀 리포트 1+1 (가족·연인 2인)",
      isDuo: true,
    },
    premium: {
      code: "premium",
      price: 14900,
      name: "2027 신년운세 + 1:1 궁합·커리어 합본 리포트",
      isDuo: true,
    },
    couple_pack: {
      code: "couple_pack",
      price: 19900,
      name: "2027 커플·가족 궁합·커리어 풀패키지 (2인 합본)",
      isDuo: true,
    },
    upgrade_basic: {
      code: "upgrade_basic",
      price: 4900,
      name: "2027 정미년 심층 풀 리포트 특별 업그레이드 (2,900원 구매자 한정)",
    },
    upgrade_duo: {
      code: "upgrade_duo",
      price: 2000,
      name: "가족·연인 1명 추가 업그레이드 (1+1 완성)",
    },
  },
  isDuoPlan(planKey) {
    return ["lite_duo", "basic_duo", "couple_pack", "premium"].includes(planKey);
  },
};

// 공용 무료 다시보기 이력 관리 (localStorage 기반 자동 저장 + 주문번호 조회)
window.SAJU_HISTORY = (function () {
  const KEY = "saju27_my_reports";
  const LAST_KEY = "saju27_last_report_id";

  function list() {
    let arr = [];
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(raw)) arr = raw.filter((x) => x && x.reportId);
    } catch {
      arr = [];
    }
    if (!arr.length) {
      try {
        const lastId = localStorage.getItem(LAST_KEY);
        if (lastId) {
          arr = [{ reportId: lastId, productName: "최근 본 내 리포트", name: "의뢰인", createdAt: "" }];
        }
      } catch {}
    }
    return arr;
  }

  function save(entry) {
    if (!entry || !entry.reportId) return;
    try {
      const cur = list().filter((x) => x.reportId !== entry.reportId);
      const item = {
        reportId: String(entry.reportId),
        orderId: String(entry.orderId || ""),
        productName: String(entry.productName || "정미록 2027 리포트"),
        productType: String(entry.productType || ""),
        name: String(entry.name || "의뢰인"),
        createdAt: String(entry.createdAt || new Date().toISOString()),
      };
      cur.unshift(item);
      localStorage.setItem(KEY, JSON.stringify(cur.slice(0, 20)));
      localStorage.setItem(LAST_KEY, item.reportId);
    } catch {}
  }

  return { list, save };
})();

const EL_COLOR_MAP = {
  목: "#0F766E",
  화: "#C81E1E",
  토: "#B45309",
  금: "#475569",
  수: "#1D4ED8",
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
  const elClsMap = {
    목: "el-wood",
    화: "el-fire",
    토: "el-earth",
    금: "el-metal",
    수: "el-water",
  };
  const cols = [
    { key: "hour", label: "생시(시주)", isDay: false, p: pillars.hour || null },
    { key: "day", label: "생일 · 나", isDay: true, p: pillars.day || null },
    { key: "month", label: "생월(월주)", isDay: false, p: pillars.month || null },
    { key: "year", label: "생년(년주)", isDay: false, p: pillars.year || null },
  ];

  const renderTile = (hanja, ko, el) => {
    if (!hanja || hanja === "-") {
      return `<div class="hanja-tile el-empty">
        <div class="hanja-ch">미상</div>
        <div class="hanja-ko">${ko || "삼주"}</div>
      </div>`;
    }
    const cls = elClsMap[el] || "el-empty";
    return `<div class="hanja-tile ${cls}">
      <div class="hanja-ch">${hanja}</div>
      <div class="hanja-ko">${ko || ""}${el && el !== "-" ? ` · ${el}` : ""}</div>
    </div>`;
  };

  const colsHtml = cols
    .map(({ label, isDay, p }) => {
      if (!p) {
        return `<div class="pillar-col">
          <div class="pillar-col-role">${label}</div>
          ${renderTile("", "삼주", "-")}
          ${renderTile("", "기준", "-")}
        </div>`;
      }
      const sHanja = p.stemHanja || (p.hanja ? p.hanja.charAt(0) : "");
      const bHanja = p.branchHanja || (p.hanja ? p.hanja.charAt(1) : "");
      const sKo = p.stemKo || (p.ko ? p.ko.charAt(0) : "");
      const bKo = p.branchKo || (p.ko ? p.ko.charAt(1) : "");
      return `<div class="pillar-col${isDay ? " is-day" : ""}">
        <div class="pillar-col-role">${label}</div>
        ${renderTile(sHanja, sKo, p.stemEl)}
        ${renderTile(bHanja, bKo, p.branchEl)}
      </div>`;
    })
    .join("");

  return `<div class="pillars-8-grid">${colsHtml}</div>
    <div class="pillars-8-legend">
      <span class="leg-dot el-wood">목(나무)</span>
      <span class="leg-dot el-fire">화(불)</span>
      <span class="leg-dot el-earth">토(흙)</span>
      <span class="leg-dot el-metal">금(쇠)</span>
      <span class="leg-dot el-water">수(물)</span>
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
  const spotlights = Array.isArray(rep.monthSpotlights) ? rep.monthSpotlights : [];
  const spotByMonth = new Map(spotlights.map((s) => [Number(s.month), s]));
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
    const sp = spotByMonth.get(Number(p.month));
    const desc = sp
      ? `${name}님의 2027 잘 풀리는 달(${sp.title || ""})입니다.\n상황: ${sp.whatHappens || ""}\n피할 것: ${sp.avoid || ""}\n꼭 할 행동: ${sp.doThis || ""}`
      : `${name}님의 2027 정미년 핵심 기회월입니다. ${km.peakSummary || ""}`;
    events.push({
      uid: `peak-${p.month}-${doc.reportId || idx}@jeongmirok`,
      dtstart: `2027${pad2(p.month)}01`,
      dtend: nextDayStr(p.month),
      summary: `[정미록] 2027 기회월 TOP ${idx + 1} (${p.month}월 · ${p.score}점)`,
      desc,
    });
  });

  cautions.forEach((c, idx) => {
    const sp = spotByMonth.get(Number(c.month));
    const desc = sp
      ? `${name}님의 2027 조심할 달(${sp.title || ""})입니다.\n상황: ${sp.whatHappens || ""}\n피할 것: ${sp.avoid || ""}\n꼭 할 행동: ${sp.doThis || ""}`
      : `${name}님의 2027 정미년 변수 관리월입니다. 큰 지출·계약은 재확인하세요. ${km.cautionSummary || ""}`;
    events.push({
      uid: `caution-${c.month}-${doc.reportId || idx}@jeongmirok`,
      dtstart: `2027${pad2(c.month)}01`,
      dtend: nextDayStr(c.month),
      summary: `[정미록] 2027 주의월 체크 (${c.month}월 · ${c.score}점)`,
      desc,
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

// 공용 생년월일 1.5초 초고속 듀얼 입력 + 한국 KST 음력(평달/윤달) 자동 변환
function _daysInSolarMonth(year, month) {
  if (!year || !month) return 31;
  return new Date(year, month, 0).getDate();
}

function _formatBirthDigits(digits) {
  if (digits.length > 6) return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  if (digits.length > 4) return `${digits.slice(0, 4)}-${digits.slice(4, 6)}`;
  return digits;
}

function setupFastBirthInput({
  hiddenId,
  textId,
  yearId,
  monthId,
  dayId,
  hintId,
  calGroupSelector,
  calHiddenId,
  origHiddenId,
  defaultHint,
}) {
  const hiddenEl = document.getElementById(hiddenId);
  const textEl = document.getElementById(textId);
  const yearEl = document.getElementById(yearId);
  const monthEl = document.getElementById(monthId);
  const dayEl = document.getElementById(dayId);
  const hintEl = document.getElementById(hintId);
  const calHiddenEl = calHiddenId ? document.getElementById(calHiddenId) : null;
  const origHiddenEl = origHiddenId ? document.getElementById(origHiddenId) : null;
  const calGroup = calGroupSelector ? document.querySelector(calGroupSelector) : null;
  const calBtns = calGroup ? calGroup.querySelectorAll(".cal-type-btn") : [];

  if (!hiddenEl || !textEl || !yearEl || !monthEl || !dayEl || !hintEl) {
    return {
      setDate: () => {},
      getMeta: () => ({ birthDate: "", calendarType: "solar", originalBirthDate: "" }),
      value: () => "",
      isPartial: () => false,
      focus: () => {},
    };
  }

  let calType = "solar";

  function setHint(msg, mode) {
    hintEl.textContent = msg;
    hintEl.classList.remove("ok", "err");
    if (mode) hintEl.classList.add(mode);
  }

  function getMaxDay(y, m) {
    if (calType !== "solar" && window.SAJU_LUNAR && y && m) {
      const ld = window.SAJU_LUNAR.getLunarMonthDays(y, m, calType === "lunar_leap");
      if (ld === 29 || ld === 30) return ld;
      return 30;
    }
    return _daysInSolarMonth(y || 2000, m || 1);
  }

  function getDefaultHintForCal() {
    if (calType === "lunar") return "음력(평달) 실제 생일 8자리 (양력 자동 변환)";
    if (calType === "lunar_leap") return "음력(윤달) 실제 생일 8자리 (윤달 여부 확인)";
    return defaultHint || "호적(주민번호)이 아닌 실제 생일 8자리 (예: 19900515)";
  }

  function syncCalUi() {
    calBtns.forEach((b) => b.classList.toggle("active", b.dataset.cal === calType));
    if (calHiddenEl) calHiddenEl.value = calType;
    textEl.placeholder =
      calType === "lunar"
        ? "음력 8자리 (예: 19780906)"
        : calType === "lunar_leap"
        ? "윤달 8자리 (예: 19760801)"
        : "숫자 8자리 (예: 19900515)";
  }

  function fillDayOptions(selectedDay) {
    const y = Number(yearEl.value) || 0;
    const m = Number(monthEl.value) || 0;
    const maxD = getMaxDay(y, m);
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
  syncCalUi();
  setHint(getDefaultHintForCal(), "");

  function isValidSolarParts(y, m, d) {
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
    if (y < 1920 || y > 2027) return false;
    if (m < 1 || m > 12) return false;
    return d >= 1 && d <= _daysInSolarMonth(y, m);
  }

  function clearResolved(msg, mode) {
    hiddenEl.value = "";
    if (origHiddenEl) origHiddenEl.value = "";
    if (calHiddenEl) calHiddenEl.value = calType;
    setHint(msg || getDefaultHintForCal(), mode || "");
  }

  function applyParts(y, m, d, fromSelects) {
    const mm = String(m).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    const rawIso = `${y}-${mm}-${dd}`;

    if (calType === "solar") {
      if (!isValidSolarParts(y, m, d)) {
        clearResolved("올바른 양력 날짜를 입력해 주세요 (예: 19900515)", "err");
        return;
      }
      hiddenEl.value = rawIso;
      if (origHiddenEl) origHiddenEl.value = rawIso;
      if (calHiddenEl) calHiddenEl.value = "solar";
      textEl.value = rawIso;
      yearEl.value = y >= 1920 && y <= 2026 ? String(y) : "";
      monthEl.value = mm;
      fillDayOptions(dd);
      setHint(`✅ 양력 ${y}년 ${m}월 ${d}일`, "ok");
      return;
    }

    if (!window.SAJU_LUNAR) {
      clearResolved("음력 변환 데이터를 불러오는 중입니다.", "err");
      return;
    }
    const isLeap = calType === "lunar_leap";
    const conv = window.SAJU_LUNAR.lunarToSolar(y, m, d, isLeap);
    if (!conv.ok) {
      clearResolved(`⚠️ ${conv.message}`, "err");
      return;
    }
    hiddenEl.value = conv.iso;
    if (origHiddenEl) origHiddenEl.value = conv.lunarIso;
    if (calHiddenEl) calHiddenEl.value = calType;
    textEl.value = rawIso;
    if (!fromSelects) {
      yearEl.value = y >= 1920 && y <= 2026 ? String(y) : "";
      monthEl.value = mm;
      fillDayOptions(dd);
    }
    setHint(`✅ ${conv.lunarLabel} → 양력 ${conv.iso} 자동 변환`, "ok");
  }

  function checkYearLeapHint() {
    if (calType !== "lunar_leap" || !window.SAJU_LUNAR) return false;
    const y = Number(yearEl.value);
    if (!y) return false;
    const lm = window.SAJU_LUNAR.getLunarLeapMonth(y);
    if (lm === 0) {
      clearResolved(`⚠️ ${y}년은 윤달이 없는 해예요. 음력(평달)을 선택해 주세요.`, "err");
      return true;
    }
    const m = Number(monthEl.value);
    if (lm > 0 && m && m !== lm) {
      clearResolved(`⚠️ ${y}년의 윤달은 윤${lm}월이에요. 평달인지 윤${lm}월인지 확인해 주세요.`, "err");
      return true;
    }
    if (lm > 0 && !m) {
      setHint(`ℹ️ ${y}년의 윤달은 윤${lm}월이에요. 월·일을 선택하세요.`, "");
      return true;
    }
    return false;
  }

  function syncFromText() {
    const digits = (textEl.value || "").replace(/\D/g, "").slice(0, 8);
    textEl.value = _formatBirthDigits(digits);
    if (digits.length === 8) {
      const y = Number(digits.slice(0, 4));
      const m = Number(digits.slice(4, 6));
      const d = Number(digits.slice(6, 8));
      applyParts(y, m, d, false);
    } else {
      clearResolved(getDefaultHintForCal(), "");
    }
  }

  function syncFromSelects() {
    const prevDay = dayEl.value;
    fillDayOptions(prevDay);
    const yStr = yearEl.value;
    const mStr = monthEl.value;
    const dStr = dayEl.value;
    if (yStr && mStr && dStr) {
      applyParts(Number(yStr), Number(mStr), Number(dStr), true);
      return;
    }
    hiddenEl.value = "";
    if (origHiddenEl) origHiddenEl.value = "";
    if (!textEl.value || textEl.value.replace(/\D/g, "").length === 8) {
      textEl.value = "";
    }
    if (!checkYearLeapHint()) {
      setHint(getDefaultHintForCal(), "");
    }
  }

  calBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextCal = btn.dataset.cal || "solar";
      if (nextCal === calType) return;
      calType = nextCal;
      syncCalUi();
      const prevDay = dayEl.value;
      fillDayOptions(prevDay);
      const digits = (textEl.value || "").replace(/\D/g, "");
      if (digits.length === 8) {
        applyParts(Number(digits.slice(0, 4)), Number(digits.slice(4, 6)), Number(digits.slice(6, 8)), false);
      } else if (yearEl.value && monthEl.value && dayEl.value) {
        applyParts(Number(yearEl.value), Number(monthEl.value), Number(dayEl.value), true);
      } else if (!checkYearLeapHint()) {
        clearResolved(getDefaultHintForCal(), "");
      }
    });
  });

  textEl.addEventListener("input", syncFromText);
  yearEl.addEventListener("change", syncFromSelects);
  monthEl.addEventListener("change", syncFromSelects);
  dayEl.addEventListener("change", syncFromSelects);

  return {
    setDate(isoStr, nextCalType = "solar", origIso = "") {
      calType = ["solar", "lunar", "lunar_leap"].includes(nextCalType) ? nextCalType : "solar";
      syncCalUi();
      const targetStr = calType !== "solar" && origIso ? origIso : isoStr;
      const m = String(targetStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) {
        textEl.value = "";
        yearEl.value = "";
        monthEl.value = "";
        fillDayOptions("");
        clearResolved(getDefaultHintForCal(), "");
        return;
      }
      applyParts(Number(m[1]), Number(m[2]), Number(m[3]), false);
    },
    getMeta() {
      return {
        birthDate: hiddenEl.value || "",
        calendarType: calType,
        originalBirthDate: calType !== "solar" ? origHiddenEl?.value || "" : "",
      };
    },
    value() {
      return hiddenEl.value || "";
    },
    isPartial() {
      const rawDigits = (textEl.value || "").replace(/\D/g, "");
      const hasSelects = Boolean(yearEl.value && monthEl.value && dayEl.value);
      return (rawDigits.length > 0 || hasSelects) && !hiddenEl.value;
    },
    focus() {
      textEl.focus();
    },
  };
}

window.SAJU_FAST_BIRTH = setupFastBirthInput;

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

  // 무료 다시보기 배너 & 모달 (구매 이력 자동 노출 + 주문번호/리포트ID 조회)
  const historyBtn = document.getElementById("btn-open-history");
  const historyModal = document.getElementById("history-modal");
  const historyCloseBtn = document.getElementById("btn-close-history");
  const historyListEl = document.getElementById("history-list");
  const myReportsBanner = document.getElementById("my-reports-banner");
  const myReportsList = document.getElementById("my-reports-list");
  const lookupForm = document.getElementById("lookup-form");
  const lookupInput = document.getElementById("lookup-input");
  const lookupMsg = document.getElementById("lookup-msg");

  function fmtDateShort(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}.${m[2]}.${m[3]}` : "";
  }

  function renderHistoryItems(targetEl, items) {
    if (!targetEl) return;
    if (!items.length) {
      targetEl.innerHTML = `<p style="font-size:13px;color:var(--muted);margin:6px 0;">이 기기에 저장된 구매 내역이 아직 없습니다. 다른 기기에서 결제하셨다면 아래에서 주문번호로 바로 불러오세요.</p>`;
      return;
    }
    targetEl.innerHTML = "";
    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-item";
      const info = document.createElement("div");
      info.className = "history-item-info";
      const title = document.createElement("div");
      title.className = "history-item-title";
      title.textContent = item.productName || "정미록 2027 리포트";
      const sub = document.createElement("div");
      sub.className = "history-item-sub";
      const dateStr = fmtDateShort(item.createdAt);
      sub.textContent = [item.name || "의뢰인", dateStr, item.orderId || item.reportId].filter(Boolean).join(" · ");
      info.appendChild(title);
      info.appendChild(sub);

      const link = document.createElement("a");
      link.className = "btn btn-outline-gold btn-sm";
      link.href = `report.html?id=${encodeURIComponent(item.reportId)}`;
      link.textContent = "바로 열기";

      row.appendChild(info);
      row.appendChild(link);
      targetEl.appendChild(row);
    });
  }

  function refreshHistoryViews() {
    const items = window.SAJU_HISTORY ? window.SAJU_HISTORY.list() : [];
    renderHistoryItems(historyListEl, items);
    if (myReportsBanner && myReportsList) {
      if (items.length > 0) {
        myReportsBanner.style.display = "block";
        const heading = document.getElementById("my-reports-title");
        if (heading) heading.textContent = `📂 내가 구매한 리포트 (${items.length}건) — 다시 결제 없이 바로 보기`;
        renderHistoryItems(myReportsList, items.slice(0, 3));
      } else {
        myReportsBanner.style.display = "none";
      }
    }
  }

  refreshHistoryViews();

  historyBtn?.addEventListener("click", () => {
    refreshHistoryViews();
    if (lookupMsg) lookupMsg.textContent = "";
    historyModal?.classList.add("open");
  });
  historyCloseBtn?.addEventListener("click", () => historyModal?.classList.remove("open"));
  historyModal?.addEventListener("click", (e) => {
    if (e.target === historyModal) historyModal.classList.remove("open");
  });

  lookupForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = (lookupInput?.value || "").trim();
    if (!q) {
      if (lookupMsg) {
        lookupMsg.className = "lookup-msg err";
        lookupMsg.textContent = "주문번호(SJ27_...) 또는 리포트ID(R27_...)를 입력해 주세요.";
      }
      return;
    }
    if (lookupMsg) {
      lookupMsg.className = "lookup-msg";
      lookupMsg.textContent = "조회 중입니다...";
    }
    try {
      const res = await fetch(`${window.SAJU_CONFIG.API_BASE}/lookup?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok || !data.ok || !data.reportId) {
        if (lookupMsg) {
          lookupMsg.className = "lookup-msg err";
          lookupMsg.textContent = data.message || "일치하는 리포트를 찾지 못했습니다.";
        }
        return;
      }
      window.SAJU_HISTORY?.save({
        reportId: data.reportId,
        orderId: data.orderId,
        productName: data.productName,
        productType: data.productType,
        name: data.name,
        createdAt: data.createdAt,
      });
      if (lookupMsg) {
        lookupMsg.className = "lookup-msg ok";
        lookupMsg.textContent = "찾았습니다! 리포트로 이동합니다...";
      }
      location.href = `report.html?id=${encodeURIComponent(data.reportId)}`;
    } catch {
      if (lookupMsg) {
        lookupMsg.className = "lookup-msg err";
        lookupMsg.textContent = "네트워크 상태를 확인한 뒤 다시 시도해 주세요.";
      }
    }
  });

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
            title.textContent = `✨ ${d.share.name}님이 추천한 2027 사주 캐릭터: [${d.share.characterTitle || d.share.dayMasterLabel}]`;
            desc.textContent = `키워드 «${d.share.keyword}» — 회원가입 없이 3초 만에 내 2027 사주 캐릭터와 기회월도 확인해 보세요.`;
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
  let selectedPlan = "lite";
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
        selectPlan("lite_duo", false);
      }
    });
  });

  // URL 파라미터 ?topic= 1:1 맞춤 히어로
  const topicParam = (params.get("topic") || "").toLowerCase().trim();
  const effectiveTopic = topicParam || (params.get("src") === "daangn_char" ? "char" : "");
  const TOPIC_HERO = {
    char: {
      badge: "2027 정미년 내 사주 캐릭터 · 3초 무료",
      title: "내 2027 사주 캐릭터와 잘 풀리는 달은?",
      sub: "로그인 없이 3초 무료 · 8글자 오행표 + 내 캐릭터 뼈때림 3줄 즉시 확인",
      concern: "overall",
      chips: ["2027 기회월·주의월", "돈·재물 흐름", "이직·일 타이밍"],
    },
    samjae: {
      badge: "2027 정미년 날삼재 안내 · 돼지·토끼·양띠",
      title: "2027년 날삼재, 진짜 조심할 달은 따로 있어요",
      sub: "삼재 마지막 해 · 불안 대신 조심할 2달과 기회 2달을 3초 무료 확인",
      concern: "overall",
      chips: ["날삼재 조심할 달", "재물·지출 관리", "이사·이직 시기"],
    },
    job: {
      title: "2027년 이직·퇴사, 움직일 달과 버틸 달은?",
      sub: "로그인 없이 3초 무료 · 내 사주 기준 GO·STOP 이직 타이밍 확인",
      concern: "career",
    },
    money: {
      title: "2027년 돈 들어오는 달 vs 지출 조심할 달은?",
      sub: "로그인 없이 3초 무료 · 통장 새는 구멍과 기회월 2개 먼저 확인",
      concern: "wealth",
    },
    couple: {
      title: "우리 둘 2027년 궁합, 잘 맞는 점과 갈등 포인트는?",
      sub: "로그인 없이 3초 무료 · 1+1 번들로 두 사람 함께 확인",
      concern: "love",
      defaultPlan: "lite_duo",
    },
  };
  const topicCfg = TOPIC_HERO[effectiveTopic];
  if (effectiveTopic === "samjae") {
    const samjaeStripEl = document.getElementById("samjae-quick-strip");
    if (samjaeStripEl) samjaeStripEl.style.display = "block";
  }
  if (topicCfg) {
    sajuHit("topic_land");
    const badgeEl = document.getElementById("hero-badge-top");
    const titleEl = document.getElementById("hero-title");
    const subEl = document.getElementById("hero-sub");
    if (badgeEl && topicCfg.badge) {
      badgeEl.textContent = topicCfg.badge;
      badgeEl.style.display = "inline-block";
    }
    if (titleEl && topicCfg.title) titleEl.textContent = topicCfg.title;
    if (subEl && topicCfg.sub) subEl.textContent = topicCfg.sub;
    if (topicCfg.concern) {
      selectedConcern = topicCfg.concern;
      concernChips.forEach((c) => c.classList.toggle("active", c.dataset.concern === selectedConcern));
    }
    if (Array.isArray(topicCfg.chips)) {
      const chipBtns = document.querySelectorAll(".q-sample-chip");
      topicCfg.chips.forEach((txt, idx) => {
        if (chipBtns[idx]) chipBtns[idx].textContent = txt;
      });
    }
    if (topicCfg.defaultPlan) {
      selectedPlan = topicCfg.defaultPlan;
    }
  }

  // 생년월일 1.5초 초고속 듀얼 입력 + 한국 KST 음력(평달/윤달) 자동 변환 바인딩
  const mainBirthCtrl = setupFastBirthInput({
    hiddenId: "birth-date",
    textId: "birth-date-text",
    yearId: "birth-year",
    monthId: "birth-month",
    dayId: "birth-day",
    hintId: "birth-date-hint",
    calGroupSelector: '[data-cal-for="birth"]',
    calHiddenId: "birth-cal-type",
    origHiddenId: "birth-orig-date",
    defaultHint: "호적(주민번호)이 아닌 실제 생일 8자리 (예: 19900515)",
  });

  const partnerBirthCtrl = setupFastBirthInput({
    hiddenId: "partner-birth-date",
    textId: "partner-birth-date-text",
    yearId: "partner-birth-year",
    monthId: "partner-birth-month",
    dayId: "partner-birth-day",
    hintId: "partner-birth-date-hint",
    calGroupSelector: '[data-cal-for="partner-birth"]',
    calHiddenId: "partner-birth-cal-type",
    origHiddenId: "partner-birth-orig-date",
    defaultHint: "비워두면 내 원국 기준 최적 파트너 성향을 분석합니다.",
  });

  // 무료 폼 기본값 복원
  try {
    const saved = JSON.parse(localStorage.getItem("saju27_birth_draft") || "null");
    if (saved) {
      if (saved.name) document.getElementById("birth-name").value = saved.name;
      if (saved.birthDate) {
        mainBirthCtrl.setDate(saved.birthDate, saved.calendarType || "solar", saved.originalBirthDate || "");
      }
      if (saved.birthTime) document.getElementById("birth-time").value = saved.birthTime;
      if (saved.gender) document.getElementById("birth-gender").value = saved.gender;
      if (saved.customQuestion && document.getElementById("custom-question")) {
        document.getElementById("custom-question").value = saved.customQuestion;
      }
      if (saved.concern && !topicCfg) {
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
    const meta = mainBirthCtrl.getMeta();
    const birthTime = document.getElementById("birth-time").value || "unknown";
    const gender = document.getElementById("birth-gender").value || "unspecified";
    const customQuestion = (document.getElementById("custom-question")?.value || "").trim().slice(0, 80);
    return {
      name,
      birthDate: meta.birthDate,
      calendarType: meta.calendarType,
      originalBirthDate: meta.originalBirthDate,
      birthTime,
      gender,
      concern: selectedConcern,
      customQuestion,
    };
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

    const samjaeBadgeEl = document.getElementById("free-samjae-badge");
    if (samjaeBadgeEl) {
      const zodiac = saju?.inputSummary?.zodiac || "";
      if (zodiac) {
        const isSamjae = ["돼지", "토끼", "양"].includes(zodiac);
        samjaeBadgeEl.className = `samjae-result-badge ${isSamjae ? "is-samjae" : "is-safe"}`;
        samjaeBadgeEl.textContent = isSamjae
          ? `🔥 ${zodiac}띠 · 2027년 날삼재 해당 — 띠보다 중요한 내 사주 기준 진짜 주의월 2개와 기회월 2개를 아래에서 꼭 확인하세요.`
          : `✅ ${zodiac}띠 · 2027년 삼재 아님 — 삼재는 피했지만 내 사주 기준 조심할 2달과 돈·기회 열리는 2달은 아래에서 확인하세요.`;
        samjaeBadgeEl.style.display = "block";
      } else {
        samjaeBadgeEl.style.display = "none";
      }
    }

    const roastEl = document.getElementById("free-roast-list");
    roastEl.innerHTML = (reading.roastPoints || ch.roastPoints || [])
      .map((line) => `<li>${line}</li>`)
      .join("");

    document.getElementById("free-pillars").innerHTML = renderPillarsHtml(saju.pillars);
    const blendNoteEl = document.getElementById("free-blend-note");
    if (blendNoteEl) {
      const dp = saju.deepProfile || {};
      const pp = saju.personalityProfile || {};
      const iljuTxt = reading.iljuHook || (dp.ilju ? `${dp.ilju} · ${dp.wealthType || ""}` : "");
      const paceTxt = pp.isBlended ? ` | 속마음 vs 겉성격: ${pp.decisionPace}` : "";
      if (iljuTxt || paceTxt) {
        blendNoteEl.textContent = `📌 ${iljuTxt}${paceTxt}`;
        blendNoteEl.style.display = "block";
      } else {
        blendNoteEl.style.display = "none";
      }
    }
    const starsEl = document.getElementById("free-special-stars");
    if (starsEl) {
      const stars = Array.isArray(saju.deepProfile?.specialStars) ? saju.deepProfile.specialStars : [];
      if (stars.length) {
        starsEl.innerHTML = stars
          .map((st) => `<span class="star-chip" title="${st.meaning || ""}">${st.icon || "✨"} <b>${st.name}</b> <small>${st.meaning || ""}</small></span>`)
          .join("");
        starsEl.style.display = "flex";
      } else {
        starsEl.style.display = "none";
      }
    }
    document.getElementById("free-elements").innerHTML = renderElementBarsHtml(saju.elements);
    document.getElementById("free-summary").textContent = reading.summary;
    document.getElementById("free-lucky").textContent = `균형 팁: ${reading.luckyHint}`;
    if (window.SAJU_EASY) {
      const easyTxt = window.SAJU_EASY.buildEasyTexts(saju, reading).free;
      window.SAJU_EASY.bindToggle("btn-free-easy", "free-easy-box", easyTxt);
    }

    // 공유 보너스 힌트 카드 렌더링 (공유 시 즉시 잠금 해제)
    const bonusCard = document.getElementById("free-bonus-card");
    const bh = reading.bonusHint;
    if (bonusCard && bh && bh.detail) {
      bonusCard.style.display = "block";
      const titleEl = document.getElementById("bonus-hint-title");
      const detailEl = document.getElementById("bonus-hint-detail");
      const compatEl = document.getElementById("bonus-hint-compat");
      if (titleEl) titleEl.textContent = bh.title || "2027년 나만의 추가 주의 힌트";
      if (detailEl) detailEl.textContent = bh.detail;
      if (compatEl) compatEl.textContent = bh.compatTip ? `🤝 ${bh.compatTip}` : "";
      applyBonusUnlockState();
    }

    // 블러 페이월 4카드 렌더링
    const blurGrid = document.getElementById("blur-cards-grid");
    const locked = reading.lockedPreview || [];
    const mapBlurPlan = (rec) => {
      if (rec === "premium") return "basic_duo";
      if (rec === "basic") return "basic";
      return "lite";
    };
    blurGrid.innerHTML = locked
      .map(
        (item) => `
      <button type="button" class="blur-card" data-plan-rec="${mapBlurPlan(item.recommendedPlan)}">
        <div class="blur-badge">${item.badge}</div>
        <div class="blur-title">🔒 ${item.title}</div>
        <p class="blur-lead">${item.visibleLead}</p>
        <div class="blur-wrap">
          <div class="blur-secret">${item.blurredText}</div>
          <div class="blur-lock-pill"><span>눌러서 목차·가격 바로 보기</span></div>
        </div>
      </button>`
      )
      .join("");

    blurGrid.querySelectorAll(".blur-card").forEach((card) => {
      card.addEventListener("click", () => {
        sajuHit("blur_tap");
        const rec = card.dataset.planRec || "lite";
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
  document.getElementById("btn-quick-lite-pay")?.addEventListener("click", () => {
    sajuHit("blur_tap");
    selectPlan("lite", true, true);
  });
  document.getElementById("btn-quick-compare")?.addEventListener("click", () => {
    checkoutEl?.scrollIntoView({ behavior: "smooth", block: "start" });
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

  function applyBonusUnlockState() {
    let unlocked = false;
    try {
      unlocked = localStorage.getItem("saju27_bonus_unlocked") === "1";
    } catch {}
    const lockedEl = document.getElementById("bonus-hint-locked");
    const openEl = document.getElementById("bonus-hint-open");
    if (lockedEl) lockedEl.style.display = unlocked ? "none" : "block";
    if (openEl) openEl.style.display = unlocked ? "block" : "none";
  }

  async function shareAndUnlockBonus() {
    const name = lastFreeData?.saju?.inputSummary?.name || "나";
    const title = lastFreeData?.saju?.character?.title || "2027 정미년";
    const code = lastFreeData?.saju?.character?.code || "정미";
    const shareUrl = `${location.origin}${location.pathname}?from=${encodeURIComponent(name)}&ch=${encodeURIComponent(code)}&src=share_free`;
    const copyMsg = `내 2027 정미년 사주 캐릭터는 [${title} · ${code}]이래 👀 너는 뭐 나오는지 3초 만에 봐봐 👉 ${shareUrl}`;
    let copied = false;
    try {
      await navigator.clipboard.writeText(copyMsg);
      copied = true;
    } catch {
      prompt("아래 문구를 복사해 공유해 주세요:", copyMsg);
    }
    try {
      localStorage.setItem("saju27_bonus_unlocked", "1");
    } catch {}
    applyBonusUnlockState();
    sajuHit("share_copy");
    sajuHit("share_unlock");
    if (copied) {
      alert("공유 문구가 복사되고 2027년 보너스 힌트가 바로 열렸어요! 카톡·X에 붙여넣어 친구와 비교해 보세요.");
    }
  }

  document.getElementById("btn-copy-share").addEventListener("click", shareAndUnlockBonus);
  document.getElementById("btn-unlock-share")?.addEventListener("click", shareAndUnlockBonus);

  // 샘플 모달 (3탭 — 한자 0% 쉬운 말 · v4.1 1+1 안내 반영)
  const modal = document.getElementById("sample-modal");
  const sampleBody = document.getElementById("sample-modal-body");
  const SAMPLE_CONTENT = {
    lite: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 1인 2,900원 · 1+1 4,900원 핵심 요약</h4>
      <p style="font-size:13.5px;color:var(--muted);">• 1+1(4,900원) 선택 시 1인당 2,450원으로 가족·연인 리포트와 궁합 요약까지 함께 열려요.</p>
      <p style="font-size:13.5px;"><b>1. 내 고민 1줄 답변 + 막히는 이유:</b> “왜 자꾸 미루거나 급해지는지” 먼저 짚고, 이번 주 바로 할 행동 1가지를 알려드려요.</p>
      <p style="font-size:13.5px;"><b>2. 상반기 vs 하반기 + 돈·일·관계 핵심 3가지:</b> 돈이 새는 구멍, 이직·부업 신호, 관계 선 긋기 기준을 쉬운 말로 정리해요.</p>
      <p style="font-size:13.5px;"><b>3. 달별 상세 카드 4장 + 실수 3가지:</b> 잘 풀리는 달 2개·조심할 달 2개마다 <b>이런 일이 생겨요 / 피할 것 / 꼭 할 행동</b>을 카드별로 보여드리고 폰 달력(.ics)에 바로 저장돼요.</p>
    `,
    basic: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 1인 9,900원 · 1+1 14,900원 심층 풀 리포트 (약 1만 자+)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>핵심 요약 전체 포함</b> + 평생 설계도·월운 간지 매뉴얼 (1+1 선택 시 2인 각각 생성 + 궁합 요약)</p>
      <p style="font-size:13.5px;"><b>1. 내 사주 평생 설계도 (신규):</b> 60갑자 일주 숨은 본성, 타고난 돈 그릇, 조직 vs 독립 적성, 연애·배우자 패턴, 현재 10년 대운 속 2027년 위치, 숨은 기운(신살) 3가지 활용법.</p>
      <p style="font-size:13.5px;"><b>2. 1-12월 월운 간지별 심층 매뉴얼:</b> 매달 실제 월운 간지(신축-임자)와 내 원국의 합·충을 대조해 <b>흐름 + 실행 + 주의</b>를 빠짐없이 수록.</p>
      <p style="font-size:13.5px;"><b>3. 4대 영역 심층 + 상황별 GO / STOP 결정 기준표:</b> 돈·직장·관계·건강 액션 3가지씩과 큰돈·이직·연애·계약 움직일 때/멈출 때 기준.</p>
    `,
    premium: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 19,900원 · 커플·가족 궁합+커리어 풀패키지 (2인)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>2인 풀 리포트 전체 포함</b> + 1:1 궁합 대화 멘트·수입 3단계 전용 섹션</p>
      <p style="font-size:13.5px;"><b>1. 1:1 궁합 + 갈등 끄는 대화 멘트:</b> 잘 맞는 이유 3개, 부딪히는 순간 2개, 실제로 바로 써먹는 <b>❌ 싸움 나는 말 vs ✅ 갈등 끄는 말</b>을 알려드려요.</p>
      <p style="font-size:13.5px;"><b>2. 돈 붙는 일 방식 & 수입 올리는 3단계:</b> 나랑 맞는 일 환경, 피할 조직·계약 패턴, 1-3월 → 4-8월 → 9-12월 실행 순서를 정리해요.</p>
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
        { value: (window.SAJU_CONFIG.PRODUCTS[selectedPlan] || window.SAJU_CONFIG.PRODUCTS.lite).price },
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
    selectedPlan = window.SAJU_CONFIG.PRODUCTS[planKey] ? planKey : "lite";
    const prod = window.SAJU_CONFIG.PRODUCTS[selectedPlan];
    const isDuo = window.SAJU_CONFIG.isDuoPlan(selectedPlan);
    planCards.forEach((c) => {
      const isAct = c.dataset.plan === selectedPlan;
      c.classList.toggle("active", isAct);
      const hint = c.querySelector(".plan-cta-hint");
      if (hint) {
        hint.textContent = isAct ? "선택됨 · 아래에서 결제 ↓" : "선택하기 →";
      }
    });
    partnerBox.style.display = isDuo ? "block" : "none";
    const priceStr = prod.price.toLocaleString("ko-KR");
    payBtn.textContent = `${priceStr}원 결제하고 리포트 즉시 열람하기`;
    const stickySub = document.getElementById("sticky-cta-sub");
    if (stickySub) {
      stickySub.textContent = `선택 상품 ${priceStr}원 · 1회 단건 · 구독 없음`;
    }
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
      scrollAndPulseWidget();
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
    if (window.SAJU_CONFIG.isDuoPlan(selectedPlan)) {
      if (partnerBirthCtrl.isPartial()) {
        alert("상대방 생년월일을 8자리 숫자로 끝까지 입력하거나 비워두세요. (예: 19910820)");
        partnerBirthCtrl.focus();
        return;
      }
      const pMeta = partnerBirthCtrl.getMeta();
      if (pMeta.birthDate) {
        partnerData = {
          name: (document.getElementById("partner-name").value || "").trim() || "상대방",
          birthDate: pMeta.birthDate,
          calendarType: pMeta.calendarType,
          originalBirthDate: pMeta.originalBirthDate,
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
    if (birthData.calendarType && birthData.calendarType !== "solar") {
      sp.set("cal", birthData.calendarType);
      if (birthData.originalBirthDate) sp.set("obd", birthData.originalBirthDate);
    }
    if (birthData.customQuestion) {
      sp.set("cq", birthData.customQuestion);
    }
    if (partnerData && partnerData.birthDate) {
      sp.set("pn", partnerData.name || "상대방");
      sp.set("pbd", partnerData.birthDate);
      sp.set("pbt", partnerData.birthTime || "unknown");
      sp.set("pbg", partnerData.gender || "unspecified");
      if (partnerData.calendarType && partnerData.calendarType !== "solar") {
        sp.set("pcal", partnerData.calendarType);
        if (partnerData.originalBirthDate) sp.set("pobd", partnerData.originalBirthDate);
      }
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
