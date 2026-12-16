// 정미록 (2027 정미년 AI 신년운세·사주 리포트) 프론트엔드 공통 스크립트
window.SAJU_CONFIG = {
  API_BASE: "https://koreapass-payment-confirm.volcano-nukki-txvxjeuy.workers.dev/saju",
  TOSS_CLIENT_KEY: "live_gck_c19ztgMZdrb6SNrfrMcmP3xQ7OdUOc2szP",
  PRODUCTS: {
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
  },
};

const EL_COLOR_MAP = {
  목: "#34d399",
  화: "#fb7185",
  토: "#fbbf24",
  금: "#cbd5e1",
  수: "#60a5fa",
};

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

// Canvas 1080x1350 SNS 공유 카드 PNG 다운로드
function downloadSajuShareCard({ name, dayMasterLabel, keyword, oneLiner, pillars, ratios }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  // 배경 그라데이션
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#141320");
  grad.addColorStop(0.55, "#0d1018");
  grad.addColorStop(1, "#1e1620");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // 외곽 골드 프레임
  ctx.strokeStyle = "rgba(217, 180, 106, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, 992, 1262);

  ctx.fillStyle = "#d9b46a";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("2027 정미년(丁未年) · 정미록 사주 카드", 96, 120);

  ctx.fillStyle = "#f3efe6";
  ctx.font = "bold 46px serif";
  ctx.fillText(`${name || "나"}님의 사주 원국`, 96, 195);

  ctx.fillStyle = "#4ecdc4";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(`${dayMasterLabel || ""}  ·  ${keyword || ""}`, 96, 252);

  // 4기둥 박스
  const cols = [
    pillars?.hour || { role: "시주", hanja: "時미상", ko: "삼주" },
    pillars?.day || { role: "일주", hanja: "--", ko: "" },
    pillars?.month || { role: "월주", hanja: "--", ko: "" },
    pillars?.year || { role: "년주", hanja: "--", ko: "" },
  ];
  cols.forEach((p, idx) => {
    const x = 96 + idx * 228;
    const y = 305;
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fillRect(x, y, 204, 210);
    ctx.strokeStyle = "rgba(217, 180, 106, 0.32)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 204, 210);

    ctx.fillStyle = "#b5afa2";
    ctx.font = "24px sans-serif";
    ctx.fillText(p.role, x + 78, y + 46);

    ctx.fillStyle = "#f2d594";
    ctx.font = "bold 54px serif";
    ctx.fillText(p.hanja, x + 42, y + 124);

    ctx.fillStyle = "#f3efe6";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(p.ko, x + 72, y + 174);
  });

  // 오행 바
  ctx.fillStyle = "#d9b46a";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("원국 오행 분포", 96, 585);
  ["목", "화", "토", "금", "수"].forEach((el, idx) => {
    const y = 622 + idx * 54;
    const pct = ratios?.[el] ?? 0;
    ctx.fillStyle = "#f3efe6";
    ctx.font = "26px sans-serif";
    ctx.fillText(`${el}`, 96, y + 24);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(160, y + 4, 700, 24);
    ctx.fillStyle = EL_COLOR_MAP[el] || "#d9b46a";
    ctx.fillRect(160, y + 4, Math.max(8, (700 * pct) / 100), 24);
    ctx.fillStyle = "#b5afa2";
    ctx.fillText(`${pct}%`, 884, y + 24);
  });

  // 한 줄 운세 줄바꿈 렌더링
  ctx.fillStyle = "rgba(217, 180, 106, 0.12)";
  ctx.fillRect(96, 920, 888, 220);
  ctx.fillStyle = "#f2d594";
  ctx.font = "bold 32px serif";
  const text = String(oneLiner || "");
  const lines = [];
  let cur = "";
  for (const ch of text) {
    cur += ch;
    if (cur.length >= 24) {
      lines.push(cur);
      cur = "";
    }
  }
  if (cur) lines.push(cur);
  lines.slice(0, 4).forEach((ln, i) => {
    ctx.fillText(ln, 128, 985 + i * 48);
  });

  ctx.fillStyle = "#b5afa2";
  ctx.font = "22px sans-serif";
  ctx.fillText("정미록 · 2027 정미년 AI 신년운세 (참고용 콘텐츠)", 96, 1225);
  ctx.fillText("https://gn9418148-lgtm.github.io/saju-2027/", 96, 1262);

  const link = document.createElement("a");
  link.download = `saju2027_${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  sajuHit("share_card");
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

  // 공유 유입 배너 처리 (?share=REPORT_ID 또는 ?k=키워드)
  const shareId = params.get("share");
  if (shareId) {
    fetch(`${window.SAJU_CONFIG.API_BASE}/share?id=${encodeURIComponent(shareId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.share) {
          const box = document.getElementById("share-banner");
          const title = document.getElementById("share-banner-title");
          const desc = document.getElementById("share-banner-desc");
          if (box && title && desc) {
            title.textContent = `${d.share.name}님이 2027 정미년 사주 카드를 공유했어요`;
            desc.textContent = `${d.share.dayMasterLabel} · ${d.share.keyword} — 아래에서 내 2027년 무료 한 줄 운세도 바로 확인해 보세요.`;
            box.style.display = "block";
          }
        }
      })
      .catch(() => {});
  }

  let selectedPlan = "basic";
  let lastFreeData = null;

  // 무료 폼 기본값 복원
  try {
    const saved = JSON.parse(localStorage.getItem("saju27_birth_draft") || "null");
    if (saved) {
      if (saved.name) document.getElementById("birth-name").value = saved.name;
      if (saved.birthDate) document.getElementById("birth-date").value = saved.birthDate;
      if (saved.birthTime) document.getElementById("birth-time").value = saved.birthTime;
      if (saved.gender) document.getElementById("birth-gender").value = saved.gender;
    }
  } catch {}

  function getBirthForm() {
    const name = (document.getElementById("birth-name").value || "").trim() || "의뢰인";
    const birthDate = document.getElementById("birth-date").value || "";
    const birthTime = document.getElementById("birth-time").value || "unknown";
    const gender = document.getElementById("birth-gender").value || "unspecified";
    return { name, birthDate, birthTime, gender };
  }

  function saveBirthForm(data) {
    try {
      localStorage.setItem("saju27_birth_draft", JSON.stringify(data));
    } catch {}
  }

  // 무료 사주 조회 실행
  const freeForm = document.getElementById("free-saju-form");
  const freeBtn = document.getElementById("btn-free-submit");
  const freeResultEl = document.getElementById("free-result");

  freeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = getBirthForm();
    if (!form.birthDate) {
      alert("생년월일을 입력해 주세요.");
      return;
    }
    saveBirthForm(form);
    freeBtn.disabled = true;
    freeBtn.textContent = "만세력 & AI 분석 생성 중...";
    sajuHit("free_run");

    try {
      const res = await fetch(`${window.SAJU_CONFIG.API_BASE}/free`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        alert(data.message || "운세를 불러오는 중 오류가 발생했습니다.");
        return;
      }
      lastFreeData = data;
      renderFreeResult(data);
    } catch {
      alert("네트워크 상태를 확인한 뒤 다시 시도해 주세요.");
    } finally {
      freeBtn.disabled = false;
      freeBtn.textContent = "무료로 2027 정미년 한 줄 운세 보기";
    }
  });

  function renderFreeResult(data) {
    const { saju, reading } = data;
    document.getElementById("free-pillars").innerHTML = renderPillarsHtml(saju.pillars);
    document.getElementById("free-elements").innerHTML = renderElementBarsHtml(saju.elements);
    document.getElementById("free-keyword").textContent = reading.keyword;
    document.getElementById("free-oneliner").textContent = reading.oneLiner;
    document.getElementById("free-summary").textContent = reading.summary;
    document.getElementById("free-lucky").textContent = `균형 팁: ${reading.luckyHint}`;
    document.getElementById("free-teaser").textContent = reading.previewTeaser;
    freeResultEl.style.display = "block";
    freeResultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // 카드 PNG 다운로드 / 공유 링크 복사
  document.getElementById("btn-download-card").addEventListener("click", () => {
    if (!lastFreeData) return;
    downloadSajuShareCard({
      name: lastFreeData.saju.inputSummary.name,
      dayMasterLabel: lastFreeData.saju.dayMaster.label,
      keyword: lastFreeData.reading.keyword,
      oneLiner: lastFreeData.reading.oneLiner,
      pillars: lastFreeData.saju.pillars,
      ratios: lastFreeData.saju.elements.ratios,
    });
  });

  document.getElementById("btn-copy-share").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}?src=share_free`;
    try {
      await navigator.clipboard.writeText(url);
      alert("공유 링크가 복사되었습니다. 친구나 스레드·인스타에 붙여넣어 보세요!");
      sajuHit("share_copy");
    } catch {
      prompt("아래 링크를 복사해 주세요:", url);
    }
  });

  // 샘플 모달
  const modal = document.getElementById("sample-modal");
  const sampleBody = document.getElementById("sample-modal-body");
  const SAMPLE_CONTENT = {
    basic: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 경庚 일간 · 2027 정미년 심층 리포트 (9,900원)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>원국 요약:</b> 경오·신사·경진·계미 (금 38% · 화 25% · 토 25% · 수 13% · 목 0%)</p>
      <p style="font-size:13.5px;"><b>1. 총운 & 분기별 전략:</b> 1분기에는 고정비·일정 구조를 3가지 핵심 과제로 압축하고, 2분기 오미합(午未合) 시기에 외부 제안과 협업을 넓히는 흐름이 좋습니다.</p>
      <p style="font-size:13.5px;"><b>2. 12개월 흐름표(일부):</b> 3월(관계 확장 81점) · 7월(내실 보강 87점) · 10월(실리 확보 82점)</p>
      <p style="font-size:13.5px;"><b>3. 재물·직장·관계·컨디션 4대 영역 + 행운 습관 5가지:</b> 결제 즉시 전용 페이지에서 전체 12개월 표와 PDF 저장 기능을 열람합니다.</p>
    `,
    premium: `
      <h4 style="margin:0 0 8px;color:var(--gold-bright);">[예시] 1:1 궁합 + 커리어 합본 리포트 (14,900원)</h4>
      <p style="font-size:13.5px;color:var(--muted);">• <b>기본 9,900원 리포트 전체 포함 + 추가 2대 심층 섹션</b></p>
      <p style="font-size:13.5px;"><b>4. 상대방과의 1:1 사주 궁합 분석:</b> 본인 원국과 상대방 원국의 오행 보완도·호흡 점수(예: 91점), 갈등을 줄이는 대화 타이밍, 2027년 함께 추진하기 좋은 시기를 제공합니다.</p>
      <p style="font-size:13.5px;"><b>5. 2027 커리어·수익 포지셔닝 플랜:</b> 상반기 포트폴리오 정리 전략, 하반기 조건 협상 포인트, 잘 맞는 협업 파트너 유형까지 구체적으로 정리합니다.</p>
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

  // 상품 전환 (9,900원 <-> 14,900원)
  const planCards = document.querySelectorAll(".plan-card");
  const partnerBox = document.getElementById("partner-form-box");
  const payBtn = document.getElementById("btn-toss-pay");

  function selectPlan(planKey) {
    selectedPlan = planKey === "premium" ? "premium" : "basic";
    const prod = window.SAJU_CONFIG.PRODUCTS[selectedPlan];
    planCards.forEach((c) => c.classList.toggle("active", c.dataset.plan === selectedPlan));
    partnerBox.style.display = selectedPlan === "premium" ? "block" : "none";
    payBtn.textContent = `${prod.price.toLocaleString("ko-KR")}원 결제하고 리포트 즉시 열람하기`;
    if (paymentMethodWidget && paymentMethodWidget.updateAmount) {
      try {
        paymentMethodWidget.updateAmount(prod.price);
      } catch {}
    }
    sajuHit(selectedPlan === "premium" ? "plan_14900" : "plan_9900");
  }

  planCards.forEach((card) => {
    card.addEventListener("click", () => selectPlan(card.dataset.plan));
  });

  // 결제 요청
  payBtn.addEventListener("click", () => {
    const birthData = getBirthForm();
    if (!birthData.birthDate) {
      alert("위 무료 사주 입력칸에서 본인의 생년월일을 먼저 입력해 주세요.");
      document.getElementById("birth-date").focus();
      return;
    }

    const prod = window.SAJU_CONFIG.PRODUCTS[selectedPlan];
    let partnerData = null;
    if (selectedPlan === "premium") {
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
    paymentWidget
      .requestPayment({
        orderId,
        orderName: prod.name,
        customerName: birthData.name || "정미록 고객",
        successUrl: `${baseUrl}success.html?plan=${encodeURIComponent(selectedPlan)}`,
        failUrl: `${baseUrl}fail.html`,
      })
      .catch((err) => {
        if (err && err.code !== "USER_CANCEL") {
          alert(err.message || "결제 요청 중 오류가 발생했습니다.");
        }
      });
  });
});
