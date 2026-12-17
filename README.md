# Hệ Thống Phân Tích và Nhận Diện Hành Vi Video Đa Luồng

Đồ án học phần **Hệ điều hành** áp dụng mô hình Producer–Consumer, hàng đợi giới hạn (`Bounded-Buffer`), khóa `Mutex` và `Condition Variable` để xây dựng hệ thống giám sát hành vi thời gian thực. Hệ thống kết hợp trích xuất khung xương 17 điểm cục bộ bằng `YOLOv8-Pose` với phân tích ngữ nghĩa qua Gemini API trên giao diện Web FastAPI.

## Hướng dẫn cài đặt và chạy nhanh

Yêu cầu hệ thống: Python `3.10+` trên Windows 10/11, Linux hoặc macOS (hỗ trợ cả GPU NVIDIA CUDA lẫn CPU/Card đồ họa tích hợp).

### Bước 1: Tải mã nguồn và tạo môi trường ảo
```bash
git clone https://github.com/KhoaK50/os-multithreaded-video-analytics.git
cd os-multithreaded-video-analytics

python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# Hoặc Linux / macOS:
# source .venv/bin/activate
```

### Bước 2: Cài đặt thư viện
Cài PyTorch theo phần cứng của máy:
```bash
# Máy có GPU NVIDIA (hỗ trợ CUDA)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu124

# Máy chỉ dùng CPU hoặc card đồ họa tích hợp (Intel/AMD iGPU)
pip install torch torchvision
```

Sau đó cài các thư viện còn lại:
```bash
pip install -r requirements.txt
```

### Bước 3: Cấu hình biến môi trường (`.env`)
Sao chép file mẫu `.env.example` thành `.env` tại thư mục gốc:
```bash
copy .env.example .env
```
Mở file `.env` và điền API key Gemini (nếu bỏ trống, hệ thống tự động chạy bằng bộ suy luận nội bộ trên máy):
```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

### Bước 4: Khởi chạy hệ thống
Chạy tệp khởi động chính tại thư mục gốc:
```bash
python main.py
```
Hệ thống sẽ tự khởi tạo Web Server tại `http://127.0.0.1:8000` và mở trình duyệt mặc định. Trên Windows, sau khi cài đặt xong thư viện, có thể mở nhanh bằng cách nhấp đúp tệp `run_web.bat`.

Các tùy chọn dòng lệnh khác:
- `python main.py --port 8080`: Chạy trên cổng khác nếu cổng `8000` đang bận.
- `python main.py --source 1`: Chọn camera ngoài nếu máy có nhiều webcam.
- `python main.py --no-browser`: Chỉ bật server, không tự mở trình duyệt.

## Các chức năng chính trên giao diện Web

- **Camera trực tiếp**: Thu nhận 30 FPS trên nhiều luồng tách biệt (`CamProducer`, `CamEdgeAI`, `CamCompositor`, `CamGeminiAI`), nhận diện cử chỉ cá nhân/2 người, đòn chân và té ngã, ghi nhật ký hành vi theo chu kỳ 6 giây kèm ghim khung hình khi cuộn trang.
- **So sánh song song tài nguyên Hệ điều hành**: Chạy đối chiếu giữa **Luồng chuẩn** (`N = 16 frames`, `0 ms`, `Drop-Oldest`) và **Luồng tùy chỉnh** cho phép chỉnh dung lượng Buffer, giới hạn CPU và chính sách `Drop-Oldest` / `FIFO` để quan sát trực tiếp hiện tượng drop frame, trễ hàng đợi và sai lệch kết quả phân tích.
- **Phân tích video tải lên**: Hỗ trợ file cục bộ và URL video, cắt đoạn theo timeline, xử lý gối đầu 3 giai đoạn (`VideoPipeReader` ➔ `VideoPipeInference` ➔ `VideoPipeWriter`), xem bảng phân đoạn hành vi và biểu đồ mức độ nguy hiểm theo thời gian.

## Cấu trúc mã nguồn

```text
os-multithreaded-video-analytics/
├── main.py                        # Tệp khởi chạy chính của hệ thống (python main.py)
├── requirements.txt               # Danh sách thư viện Python cần thiết
├── .env.example                   # Tệp mẫu cấu hình API key và mô hình Gemini
├── run_web.bat                    # Kịch bản mở nhanh Web trên Windows
├── run_camera.bat                 # Kịch bản mở nhanh chế độ Camera trên Windows
├── run_on_colab.ipynb             # Notebook chạy thử trên Google Colab (GPU T4)
├── core/
│   ├── web_server.py              # FastAPI server, cụm 4 luồng Live Camera & API telemetry
│   ├── capture.py                 # Hàng đợi ThreadSafeBoundedBuffer (Mutex + Condition Variable)
│   ├── os_lab_engine.py           # Bộ đo đạc và mô phỏng điều phối tài nguyên OS Lab
│   ├── video_annotator.py         # Pipeline 3 giai đoạn xử lý video & trích xuất động học
│   ├── optical_motion_engine.py   # Tính toán Optical Flow và Motion History Image
│   ├── model_orchestrator.py      # Điều phối AI 3 tầng (Gemini Chính -> Dự phòng -> Nội bộ)
│   ├── token_guard.py             # Phân tích từng phân đoạn video & kiểm soát token
│   ├── gemini_analyzer.py         # Giao tiếp Google GenAI SDK
│   ├── enhancer.py                # Tiền xử lý khung hình (lật gương, chống chói, khử nhiễu)
│   ├── cyber_hud.py               # Vẽ khung giới hạn và khung xương 17 điểm lên video
│   └── config.py                  # Cấu hình chung và tự động nhận diện CUDA/CPU
└── ui/
    ├── templates/index.html       # Giao diện điều hành Web (Sáng / Tối)
    └── static/
        ├── app.js                 # Logic điều khiển realtime, timeline và biểu đồ
        └── style.css              # Định dạng giao diện
```
