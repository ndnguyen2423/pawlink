# PawLink PA4 — Đặc tả triển khai và nghiệm thu nội bộ

> Bản bàn giao cũ. Nhóm làm PA4 tại [đặc tả hiện hành](../current/PawLink-Project-Specification.md).

**Người dùng tài liệu:** Nguyên phụ trách A, F, quay và đăng video YouTube. Minh phụ trách B. Hiện phụ trách C. Phát phụ trách D và toàn bộ E, gồm cả F5 và F7.

**Tình trạng ngày 01/12/2026:** Phân công do PM xác nhận. Các quy tắc nghiệp vụ bên dưới được truy về nguồn đã duyệt. Phương án kỹ thuật, kịch bản kiểm tra và cách bàn giao là bản để team review. Kịch bản ở đây chưa có kết quả chạy.

## 1. Nên mở tài liệu nào khi có hai cách hiểu?

| Câu hỏi | Nguồn cần mở | Cách sử dụng |
|---|---|---|
| PawLink cho phép ai làm gì? Khi nào hồ sơ đổi trạng thái? | [Luồng Đồ Án](../Luồng%20Đồ%20Án.md), đặc biệt mục 2–7, 10–12 | Đây là baseline nghiệp vụ theo quy định repo. Nếu cần đổi nghiệp vụ, ghi lý do, ảnh hưởng, tiêu chí mới và xin team duyệt trước khi code. |
| Chi tiết đổi lịch, kết quả visit, dữ liệu biểu mẫu đã chốt ở đâu? | [Đặc tả Word](PawLink_Core_Business_UseCase_Specification.docx), mục 0.1, 3–9, 12–14 | D1–D8 là các quyết định được ghi trong tài liệu. Mục 14 tách riêng OP01–OP07 còn mở. |
| Người dùng thấy gì khi thành công hoặc gặp lỗi? | [Use cases PA3](../../PA%20submission/PA3-2026/D-Use-Case-Specification.md) và [Use-case model](../../PA%20submission/PA3-2026/C%20-%20Use%20Case%20Model.md) | Tra mã UC, main flow, alternative flow và hình màn hình. Hình prototype chứng minh ý đồ giao diện. Muốn xác nhận chức năng chạy, kiểm tra source và bản chạy. |
| Nhóm phải nộp gì? Đâu là phạm vi đã lên kế hoạch? | [Đề PA4](../../PA%20requirements/PA4-2026/PA4-2026.pdf), [Vision](../../PA%20submission/PA3-2026/B-Vision-Document.md), [kế hoạch PA3 §4.2](../../PA%20submission/PA3-2026/A-Project-Plan.md) | Đề quy định đầu ra. Nhóm đã lên kế hoạch F5 và F7 cho PA4. Đề dùng tên Spec Kit, [hồ sơ PA2](../../PA%20submission/PA2-2026/C-Spec-Kit-Evidence.md) ghi nhận việc dùng OpenSpec được chấp thuận. |
| Thành phần nào có trong sản phẩm? | Commit đang chạy trên dev, các change đã review trong `src/openspec/`, cấu hình chạy và kết quả kiểm tra | Khi ghi “đã triển khai”, dẫn commit, đường dẫn và bằng chứng phù hợp. Dùng cùng một commit cho sơ đồ B/C/D cuối, bản demo và source được nộp. |

**Ghi mã có tên nguồn.** Ví dụ, “Luồng §10 BR-06” là *mandatory adoption visit*, còn “Word §13 BR06” là *intake acceptance/receipt*. “Luồng BR-10” là điều kiện công khai, còn “Word BR10” là xử lý pet đang giữ chuyển sang Not Ready. Tương tự, dùng “Word ACxx” hoặc “Luồng §12, tiêu chí số …”. Không ghép mã chỉ dựa vào số. Nếu hai nguồn thực sự khác nhau về hành vi, Nguyên ghi hai đoạn nguồn và đưa vào review phần A.

## 2. Mốc xuất phát để Minh, Hiện và Phát làm song song

Tại commit **b31b6fb** của dev, đã đối chiếu GitHub ngày 01/12/2026. Có thể kiểm tra các đường dẫn bên dưới bằng cách mở chúng ở đúng commit hoặc dùng `git show dev:<đường-dẫn>`.

| Dấu vết trong mã nguồn | Có thể khẳng định điều gì? | Ảnh hưởng tới PA4 |
|---|---|---|
| `apps/web/package.json`, `apps/web/src/app/discover/page.tsx` và `apps/web/src/app/api/pets/route.ts` | Một ứng dụng Next.js full-stack dùng React. Trang Discover phía server và route GET danh sách đều gọi use case tìm pet. | Trên sơ đồ C, hai điểm vào có thể gọi cùng use case. Chỉ vẽ HTTP khi có lời gọi qua mạng thật. |
| `apps/web/src/modules/pet/application/ports.ts`, `apps/web/src/modules/pet/infrastructure/pg-public-pet-reader.ts`, `apps/web/src/shared/db/pool.ts` | Use case đọc pet qua một hợp đồng truy vấn, adapter PostgreSQL thi hành truy vấn. | Đây là một chuỗi có thật để Hiện bắt đầu C3 backend. Phát rà lại chuỗi ghi F5/F7 khi tích hợp. |
| `apps/web/db/migrations/0001_pet_discovery.sql`, `docker-compose.yml` | Migration có shelters, pets, pet_photos. Trạng thái publication và availability nằm trên pets. Compose khai báo PostgreSQL local và volume. | Sơ đồ miền có khái niệm Public Listing nhưng schema hiện tại lưu trạng thái trên bảng pets. Phát chỉ ghi tên bảng mới, node hoặc giao thức mới vào D khi có trong bản chạy. |
| `apps/web/src/app/sign-in/page.tsx`, `apps/web/src/app/applications/new/page.tsx` | Hai trang là placeholder. Trang nộp đơn kiểm tra lại pet trước khi hiển thị. | F5 cần xác thực, phân quyền, logic ghi và đọc lại sau tải trang. Một nút điều hướng chưa chứng minh được các chức năng đó. |

**Phạm vi chín nhóm trong Vision.** F2 Pet Discovery là nền đã có. F5 Adoption và F7 Appointment là hai nhóm triển khai cho E. F1 cung cấp danh tính, phiên và vai trò cho mọi thao tác private. F3 cung cấp shelter/policy áp dụng khi nộp đơn. F4 liên quan sự kiện pet đổi tình trạng hoặc listing. F6 cung cấp intake đủ điều kiện cho loại lịch Intake Handover. F8 là AI Matching; F9 là hướng dẫn/FAQ. Khi Minh mô tả toàn sản phẩm ở B, phân biệt chức năng đã chạy, phụ thuộc đang tích hợp và phạm vi theo Vision. Màn giới thiệu AI hoặc FAQ trên landing không chứng minh có kết nối LLM. AI chỉ dùng dữ kiện pet, không đánh giá ứng viên hoặc tự quyết định nhận nuôi.

## 3. Đầu ra kiến trúc của Minh, Hiện và Phát

| Phần | Nội dung phải thể hiện | Ví dụ đối chiếu và cách bàn giao |
|---|---|---|
| **B · Minh** | Mô tả công nghệ cho frontend, server, DB và thành phần ngoài thực dùng. C4 cấp 1 cho PA1–PA4 đặt PawLink ở trung tâm, ghi vai trò Guest, User, Shelter Staff và mục đích từng quan hệ. | Guest tìm pet công khai, User quản lý hồ sơ cá nhân, Staff duyệt trong trạm mình. Ghi rõ tình trạng của các tích hợp theo Vision. Phân biệt công cụ phát triển Jira/GitHub với hệ thống ngoài mà ứng dụng thực sự gọi. Gửi Hiện bảng tên tác nhân/hệ thống ngoài và nguồn chứng minh. |
| **C · Hiện** | C4 cấp 2 thể hiện các đơn vị chạy, công nghệ và giao tiếp. C4 cấp 3 có cả góc nhìn frontend và backend, mô tả trách nhiệm và quan hệ của các thành phần tiêu biểu. | Frontend có thể lần theo nhập liệu → gửi → phản hồi/hiển thị lỗi. Backend lần theo điểm vào → kiểm tra quyền → use case → quy tắc miền → lưu trữ. Kiểm tra từng mũi tên theo code, kể cả đường server component gọi trực tiếp use case. Các module identity, pet, adoption, appointment là ranh giới nghiệp vụ bên trong app; việc có module không tạo thêm một server. Gửi Phát danh mục container của cấp 2. |
| **D · Phát** | Với từng container trong C, chỉ ra node, phần mềm thực chạy và giao thức giữa các node. Dùng cùng tên như Hiện. Nếu toàn bộ chạy local, biểu diễn từng container trên node logic riêng theo đề. | Đối chiếu URL người demo mở, tiến trình Next.js và kết nối DB với cấu hình thực tế. Nếu demo HTTP local thì ghi HTTP, nếu demo qua HTTPS thì dẫn cấu hình tương ứng. Ghi commit, môi trường, cách khởi động; không đưa bí mật vào báo cáo. |
| **E · Phát** | Hai chức năng chạy từ UI đến persistence, có proposal/delta specs/design/tasks đã review, test được sinh và bằng chứng kiểm tra. | Phát gửi Hiện đường dẫn code mới để cập nhật C, gửi Minh danh sách thay đổi tech stack/tích hợp để cập nhật B. Nguyên nhận commit, dữ liệu demo giả lập và thao tác có thể lặp lại để quay và đăng YouTube. |

**Cách làm khi code còn đang viết.** Minh bắt đầu B từ phạm vi và mã nguồn đang có. Hiện dựng C2 và đường đi Discover đã xác minh. Phát làm D từ môi trường hiện tại, đề xuất thiết kế F5/F7 qua OpenSpec. Các vị trí dự kiến có thể ghi ở bản nháp kèm nhãn “đề xuất”. Khi Phát bàn giao commit tích hợp, cả ba đối chiếu lại tên, trách nhiệm, quan hệ và tình trạng triển khai. Sơ đồ nộp viết bằng Mermaid và có lời giải thích bằng tiếng Anh.

## 4. Hợp đồng dữ liệu, quyền và giao diện cho phần E

Tên dưới đây là **khái niệm nghiệp vụ**. Tên URL, JSON, bảng SQL, thư viện xác thực và cơ chế khóa thuộc thiết kế OpenSpec được review.

| Đối tượng | Thông tin/quan hệ tối thiểu cần theo dõi | Ai được thấy hoặc thay đổi? |
|---|---|---|
| Danh tính và shelter | Phiên đã xác thực, người dùng, quan hệ staff–shelter có hiệu lực | Backend xác định người thao tác và trạm được phép từ danh tính thật. Guest đăng ký tài khoản User; việc cấp Staff theo cơ chế kiểm soát của shelter. Không tin role hoặc shelter do form tự khai. |
| Pet và listing | Pet thuộc một shelter; publication và availability độc lập | Mọi đường công khai yêu cầu đồng thời Published + Available. Trang, API và link cũ áp dụng cùng điều kiện. Khi pet bị giữ, ứng viên xem hồ sơ riêng trong dashboard. |
| Hồ sơ nhận nuôi | Chủ hồ sơ, pet, shelter, trạng thái, liên hệ, nơi ở, kinh nghiệm/khả năng chăm sóc, xác nhận chính sách | User gửi và thao tác trên hồ sơ của mình. Staff có quyền tại shelter duyệt. Dữ liệu phải lưu được sau khi tải lại. Cơ chế lưu phiên bản policy mở ở OP04. |
| Intake liên quan F7 | Chủ, shelter, loại Owner Surrender/Found Animal, trạng thái, liên kết pet sau tiếp nhận | Muốn tạo lịch Intake Handover phải có request Accepted for Handover thuộc đúng shelter. User rút trước Received sẽ hủy lịch còn hiệu lực. |
| Appointment | Thuộc đúng một adoption hoặc intake; loại, người đề xuất, thời gian, địa điểm, trạng thái, liên kết lịch cũ khi thay giờ | Hai bên có quyền trên request mới xem được lịch. Bên nhận phản hồi đề xuất. Staff ghi nhận sự kiện thực tế. Tối đa một lịch Confirmed còn hiệu lực cho một request và loại lịch. |
| Lịch sử và thông báo | Sự kiện, actor, thời điểm, lý do theo hành động, hồ sơ/lịch liên quan và đối tượng nhận | Gửi thông báo trong ứng dụng. Một ứng viên chỉ biết tình trạng của mình. Bấm link trong thông báo phải kiểm tra quyền lại, kể cả khi quyền Staff đã bị thu hồi. |

**Giao diện phải trả lời được câu hỏi của từng vai trò.** User thấy hồ sơ nào của mình đang chờ, ai cần hành động tiếp và có quyền bổ sung/rút/đề xuất lịch hay không. Staff thấy pool của đúng shelter, người đang giữ pet và các quyết định còn hợp lệ. Với lỗi form, giữ thông tin phù hợp để người dùng sửa; với thao tác đã lỗi thời, tải trạng thái hiện tại trước khi cho làm tiếp. Guest hoặc người không có quyền không nhận payload chứa hồ sơ riêng. Nguồn: PA3 UC08–UC11, UC14–UC17, UC20, UC22, UC23, UC27.

## 5. F5 — Xử lý hồ sơ nhận nuôi

| Thao tác và người thực hiện | Điều kiện cần kiểm lại khi ghi | Kết quả cần đọc lại được từ hệ thống |
|---|---|---|
| **Nộp đơn · User · UC08** | Đã đăng nhập; đủ nhóm dữ liệu ở Word D7-A và xác nhận policy; pet vẫn Published + Available; cùng User–Pet chưa có đơn đang hoạt động. | Tạo Submitted; pet vẫn Available. Hai User khác nhau đều có thể nộp trước khi có holder. Trùng đơn thì chỉ cho User mở lại đơn của mình. Không đặt giới hạn số ứng viên hay hạn đóng mặc định. |
| **Xét và yêu cầu bổ sung · Staff · UC20, UC10** | Hồ sơ thuộc shelter được cấp. Submitted → Under Review. Từ Under Review, Staff ghi câu hỏi. | Hồ sơ sang Needs Information. Chủ hồ sơ trả lời trên chính đơn đó, hồ sơ trở lại Under Review; có lịch sử và thông báo riêng. |
| **Chọn người gặp · Staff · UC20** | Đơn Under Review; pet Published + Available; chưa ai giữ. Kiểm tra khi ghi kể cả khi bảng điều khiển còn hiển thị dữ liệu cũ. | Cùng một thao tác nhất quán: người được chọn → Approved for Visit; pet → On Hold; các đơn Submitted/Under Review/Needs Information khác → Waitlisted. Public detail hết khả dụng. Hai lệnh duyệt đồng thời chỉ một lệnh thắng. |
| **Từ chối hoặc đóng · Staff** | Kiểm tra trạng thái hợp lệ. Rejected dành cho quyết định không phù hợp; Closed cho lý do nghiệp vụ khác. Ghi lý do. | Nếu đây là holder và pet còn đủ điều kiện: giải phóng pet, waitlist → Under Review. Nếu pet không còn đủ điều kiện: xử lý đóng các đơn liên quan với lý do. Hủy lịch hiệu lực của request đã kết thúc. |
| **Rút đơn · User · UC11** | Chủ đơn xác nhận. Cho phép ở mọi trạng thái chưa kết thúc, kể cả Waitlisted hoặc Approved for Handover. Lý do rút là tùy chọn. | Đơn → Withdrawn, hủy các lịch Pending Confirmation/Confirmed của đơn. Nếu rút đơn không giữ pet, giữ nguyên holder và các đơn khác. Nếu rút holder thì áp dụng quy tắc giải phóng ở trên. |
| **Pet chuyển Not Ready trong lúc On Hold · Word D2-A** | Sự kiện cập nhật pet do Staff có quyền. | Đóng có lý do tất cả đơn còn hoạt động của pet; hủy các lịch còn hiệu lực, giữ lịch sử. Sau khi pet đủ điều kiện trở lại, chỉ nhận đơn mới. |
| **Ghi kết quả gặp · Staff · UC22** | Có Adoption Visit Confirmed của đúng đơn. Buổi gặp đã xảy ra. | Phù hợp: lịch → Completed, đơn → Approved for Handover. Không phù hợp: lịch → Completed, đơn → Rejected kèm lý do và áp dụng giải phóng. Cần xem xét thêm: lịch → Completed, đơn giữ Approved for Visit. Vắng mặt đi theo No-show của lịch. |
| **Ghi bàn giao nhận nuôi · Staff · UC22** | Đã hoàn tất visit phù hợp; đúng holder Approved for Handover; đúng lịch Adoption Handover Confirmed; đã bàn giao ngoài đời. | Lịch và đơn → Completed, pet → Adopted, các đơn chờ → Closed có lý do. Giữ lịch sử và thông báo cho từng bên trong phạm vi của họ. Gửi lại xác nhận hợp lệ trả về kết quả đã lưu. |

Các trạng thái kết thúc của đơn là Rejected, Withdrawn, Closed, Completed. Với trường hợp ngoài các hàng trên, tra **Word §5.7 và Luồng §6.3, §7** trước khi thêm chuyển trạng thái. Việc chọn holder có thể đưa các đơn cạnh tranh sang Waitlisted dù người xử lý không mở từng đơn đó.

## 6. F7 — Điều phối lịch và ghi nhận bàn giao

| Loại lịch | Request cho phép tạo | Điều kiện đặc thù |
|---|---|---|
| Adoption Visit | Adoption Application ở Approved for Visit | Buổi gặp bắt buộc. Chỉ staff đúng shelter ghi kết quả sau khi gặp. |
| Adoption Handover | Adoption Application ở Approved for Handover sau visit phù hợp | Xác nhận thời gian và xác nhận đã bàn giao là hai sự kiện. |
| Intake Handover | Intake Request ở Accepted for Handover | Địa điểm là shelter được chỉ định. Khi staff xác nhận đã tiếp nhận ngoài đời, UC23 chuyển Received và tạo hoặc liên kết đúng một Pet Record nội bộ, Not Ready + Draft. |

| Trạng thái trước | Hành động hợp lệ | Trạng thái sau và tác động |
|---|---|---|
| Request đủ điều kiện | User hoặc Staff đề xuất ngày giờ/địa điểm | Một lịch Pending Confirmation, có người đề xuất và liên kết request. Bên kia được thông báo. |
| Pending Confirmation | Bên nhận xác nhận hoặc từ chối | Confirmed hoặc Declined. Khi xác nhận, kiểm tra quyền, request còn hoạt động và giới hạn lịch Confirmed cùng request/type. |
| Pending Confirmation | Bên nhận đề xuất giờ khác | Lịch cũ Declined với lý do đổi giờ. Tạo lịch Pending Confirmation mới liên kết lịch cũ. |
| Confirmed | Một trong hai bên đổi giờ | Trong cùng thao tác, lịch cũ Cancelled và lịch mới Pending Confirmation. Nếu đề xuất mới bị từ chối, lịch cũ vẫn Cancelled. Nếu thao tác đổi giờ thất bại, lịch cũ còn nguyên. |
| Pending Confirmation hoặc Confirmed | User/Staff có quyền hủy | Lịch → Cancelled. Lưu ai hủy, thời điểm và lý do nếu có. Hồ sơ vẫn giữ trạng thái hiện tại. |
| Confirmed | Không diễn ra vì có bên vắng; Staff ghi nhận | Lịch → No-show, ghi bên vắng nếu xác định được. Request tiếp tục. Muốn hẹn lại thì tạo đề xuất mới. |
| Confirmed | Sự kiện diễn ra và Staff ghi nhận kết quả | Lịch → Completed; thay đổi nghiệp vụ của adoption hoặc intake áp dụng theo UC22/UC23. Không tự động hoàn thành chỉ vì đã qua giờ. |
| Request đi tới trạng thái kết thúc | Đăng ký nguyên nhân kết thúc | Hủy lịch Pending Confirmation/Confirmed còn lại thuộc request đó. Các lịch Completed, No-show, Declined, Cancelled vẫn còn trong lịch sử. |

**Phụ thuộc intake cần PM chốt.** Phát xác định nguồn request Accepted for Handover và đường xác nhận UC23 trong bản tích hợp. Nếu dùng dữ liệu giả lập đã lưu DB để kiểm tra F7, ghi chính xác điểm bắt đầu trong demo. Một lịch hẹn chạy từ request mẫu chứng minh phần điều phối tương ứng; muốn ghi F6 hoàn chỉnh phải chứng minh thêm các bước nộp, xét và tiếp nhận của F6. Nguyên ghi phạm vi đã kiểm tra khi quay.

## 7. Các lựa chọn còn mở cần ghi trong OpenSpec

| Mục Word §14 | Quy tắc đã rõ | Quyết định còn cần và người bàn giao |
|---|---|---|
| OP01 · Biểu mẫu | Nhóm trường cốt lõi theo D7-A; validate ở backend. | Phát đề xuất trường bắt buộc, định dạng, cách hiển thị lỗi và giới hạn file nếu có hỗ trợ. Nguyên kiểm với UC08; tránh thu thêm giấy tờ khi chưa có yêu cầu. |
| OP02 · API và đồng thời | Một holder/pet, một đơn hoạt động/User–Pet, cập nhật tất cả tác động liên quan nhất quán. | Phát ghi điểm vào, dữ liệu vào/ra, cách phân biệt lỗi quyền/lỗi trạng thái, ranh giới transaction, khóa hoặc constraint, hành vi retry. Hiện lấy tên triển khai để dựng C. |
| OP03 · Thông báo | Thông báo in-app về thay đổi quan trọng và hạn chế người nhận. | Phát ghi cách lưu/đọc, xử lý gửi lặp hoặc lỗi gửi. Thời hạn giữ, đánh dấu đã đọc và nhắc thêm chưa có giá trị mặc định được duyệt. |
| OP04 · Chính sách shelter | Cần biết chính sách áp dụng khi user nộp và xác nhận. | Phát đề xuất lưu phiên bản hoặc bản chụp. Nguyên review cách tra lại sau khi chính sách thay đổi. |
| OP05 · Giờ và xung đột | Lịch gắn đúng request/type, một Confirmed còn hiệu lực, đổi giờ giữ lịch sử. | Phát đề xuất cách biểu diễn múi giờ, kiểm tra giờ/địa điểm, khoảng báo trước và xử lý trùng. Nguyên chốt tác động nghiệp vụ. Chưa có căn cứ để tự ấn định “trước 24 giờ” hoặc áp dụng lịch chung toàn hệ thống. |
| OP06 · AI matching | Lọc pet đủ điều kiện, chỉ dùng thuộc tính ghi nhận, nêu dữ kiện thiếu và xử lý lỗi dịch vụ; quyết định nhận nuôi thuộc Staff. | Ngoài hai chức năng E đã chọn. Minh chỉ mô tả trạng thái tích hợp có căn cứ. Tham số xếp hạng để ở change matching tương ứng. |
| OP07 · Màn hình pool | Staff lọc, sắp xếp trong phạm vi trạm; cách hiển thị không quyết định ai được duyệt. | Phát đề xuất phân trang, tiêu chí sắp xếp/độ đầy đủ nếu cần. Nguyên đối chiếu UC20, Hiện ghi các thành phần thực có. |

**Mẫu chốt một quyết định:** mã OP và UC liên quan → câu hỏi cụ thể → quy tắc bất biến → phương án đề xuất và ảnh hưởng → người review → link change/PR → tình trạng. Nếu chưa chốt, giữ nhãn “mở”. Với feature, làm trong `src/openspec/`: propose, review proposal/delta specs/design/tasks, apply, chạy kiểm tra, sync và archive. Sau archive cập nhật AI-LOG bằng dữ kiện thật.

## 8. Bộ tình huống nghiệm thu cho Phát và Nguyên

Dùng dữ liệu giả lập gồm trạm S1/S2, staff mỗi trạm, hai User U1/U2, pet P thuộc S1 ở Published + Available và intake I thuộc S1. Chuẩn bị lại trạng thái đầu cho mỗi ca độc lập. Phát lưu kết quả thật, commit, bước tái hiện và ảnh/log phù hợp. Nguyên chọn một chuỗi chính và một vài nhánh lỗi để quay. Mã dưới đây chỉ dùng trong bảng này.

| Ca / nguồn | Dữ liệu và thao tác | Kết quả quan sát cần đối chiếu |
|---|---|---|
| 01 · UC02/08 | Guest mở P, bấm nộp. Trong lúc đăng nhập, trạm chuyển P sang không đủ điều kiện. | Sau khi quay lại, server từ chối ghi, không tạo đơn. Link cũ không tiết lộ P. |
| 02 · UC08, Word AC03/04 | U1 và U2 cùng nộp đơn hợp lệ. U1 gửi lại khi đơn còn hoạt động. | Có đúng hai đơn riêng, pet vẫn Available, lần gửi trùng của U1 không tạo đơn thứ ba. |
| 03 · UC09/20/27 | U2 hoặc Staff S2 mở link riêng của U1, thử cả truy vấn trực tiếp và hành động ghi. | Không đọc được dữ liệu riêng, không ghi được; lịch sử đúng shelter và chủ đơn, kể cả qua link notification. |
| 04 · UC08/10 | Thiếu xác nhận policy khi nộp. Sau khi có đơn hợp lệ, staff yêu cầu bổ sung, U1 trả lời. | Lần đầu báo thiếu, chưa tạo đơn. Lần bổ sung sửa đúng đơn Needs Information và đưa về Under Review. |
| 05 · UC20, Word AC05 | Hai staff được phép ở S1 đồng thời duyệt hai đơn khác nhau của P. | Chính xác một holder, P On Hold, đơn còn lại Waitlisted. Bên thua thấy trạng thái mới; kết quả tìm kiếm và URL public đều ẩn P. |
| 06 · UC11/20 | Rút đơn chờ ở lần thử thứ nhất. Ở lần thử riêng, rút holder khi P còn đủ điều kiện và đã có lịch Confirmed. | Rút đơn chờ không đụng holder. Rút holder thì P Available, lịch của đơn bị hủy, waitlist về Under Review, không tự chọn người kế tiếp. |
| 07 · D2-A | P đang On Hold chuyển Not Ready rồi sau đó sẵn sàng lại. | Các đơn đang hoạt động Closed có lý do, lịch hiệu lực Cancelled; khôi phục P không mở lại đơn cũ. |
| 08 · UC14/15 | Đặt lịch đúng loại, thử tự xác nhận đề xuất của mình; thử xác nhận hai lịch cho cùng request/type. | Chỉ bên nhận có quyền phản hồi; cùng request/type có tối đa một Confirmed còn hiệu lực. |
| 09 · UC16, D1-B | Đối phương đổi giờ cho đề xuất đang chờ; trong ca riêng đổi giờ cho lịch Confirmed rồi từ chối lịch thay thế. | Lịch cũ lần lượt Declined hoặc Cancelled, mỗi lần có lịch mới liên kết. Khi lịch thay thế bị từ chối, không hồi sinh lịch cũ. |
| 10 · UC17/22 | Hủy một lịch; ở ca riêng ghi No-show trên lịch Confirmed. | Giữ nguyên trạng thái request. Staff có thể hẹn lại qua đề xuất mới; lịch sử vẫn có lý do/sự kiện. |
| 11 · UC22, D4-A | Ghi lần lượt từng kết quả cho ba buổi gặp độc lập. | Suitable → Approved for Handover; Not suitable → Rejected có lý do; Further review → Approved for Visit. Cả ba lịch thực sự diễn ra đều Completed. |
| 12 · UC22, Word AC14 | Thử bàn giao trước visit, sau đó chạy luồng hợp lệ và gửi lại xác nhận. | Lần sớm bị chặn. Sau bàn giao thật: lịch và holder Completed, P Adopted, waitlist Closed, có thông báo đúng người. Gửi lại không lặp tác động. |
| 13 · UC14/23/25 | I Accepted for Handover: đặt lịch ở S1. Một lần rút trước nhận, một lần xác nhận nhận thật hai lần trên dữ liệu độc lập. | Rút thì lịch hiệu lực bị hủy và không tạo pet. Nhận thật thì I Received và có đúng một pet liên kết, Not Ready + Draft. |
| 14 · OP02, kiểm tra tính nhất quán đề xuất | Mô phỏng lỗi giữa các bước giữ pet hoặc tạo lịch thay thế bằng môi trường kiểm thử. Tải lại hồ sơ và lịch. | Không tồn tại trạng thái ghi dở như pet có holder nhưng đơn còn Submitted, hoặc lịch cũ mất hiệu lực khi lịch thay thế không được tạo. |
| 15 · UC27, Word AC15 | Chọn holder, đổi lịch và hoàn tất bàn giao. Mở thông báo của mỗi User và mỗi shelter. | Mỗi người nhận thông tin cần cho hồ sơ của mình; U2 không biết danh tính/nội dung của U1. Bấm link sau khi mất quyền không mở được dữ liệu. |

**Đầu ra cuối sprint.** Phát bàn giao commit, lệnh chạy được trên dữ liệu giả lập, OpenSpec và test kèm kết quả thực tế. Minh và Hiện chỉ ra file code hoặc cấu hình cho từng thành phần quan trọng ở B/C; Phát đối chiếu tên với D. Nguyên cập nhật A theo feedback thật, ghi thay đổi so với PA3, quay và đăng video có thuyết minh cho cả hai chức năng, thử mở link YouTube, rồi hoàn thiện F và bộ nộp. Phiếu này dùng để phối hợp nội bộ; nội dung nộp môn học do từng thành viên soạn và kiểm chứng theo đề.
