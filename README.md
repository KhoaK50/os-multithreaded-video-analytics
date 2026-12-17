# Phân tích, nhận dạng hành vi thông qua live camera và video được trích xuất từ một số nền tảng nhất định

**Nhóm 5** — Hệ thống phân tích hành vi đa luồng trên nền FastAPI, điều phối các luồng thu nhận, suy luận và kết xuất qua hàng đợi giới hạn `ThreadSafeBoundedBuffer` (`threading.Lock` + `threading.Condition`). Lớp xử lý cục bộ sử dụng `YOLOv8-Pose` (17 khớp xương) kết hợp tính toán động học và luồng quang học để phát hiện tư thế, té ngã và va chạm; các khung hình đại diện kèm chỉ số động học được gửi tới **Gemini API** (mô hình đa phương thức đám mây) để phân tích ngữ cảnh và diễn giải hành vi, có dự phòng suy luận nội bộ khi mất mạng hoặc hết hạn mức.

## Kiến trúc thực thi

### 1. Live Camera Pipeline (4 luồng song song)
- **CamProducer (`_capture_worker`)**: Thu khung hình từ webcam (`DirectShow`/`V4L2`) hoặc luồng trình duyệt, thực hiện tiền xử lý tùy chọn (lật gương, chống chói, khử nhiễu) và đẩy vào `ThreadSafeBoundedBuffer` theo chính sách `put_drop_oldest` để giới hạn trần RAM và độ trễ.
- **CamEdgeAI (`_ai_worker`)**: Lấy khung hình từ bộ đệm, chạy `YOLOv8-Pose` cho tối đa 2 đối tượng chính, tính vận tốc khớp tay/chân, độ sụt giảm chiều cao cơ thể và ma trận tương tác đối kháng; đồng thời lấy mẫu các khung hình có biến động động học cao nhất trong cửa sổ 6 giây.
- **CamCompositor (`_render_worker`)**: Vẽ khung bao, khung xương 17 điểm và truyền luồng MJPEG 30 FPS sang giao diện Web.
- **CamGeminiAI (`_gemini_worker`)**: Mỗi chu kỳ 6 giây ghép ảnh 4 pha chuyển động kèm dữ liệu động học, gửi lên Gemini API thông qua bộ điều phối 3 tầng (`gemini-3.5-flash-lite` ➔ `gemini-3.1-flash-lite` ➔ bộ suy luận nội bộ) để phân tích ngữ cảnh hành vi, tự khôi phục về tầng chính sau 60 giây cooldown.

### 2. Offline & URL Video Pipeline (3 giai đoạn chạy gối đầu)
- Hỗ trợ tải tệp cục bộ hoặc trích xuất luồng từ một số nền tảng trực tuyến qua `yt-dlp`, kết hợp chọn đoạn thời gian cần xử lý trên timeline.
- Quá trình giải mã, suy luận và mã hóa được tách qua 2 bộ đệm `ThreadSafeBoundedBuffer`:
  1. `VideoPipeReader` ➔ `raw_buffer`: Đọc và giải mã khung hình từ tệp video cục bộ hoặc nguồn tải qua `yt-dlp`, nạp vào bộ đệm có kiểm soát backpressure.
  2. `VideoPipeInference` ➔ `writer_buffer`: Chạy `YOLOv8-Pose`, tính động học và luồng quang học (`Farneback`), đồng thời gửi phân tích ngữ cảnh qua Gemini API song song ngay khi khép sổ từng phân đoạn (luồng nền `SegmentCloudDispatcher`). Trên máy có GPU NVIDIA chạy `infer_stride = 1`, `imgsz = 640`; trên CPU/iGPU tự động chuyển sang `infer_stride = 2`, `imgsz = 512` và giới hạn số luồng PyTorch để tránh nghẽn.
  3. `VideoPipeWriter`: Ghi khung hình đã gắn nhãn ra tệp tạm (`cv2.VideoWriter`), sau đó chuyển mã sang H.264 bằng FFmpeg (`h264_nvenc`, `h264_qsv`, `h264_amf` hoặc `libx264`) và giữ lại âm thanh gốc nếu có.
- Giao diện phát đồng bộ video gốc và video gắn nhãn, kèm bảng phân đoạn hành vi theo thời gian và biểu đồ mức độ nguy hiểm.

### 3. Đối chiếu tài nguyên song song (OS Lab)
- Chạy song song **Luồng chuẩn** (`N = 16 frames`, `0 ms`, `Drop-Oldest`) và **Luồng tùy chỉnh** trên cùng một đầu vào.
- Cho phép điều chỉnh dung lượng bộ đệm `N` (`1–128 frames`), độ trễ giới hạn CPU (`0–500 ms`) và chính sách tràn đệm (`Drop-Oldest` hoặc `FIFO Blocking`) để đo lường trực tiếp sự biến thiên về FPS, tỷ lệ bỏ khung, độ trễ hàng đợi và mức độ đầy đủ của kết quả phân tích hành vi.

## Cài đặt và khởi chạy

Yêu cầu: Python `3.10+` trên Windows 10/11, Linux hoặc macOS.

### 1. Tải mã nguồn và tạo môi trường ảo
```bash
git clone https://github.com/KhoaK50/os-multithreaded-video-analytics.git
cd os-multithreaded-video-analytics

python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# Linux / macOS: source .venv/bin/activate
```

### 2. Cài đặt thư viện
```bash
# PyTorch cho GPU NVIDIA (CUDA)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu124

# Hoặc PyTorch cho CPU / iGPU tích hợp
pip install torch torchvision

# Các thư viện phụ thuộc còn lại
pip install -r requirements.txt
```

### 3. Cấu hình `.env`
Sao chép `.env.example` thành `.env`:
```bash
copy .env.example .env
```
Điền khóa API Gemini (nếu bỏ trống, hệ thống tự chuyển sang chế độ suy luận nội bộ ngoại tuyến):
```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

### 4. Khởi chạy chương trình
Tệp khởi chạy chính tại thư mục gốc là `main.py`:
```bash
python main.py
```
Máy chủ Web tự khởi động tại `http://127.0.0.1:8000` và mở trình duyệt mặc định (trên Windows có thể chạy nhanh qua `run_web.bat`).

Tham số dòng lệnh tùy chọn:
- `python main.py --port 8080`: Chỉ định cổng khác nếu cổng `8000` đang bận.
- `python main.py --source 1`: Chọn thiết bị camera ngoài.
- `python main.py --no-browser`: Khởi chạy máy chủ nền, không mở trình duyệt.

## Cấu trúc mã nguồn

```text
os-multithreaded-video-analytics/
├── main.py                        # Điểm khởi chạy chính (python main.py)
├── requirements.txt               # Thư viện phụ thuộc
├── .env.example                   # Mẫu biến môi trường và API key
├── run_web.bat                    # Script khởi chạy Web trên Windows
├── run_camera.bat                 # Script khởi chạy Camera trên Windows
├── run_on_colab.ipynb             # Notebook triển khai trên Google Colab
├── core/
│   ├── web_server.py              # FastAPI server, cụm 4 luồng Live Camera, API telemetry
│   ├── capture.py                 # ThreadSafeBoundedBuffer (Mutex + Condition Variable)
│   ├── os_lab_engine.py           # Đo đạc và mô phỏng điều phối tài nguyên OS Lab
│   ├── video_annotator.py         # Pipeline 3 giai đoạn, động học đa khớp & xuất H.264
│   ├── optical_motion_engine.py   # Optical Flow (Farneback) và Motion History Image
│   ├── model_orchestrator.py      # Điều phối suy luận 3 tầng và cơ chế failover
│   ├── token_guard.py             # Phân tích cuốn chiếu từng phân đoạn & kiểm soát token
│   ├── gemini_analyzer.py         # Giao tiếp Google GenAI SDK
│   ├── enhancer.py                # Tiền xử lý ảnh (lật gương, chống chói, khử nhiễu)
│   ├── cyber_hud.py               # Vẽ bounding box và skeleton 17 điểm
│   ├── metrics.py                 # Thu thập CPU, RAM, VRAM hệ thống
│   └── config.py                  # Cấu hình chung và tự nhận diện phần cứng
└── ui/
    ├── templates/index.html       # Giao diện Web (Dark/Light mode)
    └── static/
        ├── app.js                 # Điều khiển realtime, timeline và biểu đồ
        └── style.css              # Định dạng giao diện
```
