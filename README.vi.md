# Thử thách: web shop Take Ownership trong 90 phút với Kiro

![Take Ownership Build Challenge, 90 minutes with Kiro, Watch & Build Party Ho Chi Minh City](assets/cover.jpg)

Take Ownership là một shop bán laptop, điện thoại và máy tính bảng tân trang. Trong thử thách này, bạn dùng **Kiro** cùng quy trình **AgentWorks** để xây web shop cho họ, trong **tối đa 90 phút**. Hãy clone repo này về và code ngay trong đó.

English version: [`README.md`](README.md). Các tài liệu trong `docs/` và `.kiro/steering/` chỉ có tiếng Anh.

## Trong repo này

| Đường dẫn | Nội dung |
|---|---|
| [`docs/requirements.md`](docs/requirements.md) | Yêu cầu: vấn đề, sản phẩm cần xây, quy tắc, tiêu chí thành công |
| [`docs/TECH_STACK.md`](docs/TECH_STACK.md) | Stack bắt buộc và bốn lệnh `npm` |
| [`docs/BRAND.md`](docs/BRAND.md) | Màu, font và giọng văn của Take Ownership |
| [`seed/seed-products.json`](seed/seed-products.json) | 10 thiết bị mẫu, dùng nguyên văn |
| [`seed/images/`](seed/images/) | Ảnh thiết bị và phần ghi công `CREDITS.md` |
| [`.kiro/steering/`](.kiro/steering/) | Steering viết sẵn: `product.md`, `tech.md`, `structure.md`. Dùng luôn hoặc sửa tuỳ ý |

## Chuẩn bị trước giờ bắt đầu

Làm xong phần này trước khi bấm giờ, thời gian cài đặt không tính vào 90 phút. Trên Windows, các lệnh dưới đây chạy trong PowerShell.

### 1. Cài công cụ

1. **Git**: kiểm tra bằng `git --version`. Nếu chưa có:
   - Windows: `winget install --id Git.Git -e --source winget`
   - Mac: chạy `git --version`, máy sẽ đề nghị cài Command Line Tools, có kèm Git. Bấm **Install**.
2. **Node.js**: kiểm tra bằng `node --version`, cần v24 trở lên. Nếu chưa có:
   - Windows: `winget install OpenJS.NodeJS.LTS`
   - Mac: tải bản LTS ở https://nodejs.org và cài
3. **uv** (uv tự tải Python 3.12 khi cần):
   - Windows: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - Mac và Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
4. **Google Chrome**: test end-to-end chạy trên Chrome. Chưa có thì cài ở https://www.google.com/chrome

### 2. Cài Kiro

1. Tải Kiro ở https://kiro.dev/downloads, chọn đúng hệ điều hành (Mac Apple Silicon hoặc Intel, Windows, Linux), rồi cài như ứng dụng bình thường. Trên Linux, Kiro cần glibc 2.39 trở lên.
2. Mở Kiro và đăng nhập bằng Google, GitHub, AWS Builder ID hoặc tài khoản tổ chức. Việc đăng nhập hoàn tất trên trình duyệt.
3. Nếu Kiro hỏi có nhập cài đặt từ VS Code không, chọn tuỳ ý.
4. Mở terminal trong Kiro từ menu **Terminal**, chọn **New Terminal**, và kiểm tra:

   ```
   git --version
   node --version
   npm --version
   uv --version
   ```

   Trên Windows, nếu `npm --version` báo không được chạy script, chạy `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` rồi thử lại.

### 3. Clone repo này và thêm AgentWorks

[AgentWorks](https://github.com/the-khiem7/AgentWorks) là một thư mục `.kiro/` gồm steering và quy tắc, giúp Kiro làm việc như một đội phát triển: hỏi, viết yêu cầu, lập kế hoạch, thiết kế rồi mới code, và lưu mọi tài liệu trong `agentworks-docs/`.

```
git clone https://github.com/kenzy-tran/take-ownership-challenge.git take-ownership
git clone https://github.com/the-khiem7/AgentWorks.git agentworks
```

Copy thư mục `.kiro/` của AgentWorks vào dự án. Steering có sẵn trong `take-ownership/.kiro/steering/` vẫn được giữ.

- Mac và Linux: `cp -R agentworks/.kiro/. take-ownership/.kiro/`
- Windows: `Copy-Item -Recurse -Force agentworks\.kiro\* take-ownership\.kiro\`

Tạo một repo **public** trống trên GitHub, trỏ bản clone về đó rồi push:

```
cd take-ownership
git remote set-url origin https://github.com/<you>/take-ownership.git
git add .
git commit -m "Setup: AgentWorks"
git push -u origin main
```

Trong Kiro, chọn **File**, **Open Folder**, chọn thư mục `take-ownership` (không phải `agentworks`), và đồng ý tin cậy (trust) thư mục khi được hỏi.

Nếu chưa dùng AgentWorks bao giờ, hãy thử trước một yêu cầu nhỏ ở thư mục khác để quen với cách nó hỏi và xin duyệt.

## Quy định

1. Ban tổ chức ghi giờ bắt đầu và giờ kết thúc. Chỉ commit trong khoảng đó được tính.
2. Làm trong bản clone của repo này, có thêm AgentWorks như phần chuẩn bị. Không sửa `docs/` và `seed/`.
3. Dùng Kiro với AgentWorks, commit cả `.kiro/` và `agentworks-docs/`.
4. Dùng đúng stack và bốn lệnh trong `docs/TECH_STACK.md`. Commit thường xuyên, ít nhất 5 commit trong giờ thi, không squash.
5. Ghi `SUBMISSION.md` ở thư mục gốc: URL mở app, phần làm thêm đã làm, những gì chưa xong, và bước cài thêm nếu có.
6. Push lên repo GitHub **public**, rồi nộp qua form của ban tổ chức: họ tên, email và link repo. Nộp lại nhiều lần thì lấy lần cuối.

## Cách làm gợi ý: AgentWorks trong 90 phút

AgentWorks chạy hai pha **Define** và **Deliver**, và chờ bạn duyệt sau mỗi bước. Để vừa 90 phút, hãy giữ mọi thứ gọn và trả lời nhanh.

| Phút | Bước của AgentWorks | Bạn làm | Commit |
|---|---|---|---|
| 0 - 15 | Workspace Scan, Requirements Analysis, Delivery Planning | Trả lời câu hỏi bằng một chữ cái, chọn **Lean**, tắt addon, bỏ các bước tuỳ chọn | `Define: requirements and plan` |
| 15 - 25 | Solution Design hoặc Functional Design, nếu nó đề xuất | Kiểm tra mô hình dữ liệu và API khớp `docs/TECH_STACK.md` | `Define: design` |
| 25 - 70 | Implementation | Duyệt kế hoạch rồi để nó build: cửa hàng, giỏ hàng, thanh toán, rồi quản trị | `Build: <phần vừa xong>` sau mỗi phần chạy được |
| 70 - 82 | Build and Verify | Chạy `npm test`, dùng thử app theo success criteria | `Test: <phần vừa sửa>` |
| 82 - 90 | | Làm thêm nếu còn giờ, `SUBMISSION.md`, push | `Deploy: submission` |

### Prompt gợi ý

Dán vào chat của Kiro, sửa lại theo ý bạn.

**Bắt đầu.**

```text
Xây web shop Take Ownership mô tả trong docs/requirements.md,
dùng stack trong docs/TECH_STACK.md, brand trong docs/BRAND.md
và dữ liệu mẫu trong seed/seed-products.json.

Tổng thời gian chỉ có 90 phút, nên:
- dùng mức chi tiết Lean và tắt các addon,
- chỉ chạy những bước thật cần, gộp thành một unit of work,
- làm phần bắt buộc trước, để mục "Extras, if there's time" ngoài phạm vi.
```

**Ở bước Delivery Planning**, nếu kế hoạch dài hơn thời gian bạn có:

```text
Bỏ qua User Stories, Non-Functional Requirements và Infrastructure Design.
Stack đã cố định trong docs/TECH_STACK.md.
```

**Ở bước Implementation.**

```text
Sắp kế hoạch theo thứ tự: khung dự án với đủ bốn lệnh npm chạy được, trang chủ,
trang chi tiết, giỏ hàng, thanh toán, quản trị sản phẩm, quản trị đơn hàng.
Viết test pytest cho phí vận chuyển và tồn kho cùng lúc với code của chúng.
```

**Ở bước Build and Verify.**

```text
Chạy npm test và sửa đến khi pass hết.
Sau đó đi lần lượt từng success criteria trong docs/requirements.md
và báo cho mình tiêu chí nào đạt, tiêu chí nào chưa và vì sao.
```

**Cuối giờ.**

```text
Viết SUBMISSION.md ở thư mục gốc gồm: URL mở app, các mục Extras đã làm,
những gì chưa xong, và bước cài thêm nếu có.
```

Hết giờ mà chưa xong thì ưu tiên success criteria 1, 3, 4 và 5.

## Điểm

**Phần bắt buộc: 100 điểm, đạt từ 60.**

| Nhóm | Điểm |
|---|---|
| Chạy được bằng `npm install`, `npm run dev`, `npm run seed` | 10 |
| Cửa hàng: ảnh, hạng, % pin, tìm, lọc, chi tiết | 25 |
| Giỏ hàng và thanh toán, đúng quy tắc tiền và tồn kho | 30 |
| Quản trị: thêm, sửa sản phẩm, danh sách đơn | 15 |
| Lưu trữ bền, test pass, không lỗi console, giao diện theo brand | 10 |
| Tài liệu AgentWorks và lịch sử commit | 10 |

Không chạy được app thì chỉ tính điểm test, tài liệu AgentWorks và commit, tối đa 13 điểm.

**Làm thêm: thưởng tối đa 20 điểm.**

| Tính năng | Điểm |
|---|---|
| Sắp xếp sản phẩm theo giá hoặc theo % pin | +2 |
| Giỏ hàng còn nguyên sau khi refresh trình duyệt | +2 |
| Báo lỗi khi nhập sai số điện thoại (phải đúng 10 chữ số, bắt đầu bằng `0`) hoặc sai email lúc thanh toán | +2 |
| Xoá sản phẩm ở quản trị, có hỏi xác nhận trước | +2 |
| Đổi trạng thái đơn ở quản trị | +2 |
| Đơn chuyển sang Đã huỷ thì hoàn lại tồn kho | +2 |
| Khách tra cứu đơn bằng số điện thoại | +3 |
| Trang tổng quan quản trị: doanh thu, số đơn, máy sắp hết hàng | +3 |
| Một tính năng tự đề xuất, chạy được | +2 |

Tổng điểm = phần bắt buộc + thưởng. Đạt hay không chỉ xét phần bắt buộc.

## Bản quyền

Ảnh thiết bị lấy từ Wikimedia Commons, mỗi ảnh giữ giấy phép riêng ghi trong [`seed/images/CREDITS.md`](seed/images/CREDITS.md). Ảnh bìa tạo bằng AI. AgentWorks thuộc về tác giả của nó tại https://github.com/the-khiem7/AgentWorks.
