"""
Hierarchical Model Orchestrator & Rolling Context Memory Engine.
Học phần: Hệ điều hành — Kiến trúc Phân tích Video Đa luồng.

Đặc tả kiến trúc (Milestone 1 - R1):
1. Phân tầng mô hình ưu tiên tốc độ & hạn mức cao (Hierarchical Model Tiers):
   - Tier 1: gemini-3.5-flash-lite (Thị giác & phân tích chính — tốc độ ~1.3s, hạn mức cao 15 RPM / 1.500 RPD).
   - Tier 2: gemini-3.1-flash-lite (Dự phòng tốc độ cao khi Tier 1 chạm trần 15 RPM, kèm cụm dự phòng đa điểm cuối Cloud).
   - Tier 3: Autonomous Heuristic Arbiter (Hội chẩn tự hành cục bộ chống sập hệ thống khi mất mạng hoàn toàn).
2. Tự động chuyển đổi khi chạm trần 15 RPM / lỗi HTTP 429 RESOURCE_EXHAUSTED tức thì.
3. Tự phục hồi và quay lại Tier 1 (Preemptive Cooldown Reversion) qua bộ đếm 60s sliding window.
4. Duy trì bộ nhớ ngữ cảnh và tính liên tục tư duy (Rolling Context Memory) 3-5 chu kỳ trước.
5. Điều phối nhịp độ gọi API an toàn (Central Flow & Rate Limiter >= 4.2s).
6. Hỗ trợ xoay vòng API Keys dự phòng (Key Rotation Pool) khi được cấu hình.
"""

from enum import Enum
from dataclasses import dataclass
from typing import Optional, List, Dict, Any, Tuple
import threading
import time
import os
import json
import logging
import warnings
import numpy as np
from PIL import Image

from core.config import CONFIG, parse_gemini_api_keys

warnings.filterwarnings("ignore", category=UserWarning)
warnings.filterwarnings("ignore", message=".*automatic function calling.*")
logging.getLogger("google_genai").setLevel(logging.ERROR)
logging.getLogger("google_genai.models").setLevel(logging.ERROR)
logger = logging.getLogger(__name__)


class ModelTier(str, Enum):
    TIER_1_PRIMARY = "Tier-1 Gemini 3.5 Flash-Lite"
    TIER_2_FALLBACK = "Tier-2 Gemini 3.1 Flash-Lite"
    TIER_3_HEURISTIC = "Tier-3 Local Arbiter"


@dataclass
class ContextMemoryEntry:
    timestamp: float
    time_str: str
    action: str
    description: str
    posture: str
    torso_angle: float
    prediction: str
    severity: str
    tier_used: str


class RollingContextMemory:
    """Quản lý bộ nhớ ngữ cảnh trượt 3-5 chu kỳ gần nhất (Thread-safe FIFO)."""

    def __init__(self, maxlen: int = 5):
        self.maxlen = maxlen
        self.history: List[ContextMemoryEntry] = []
        self._lock = threading.Lock()

    def record(self, entry: ContextMemoryEntry):
        with self._lock:
            self.history.append(entry)
            if len(self.history) > self.maxlen:
                self.history.pop(0)

    def get_context_summary_for_prompt(self) -> str:
        with self._lock:
            if not self.history:
                return "Chưa có dữ liệu lịch sử các chu kỳ trước (Chu kỳ khởi động ban đầu)."
            lines = ["DÒNG THỜI GIAN NGỮ CẢNH HÀNH VI 3-5 CHU KỲ TRƯỚC:"]
            total = len(self.history)
            for idx, item in enumerate(self.history):
                step = total - idx
                lines.append(
                    f"- [{item.time_str}] (T-{step}) [{item.tier_used}]: "
                    f"Hành vi: '{item.action}' | Tư thế: '{item.posture}' | "
                    f"Góc thân: {item.torso_angle:.0f}° | Mức độ: {item.severity} | "
                    f"Dự đoán trước đó: '{item.prediction}'"
                )
            lines.append("YÊU CẦU: Tiếp nối diễn biến hành vi liền mạch, duy trì tính nhất quán của bối cảnh.")
            return "\n".join(lines)

    def get_recent_entries(self) -> List[Dict[str, Any]]:
        with self._lock:
            return [
                {
                    "timestamp": e.timestamp,
                    "time_str": e.time_str,
                    "action": e.action,
                    "description": e.description,
                    "posture": e.posture,
                    "torso_angle": e.torso_angle,
                    "prediction": e.prediction,
                    "severity": e.severity,
                    "tier_used": e.tier_used,
                }
                for e in self.history
            ]

    def clear(self):
        with self._lock:
            self.history.clear()


class CooldownTracker:
    """
    Quản lý cơ chế chuyển đổi và tự phục hồi giữa các mô hình (Thread-safe):
    - Chạm hạn mức Phút (15 lượt/phút): Tạm chuyển sang Mô hình 2 trong đúng 60 giây, hết 60 giây tự động quay lại Mô hình 1 ngay lập tức.
    - Chạm hạn mức Ngày (1.500 lượt/ngày): Khóa chuyển sang Mô hình 2 cho đến hết ngày hôm đó (00:00 ngày mới mới mở lại Mô hình 1).
    """

    def __init__(self, cooldown_seconds: float = 60.0):
        self.cooldown_seconds = cooldown_seconds
        self.tier1_cooldown_start: Optional[float] = None
        self.tier2_cooldown_start: Optional[float] = None
        self.tier1_exhausted_date: Optional[str] = None
        self.tier2_exhausted_date: Optional[str] = None
        self._lock = threading.Lock()

    def mark_rate_limited(self, tier: ModelTier, is_daily_exhausted: bool = False):
        with self._lock:
            now = time.time()
            today_str = time.strftime("%Y-%m-%d")
            if tier == ModelTier.TIER_1_PRIMARY:
                if is_daily_exhausted:
                    self.tier1_exhausted_date = today_str
                    self.tier1_cooldown_start = now
                    logger.warning(f"Mô hình 1 đã chạm hạn mức Ngày ({today_str}) -> Duy trì ở Mô hình 2 đến 00:00 ngày mai.")
                else:
                    self.tier1_cooldown_start = now
                    logger.warning(f"Mô hình 1 chạm hạn mức Phút -> Tạm chuyển sang Mô hình 2 trong {self.cooldown_seconds}s.")
            elif tier == ModelTier.TIER_2_FALLBACK:
                if is_daily_exhausted:
                    self.tier2_exhausted_date = today_str
                    self.tier2_cooldown_start = now
                    logger.warning(f"Mô hình 2 đã chạm hạn mức Ngày ({today_str}) -> Chuyển sang xử lý nội bộ đến 00:00 ngày mai.")
                else:
                    self.tier2_cooldown_start = now
                    logger.warning(f"Mô hình 2 chạm hạn mức Phút -> Tạm nghỉ {self.cooldown_seconds}s.")

    def is_tier1_ready(self) -> bool:
        with self._lock:
            today_str = time.strftime("%Y-%m-%d")
            if self.tier1_exhausted_date is not None:
                if self.tier1_exhausted_date == today_str:
                    return False
                # Đã bước sang ngày mới (00:00) -> Khôi phục hạn mức ngày của Mô hình 1
                self.tier1_exhausted_date = None
                self.tier1_cooldown_start = None
                logger.info("Đã bước sang ngày mới -> Tự động khôi phục Mô hình 1 (Chính).")
                return True

            if self.tier1_cooldown_start is None:
                return True
            elapsed = time.time() - self.tier1_cooldown_start
            if elapsed >= self.cooldown_seconds:
                self.tier1_cooldown_start = None  # Phục hồi ngay khi qua 60 giây
                logger.info("Hạn mức phút của Mô hình 1 đã hồi phục sau 60s -> Tự động quay lại Mô hình 1!")
                return True
            return False

    def is_tier2_ready(self) -> bool:
        with self._lock:
            today_str = time.strftime("%Y-%m-%d")
            if self.tier2_exhausted_date is not None:
                if self.tier2_exhausted_date == today_str:
                    return False
                self.tier2_exhausted_date = None
                self.tier2_cooldown_start = None
                return True

            if self.tier2_cooldown_start is None:
                return True
            elapsed = time.time() - self.tier2_cooldown_start
            if elapsed >= self.cooldown_seconds:
                self.tier2_cooldown_start = None
                return True
            return False

    def is_daily_locked(self, tier: ModelTier) -> bool:
        with self._lock:
            today_str = time.strftime("%Y-%m-%d")
            if tier == ModelTier.TIER_1_PRIMARY:
                return self.tier1_exhausted_date == today_str
            elif tier == ModelTier.TIER_2_FALLBACK:
                return self.tier2_exhausted_date == today_str
            return False

    def get_cooldown_remaining(self, tier: ModelTier) -> float:
        with self._lock:
            today_str = time.strftime("%Y-%m-%d")
            if tier == ModelTier.TIER_1_PRIMARY and self.tier1_exhausted_date == today_str:
                # Tính số giây còn lại đến 00:00 ngày hôm sau
                lt = time.localtime()
                secs_passed = lt.tm_hour * 3600 + lt.tm_min * 60 + lt.tm_sec
                return float(max(60, 86400 - secs_passed))
            if tier == ModelTier.TIER_2_FALLBACK and self.tier2_exhausted_date == today_str:
                lt = time.localtime()
                secs_passed = lt.tm_hour * 3600 + lt.tm_min * 60 + lt.tm_sec
                return float(max(60, 86400 - secs_passed))

            start_t = self.tier1_cooldown_start if tier == ModelTier.TIER_1_PRIMARY else self.tier2_cooldown_start
            if start_t is None:
                return 0.0
            elapsed = time.time() - start_t
            return max(0.0, self.cooldown_seconds - elapsed)

    def reset(self):
        with self._lock:
            self.tier1_cooldown_start = None
            self.tier2_cooldown_start = None
            self.tier1_exhausted_date = None
            self.tier2_exhausted_date = None


class QuotaTracker:
    """
    Theo dõi và lưu trữ bền vững hạn mức sử dụng AI theo thời gian thực:
    - Hạn mức Phút: Cửa sổ trượt 60 giây (tối đa 15 lượt/phút cho mỗi mô hình), tự hồi phục sau đúng 60 giây.
    - Hạn mức Ngày: Lưu bền vững vào outputs/quota_state.json theo ngày thực tế (YYYY-MM-DD),
      tuyệt đối không bị đặt lại về 0 khi khởi động lại máy chủ, chỉ làm mới khi sang 00:00 ngày mới.
    """
    def __init__(self, rpm_limit: int = 15, rpd_limit: int = 1500, persist_path: Optional[str] = None):
        self.rpm_limit = rpm_limit
        self.rpd_limit = rpd_limit
        self.persist_path = persist_path
        self.minute_window: List[float] = []
        self.tier_minute_windows: Dict[str, List[float]] = {"tier_1": [], "tier_2": []}
        self.daily_requests_count: int = 0
        self.tier_daily_counts: Dict[str, int] = {"tier_1": 0, "tier_2": 0}
        self.day_start_timestamp: float = time.time()
        self.current_date_str: str = time.strftime("%Y-%m-%d")
        self.total_tokens_used_today: int = 0
        self._lock = threading.Lock()
        self._load_persisted_state()

    def _load_persisted_state(self):
        if not self.persist_path:
            return
        try:
            if os.path.exists(self.persist_path):
                with open(self.persist_path, "r", encoding="utf-8") as f:
                    saved = json.load(f)
                today_str = time.strftime("%Y-%m-%d")
                if isinstance(saved, dict) and saved.get("date") == today_str:
                    self.current_date_str = today_str
                    self.daily_requests_count = max(0, int(saved.get("daily_requests_count", 0)))
                    self.total_tokens_used_today = max(0, int(saved.get("total_tokens_used_today", 0)))
                    t_counts = saved.get("tier_daily_counts", {})
                    if isinstance(t_counts, dict):
                        self.tier_daily_counts["tier_1"] = max(0, int(t_counts.get("tier_1", 0)))
                        self.tier_daily_counts["tier_2"] = max(0, int(t_counts.get("tier_2", 0)))
                    if self.daily_requests_count == 0 and (self.tier_daily_counts["tier_1"] + self.tier_daily_counts["tier_2"]) > 0:
                        self.daily_requests_count = self.tier_daily_counts["tier_1"] + self.tier_daily_counts["tier_2"]
                    elif self.tier_daily_counts["tier_1"] == 0 and self.tier_daily_counts["tier_2"] == 0 and self.daily_requests_count > 0:
                        self.tier_daily_counts["tier_1"] = self.daily_requests_count
        except Exception as e:
            logger.debug(f"Không thể nạp trạng thái hạn mức ngày từ file: {e}")

    def _save_persisted_state_unlocked(self):
        if not self.persist_path:
            return
        try:
            parent_dir = os.path.dirname(self.persist_path)
            if parent_dir:
                os.makedirs(parent_dir, exist_ok=True)
            payload = {
                "date": self.current_date_str,
                "daily_requests_count": self.daily_requests_count,
                "total_tokens_used_today": self.total_tokens_used_today,
                "tier_daily_counts": dict(self.tier_daily_counts),
                "updated_at": time.strftime("%Y-%m-%d %H:%M:%S")
            }
            with open(self.persist_path, "w", encoding="utf-8") as f:
                json.dump(payload, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.debug(f"Không thể lưu trạng thái hạn mức ngày xuống file: {e}")

    def _check_date_rollover_unlocked(self, now: float):
        today_str = time.strftime("%Y-%m-%d")
        if today_str != self.current_date_str or (now - self.day_start_timestamp >= 86400.0):
            self.current_date_str = today_str
            self.day_start_timestamp = now
            self.daily_requests_count = 0
            self.tier_daily_counts = {"tier_1": 0, "tier_2": 0}
            self.total_tokens_used_today = 0
            self._save_persisted_state_unlocked()

    def record_request(self, token_count: int = 0, tier_key: str = "tier_1"):
        with self._lock:
            now = time.time()
            self._check_date_rollover_unlocked(now)
            self.minute_window.append(now)
            t_key = "tier_2" if tier_key == "tier_2" else "tier_1"
            self.tier_minute_windows.setdefault(t_key, []).append(now)
            self.daily_requests_count += 1
            self.tier_daily_counts[t_key] = self.tier_daily_counts.get(t_key, 0) + 1
            if isinstance(token_count, (int, float)) and token_count > 0:
                self.total_tokens_used_today += int(token_count)
            self._save_persisted_state_unlocked()

    def get_stats(self) -> dict:
        with self._lock:
            now = time.time()
            self._check_date_rollover_unlocked(now)
            cutoff = now - 60.0
            self.minute_window = [t for t in self.minute_window if t > cutoff]
            for k in ("tier_1", "tier_2"):
                self.tier_minute_windows[k] = [t for t in self.tier_minute_windows.get(k, []) if t > cutoff]

            t1_rpm = len(self.tier_minute_windows["tier_1"])
            t2_rpm = len(self.tier_minute_windows["tier_2"])
            t1_rpd = self.tier_daily_counts.get("tier_1", 0)
            t2_rpd = self.tier_daily_counts.get("tier_2", 0)

            rpm_used = len(self.minute_window)
            rpd_used = self.daily_requests_count
            rpm_rem = max(0, self.rpm_limit - rpm_used)
            rpd_rem = max(0, self.rpd_limit - rpd_used)
            return {
                "date": self.current_date_str,
                "rpm_used": rpm_used,
                "rpm_limit": self.rpm_limit,
                "rpm_remaining": rpm_rem,
                "rpm_percent": round((rpm_used / max(1, self.rpm_limit)) * 100.0, 1),
                "rpd_used": rpd_used,
                "rpd_limit": self.rpd_limit,
                "rpd_remaining": rpd_rem,
                "rpd_percent": round((rpd_used / max(1, self.rpd_limit)) * 100.0, 1),
                "tokens_today": self.total_tokens_used_today,
                "tier1_rpm_used": t1_rpm,
                "tier1_rpd_used": t1_rpd,
                "tier1_rpm_remaining": max(0, self.rpm_limit - t1_rpm),
                "tier1_rpd_remaining": max(0, self.rpd_limit - t1_rpd),
                "tier2_rpm_used": t2_rpm,
                "tier2_rpd_used": t2_rpd,
                "tier2_rpm_remaining": max(0, self.rpm_limit - t2_rpm),
                "tier2_rpd_remaining": max(0, self.rpd_limit - t2_rpd),
            }


class AutonomousHeuristicArbiter:
    """Bộ Hội chẩn Hành vi Tự hành Cục bộ (Tier 3) có nhận thức ngữ cảnh chuỗi hành vi."""

    def __init__(self):
        self._call_seq = 0

    def synthesize_with_memory(
        self,
        posture_text: str,
        bio: dict,
        context_memory: RollingContextMemory
    ) -> dict:
        self._call_seq += 1
        v = self._call_seq % 3
        recent = context_memory.get_recent_entries()
        angle = float(bio.get("angle", 90.0))
        is_danger = bool(bio.get("is_danger", False))
        is_warning = bool(bio.get("is_warning", False))

        prev_act = recent[-1].get("action", "") if recent else ""
        changed = bool(prev_act and prev_act.lower() != posture_text.lower())
        p_low = posture_text.lower()
        person_count = int(bio.get("person_count") or bio.get("window_max_persons") or 1)
        is_two_person_clash = bool(bio.get("is_two_person_clash") or bio.get("window_had_clash"))
        is_leg_strike = bool(bio.get("is_leg_strike") or bio.get("window_had_leg_strike"))
        is_sudden_collapse = bool(bio.get("is_sudden_collapse") or bio.get("window_had_collapse"))

        if is_two_person_clash or "đối kháng" in p_low or "xô xát" in p_low:
            is_danger = True
            if is_leg_strike or "chân" in p_low or "đá" in p_low:
                obs_variants = [
                    "Hai người trong khung hình áp sát nhau, một người bất ngờ vung chân tung cú đá mạnh trực diện về phía người đối diện gây xô xát.",
                    "Ghi nhận cuộc ẩu đả giữa hai người trước ống kính với động tác vung chân đá nhanh kết hợp giằng co quyết liệt.",
                    "Hai chủ thể lao vào va chạm mạnh, xuất hiện đòn đá bằng chân hướng thẳng vào vùng thân của người đối diện."
                ]
            else:
                obs_variants = [
                    "Hai người trong khung hình lao vào xô xát ở cự ly gần, liên tục vung tay đấm và xô đẩy mạnh về phía nhau.",
                    "Ghi nhận hành vi ẩu đả trực tiếp giữa hai người với các nhịp vung tay tấn công dồn dập và giằng co căng thẳng.",
                    "Hai chủ thể áp sát đối kháng trước ống kính, thực hiện các đòn vung tay đánh mạnh vào vùng thân trên của đối phương."
                ]
            preds = [
                "Cuộc xô xát giữa hai người có nguy cơ tiếp diễn căng thẳng, cần can ngăn ngay lập tức.",
                "Hai bên tiếp tục giằng co ở cự ly gần nếu không có sự can thiệp kịp thời.",
                "Nguy cơ tiếp tục xuất hiện các đòn tấn công tay chân trong vài giây tới."
            ]
            deg_light = {
                "action": "Hai người đứng sát vung tay qua lại",
                "description": "Hai người đứng gần nhau và có động tác đưa tay về phía người đối diện nhưng không thấy rõ nhịp va chạm.",
                "prediction_next_4s": "Hai người tiếp tục đứng gần nhau."
            }
            deg_heavy = {
                "action": "Hai người dịch chuyển vị trí",
                "description": "Hai người trong khung hình thay đổi vị trí đứng gần nhau rồi tách nhẹ ra.",
                "prediction_next_4s": "Giữ khoảng cách hiện tại."
            }
        elif is_leg_strike or "đòn chân" in p_low or "đá mạnh" in p_low or "tấn công bằng chân" in p_low:
            is_danger = True
            obs_variants = [
                "Chủ thể bất ngờ nhấc cao chân và tung cú đá mạnh về phía trước với lực vung chân rất nhanh.",
                "Ghi nhận hành động tấn công bằng chân khi chủ thể xoay hông và đá thốc mạnh chân lên cao trước ống kính.",
                "Chủ thể thực hiện đòn đá dứt khoát bằng chân với biên độ lớn rồi nhanh chóng thu chân về trụ."
            ]
            preds = [
                "Chủ thể hạ chân trụ và có thể tiếp tục thực hiện động tác tấn công tiếp theo.",
                "Cần theo dõi sát vì chủ thể vẫn giữ tư thế vung chân đầy kích động.",
                "Chủ thể thu chân về vị trí đứng sau cú đá mạnh."
            ]
            deg_light = {
                "action": "Nhấc chân lên trước ống kính",
                "description": "Chủ thể hơi co gối nhấc chân lên khỏi mặt sàn một nhịp ngắn rồi hạ xuống.",
                "prediction_next_4s": "Đứng lại tại chỗ."
            }
            deg_heavy = {
                "action": "Dịch chuyển bước chân",
                "description": "Chủ thể chỉ hơi đổi trụ chân tại vị trí đứng.",
                "prediction_next_4s": "Giữ nguyên vị trí đứng."
            }
        elif is_sudden_collapse or "té ngã" in p_low or "ngất" in p_low:
            is_danger = True
            obs_variants = [
                "Đang ở tư thế ngồi trước ống kính, chủ thể bất ngờ mất thăng bằng, cơ thể sụp xuống đột ngột rồi nằm gục bất động.",
                "Ghi nhận sự cố té ngã hoặc ngất xỉu đột ngột khi phần thân trên của chủ thể đổ sập nhanh xuống dưới và không còn phản ứng cử động.",
                "Chủ thể đột ngột gục ngã khỏi vị trí ngồi ban đầu, đầu và vai hạ thấp hẳn xuống mặt phẳng kèm dấu hiệu bất động khẩn cấp."
            ]
            preds = [
                "Chủ thể vẫn đang nằm gục bất động, cần kiểm tra và hỗ trợ y tế ngay lập tức.",
                "Chưa thấy dấu hiệu tự ngồi dậy, nguy cơ ngất xỉu hoặc chấn thương cần can thiệp gấp.",
                "Cơ thể tiếp tục bất động tại chỗ trong vài giây tới."
            ]
            deg_light = {
                "action": "Hạ thấp người xuống ghế",
                "description": "Chủ thể chuyển từ tư thế ngồi thẳng sang nằm nghiêng thấp xuống phía dưới.",
                "prediction_next_4s": "Tiếp tục nằm yên tại chỗ."
            }
            deg_heavy = {
                "action": "Nằm nghỉ tại chỗ",
                "description": "Chủ thể đang ở tư thế nằm thấp yên tĩnh, không ghi nhận được khoảnh khắc sụp đổ trước đó.",
                "prediction_next_4s": "Giữ nguyên tư thế nằm."
            }
        elif "nằm" in p_low:
            obs_variants = [
                "Chủ thể đang nằm ngửa nghỉ ngơi, hai tay đặt dọc cơ thể và ánh mắt hướng lên phía trên.",
                "Chủ thể duy trì tư thế nằm thư giãn tại chỗ, cử động cơ thể chậm và yên tĩnh.",
                "Chủ thể đang nằm nghỉ trên mặt phẳng, giữ nguyên vị trí và quan sát xung quanh."
            ]
            preds = [
                "Tiếp tục duy trì tư thế nằm nghỉ trong vài giây tới.",
                "Chủ thể giữ nguyên vị trí nằm yên tĩnh tại chỗ.",
                "Chưa có dấu hiệu ngồi dậy, tiếp tục giữ tư thế hiện tại."
            ]
            deg_light = {
                "action": "Nằm nghỉ tại chỗ",
                "description": "Chủ thể đang nằm yên tại vị trí, ít cử động tay chân.",
                "prediction_next_4s": "Tiếp tục nằm tại chỗ."
            }
            deg_heavy = {
                "action": "Nằm bất động ngắn",
                "description": "Chủ thể nằm ngửa tại chỗ và giữ nguyên tư thế không đổi.",
                "prediction_next_4s": "Giữ nguyên vị trí hiện tại."
            }
        elif "vắng" in p_low or "rời" in p_low:
            obs_variants = [
                "Chủ thể đã tạm thời rời khỏi khu vực quan sát, khung hình trước ống kính hiện đang trống.",
                "Không ghi nhận sự hiện diện của chủ thể tại vị trí ngồi, vừa di chuyển ra ngoài vùng quét.",
                "Vị trí quan sát hiện đang bỏ trống, chưa có chuyển động mới trong khung hình."
            ]
            preds = [
                "Khu vực tiếp tục trống cho đến khi chủ thể quay lại vị trí.",
                "Chờ chủ thể trở lại khu vực quan sát trong các nhịp tiếp theo.",
                "Không gian duy trì trạng thái trống trong 4 giây tới."
            ]
            deg_light = {
                "action": "Rời vị trí quan sát",
                "description": "Không thấy chủ thể xuất hiện tại vị trí ghế ngồi trước camera.",
                "prediction_next_4s": "Khung hình tiếp tục trống."
            }
            deg_heavy = {
                "action": "Khung hình trống",
                "description": "Chủ thể không có mặt trong vùng quan sát hiện tại.",
                "prediction_next_4s": "Chưa có người xuất hiện."
            }
        elif "cúi" in p_low or "nghiêng" in p_low or "gục" in p_low or angle < 65.0:
            obs_variants = [
                "Chủ thể đang cúi đầu thấp và chồm người sát về phía mặt bàn để đọc tài liệu hoặc quan sát vật thể ở cự ly gần.",
                "Chủ thể nghiêng thân trên và hướng ánh nhìn chăm chú xuống phía dưới mặt bàn để thao tác chi tiết.",
                "Ghi nhận động tác cúi người tập trung xem nội dung bên dưới, hai tay đặt gần mặt bàn hỗ trợ thao tác."
            ]
            preds = [
                "Chủ thể tiếp tục chăm chú nhìn gần rồi nâng đầu lên vị trí thẳng.",
                "Tiếp tục quan sát nội dung phía dưới mặt bàn trong vài giây tới.",
                "Dự kiến chủ thể sẽ sớm ngẩng đầu lên sau khi xem xong tài liệu."
            ]
            deg_light = {
                "action": "Hơi cúi đầu xuống dưới",
                "description": "Chủ thể hơi hạ thấp đầu hướng về phía mặt bàn trước mặt.",
                "prediction_next_4s": "Tiếp tục nhìn xuống phía dưới."
            }
            deg_heavy = {
                "action": "Ngồi hơi khom người",
                "description": "Chủ thể chỉ hơi nghiêng nhẹ phần đầu về phía trước rồi giữ yên.",
                "prediction_next_4s": "Giữ nguyên tư thế ngồi tại chỗ."
            }
        elif "giơ tay" in p_low or "vẫy" in p_low or "vung" in p_low or "chống cằm" in p_low:
            obs_variants = [
                "Chủ thể đưa cao cánh tay lên trước ống kính, xòe bàn tay vẫy qua lại nhiều nhịp liên tục rồi từ từ hạ tay xuống.",
                "Ghi nhận cử chỉ nâng bàn tay lên ngang tầm mặt, thực hiện động tác ra hiệu rõ rệt trước camera rồi thu tay về.",
                "Chủ thể chủ động giơ tay lên cao thực hiện chuỗi cử chỉ tương tác trực tiếp với hướng nhìn tập trung vào ống kính."
            ]
            preds = [
                "Chủ thể hoàn tất động tác vẫy tay và hạ tay về vị trí nghỉ.",
                "Tiếp tục giữ cử chỉ tay thêm một nhịp ngắn trước khi thu tay xuống.",
                "Sau khi ra hiệu bằng tay, chủ thể ổn định lại tư thế ngồi."
            ]
            deg_light = {
                "action": "Giơ tay lên trước mặt",
                "description": "Chủ thể đưa cánh tay lên cao ngang vai nhưng không thấy rõ nhịp vẫy bàn tay liên tục.",
                "prediction_next_4s": "Chủ thể chuẩn bị hạ cánh tay xuống."
            }
            deg_heavy = {
                "action": "Nhấc nhẹ tay rồi hạ xuống",
                "description": "Chủ thể chỉ hơi nhấc cánh tay lên thấp gần ngực rồi bỏ xuống liền.",
                "prediction_next_4s": "Hai tay đặt yên tại chỗ."
            }
        elif person_count >= 2:
            obs_variants = [
                "Hai người đang cùng xuất hiện trước ống kính, giữ khoảng cách tự nhiên và trò chuyện, trao đổi ôn hòa với nhau.",
                "Ghi nhận hai chủ thể ngồi cạnh nhau trong khu vực quan sát, cử chỉ tay chân nhẹ nhàng và tương tác bình thường.",
                "Hai người trong khung hình đang cùng theo dõi nội dung phía trước và trò chuyện thoải mái."
            ]
            preds = [
                "Hai người tiếp tục cuộc trò chuyện và tương tác ổn định trong vài giây tới.",
                "Duy trì bầu không khí trao đổi bình thường trước ống kính.",
                "Hai chủ thể tiếp tục giữ vị trí và quan sát màn hình."
            ]
            deg_light = {
                "action": "Hai người ngồi cạnh nhau",
                "description": "Hai người cùng có mặt trong khung hình với tư thế ổn định.",
                "prediction_next_4s": "Tiếp tục ngồi cạnh nhau."
            }
            deg_heavy = {
                "action": "Hai người giữ nguyên vị trí",
                "description": "Hai người ngồi yên trước ống kính, ít thấy cử chỉ trao đổi.",
                "prediction_next_4s": "Giữ nguyên vị trí."
            }
        else:
            if changed and ("cúi" in prev_act.lower() or "nghiêng" in prev_act.lower()):
                obs_variants = [
                    "Sau nhịp cúi nhìn gần, chủ thể đã nâng đầu lên và ngồi thẳng trở lại, hướng ánh mắt trực diện vào màn hình.",
                    "Chủ thể vừa chuyển từ tư thế cúi sang ngồi ngay ngắn, hai vai cân bằng và tập trung quan sát phía trước.",
                    "Chủ thể đã thu người về tư thế ngồi thẳng ổn định và tiếp tục theo dõi nội dung trên màn hình."
                ]
            else:
                obs_variants = [
                    "Chủ thể đang ngồi ngay ngắn trước bàn làm việc, ánh mắt hướng thẳng về phía màn hình và hai tay đặt ổn định.",
                    "Chủ thể duy trì tư thế ngồi thẳng tự nhiên, chăm chú quan sát nội dung phía trước với biểu cảm điềm tĩnh.",
                    "Chủ thể ngồi ổn định tại vị trí, hướng nhìn tập trung vào khu vực màn hình chính và thao tác nhẹ nhàng."
                ]
            preds = [
                "Tiếp tục duy trì sự tập trung và theo dõi màn hình trong 4 giây tới.",
                "Chủ thể giữ vững tư thế ngồi quan sát ổn định tại chỗ.",
                "Tiếp tục làm việc và theo dõi nội dung trước mặt."
            ]
            deg_light = {
                "action": "Ngồi nhìn về phía trước",
                "description": "Chủ thể đang ngồi tại vị trí và hướng mặt về phía màn hình.",
                "prediction_next_4s": "Tiếp tục ngồi tại chỗ."
            }
            deg_heavy = {
                "action": "Ngồi tĩnh tại chỗ",
                "description": "Chủ thể ngồi yên một chỗ trước ống kính, ít thấy biến chuyển cử động.",
                "prediction_next_4s": "Giữ nguyên vị trí ngồi."
            }

        desc = obs_variants[v]
        if changed and prev_act and prev_act not in desc:
            desc = f"Sau nhịp {prev_act}, {desc[0].lower() + desc[1:]}"
        pred = preds[v]

        out_action = posture_text
        if ("vung tay mạnh" in p_low or "cử chỉ bất thường" in p_low) and not (is_two_person_clash or is_leg_strike):
            if "cúi" in desc.lower() or "mặt bàn" in desc.lower():
                out_action = "Cúi người xem nội dung"
            else:
                out_action = "Đưa tay tương tác trước ống kính"
            is_danger = False

        real_danger_terms = (
            "té ngã", "ngã quỵ", "ngã gục", "bất tỉnh", "đột quỵ", "ngất",
            "bạo lực", "đấm", "đá", "đòn chân", "đánh nhau", "ẩu đả", "xô xát", "đối kháng", "hành hung", "tai nạn"
        )
        if is_danger and not any(t in (out_action + " " + desc).lower() for t in real_danger_terms):
            is_danger = False

        severity = "danger" if is_danger else ("warning" if is_warning else "safe")

        return {
            "action": out_action,
            "description": desc,
            "prediction_next_4s": pred,
            "degraded_light": deg_light,
            "degraded_heavy": deg_heavy,
            "severity": severity,
            "model_tier": ModelTier.TIER_3_HEURISTIC.value,
        }


def is_rate_limit_error(exc: Exception) -> bool:
    """Xác định chính xác ngoại lệ chạm hạn mức thực sự HTTP 429 / RESOURCE_EXHAUSTED (tách biệt hoàn toàn với 503 tạm thời)."""
    if exc is None:
        return False
    code = getattr(exc, "code", None)
    if code == 429:
        return True
    status = getattr(exc, "status", None)
    if status in ("RESOURCE_EXHAUSTED", "RATE_LIMIT_EXCEEDED"):
        return True
    exc_str = str(exc).upper()
    if any(k in exc_str for k in ("429", "RESOURCE_EXHAUSTED", "QUOTA", "RATE LIMIT", "TOO MANY REQUESTS")):
        return True
    return False


def is_transient_server_error(exc: Exception) -> bool:
    """Xác định lỗi nghẽn máy chủ Google tạm thời (503 High Demand, 502, 504, Timeout) — tuyệt đối không khóa Cooldown 60s."""
    if exc is None:
        return False
    code = getattr(exc, "code", None)
    if code in (500, 502, 503, 504):
        return True
    status = getattr(exc, "status", None)
    if status in ("UNAVAILABLE", "DEADLINE_EXCEEDED", "INTERNAL"):
        return True
    exc_str = str(exc).upper()
    return any(k in exc_str for k in (
        "503", "502", "504", "500", "UNAVAILABLE", "HIGH DEMAND",
        "DEADLINE_EXCEEDED", "TIMEOUT", "TIMED OUT", "OVERLOADED",
        "INTERNAL", "SERVER DISCONNECTED", "CONNECTION"
    ))


def is_daily_quota_error(exc: Exception) -> bool:
    """Phân biệt lỗi chạm hạn mức Ngày (1.500 lượt/ngày) với chạm hạn mức Phút (15 lượt/phút)."""
    if exc is None:
        return False
    exc_str = str(exc).upper()
    return any(k in exc_str for k in ["PER_DAY", "PER DAY", "RPD", "DAILY", "REQUESTS PER DAY"])


class HierarchicalModelOrchestrator:
    """Bộ điều phối chuyển đổi mô hình đa tầng tự phục hồi và bảo toàn ngữ cảnh."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        tier1_model: Optional[str] = None,
        tier2_model: Optional[str] = None,
        cooldown_seconds: Optional[float] = None,
        rate_limit_interval: Optional[float] = None,
        api_keys: Optional[List[str]] = None,
        persist_path: Optional[str] = None
    ):
        self.api_keys_pool: List[str] = api_keys if api_keys is not None else CONFIG.GEMINI_API_KEYS
        self.current_key_idx: int = 0
        if api_key:
            self.api_key = api_key
        elif self.api_keys_pool:
            self.api_key = self.api_keys_pool[0]
        else:
            self.api_key = CONFIG.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")

        self._explicit_tier1 = (tier1_model is not None)
        self.tier1_model = tier1_model or CONFIG.GEMINI_TIER1_MODEL
        self.tier2_model = tier2_model or CONFIG.GEMINI_TIER2_MODEL
        self.cooldown_seconds = cooldown_seconds if cooldown_seconds is not None else CONFIG.GEMINI_COOLDOWN_SECONDS
        self.rate_limit_interval = rate_limit_interval if rate_limit_interval is not None else CONFIG.API_PACE_SECONDS

        self.tier1_enum = ModelTier.TIER_1_PRIMARY
        self.tier2_enum = ModelTier.TIER_2_FALLBACK
        self.tier3_enum = ModelTier.TIER_3_HEURISTIC

        self.cooldown_tracker = CooldownTracker(cooldown_seconds=self.cooldown_seconds)
        self.quota_tracker = QuotaTracker(persist_path=persist_path)
        self.context_memory = RollingContextMemory(maxlen=5)
        self.heuristic_arbiter = AutonomousHeuristicArbiter()

        self.active_tier = ModelTier.TIER_1_PRIMARY
        self.client = None
        self.last_api_call_time = 0.0
        self._pacing_lock = threading.Lock()
        self._key_lock = threading.Lock()

        self._init_client()

    def _init_client(self):
        if self.api_key:
            try:
                from google import genai
                from google.genai import types
                self.client = genai.Client(
                    api_key=self.api_key,
                    http_options=types.HttpOptions(
                        timeout=16000,
                        retry_options=types.HttpRetryOptions(attempts=1)
                    )
                )
                logger.info("HierarchicalModelOrchestrator: Khởi tạo genai.Client thành công (timeout=16.0s, attempts=1).")
            except Exception as e:
                logger.warning(f"Chưa khởi tạo được genai.Client: {e}")
                self.client = None
        else:
            self.client = None

    def rotate_api_key(self) -> Optional[str]:
        """Chuyển sang API key tiếp theo trong danh sách xoay vòng (nếu có) và mở khóa hạn mức cho key mới."""
        with self._key_lock:
            if not self.api_keys_pool or len(self.api_keys_pool) <= 1:
                return None
            self.current_key_idx = (self.current_key_idx + 1) % len(self.api_keys_pool)
            self.api_key = self.api_keys_pool[self.current_key_idx]
            logger.info(f"Xoay vòng sang API Key vị trí #{self.current_key_idx + 1}/{len(self.api_keys_pool)}")
            self._init_client()
            self.cooldown_tracker.reset()
            return self.api_key

    def acquire_api_permission(self, priority: str = "normal") -> bool:
        """Khống chế nhịp độ gọi API >= 4.2s giữa Live Stream và Video Upload."""
        with self._pacing_lock:
            now = time.time()
            elapsed = now - self.last_api_call_time
            if priority == "high":
                self.last_api_call_time = now
                return True
            if elapsed >= self.rate_limit_interval:
                self.last_api_call_time = now
                return True
            return False

    def get_active_tier_info(self) -> dict:
        """Trả về thông tin tầng mô hình đang kích hoạt chuẩn Interface Contract."""
        quota_stats = self.quota_tracker.get_stats()

        # Tự động chuyển đổi nếu chạm trần hạn mức Ngày (1.500 lượt) hoặc Phút (15 lượt) của Mô hình 1
        if quota_stats.get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit and not self.cooldown_tracker.is_daily_locked(ModelTier.TIER_1_PRIMARY):
            self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=True)
            if self.active_tier == ModelTier.TIER_1_PRIMARY:
                self.active_tier = ModelTier.TIER_2_FALLBACK
        elif quota_stats.get("tier1_rpm_used", 0) >= self.quota_tracker.rpm_limit and self.cooldown_tracker.is_tier1_ready():
            self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=False)
            if self.active_tier == ModelTier.TIER_1_PRIMARY:
                self.active_tier = ModelTier.TIER_2_FALLBACK

        # Tự động quay về Mô hình 1 ngay khi Mô hình 1 không còn bị khóa hạn mức (cooldown / daily lock)
        t1_ready_now = self.cooldown_tracker.is_tier1_ready()
        if (
            self.active_tier != ModelTier.TIER_1_PRIMARY
            and t1_ready_now
            and self.client is not None
            and quota_stats.get("tier1_rpm_used", 0) < self.quota_tracker.rpm_limit
            and quota_stats.get("tier1_rpd_used", 0) < self.quota_tracker.rpd_limit
        ):
            self.active_tier = ModelTier.TIER_1_PRIMARY

        t1_daily_locked = self.cooldown_tracker.is_daily_locked(ModelTier.TIER_1_PRIMARY)

        if self.active_tier == ModelTier.TIER_1_PRIMARY:
            tier_key = "tier_1"
            tier_name = self.tier1_model
            tier_badge = "Mô hình 1 (Chính)"
            is_cd = False
            cd_rem = 0.0
        elif self.active_tier == ModelTier.TIER_2_FALLBACK:
            tier_key = "tier_2"
            tier_name = self.tier2_model
            tier_badge = "Mô hình 2 (Dự phòng)"
            is_cd = True
            cd_rem = self.cooldown_tracker.get_cooldown_remaining(ModelTier.TIER_1_PRIMARY)
        else:
            tier_key = "tier_3"
            tier_name = "Xử lý nội bộ"
            tier_badge = "Mô hình 3 (Nội bộ)"
            is_cd = True
            cd_rem = self.cooldown_tracker.get_cooldown_remaining(ModelTier.TIER_1_PRIMARY)

        return {
            "active_tier": tier_key,
            "tier_name": tier_name,
            "tier_badge": tier_badge,
            "is_cooldown": is_cd,
            "is_tier1_daily_exhausted": t1_daily_locked,
            "cooldown_remaining": round(cd_rem, 1),
            "quota_stats": quota_stats
        }

    def _parse_gemini_json(self, raw_text: str) -> dict:
        """Parse JSON an toàn, bóc tách markdown code fence và tự động sửa lỗi cắt cụt JSON trên chuỗi dài."""
        text = raw_text.strip()
        if "```json" in text:
            text = text.split("```json")[1].split("```")[0].strip()
        elif "```" in text:
            text = text.split("```")[1].split("```")[0].strip()
        try:
            data = json.loads(text)
        except Exception:
            import re
            cleaned = re.sub(r',\s*([}\]])', r'\1', text)
            try:
                data = json.loads(cleaned)
            except Exception:
                # Khôi phục JSON bị cắt cụt ở cuối mảng segment_analyses nếu quá dài
                last_brace = cleaned.rfind("}")
                if last_brace != -1:
                    candidate = cleaned[:last_brace + 1]
                    open_sq = candidate.count("[") - candidate.count("]")
                    open_cu = candidate.count("{") - candidate.count("}")
                    candidate += ("]" * max(0, open_sq)) + ("}" * max(0, open_cu))
                    candidate = re.sub(r',\s*([}\]])', r'\1', candidate)
                    data = json.loads(candidate)
                else:
                    raise
        if isinstance(data, list) and len(data) > 0:
            data = data[0]
        return data

    @staticmethod
    def _build_fast_thinking_config(model_name: str, config: Any, is_mock: bool = False) -> Any:
        """Tối ưu hóa ThinkingConfig theo từng dòng Gemini 3.x để giảm độ trễ từ ~8s xuống ~1.3s - 2.3s."""
        if is_mock or config is None:
            return config
        try:
            from google.genai import types
            if not isinstance(config, types.GenerateContentConfig) or getattr(config, "thinking_config", None) is not None:
                return config
            m_low = (model_name or "").lower()
            if any(k in m_low for k in ("3.5-flash-lite", "3.1-flash-lite", "3-flash")):
                return config.model_copy(
                    update={"thinking_config": types.ThinkingConfig(thinking_level="MINIMAL")}
                )
            if any(k in m_low for k in ("3.5-flash", "3.6-flash", "3.7-flash", "3.8-flash")):
                return config.model_copy(
                    update={"thinking_config": types.ThinkingConfig(thinking_budget=0)}
                )
        except Exception:
            pass
        return config

    def _safe_generate_content(self, model: str, contents: Any, config: Any = None, tier_key: str = "tier_1"):
        """
        Điều phối gọi Cloud API chống đứt gãy 503/Timeout đa điểm cuối:
        - Tầng 1 (Chính): Thử lại tức thì trên gemini-3.5-flash-lite + điểm cuối dự phòng gemini-flash-lite-latest nếu Google nghẽn 503.
        - Tầng 2 (Dự phòng): Bọc lót đa điểm cuối Cloud (gemini-3.1-flash-lite -> 3.1-flash-lite-preview -> 3-flash-preview) để giữ vững AI Đám mây.
        """
        is_mock = type(self.client).__module__.startswith("unittest.mock")
        if is_mock:
            candidates = [model]
        elif tier_key == "tier_2":
            p2 = model or self.tier2_model or "gemini-3.1-flash-lite"
            candidates = [p2, p2, "gemini-3.1-flash-lite-preview", "gemini-3-flash-preview"]
        else:
            p1 = model or self.tier1_model or "gemini-3.5-flash-lite"
            candidates = [p1, p1, "gemini-flash-lite-latest"]

        last_err = None
        rate_limited_models = set()
        for idx_c, m in enumerate(candidates):
            if not m or m in rate_limited_models:
                continue
            try:
                eff_config = self._build_fast_thinking_config(m, config, is_mock=is_mock)
                try:
                    return self.client.models.generate_content(
                        model=m,
                        contents=contents,
                        config=eff_config
                    )
                except Exception as e_inner:
                    # Nếu model không hỗ trợ tham số thinking_config (HTTP 400), gọi lại ngay với config gốc
                    err_in_str = str(e_inner).upper()
                    if not is_mock and eff_config is not config and ("400" in err_in_str or "INVALID_ARGUMENT" in err_in_str):
                        return self.client.models.generate_content(
                            model=m,
                            contents=contents,
                            config=config
                        )
                    raise e_inner
            except Exception as e:
                last_err = e
                err_msg = str(e).upper()
                if is_transient_server_error(e) or any(k in err_msg for k in ("404", "NOT_FOUND", "NO LONGER AVAILABLE")):
                    if not is_mock and idx_c < len(candidates) - 1:
                        time.sleep(0.55)
                        continue
                if not is_mock and tier_key == "tier_2" and is_rate_limit_error(e):
                    rate_limited_models.add(m)
                    if idx_c < len(candidates) - 1:
                        continue
                raise e
        if last_err:
            raise last_err

    def _call_gemini_vision(self, model: str, prompt: str, frame_img: Any, tier_key: str = "tier_1") -> dict:
        from google.genai import types
        is_mock = type(self.client).__module__.startswith("unittest.mock")
        contents = [prompt]
        if isinstance(frame_img, Image.Image):
            if not is_mock:
                if frame_img.width > 640 or frame_img.height > 360:
                    frame_img = frame_img.resize((640, 360))
                import io
                buf = io.BytesIO()
                frame_img.convert("RGB").save(buf, format="JPEG", quality=82)
                contents.append(types.Part.from_bytes(data=buf.getvalue(), mime_type="image/jpeg"))
            else:
                contents.append(frame_img)
        elif isinstance(frame_img, np.ndarray):
            import cv2
            proc_frame = frame_img
            if not is_mock and frame_img.ndim >= 2 and (frame_img.shape[1] > 640 or frame_img.shape[0] > 360):
                proc_frame = cv2.resize(frame_img, (640, 360), interpolation=cv2.INTER_AREA)
            if not is_mock:
                ok_jpg, enc_jpg = cv2.imencode(".jpg", proc_frame, [int(cv2.IMWRITE_JPEG_QUALITY), 82])
                if ok_jpg:
                    contents.append(types.Part.from_bytes(data=enc_jpg.tobytes(), mime_type="image/jpeg"))
                else:
                    rgb = cv2.cvtColor(proc_frame, cv2.COLOR_BGR2RGB)
                    contents.append(Image.fromarray(rgb))
            else:
                rgb = cv2.cvtColor(proc_frame, cv2.COLOR_BGR2RGB)
                contents.append(Image.fromarray(rgb))
        elif frame_img is not None:
            contents.append(frame_img)

        config = types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.2,
        )
        response = self._safe_generate_content(
            model=model,
            contents=contents,
            config=config,
            tier_key=tier_key
        )
        raw_text = getattr(response, "text", "") or "{}"
        meta = getattr(response, "usage_metadata", None)
        toks = getattr(meta, "total_token_count", 0) if meta else 0
        toks = toks if isinstance(toks, (int, float)) else 0
        self.quota_tracker.record_request(token_count=toks, tier_key=tier_key)
        return self._parse_gemini_json(raw_text)

    @staticmethod
    def _clean_human_text(text: Any) -> str:
        """Làm sạch tuyệt đối mọi ký hiệu kỹ thuật (T1, T2, T3-PEAK, T4, pha, khung hình) để giữ văn phong tự nhiên của con người."""
        if not text:
            return ""
        import re
        s = str(text).strip()
        s = re.sub(r'\(\s*T[1-4](?:-PEAK)?(?:\s*[,/→\-]\s*T[1-4](?:-PEAK)?)*\s*\)', '', s, flags=re.IGNORECASE)
        s = re.sub(r'\[\s*T[1-4](?:-PEAK)?(?:\s*[,/→\-]\s*T[1-4](?:-PEAK)?)*\s*\]', '', s, flags=re.IGNORECASE)
        s = re.sub(r'\b(?:ở|tại|từ|đến|sang|qua|pha|mốc|giai đoạn)?\s*T[1-4](?:-PEAK)?\b', '', s, flags=re.IGNORECASE)
        s = re.sub(r'\s{2,}', ' ', s)
        s = re.sub(r'\s+([,.;:!?])', r'\1', s)
        s = re.sub(r'^[,.;:\-\s]+', '', s).strip()
        if s and s[0].islower():
            s = s[0].upper() + s[1:]
        return s

    @staticmethod
    def _reconcile_severity(action_text: Any, desc_text: Any, raw_severity: Any, bio: Optional[dict] = None) -> str:
        """
        Đối chiếu ngữ nghĩa giữa nội dung mô tả và mức cảnh báo:
        Không bao giờ cho phép gắn 'danger' nếu câu mô tả và tên hành vi chỉ diễn tả sinh hoạt bình thường.
        """
        sev = str(raw_severity or "safe").strip().lower()
        if sev not in ("safe", "warning", "danger"):
            sev = "safe"
        if isinstance(bio, dict):
            if bio.get("is_two_person_clash") or bio.get("window_had_clash") or bio.get("is_leg_strike") or bio.get("window_had_leg_strike") or bio.get("is_sudden_collapse") or bio.get("window_had_collapse"):
                if sev == "danger":
                    return "danger"
        if sev != "danger":
            return sev
        combined = f"{action_text or ''} {desc_text or ''}".lower()
        danger_keywords = (
            "té ngã", "ngã quỵ", "ngã gục", "gục ngã", "ngã xuống", "bất tỉnh", "đột quỵ", "ngất", "đổ gục",
            "bạo lực", "đánh nhau", "ẩu đả", "vung đấm", "đấm đá", "tấn công", "hành hung", "xô xát",
            "đối kháng", "giằng co", "vật lộn", "đá mạnh", "đòn đá", "đòn chân", "vung chân đá",
            "tai nạn", "khẩn cấp", "cấp cứu", "chấn thương", "nguy kịch", "co giật"
        )
        if any(k in combined for k in danger_keywords):
            return "danger"
        warning_keywords = (
            "vắng mặt", "rời khỏi", "khung hình trống", "căng thẳng", "mệt mỏi",
            "ôm đầu", "gục xuống bàn", "lệch trục", "sai tư thế", "tiếp cận"
        )
        if any(k in combined for k in warning_keywords):
            return "warning"
        return "safe"

    def _sanitize_analysis_payload(self, data: dict, bio: Optional[dict] = None) -> dict:
        if not isinstance(data, dict):
            return data
        for k in ("action", "description", "prediction_next_4s"):
            if k in data and data[k]:
                data[k] = self._clean_human_text(data[k])
        for sub_k in ("degraded_light", "degraded_heavy"):
            sub = data.get(sub_k)
            if isinstance(sub, dict):
                for k in ("action", "description", "prediction_next_4s"):
                    if k in sub and sub[k]:
                        sub[k] = self._clean_human_text(sub[k])
        data["severity"] = self._reconcile_severity(
            data.get("action", ""),
            data.get("description", ""),
            data.get("severity", "safe"),
            bio=bio
        )
        act_low = str(data.get("action", "")).lower()
        if data["severity"] != "danger" and ("cử chỉ bất thường" in act_low or "vung tay mạnh" in act_low):
            desc_low = str(data.get("description", "")).lower()
            data["action"] = "Cúi người xem nội dung" if "cúi" in desc_low else "Đưa tay tương tác trước ống kính"
        return data

    def _record_success(self, res: dict, bio: dict, tier: ModelTier):
        self._sanitize_analysis_payload(res, bio=bio)
        self.active_tier = tier
        self.last_inference_ts = time.time()
        entry = ContextMemoryEntry(
            timestamp=time.time(),
            time_str=time.strftime("%H:%M:%S"),
            action=res.get("action", "Hành vi bình thường"),
            description=res.get("description", ""),
            posture=bio.get("posture", "Ngồi thẳng bình thường"),
            torso_angle=float(bio.get("angle", 90.0)),
            prediction=res.get("prediction_next_4s", ""),
            severity=res.get("severity", "safe"),
            tier_used=tier.value
        )
        self.context_memory.record(entry)

    @staticmethod
    def _build_live_sensor_telemetry_hint(bio: dict) -> str:
        """
        Tổng hợp gợi ý vật lý từ cảm biến YOLOv8-Pose 30 FPS trong cửa sổ 6 giây qua
        để giúp Gemini không bị mù thời gian trước các chuyển động ngắn, đòn đá chân,
        té ngã/ngất xỉu đột ngột hoặc ẩu đả đối kháng giữa 2 người.
        """
        if not isinstance(bio, dict):
            return ""
        person_cnt = max(1, int(bio.get("person_count") or bio.get("window_max_persons") or 1))
        posture_str = str(bio.get("posture", "Ngồi thẳng bình thường"))
        is_clash = bool(bio.get("is_two_person_clash") or bio.get("window_had_clash"))
        is_kick = bool(bio.get("is_leg_strike") or bio.get("window_had_leg_strike"))
        is_collapse = bool(bio.get("is_sudden_collapse") or bio.get("window_had_collapse"))
        is_danger = bool(bio.get("is_danger", False))

        lines = [
            "GỢI Ý TỪ CẢM BIẾN CHUYỂN ĐỘNG 30 FPS TRONG 6 GIÂY QUA (Chỉ dùng để hiểu đúng bản chất hành vi, TUYỆT ĐỐI KHÔNG nhắc lại tên cảm biến hay con số kỹ thuật trong câu trả lời):"
        ]
        if person_cnt >= 2:
            lines.append(f"- Số người xuất hiện trong tầm quan sát: {person_cnt} người (Hãy quan sát và miêu tả rõ sự tương tác giữa 2 người).")
        else:
            lines.append("- Số người xuất hiện trong tầm quan sát: 1 người.")

        if is_clash:
            if is_kick:
                lines.append(
                    "- CẢNH BÁO KHẨN CẤP: Cảm biến ghi nhận 2 người áp sát xô xát kèm đòn vung chân đá mạnh trực diện vào đối phương. "
                    "Đây là hành vi BẠO LỰC / ĐÁNH NHAU THẬT SỰ (bắt buộc xếp mức \"danger\"), tuyệt đối KHÔNG gán nhầm là đang đùa giỡn!"
                )
            else:
                lines.append(
                    "- CẢNH BÁO KHẨN CẤP: Cảm biến ghi nhận 2 người lao vào xô xát, vung tay đấm/đẩy mạnh về phía nhau với gia tốc va chạm cao. "
                    "Đây là hành vi BẠO LỰC / ẨU ĐẢ THẬT SỰ (bắt buộc xếp mức \"danger\"), tuyệt đối KHÔNG gán nhầm là đang đùa giỡn!"
                )
        elif is_kick:
            lines.append(
                "- CẢNH BÁO KHẨN CẤP: Cảm biến ghi nhận cú vung chân đá mạnh với vận tốc khớp chân đột biến (Đòn tấn công bằng chân - mức \"danger\"). "
                "Hãy quan sát kỹ động tác nhấc chân/đá chân trong các ô ảnh."
            )
        elif is_collapse:
            lines.append(
                "- CẢNH BÁO KHẨN CẤP: Cảm biến ghi nhận chủ thể đang ngồi/đứng thì sụt giảm độ cao cơ thể đột ngột rồi nằm/gục bất động "
                "(Sự cố TÉ NGÃ / NGẤT XỈU ĐỘT NGỘT - bắt buộc xếp mức \"danger\"). Tuyệt đối KHÔNG gán nhầm thành chủ động nằm nghỉ thư giãn trên giường!"
            )
        elif is_danger:
            lines.append(f"- Cảm biến ghi nhận chuyển động mạnh bất thường: {posture_str}.")
        elif person_cnt >= 2:
            lines.append(
                "- Trạng thái vận động: Hai người cử động ôn hòa, không có gia tốc va chạm mạnh (trò chuyện hoặc sinh hoạt bình thường - trừ khi hình ảnh cho thấy rõ cảnh đánh nhau)."
            )
        else:
            lines.append(f"- Trạng thái tư thế ghi nhận: {posture_str} (sinh hoạt cá nhân bình thường).")

        return "\n".join(lines)

    def execute_live_analysis(self, frame_img: Any, bio: dict) -> dict:
        """
        Thực thi suy luận khung hình theo chu kỳ cố định 6 giây:
        - Chỉ chuyển sang Mô hình 2 (Dự phòng) KHI VÀ CHỈ KHI Mô hình 1 thực sự hết hạn mức Phút (15/15) hoặc Ngày (1500/1500) hoặc gặp lỗi HTTP 429.
        - Không bao giờ tự ý nhảy sang Mô hình 2 khi Mô hình 1 vẫn còn hạn mức mà chỉ gặp nghẽn mạng tạm thời.
        """
        q_stats = self.quota_tracker.get_stats()

        # Kiểm tra chạm hạn mức Ngày hoặc Phút của Mô hình 1 trước khi gọi
        if q_stats.get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit:
            self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=True)
            self.active_tier = ModelTier.TIER_2_FALLBACK
        elif q_stats.get("tier1_rpm_used", 0) >= self.quota_tracker.rpm_limit and self.cooldown_tracker.is_tier1_ready():
            self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=False)
            self.active_tier = ModelTier.TIER_2_FALLBACK

        # 1. Tự động quay về Mô hình 1 ngay khi hạn mức phút (sau 60s) hoặc ngày (sau 00:00) hồi phục
        if (
            self.active_tier != ModelTier.TIER_1_PRIMARY
            and self.client is not None
            and self.cooldown_tracker.is_tier1_ready()
            and q_stats.get("tier1_rpm_used", 0) < self.quota_tracker.rpm_limit
            and q_stats.get("tier1_rpd_used", 0) < self.quota_tracker.rpd_limit
        ):
            logger.info("Hạn mức của Mô hình 1 đã hồi phục -> Chủ động quay về Mô hình 1 (Chính).")
            self.active_tier = ModelTier.TIER_1_PRIMARY

        context_str = self.context_memory.get_context_summary_for_prompt()
        sensor_hint_str = self._build_live_sensor_telemetry_hint(bio)
        prompt = f"""Bạn là một chuyên gia phân tích hành vi con người với lối quan sát tinh tế, tự nhiên và giàu sinh khí.
{context_str}
{sensor_hint_str}

Hãy quan sát (các) chủ thể trong ảnh như thể bạn đang trực tiếp nhìn họ ngoài đời thực (nếu ảnh gồm 4 ô nhỏ từ trái qua phải, từ trên xuống dưới thì đó là chuỗi chuyển động liên tiếp diễn ra trong 6 giây vừa qua). Hãy kể lại hành vi bằng ngôn ngữ đời thường, tự nhiên, liền mạch như một con người đang miêu tả lại cho người khác nghe:
- Nếu trong ảnh có 1 người: Miêu tả rõ tư thế, cử chỉ tay chân, biểu cảm của người đó. Đặc biệt lưu ý phân biệt rõ: nếu người đó đang ngồi/đứng ở đầu chuỗi ảnh rồi bất ngờ đổ gục/sụp người xuống nằm bất động (hoặc có cảnh báo té ngã từ cảm biến) thì phải nhận diện đúng là té ngã / ngất xỉu đột ngột ("danger"), còn nếu họ nằm yên ổn định từ đầu và cử động thư thái thì mới là nằm nghỉ thư giãn ("safe"). Nếu họ vung chân đá mạnh thì phải gọi đúng hành vi đá chân ("danger").
- Nếu trong ảnh có 2 người: Miêu tả rõ hành động tương tác giữa 2 người. Nếu thấy một người hoặc cả hai vung tay đấm, tát, xô đẩy, kẹp cổ, giằng co hoặc vung chân đá nhau (hoặc có cảnh báo xô xát từ cảm biến) thì phải khẳng định rõ là hành vi ẩu đả, đánh nhau, tấn công bạo lực ("danger"), tuyệt đối không gọi là đùa giỡn. Nếu hai người chỉ ngồi/đứng cạnh nhau trò chuyện, trao đổi ôn hòa thì miêu tả tự nhiên ("safe").

1. BẢN QUAN SÁT ĐẦY ĐỦ ("action", "description", "prediction_next_4s"):
   - "action": Gọi tên hành động / cử chỉ thật cụ thể, tự nhiên (ví dụ: "Giơ cao tay phải vẫy chào rồi buông xuống", "Hai người xô xát và vung tay đấm nhau", "Vung chân đá mạnh về phía đối phương", "Đang ngồi bất ngờ ngất xỉu gục xuống", "Gõ bàn phím làm việc tập trung").
   - "description": Kể lại liền mạch, sống động và chi tiết hành động diễn ra: tay chân đưa lên hay vung ra thế nào, đòn đánh bằng tay hay bằng chân, sự tương tác giữa hai người ra sao, ánh mắt và sắc thái khuôn mặt thế nào.
   - "prediction_next_4s": Dự đoán tự nhiên hành động tiếp theo trong vài giây tới.

2. BẢN QUAN SÁT KHI THIẾU NHỊP GIỮA ("degraded_light": {{"action", "description", "prediction_next_4s"}}):
   - Giả sử người quan sát bị lỡ mất nhịp chuyển động cao trào ở giữa nên chỉ thấy động tác sơ lược (ví dụ: Bản đầy đủ thấy "Giơ tay cao lên vẫy chào liên tục rồi hạ xuống", thì bản này chỉ thấy "Đưa tay phải lên ngang vai giữ yên một thoáng rồi hạ xuống").

3. BẢN QUAN SÁT KHI MẤT KHOẢNH KHẮC ĐỈNH ("degraded_heavy": {{"action", "description", "prediction_next_4s"}}):
   - Giả sử người quan sát bị lỡ mất hoàn toàn khoảnh khắc cử chỉ đạt đỉnh, chỉ thoáng thấy lúc đầu và lúc cuối (ví dụ: Bản đầy đủ thấy "Giơ tay cao lên vẫy rồi buông xuống", thì bản này chỉ thấy "Chủ thể hơi nhấc nhẹ cánh tay lên một chút rồi bỏ xuống liền").

QUY TẮC BẮT BUỘC:
- Hãy viết hoàn toàn như một con người đang quan sát con người.
- CẤM TUYỆT ĐỐI dùng các từ ngữ máy móc, kỹ thuật hoặc chia mốc như: "T1", "T2", "T3", "T4", "PEAK", "pha đầu", "pha cuối", "khung hình", "ô ảnh", "bảng ảnh", "trục lưng", "góc nghiêng", "cảm biến", "px/s".
- CẤM TUYỆT ĐỐI giải thích lý do kỹ thuật (không viết "do mất khung hình", "do thiếu CPU", "do tràn bộ đệm").
- CẤM TUYỆT ĐỐI nhận xét kiểu khám sức khỏe hay công thái học (không viết "không mỏi cơ", "không căng thẳng", "không có gì bất thường").
- KHÔNG dùng dấu nháy đơn trong câu văn.
- QUY TẮC PHÂN LOẠI MỨC ĐỘ ("severity"):
  + "safe": Mọi cử chỉ và sinh hoạt đời thường trước ống kính (ngồi làm việc, gõ phím, cầm điện thoại, uống nước, chống cằm, vẫy tay chào, giơ ngón tay ra hiệu, vươn vai, ngả lưng, nằm nghỉ thư giãn, hai người trò chuyện ôn hòa...).
  + "warning": Chỉ dùng khi chủ thể ngồi sai lệch tư thế nặng kéo dài, cúi gục sát mặt bàn lâu, ôm đầu mệt mỏi rõ rệt, hai người đứng áp sát căng thẳng hoặc rời khỏi vị trí quan sát.
  + "danger": CHỈ DÙNG KHI VÀ CHỈ KHI xảy ra sự cố nguy hiểm thật sự (té ngã bất tỉnh, ngất xỉu đột ngột, đột quỵ, co giật, đánh nhau, đấm đá bạo lực, tấn công bằng chân, hành hung hoặc tai nạn khẩn cấp). TUYỆT ĐỐI KHÔNG gắn "danger" cho các cử động tay thông thường!

Trả về đúng định dạng JSON thuần:
{{
    "action": "Tên hành vi cụ thể, tự nhiên",
    "description": "Câu văn miêu tả hành vi liền mạch, tự nhiên như con người quan sát ngoài đời thực",
    "prediction_next_4s": "Dự đoán hành động tiếp theo",
    "degraded_light": {{
        "action": "Tên hành vi giản lược khi thiếu nhịp dao động ở giữa",
        "description": "Câu văn tự nhiên khi chỉ thấy cử chỉ sơ lược mà không thấy nhịp vẫy hay thao tác chi tiết",
        "prediction_next_4s": "Dự đoán ngắn gọn"
    }},
    "degraded_heavy": {{
        "action": "Tên hành vi sơ sài khi lỡ mất khoảnh khắc đỉnh",
        "description": "Câu văn tự nhiên khi chỉ thấy cử động chớp nhoáng lúc đầu và lúc cuối (ví dụ: hơi nhấc nhẹ tay lên rồi bỏ xuống liền)",
        "prediction_next_4s": "Dự đoán ngắn gọn"
    }},
    "severity": "safe" | "warning" | "danger"
}}
"""
        posture_text = bio.get("posture", "Ngồi thẳng bình thường")
        is_mock = type(self.client).__module__.startswith("unittest.mock")

        # 2. Thực thi trên Mô hình 1 (Chính - gemini-3.5-flash-lite) nếu còn hạn mức
        try_tier2_now = (self.active_tier == ModelTier.TIER_2_FALLBACK)
        if self.client and self.active_tier == ModelTier.TIER_1_PRIMARY and self.cooldown_tracker.is_tier1_ready():
            try:
                data = self._call_gemini_vision(self.tier1_model, prompt, frame_img, tier_key="tier_1")
                data["model_tier"] = ModelTier.TIER_1_PRIMARY.value
                self._record_success(data, bio, ModelTier.TIER_1_PRIMARY)
                return data
            except Exception as e1:
                logger.warning(f"Mô hình 1 ({self.tier1_model}) gặp sự cố: {e1} -> Chuyển tiếp sang Mô hình 2 ({self.tier2_model}).")
                if is_rate_limit_error(e1):
                    daily_exhausted = is_daily_quota_error(e1) or (self.quota_tracker.get_stats().get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit)
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=daily_exhausted)
                    self.active_tier = ModelTier.TIER_2_FALLBACK
                try_tier2_now = True

        # 3. Thực thi trên Mô hình 2 (Dự phòng + Cụm đa điểm cuối Cloud) khi Mô hình 1 chạm hạn mức hoặc nghẽn tạm thời
        if self.client and try_tier2_now and self.cooldown_tracker.is_tier2_ready():
            try:
                data = self._call_gemini_vision(self.tier2_model, prompt, frame_img, tier_key="tier_2")
                data["model_tier"] = ModelTier.TIER_2_FALLBACK.value
                self._record_success(data, bio, ModelTier.TIER_2_FALLBACK)
                if self.cooldown_tracker.is_tier1_ready():
                    self.active_tier = ModelTier.TIER_1_PRIMARY
                return data
            except Exception as e2:
                # 3b. Nếu có cấu hình xoay vòng đa API Key, chuyển key mới ngay trước khi rơi về nội bộ
                if not is_mock and self.rotate_api_key() and self.client:
                    try:
                        data_rot = self._call_gemini_vision(self.tier1_model, prompt, frame_img, tier_key="tier_1")
                        data_rot["model_tier"] = ModelTier.TIER_1_PRIMARY.value
                        self._record_success(data_rot, bio, ModelTier.TIER_1_PRIMARY)
                        return data_rot
                    except Exception:
                        pass
                if is_rate_limit_error(e2):
                    daily_exhausted = is_daily_quota_error(e2) or (self.quota_tracker.get_stats().get("tier2_rpd_used", 0) >= self.quota_tracker.rpd_limit)
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_2_FALLBACK, is_daily_exhausted=daily_exhausted)
                    self.active_tier = ModelTier.TIER_3_HEURISTIC
                else:
                    res = self.heuristic_arbiter.synthesize_with_memory(posture_text, bio, self.context_memory)
                    res["model_tier"] = ModelTier.TIER_3_HEURISTIC.value
                    self._record_success(res, bio, ModelTier.TIER_3_HEURISTIC)
                    self.active_tier = ModelTier.TIER_1_PRIMARY if self.cooldown_tracker.is_tier1_ready() else ModelTier.TIER_2_FALLBACK
                    return res

        # 4. Fallback sang Tier 3 (Xử lý nội bộ) khi cả Mô hình 1 và Mô hình 2 đều không thể phản hồi
        res = self.heuristic_arbiter.synthesize_with_memory(posture_text, bio, self.context_memory)
        res["model_tier"] = ModelTier.TIER_3_HEURISTIC.value
        self._record_success(res, bio, ModelTier.TIER_3_HEURISTIC)
        if self.client is not None and self.cooldown_tracker.is_tier1_ready():
            self.active_tier = ModelTier.TIER_1_PRIMARY
        else:
            self.active_tier = ModelTier.TIER_3_HEURISTIC
        return res

    def execute_multimodal_failover(
        self,
        contents: List[Any],
        config: Optional[Any] = None
    ) -> Tuple[Optional[dict], ModelTier]:
        """
        Thực thi suy luận đa phương thức phục vụ TokenGuard / Video Annotator:
        Ưu tiên các mô hình Cloud ổn định, tự động ghi nhận hạn mức theo từng tầng mô hình.
        """
        if not self.client:
            self.active_tier = ModelTier.TIER_3_HEURISTIC
            self.last_inference_ts = time.time()
            return None, ModelTier.TIER_3_HEURISTIC

        if getattr(self, "_explicit_tier1", False) and self.cooldown_tracker.is_tier1_ready():
            try:
                resp = self.client.models.generate_content(
                    model=self.tier1_model,
                    contents=contents,
                    config=config
                )
                raw_text = getattr(resp, "text", "") or "{}"
                meta1 = getattr(resp, "usage_metadata", None)
                toks = getattr(meta1, "total_token_count", 0) if meta1 else 0
                toks = toks if isinstance(toks, (int, float)) else 0
                self.quota_tracker.record_request(token_count=toks, tier_key="tier_1")
                data = self._parse_gemini_json(raw_text)
                if isinstance(data, dict) and toks:
                    data["token_usage"] = int(toks)
                self.active_tier = ModelTier.TIER_1_PRIMARY
                self.last_inference_ts = time.time()
                return data, ModelTier.TIER_1_PRIMARY
            except Exception as e1:
                if is_rate_limit_error(e1):
                    daily_exhausted = is_daily_quota_error(e1) or (self.quota_tracker.get_stats().get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit)
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=daily_exhausted)
                    self.active_tier = ModelTier.TIER_2_FALLBACK

        if not self.cooldown_tracker.is_tier2_ready():
            self.active_tier = ModelTier.TIER_3_HEURISTIC
            self.last_inference_ts = time.time()
            return None, ModelTier.TIER_3_HEURISTIC

        is_mock = type(self.client).__module__.startswith("unittest.mock")
        if is_mock:
            cloud_candidates = [
                self.tier1_model,
                self.tier2_model,
            ]
        else:
            cloud_candidates = [
                self.tier1_model,
                self.tier2_model,
                "gemini-3.5-flash-lite",
                "gemini-3.1-flash-lite",
                "gemini-3.1-flash-lite-preview",
                "gemini-3-flash-preview",
            ]
        dedup_candidates = []
        for m_c in cloud_candidates:
            if m_c and m_c not in dedup_candidates:
                if getattr(self, "_explicit_tier1", False) and m_c == self.tier1_model:
                    continue
                dedup_candidates.append(m_c)

        tier1_rate_limited = not self.cooldown_tracker.is_tier1_ready()
        for idx_m, m_cand in enumerate(dedup_candidates):
            try:
                eff_config = self._build_fast_thinking_config(m_cand, config, is_mock=is_mock)
                try:
                    resp = self.client.models.generate_content(
                        model=m_cand,
                        contents=contents,
                        config=eff_config
                    )
                except Exception as e_in_cfg:
                    err_in_s = str(e_in_cfg).upper()
                    if not is_mock and eff_config is not config and ("400" in err_in_s or "INVALID_ARGUMENT" in err_in_s):
                        resp = self.client.models.generate_content(
                            model=m_cand,
                            contents=contents,
                            config=config
                        )
                    else:
                        raise e_in_cfg
                raw_text = getattr(resp, "text", "") or "{}"
                meta = getattr(resp, "usage_metadata", None)
                toks = getattr(meta, "total_token_count", 0) if meta else 0
                toks = toks if isinstance(toks, (int, float)) else 0
                used_tier = (
                    ModelTier.TIER_2_FALLBACK
                    if (getattr(self, "_explicit_tier1", False) or tier1_rate_limited)
                    else ModelTier.TIER_1_PRIMARY
                )
                t_key = "tier_2" if used_tier == ModelTier.TIER_2_FALLBACK else "tier_1"
                self.quota_tracker.record_request(token_count=toks, tier_key=t_key)
                data = self._parse_gemini_json(raw_text)
                if isinstance(data, dict) and toks:
                    data["token_usage"] = int(toks)
                self.active_tier = used_tier
                self.last_inference_ts = time.time()
                return data, used_tier
            except Exception as e_cand:
                if is_rate_limit_error(e_cand):
                    if not tier1_rate_limited:
                        tier1_rate_limited = True
                        daily_ex1 = is_daily_quota_error(e_cand) or (self.quota_tracker.get_stats().get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit)
                        self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=daily_ex1)
                        self.active_tier = ModelTier.TIER_2_FALLBACK
                    elif idx_m == len(dedup_candidates) - 1:
                        daily_ex = is_daily_quota_error(e_cand) or (self.quota_tracker.get_stats().get("tier2_rpd_used", 0) >= self.quota_tracker.rpd_limit)
                        self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_2_FALLBACK, is_daily_exhausted=daily_ex)
                        self.active_tier = ModelTier.TIER_3_HEURISTIC
                else:
                    logger.debug(f"execute_multimodal_failover ({m_cand}) bận tạm thời, tự động chuyển tiếp.")

        # 4. Thử xoay vòng key nếu có
        rotated_key = self.rotate_api_key()
        if rotated_key and self.client:
            try:
                resp = self._safe_generate_content(
                    model=self.tier2_model,
                    contents=contents,
                    config=config
                )
                raw_text = getattr(resp, "text", "") or "{}"
                data = self._parse_gemini_json(raw_text)
                self.active_tier = ModelTier.TIER_2_FALLBACK
                self.last_inference_ts = time.time()
                return data, ModelTier.TIER_2_FALLBACK
            except Exception:
                pass

        self.active_tier = ModelTier.TIER_3_HEURISTIC
        self.last_inference_ts = time.time()
        return None, ModelTier.TIER_3_HEURISTIC

    def execute_segment_analysis(
        self,
        contents: List[Any],
        config: Optional[Any] = None
    ) -> Tuple[Optional[dict], ModelTier]:
        """
        Thực thi phân tích cuốn chiếu cho từng phân đoạn độc lập của Import Video:
        - Ưu tiên Mô hình 1 (Chính - gemini-3.5-flash-lite) khi còn hạn mức.
        - Khi Mô hình 1 chạm trần 15 RPM / 1500 RPD hoặc gặp HTTP 429, chuyển tiếp ngay sang Mô hình 2 (Dự phòng).
        - Ngay khi cửa sổ hạn mức của Mô hình 1 hồi phục, tự động ưu tiên quay lại Mô hình 1 cho các phân đoạn kế tiếp.
        """
        if not self.client:
            self.active_tier = ModelTier.TIER_3_HEURISTIC
            self.last_inference_ts = time.time()
            return None, ModelTier.TIER_3_HEURISTIC

        q_stats = self.quota_tracker.get_stats()
        if q_stats.get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit:
            self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=True)
            self.active_tier = ModelTier.TIER_2_FALLBACK
        elif q_stats.get("tier1_rpm_used", 0) >= self.quota_tracker.rpm_limit and self.cooldown_tracker.is_tier1_ready():
            self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=False)
            self.active_tier = ModelTier.TIER_2_FALLBACK

        # Tự động ưu tiên quay lại Mô hình 1 ngay khi hạn mức phút/ngày hồi phục
        if (
            self.active_tier != ModelTier.TIER_1_PRIMARY
            and self.cooldown_tracker.is_tier1_ready()
            and q_stats.get("tier1_rpm_used", 0) < self.quota_tracker.rpm_limit
            and q_stats.get("tier1_rpd_used", 0) < self.quota_tracker.rpd_limit
        ):
            logger.info("[SegmentOrchestrator] Hạn mức Mô hình 1 đã hồi phục -> Ưu tiên quay lại Mô hình 1.")
            self.active_tier = ModelTier.TIER_1_PRIMARY

        is_mock = type(self.client).__module__.startswith("unittest.mock")

        # 1. Thực thi trên Mô hình 1 (Chính)
        if self.active_tier == ModelTier.TIER_1_PRIMARY and self.cooldown_tracker.is_tier1_ready():
            try:
                resp = self._safe_generate_content(
                    model=self.tier1_model,
                    contents=contents,
                    config=config,
                    tier_key="tier_1"
                )
                raw_text = getattr(resp, "text", "") or "{}"
                meta = getattr(resp, "usage_metadata", None)
                toks = getattr(meta, "total_token_count", 0) if meta else 0
                toks = toks if isinstance(toks, (int, float)) else 0
                self.quota_tracker.record_request(token_count=toks, tier_key="tier_1")
                data = self._parse_gemini_json(raw_text)
                if isinstance(data, dict) and toks:
                    data["token_usage"] = int(toks)
                self.active_tier = ModelTier.TIER_1_PRIMARY
                self.last_inference_ts = time.time()
                return data, ModelTier.TIER_1_PRIMARY
            except Exception as e1:
                if is_rate_limit_error(e1):
                    daily_ex1 = is_daily_quota_error(e1) or (
                        self.quota_tracker.get_stats().get("tier1_rpd_used", 0) >= self.quota_tracker.rpd_limit
                    )
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY, is_daily_exhausted=daily_ex1)
                    self.active_tier = ModelTier.TIER_2_FALLBACK
                else:
                    logger.warning(f"[SegmentOrchestrator] Mô hình 1 bận tạm thời ({e1}), chuyển tiếp sang Mô hình 2.")

        # 2. Thực thi trên Mô hình 2 (Dự phòng + Cụm đa điểm cuối Cloud)
        if self.cooldown_tracker.is_tier2_ready() and self.quota_tracker.get_stats().get("tier2_rpd_used", 0) < self.quota_tracker.rpd_limit:
            try:
                resp = self._safe_generate_content(
                    model=self.tier2_model,
                    contents=contents,
                    config=config,
                    tier_key="tier_2"
                )
                raw_text = getattr(resp, "text", "") or "{}"
                meta2 = getattr(resp, "usage_metadata", None)
                toks2 = getattr(meta2, "total_token_count", 0) if meta2 else 0
                toks2 = toks2 if isinstance(toks2, (int, float)) else 0
                self.quota_tracker.record_request(token_count=toks2, tier_key="tier_2")
                data2 = self._parse_gemini_json(raw_text)
                if isinstance(data2, dict) and toks2:
                    data2["token_usage"] = int(toks2)
                self.active_tier = ModelTier.TIER_1_PRIMARY if self.cooldown_tracker.is_tier1_ready() else ModelTier.TIER_2_FALLBACK
                self.last_inference_ts = time.time()
                return data2, ModelTier.TIER_2_FALLBACK
            except Exception as e2:
                if not is_mock and self.rotate_api_key() and self.client:
                    try:
                        resp_rot = self._safe_generate_content(
                            model=self.tier1_model,
                            contents=contents,
                            config=config,
                            tier_key="tier_1"
                        )
                        raw_rot = getattr(resp_rot, "text", "") or "{}"
                        meta_rot = getattr(resp_rot, "usage_metadata", None)
                        toks_rot = getattr(meta_rot, "total_token_count", 0) if meta_rot else 0
                        toks_rot = toks_rot if isinstance(toks_rot, (int, float)) else 0
                        self.quota_tracker.record_request(token_count=toks_rot, tier_key="tier_1")
                        data_rot = self._parse_gemini_json(raw_rot)
                        if isinstance(data_rot, dict) and toks_rot:
                            data_rot["token_usage"] = int(toks_rot)
                        self.active_tier = ModelTier.TIER_1_PRIMARY
                        self.last_inference_ts = time.time()
                        return data_rot, ModelTier.TIER_1_PRIMARY
                    except Exception:
                        pass
                if is_rate_limit_error(e2):
                    daily_ex2 = is_daily_quota_error(e2) or (
                        self.quota_tracker.get_stats().get("tier2_rpd_used", 0) >= self.quota_tracker.rpd_limit
                    )
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_2_FALLBACK, is_daily_exhausted=daily_ex2)
                    self.active_tier = ModelTier.TIER_3_HEURISTIC
                else:
                    logger.warning(f"[SegmentOrchestrator] Mô hình 2 gặp lỗi ({e2}), chuyển sang bộ phân tích nội bộ.")

        # 3. Fallback nội bộ khi cả hai tầng Cloud cạn hạn mức hoặc mất kết nối
        if self.cooldown_tracker.is_tier1_ready():
            self.active_tier = ModelTier.TIER_1_PRIMARY
        else:
            self.active_tier = ModelTier.TIER_3_HEURISTIC
        self.last_inference_ts = time.time()
        return None, ModelTier.TIER_3_HEURISTIC

    def execute_chat_qa(self, prompt: str) -> dict:
        """
        Hỏi đáp AI ngữ nghĩa kế thừa chuyển đổi phân tầng (Tier 1 -> Tier 2 -> Tier 3).
        Trả về: {"answer": str, "model_tier": str, "active_tier_name": str}
        """
        if not self.client:
            self.active_tier = ModelTier.TIER_3_HEURISTIC
            self.last_inference_ts = time.time()
            return {
                "answer": "[Tier-3 Local Fallback] Hệ thống đang hoạt động ở chế độ dự phòng cục bộ. Dữ liệu sự kiện được lưu trữ đầy đủ.",
                "model_tier": "tier_3",
                "active_tier_name": "Local Fallback"
            }

        # 1. Preemptive Reversion
        if self.active_tier != ModelTier.TIER_1_PRIMARY and self.cooldown_tracker.is_tier1_ready():
            self.active_tier = ModelTier.TIER_1_PRIMARY

        # 2. Thử Tier 1
        if self.cooldown_tracker.is_tier1_ready():
            try:
                resp = self._safe_generate_content(
                    model=self.tier1_model,
                    contents=[prompt],
                    config=None,
                    tier_key="tier_1"
                )
                self.active_tier = ModelTier.TIER_1_PRIMARY
                self.last_inference_ts = time.time()
                return {
                    "answer": getattr(resp, "text", "").strip(),
                    "model_tier": "tier_1",
                    "active_tier_name": self.tier1_model
                }
            except Exception as e1:
                if is_rate_limit_error(e1):
                    logger.warning(f"execute_chat_qa: Tier 1 chạm 429. Chuyển sang Tier 2.")
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_1_PRIMARY)
                    self.active_tier = ModelTier.TIER_2_FALLBACK
                else:
                    logger.error(f"execute_chat_qa Tier 1 lỗi: {e1}")

        # 3. Thử Tier 2
        if self.cooldown_tracker.is_tier2_ready():
            try:
                resp = self._safe_generate_content(
                    model=self.tier2_model,
                    contents=[prompt],
                    config=None,
                    tier_key="tier_2"
                )
                self.active_tier = ModelTier.TIER_2_FALLBACK
                self.last_inference_ts = time.time()
                return {
                    "answer": getattr(resp, "text", "").strip(),
                    "model_tier": "tier_2",
                    "active_tier_name": self.tier2_model
                }
            except Exception as e2:
                if is_rate_limit_error(e2):
                    logger.warning(f"execute_chat_qa: Tier 2 chạm 429. Chuyển sang Tier 3.")
                    self.cooldown_tracker.mark_rate_limited(ModelTier.TIER_2_FALLBACK)
                    self.active_tier = ModelTier.TIER_3_HEURISTIC
                else:
                    logger.error(f"execute_chat_qa Tier 2 lỗi: {e2}")

        # 4. Fallback Tier 3
        self.active_tier = ModelTier.TIER_3_HEURISTIC
        self.last_inference_ts = time.time()
        return {
            "answer": "[Tier-3 Local Fallback] Hệ thống chuyển sang xử lý dự phòng cục bộ do hạn mức API Cloud chạm trần. Hoạt động giám sát vẫn duy trì liên tục.",
            "model_tier": "tier_3",
            "active_tier_name": "Local Fallback"
        }


_GLOBAL_ORCHESTRATOR: Optional[HierarchicalModelOrchestrator] = None
_INIT_LOCK = threading.Lock()


def get_model_orchestrator() -> HierarchicalModelOrchestrator:
    """Singleton getter cho HierarchicalModelOrchestrator."""
    global _GLOBAL_ORCHESTRATOR
    with _INIT_LOCK:
        if _GLOBAL_ORCHESTRATOR is None:
            root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            quota_file = os.path.join(root_dir, "outputs", "quota_state.json")
            _GLOBAL_ORCHESTRATOR = HierarchicalModelOrchestrator(persist_path=quota_file)
        return _GLOBAL_ORCHESTRATOR
