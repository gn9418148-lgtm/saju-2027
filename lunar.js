(function (global) {
  // 한국 KST(단기, ICU u-ca-dangi) 기준 음력(평달/윤달) <-> 양력 변환 모듈 (1919-2027)
  // 생성기: /Users/songeel/Projects/saju-2027/tools/gen_korean_lunar_table.mjs (수동 편집 금지)
  var LUNAR_MIN_YEAR = 1919;
  var LUNAR_MAX_YEAR = 2027;
  // 각 행: [음력 1월 1일 양력 JDN, 윤달 월번호(0=없음), 월 대소 비트마스크(1=30일, 0=29일)]
  var LUNAR_TABLE = [[2421991,7,6994],[2422375,0,3474],[2422729,0,3365],[2423083,5,6733],[2423467,0,2390],[2423821,0,693],[2424175,4,5549],[2424560,0,1748],[2424914,0,3497],[2425269,2,7570],[2425653,0,3730],[2426007,6,3366],[2426390,0,1319],[2426744,0,2647],[2427099,5,4790],[2427483,0,2778],[2427838,0,1748],[2428192,3,3753],[2428576,0,1865],[2428930,7,5779],[2429314,0,2707],[2429668,0,1323],[2430022,6,2651],[2430406,0,2413],[2430761,0,2922],[2431116,4,6996],[2431500,0,2980],[2431854,0,2889],[2432208,2,6803],[2432592,0,2709],[2432946,7,5419],[2433330,0,1325],[2433684,0,2733],[2434039,5,5482],[2434423,0,3506],[2434778,0,3492],[2435132,3,7497],[2435516,0,3402],[2435870,8,6805],[2436254,0,2710],[2436608,0,1366],[2436962,6,2741],[2437346,0,2773],[2437701,0,1746],[2438055,4,3749],[2438439,0,3749],[2438794,0,3658],[2439148,3,3222],[2439531,0,2715],[2439886,7,5462],[2440270,0,1386],[2440624,0,2905],[2440979,5,5970],[2441363,0,1874],[2441717,0,1829],[2442071,4,5707],[2442455,0,2635],[2442809,8,4779],[2443193,0,685],[2443547,0,1387],[2443902,6,2921],[2444286,0,3497],[2444641,0,3474],[2444995,4,6949],[2445379,0,3365],[2445733,10,6733],[2446117,0,2646],[2446471,0,694],[2446825,6,5549],[2447210,0,1748],[2447564,0,3497],[2447919,5,7570],[2448303,0,3730],[2448657,0,3366],[2449011,3,2646],[2449394,0,2647],[2449749,8,4790],[2450133,0,2906],[2450488,0,1748],[2450842,5,3785],[2451226,0,1865],[2451580,0,1683],[2451934,4,5415],[2452318,0,1323],[2452672,0,2651],[2453027,2,5466],[2453411,0,874],[2453765,7,6997],[2454150,0,2980],[2454504,0,2889],[2454858,5,6803],[2455242,0,2709],[2455596,0,1325],[2455950,3,2653],[2456334,0,2733],[2456689,9,5546],[2457073,0,1490],[2457427,0,3493],[2457782,5,7497],[2458166,0,3402],[2458520,0,2709],[2458874,4,5421],[2459258,0,1366],[2459612,0,2741],[2459967,2,5546],[2460351,0,1746],[2460705,6,3749],[2461089,0,3749],[2461444,0,3658]];

  function _pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function _toIso(y, m, d) {
    return y + "-" + _pad2(m) + "-" + _pad2(d);
  }

  function _toJdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return (
      d +
      Math.floor((153 * mm + 2) / 5) +
      365 * yy +
      Math.floor(yy / 4) -
      Math.floor(yy / 100) +
      Math.floor(yy / 400) -
      32045
    );
  }

  function _fromJdn(jdn) {
    var a = jdn + 32044;
    var b = Math.floor((4 * a + 3) / 146097);
    var c = a - Math.floor((146097 * b) / 4);
    var d = Math.floor((4 * c + 3) / 1461);
    var e = c - Math.floor((1461 * d) / 4);
    var m = Math.floor((5 * e + 2) / 153);
    var day = e - Math.floor((153 * m + 2) / 5) + 1;
    var month = m + 3 - 12 * Math.floor(m / 10);
    var year = 100 * b + d - 4800 + Math.floor(m / 10);
    return { y: year, m: month, d: day };
  }

  function _isValidSolar(y, m, d) {
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d;
  }

  function getLunarLeapMonth(lunarYear) {
    var y = Number(lunarYear);
    if (!Number.isInteger(y) || y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR) return -1;
    return LUNAR_TABLE[y - LUNAR_MIN_YEAR][1];
  }

  function _monthSlotIndex(lunarYear, lunarMonth, isLeap) {
    var lm = getLunarLeapMonth(lunarYear);
    if (lm < 0) return -1;
    var m = Number(lunarMonth);
    if (!Number.isInteger(m) || m < 1 || m > 12) return -1;
    if (isLeap) {
      if (lm !== m) return -1;
      return m; // 평달 1..m (0..m-1) 다음 슬롯 = m
    }
    return lm > 0 && m > lm ? m : m - 1;
  }

  function getLunarMonthDays(lunarYear, lunarMonth, isLeap) {
    var y = Number(lunarYear);
    if (!Number.isInteger(y) || y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR) return 0;
    var idx = _monthSlotIndex(y, lunarMonth, Boolean(isLeap));
    if (idx < 0) return 0;
    var mask = LUNAR_TABLE[y - LUNAR_MIN_YEAR][2];
    return (mask & (1 << idx)) ? 30 : 29;
  }

  function lunarToSolar(lunarYear, lunarMonth, lunarDay, isLeap) {
    var y = Number(lunarYear);
    var m = Number(lunarMonth);
    var d = Number(lunarDay);
    var leap = Boolean(isLeap);

    if (!Number.isInteger(y) || y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR) {
      return {
        ok: false,
        code: "OUT_OF_RANGE",
        message: "음력 변환은 " + LUNAR_MIN_YEAR + "년-" + LUNAR_MAX_YEAR + "년 범위만 지원해요.",
      };
    }
    if (!Number.isInteger(m) || m < 1 || m > 12) {
      return {
        ok: false,
        code: "INVALID_LUNAR_MONTH",
        message: "월은 1월-12월 사이로 입력해 주세요.",
      };
    }

    var lm = getLunarLeapMonth(y);
    if (leap) {
      if (lm === 0) {
        return {
          ok: false,
          code: "NO_LEAP_MONTH",
          leapMonthOfYear: 0,
          message: y + "년은 윤달이 없는 해예요. 음력(평달)을 선택해 주세요.",
        };
      }
      if (lm !== m) {
        return {
          ok: false,
          code: "WRONG_LEAP_MONTH",
          leapMonthOfYear: lm,
          message: y + "년의 윤달은 윤" + lm + "월이에요. 평달인지 윤" + lm + "월인지 확인해 주세요.",
        };
      }
    }

    var maxDay = getLunarMonthDays(y, m, leap);
    if (!Number.isInteger(d) || d < 1 || d > maxDay) {
      return {
        ok: false,
        code: "INVALID_LUNAR_DAY",
        maxDay: maxDay,
        message: "음력 " + y + "년 " + (leap ? "윤" : "") + m + "월은 " + maxDay + "일까지예요.",
      };
    }

    var row = LUNAR_TABLE[y - LUNAR_MIN_YEAR];
    var mask = row[2];
    var targetSlot = _monthSlotIndex(y, m, leap);
    var offset = 0;
    for (var i = 0; i < targetSlot; i++) {
      offset += (mask & (1 << i)) ? 30 : 29;
    }
    offset += d - 1;
    var solar = _fromJdn(row[0] + offset);
    var iso = _toIso(solar.y, solar.m, solar.d);
    var lunarIso = _toIso(y, m, d);
    return {
      ok: true,
      y: solar.y,
      m: solar.m,
      d: solar.d,
      iso: iso,
      lunarIso: lunarIso,
      isLeap: leap,
      lunarLabel: "음력 " + y + "년 " + m + "월 " + d + "일(" + (leap ? "윤달" : "평달") + ")",
    };
  }

  function solarToLunar(solarYear, solarMonth, solarDay) {
    var y = Number(solarYear);
    var m = Number(solarMonth);
    var d = Number(solarDay);
    if (!_isValidSolar(y, m, d)) {
      return { ok: false, code: "INVALID_SOLAR_DATE", message: "올바른 양력 날짜가 아니에요." };
    }
    var targetJdn = _toJdn(y, m, d);
    if (targetJdn < LUNAR_TABLE[0][0]) {
      return { ok: false, code: "OUT_OF_RANGE", message: "지원 범위 이전 날짜예요." };
    }

    var lo = 0;
    var hi = LUNAR_TABLE.length - 1;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (LUNAR_TABLE[mid][0] <= targetJdn) lo = mid;
      else hi = mid - 1;
    }

    var row = LUNAR_TABLE[lo];
    var ly = LUNAR_MIN_YEAR + lo;
    var lm = row[1];
    var mask = row[2];
    var totalSlots = lm > 0 ? 13 : 12;
    var rem = targetJdn - row[0];
    var curM = 1;
    var curLeap = false;

    for (var s = 0; s < totalSlots; s++) {
      var days = (mask & (1 << s)) ? 30 : 29;
      if (rem < days) {
        var ld = rem + 1;
        return {
          ok: true,
          y: ly,
          m: curM,
          d: ld,
          isLeap: curLeap,
          iso: _toIso(ly, curM, ld),
          label: "음력 " + ly + "년 " + curM + "월 " + ld + "일(" + (curLeap ? "윤달" : "평달") + ")",
        };
      }
      rem -= days;
      if (lm > 0 && curM === lm && !curLeap) {
        curLeap = true;
      } else {
        curLeap = false;
        curM += 1;
      }
    }
    return { ok: false, code: "OUT_OF_RANGE", message: "지원 범위 이후 날짜예요." };
  }

  global.SAJU_LUNAR = {
    LUNAR_MIN_YEAR: LUNAR_MIN_YEAR,
    LUNAR_MAX_YEAR: LUNAR_MAX_YEAR,
    getLunarLeapMonth: getLunarLeapMonth,
    getLunarMonthDays: getLunarMonthDays,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
  };
})(typeof window !== "undefined" ? window : globalThis);
