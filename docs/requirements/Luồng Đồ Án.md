# PawLink — Business Specification for PA1

> **Bản gốc PA1 dùng để đối chiếu theo hiến chương.** Từ PA4, nhóm đọc và đề xuất cập nhật tại [Tài liệu đặc tả đồ án PawLink](current/PawLink-Project-Specification.md).

## Bản đặc tả nghiệp vụ đã duyệt

**Trạng thái:** Đã duyệt làm baseline nghiệp vụ cho PA1

**Phạm vi:** Functional Scope, Actors, Business Rules, Workflows và AI Matching

**Nguyên tắc:** Dùng đặc tả đã duyệt làm cơ sở cho Project Proposal và triển khai; mọi thay đổi nghiệp vụ phải được xem xét, ghi nhận lý do/tác động, và cập nhật quy tắc cùng acceptance criteria liên quan trước khi thực hiện.

---

# 1. Product Overview

## 1.1. Mục tiêu hệ thống

PawLink là nền tảng kết nối người có nhu cầu nhận nuôi hoặc cần hỗ trợ tiếp nhận thú cưng với các shelter. Hệ thống hỗ trợ hai quy trình nghiệp vụ chính:

1. **Pet Adoption:** Người dùng tìm thú cưng, nộp hồ sơ nhận nuôi, làm việc với shelter, tham gia buổi gặp bắt buộc và hoàn tất bàn giao nếu được chấp thuận.
2. **Animal Intake & Surrender:** Người dùng gửi yêu cầu tiếp nhận thú cưng theo hình thức Owner Surrender hoặc Found Animal. Shelter xem xét yêu cầu, hẹn bàn giao và xác nhận đã tiếp nhận thực tế trước khi tạo hồ sơ thú cưng nội bộ.

Hệ thống còn cung cấp AI-Powered Pet Matching để hỗ trợ người dùng tìm thú cưng phù hợp với nhu cầu và điều kiện chăm sóc của mình.

PawLink hỗ trợ quản lý quy trình và trao đổi trạng thái; hệ thống không thay thế quyết định chuyên môn của shelter hoặc cơ quan có thẩm quyền.

## 1.2. Phạm vi MVP

MVP tập trung vào việc quản lý hai quy trình Adoption và Intake từ khi gửi yêu cầu đến khi hoàn tất hoặc kết thúc, kết hợp với quản lý hồ sơ thú cưng và lịch hẹn.

Các tính năng cốt lõi bao gồm:

- Authentication và Role-Based Access Control.
- Pet Discovery.
- Shelter Profiles and Adoption Policies.
- Shelter Listing Management.
- Adoption Application Management.
- Animal Intake & Surrender.
- Visit & Handover Coordination.
- AI-Powered Pet Matching.
- Adoption Guidance & FAQs.

MVP không bao gồm thanh toán, dịch vụ đến tận nơi đón thú cưng, live chat, đồng bộ lịch bên thứ ba, ứng dụng di động độc lập hoặc AI tự động phê duyệt hồ sơ.

---

# 2. Actors and Permissions

## 2.1. User

User là người sử dụng nền tảng để tìm kiếm thú cưng, nhận nuôi hoặc đề nghị shelter tiếp nhận thú cưng.

User có thể:

- Đăng ký, đăng nhập và quản lý thông tin cá nhân.
- Duyệt danh sách thú cưng và thông tin shelter được công khai.
- Tìm kiếm bằng từ khóa và bộ lọc.
- Sử dụng AI Matching để nhận gợi ý thú cưng.
- Gửi, theo dõi, bổ sung thông tin và rút Adoption Application của chính mình.
- Gửi và theo dõi Intake Request.
- Đề xuất hoặc phản hồi lịch hẹn, xác nhận lịch đã thống nhất, từ chối đề xuất lịch hoặc hủy lịch liên quan đến các yêu cầu của mình.
- Nhận thông báo về thay đổi trạng thái và lịch hẹn.
- Xem thông tin hướng dẫn nhận nuôi.

User phải đăng nhập để gửi hồ sơ hoặc thực hiện hành động làm thay đổi dữ liệu. Việc xem thông tin công khai có thể được hỗ trợ mà không cần đăng nhập.

## 2.2. Shelter Staff

Shelter Staff là nhân viên của một shelter đã được cấp tài khoản và quyền truy cập.

Staff có thể:

- Xem và cập nhật hồ sơ thú cưng thuộc shelter được phân quyền.
- Quản lý trạng thái công khai và khả năng nhận nuôi của thú cưng.
- Xem, yêu cầu bổ sung thông tin, duyệt hoặc từ chối Adoption Application.
- Xem, yêu cầu bổ sung thông tin, chấp nhận hoặc từ chối Intake Request.
- Đề xuất hoặc phản hồi lịch hẹn, xác nhận lịch đã thống nhất, từ chối đề xuất lịch hoặc hủy lịch theo quy trình.
- Ghi nhận kết quả buổi gặp và bàn giao.
- Xác nhận thú cưng đã được bàn giao vào shelter hoặc nhận nuôi thành công.
- Cập nhật thông tin Shelter Profile và Adoption Policies trong phạm vi quyền được cấp.

Staff không được tự ý xem hoặc thay đổi dữ liệu thuộc shelter khác.

## 2.3. Guest

Guest là người chưa đăng nhập.

Guest có thể xem thông tin công khai và đọc FAQ. Để gửi yêu cầu Adoption hoặc Intake, Guest phải đăng nhập hoặc hoàn tất đăng ký tài khoản User.

## 2.4. Quy tắc cấp tài khoản Staff

Tài khoản Staff được khởi tạo trước hoặc cấp thông qua lời mời có kiểm soát. Staff không có quyền tự đăng ký công khai rồi mặc nhiên được quản lý dữ liệu shelter.

MVP không xây dựng một hệ thống quản trị Platform Admin đầy đủ. Việc thiết lập tài khoản, shelter và quan hệ phân quyền ban đầu được xử lý bằng dữ liệu khởi tạo hoặc cơ chế cấp tài khoản tối giản.

---

# 3. Core Business Workflows

## 3.1. Workflow A — Pet Adoption

### Mục tiêu

Hỗ trợ User nhận nuôi thú cưng thông qua quy trình có kiểm soát, bảo đảm shelter xác nhận việc nhận nuôi chỉ sau khi bàn giao thực tế.

### Main Flow

**Bước 1 — Discover Pet**

User tìm kiếm thú cưng dựa trên loài, độ tuổi, kích thước, đặc điểm đã ghi nhận và các tiêu chí phù hợp. User mở trang chi tiết Pet và xem thông tin Shelter.

**Bước 2 — Submit Application**

User đăng nhập, điền Adoption Application và gửi đến shelter quản lý Pet.

Hệ thống kiểm tra:
- Pet có hồ sơ hợp lệ, listing ở trạng thái xuất bản `Published` và Pet ở trạng thái `Available`.
- Pet vẫn đủ điều kiện nhận hồ sơ mới tại thời điểm ghi dữ liệu; kiểm tra này phải được thực hiện ở backend.
- User không có một Adoption Application chưa kết thúc cho cùng Pet.

Nếu các điều kiện hợp lệ, hồ sơ được tạo với trạng thái `Submitted`.

**Bước 3 — Review Application**

Shelter Staff chuyển hồ sơ sang `Under Review`, kiểm tra thông tin và có thể:
- Yêu cầu bổ sung thông tin.
- Từ chối hồ sơ.
- Chấp thuận để User tiến tới bước gặp thú cưng bằng trạng thái `Approved for Visit`.

Khi cần bổ sung, hồ sơ chuyển sang `Needs Information`. User cập nhật hồ sơ hiện tại thay vì tạo một hồ sơ mới; sau khi gửi lại, hồ sơ trở về `Under Review`.

**Bước 4 — Reserve Pet and Schedule Visit**

Khi Staff chọn hồ sơ để tiến tới bước gặp, backend thực hiện việc duyệt `Approved for Visit` và giữ Pet (`Available` sang `On Hold`) như một thao tác nhất quán. Nếu có một thao tác giữ Pet khác hoàn tất trước, yêu cầu hiện tại bị từ chối và dữ liệu được tải lại để Staff xem xét.

Trong cùng thao tác, các Adoption Application còn hoạt động của những User khác chuyển sang `Waitlisted`. Pet `On Hold` bị ẩn khỏi toàn bộ trang và kết quả công khai; người đã nộp hồ sơ chỉ thấy hồ sơ và trạng thái của chính mình trong dashboard riêng. Các hồ sơ `Waitlisted` được giữ lại để có thể tiếp tục nếu quy trình đang giữ Pet kết thúc mà chưa nhận nuôi.

User hoặc Staff có thể đề xuất thời gian gặp thú cưng. Bên còn lại có thể xác nhận, từ chối đề xuất hoặc đề xuất thời gian khác. Mỗi bên cũng có thể hủy đề xuất đang chờ hoặc lịch đã xác nhận. Buổi gặp chỉ được coi là đã thống nhất khi lịch ở trạng thái `Confirmed`.

**Bước 5 — Complete Mandatory Visit**

User và shelter thực hiện buổi gặp.

Staff ghi nhận kết quả. Nếu quyết định tiếp tục quá trình nhận nuôi, hồ sơ chuyển sang `Approved for Handover`.

Nếu Staff đánh giá User không phù hợp, hồ sơ chuyển sang `Rejected` và phải có lý do. Nếu hồ sơ không thể tiếp tục vì nguyên nhân ngoài kết quả đánh giá User, chẳng hạn Pet không còn đủ điều kiện, hồ sơ chuyển sang `Closed` với lý do. Nếu hồ sơ đó đang giữ Pet, hệ thống giải phóng hold khi Pet vẫn đủ điều kiện; các hồ sơ `Waitlisted` quay lại `Under Review` để Staff xét lại, không tự động được duyệt.

Nếu buổi gặp bị hủy hoặc một bên không đến, hồ sơ không tự động bị từ chối. Các bên có thể sắp xếp lại hoặc Staff đưa ra quyết định xử lý tiếp theo.

**Bước 6 — Arrange Handover**

Sau khi hồ sơ được `Approved for Handover`, User và shelter thống nhất lịch bàn giao.

Lịch bàn giao phải được xác nhận trước khi thực hiện. Một lịch hẹn được xác nhận chỉ biểu thị hai bên đã thống nhất thời gian, không chứng minh rằng việc bàn giao đã diễn ra.

**Bước 7 — Complete Adoption**

Sau khi bàn giao thực tế, Shelter Staff xác nhận hoàn tất.

Hệ thống:
- Chuyển Adoption Application sang `Completed`.
- Chuyển Pet sang `Adopted`.
- Ngừng tiếp nhận hồ sơ mới cho Pet.
- Đóng các hồ sơ đang chờ vì Pet không còn khả dụng.
- Gửi thông báo cho những User có hồ sơ liên quan.

### Alternative Flows

**A1 — Application cần bổ sung thông tin**

Hồ sơ chuyển sang `Needs Information`; User bổ sung và gửi lại. Hồ sơ quay về `Under Review`.

**A2 — User rút hồ sơ trước khi hoàn tất**

User mở hồ sơ của mình trong dashboard và chọn **Withdraw application**. Hệ thống hiển thị bước xác nhận, nêu rõ hồ sơ sẽ kết thúc và mọi lịch còn hiệu lực sẽ bị hủy; User có thể nhập lý do tùy chọn. Sau xác nhận, backend kiểm tra quyền sở hữu và trạng thái mới nhất. Nếu hồ sơ còn hoạt động, một giao dịch cập nhật hồ sơ sang `Withdrawn`, ghi người thực hiện, thời điểm và lý do (nếu có), đồng thời hủy các Appointment còn `Pending Confirmation` hoặc `Confirmed`. Nếu hồ sơ đã ở trạng thái kết thúc, hệ thống không thay đổi dữ liệu và hiển thị trạng thái hiện tại.

Hệ thống tự hủy các lịch liên quan còn `Pending Confirmation` hoặc `Confirmed`, ghi nhận nguyên nhân `Application withdrawn` và thông báo cho hai bên. Lịch đã `Completed`, `No-show`, `Declined` hoặc `Cancelled` được giữ nguyên trong lịch sử. Nếu hồ sơ rút là hồ sơ đang giữ Pet, backend giải phóng hold khi Pet chưa được nhận nuôi và vẫn đủ điều kiện; các hồ sơ `Waitlisted` chuyển lại `Under Review`, rồi Staff xem xét từng hồ sơ, không tự động chọn người nhận nuôi. Nếu Pet đã được nhận nuôi hoặc không còn đủ điều kiện, Pet không được mở lại; các hồ sơ `Waitlisted` liên quan chuyển `Closed` kèm lý do. Nếu người rút không phải hồ sơ giữ Pet, trạng thái Pet và các hồ sơ khác không đổi. Việc rút hồ sơ luôn được phép ở mọi trạng thái Adoption chưa kết thúc; chính sách của shelter (nếu có) phải được thông báo trước, không được dùng để chặn thao tác trên hệ thống.

**A3 — Visit hoặc Handover bị hủy**

User hoặc Staff mở lịch gắn với hồ sơ và chọn **Cancel appointment**. Hệ thống hiển thị lịch cụ thể và ảnh hưởng, yêu cầu xác nhận, cho nhập lý do tùy chọn, rồi backend kiểm tra quyền cùng trạng thái mới nhất. Nếu lịch còn `Pending Confirmation` hoặc `Confirmed`, hệ thống chuyển lịch sang `Cancelled`, lưu người hủy/thời điểm/lý do, rồi thông báo cho cả hai bên; nếu lịch đã kết thúc hoặc request liên quan đã kết thúc, thao tác không được áp dụng. Nếu bên nhận chỉ từ chối thời gian được đề xuất, lịch chuyển `Declined`; nếu bên nhận đề xuất thời gian khác, lịch cũ chuyển `Declined` và hệ thống tạo lịch mới `Pending Confirmation` có liên kết lịch sử. Hủy lịch tự nó không đổi Adoption Application sang `Rejected`, `Closed` hoặc `Withdrawn`. Request tiếp tục ở trạng thái hiện tại để Staff quyết định giữ quy trình hoạt động, đề xuất lịch mới, hoặc đóng hồ sơ với lý do phù hợp.

Nếu User rút Adoption Application, đây không còn là thao tác hủy lịch thông thường: hồ sơ chuyển `Withdrawn` và các lịch tương lai `Pending Confirmation`/`Confirmed` bị hủy theo A2.

**A4 — User không đến buổi gặp**

Sau lịch `Confirmed`, nếu buổi gặp không diễn ra vì có bên không đến, Staff ghi nhận `No-show` và bên vắng mặt (nếu xác định được). Hệ thống giữ nguyên Adoption Application; Staff quyết định đề xuất lịch mới, `Rejected` nếu kết quả đánh giá dẫn đến từ chối, hoặc `Closed` nếu hồ sơ không thể tiếp tục vì lý do khác. Một lần `No-show` không tự động làm hồ sơ kết thúc.

**A5 — Pet không còn khả dụng do nguyên nhân khác**

Hồ sơ đang chờ được đóng với lý do phù hợp. Hệ thống không cho phép tiếp tục tạo quy trình bàn giao cho một Pet đã được nhận nuôi.

---

## 3.2. Workflow B — Animal Intake & Surrender

### Mục tiêu

Hỗ trợ User đề nghị shelter tiếp nhận thú cưng, đồng thời phân biệt rõ việc chấp nhận yêu cầu với việc nhận thú cưng trên thực tế.

### Supported Intake Types

**Owner Surrender:** Chủ sở hữu hoặc người chịu trách nhiệm chăm sóc thú cưng đề nghị bàn giao do không thể tiếp tục chăm sóc.

**Found Animal:** Người dùng tìm thấy thú cưng đi lạc và đề nghị shelter tiếp nhận. Việc gửi yêu cầu không đồng nghĩa người tìm thấy là chủ sở hữu hợp pháp của thú cưng.

Hai loại yêu cầu dùng chung quy trình intake nhưng có thông tin khai báo khác nhau.

- Owner Surrender cần thông tin về người chịu trách nhiệm chăm sóc và lý do bàn giao.
- Found Animal cần thông tin về địa điểm và thời điểm tìm thấy, đặc điểm nhận dạng đã biết và thông tin hữu ích cho shelter đánh giá yêu cầu.

### Main Flow

**Bước 1 — Submit Intake Request**

User đăng nhập, chọn loại yêu cầu, điền biểu mẫu và gửi đến shelter đã chọn.

Hệ thống lưu Intake Request với trạng thái `Submitted`.

Tại thời điểm này, hệ thống chưa tạo một Pet Record chính thức cho shelter chỉ từ yêu cầu được gửi.

**Bước 2 — Review Intake Request**

Shelter Staff xem thông tin và có thể yêu cầu bổ sung, từ chối hoặc chấp nhận yêu cầu để tiến hành bàn giao.

Trạng thái `Accepted for Handover` có nghĩa shelter đồng ý tiếp tục quy trình tiếp nhận. Trạng thái này không có nghĩa shelter đã nhận con vật.

**Bước 3 — Schedule Intake Handover**

User hoặc Staff có thể đề xuất lịch đưa thú cưng đến shelter. Bên còn lại có thể xác nhận hoặc đề xuất thời gian khác; mỗi bên có thể từ chối đề xuất hoặc hủy lịch theo quy trình.

Trong MVP, người gửi chịu trách nhiệm đưa thú cưng đến địa điểm shelter đã thống nhất. PawLink không điều phối nhân viên đến tận nơi đón thú cưng.

**Bước 4 — Physical Handover**

Hai bên thực hiện việc bàn giao thực tế. Staff kiểm tra và xác nhận rằng shelter đã nhận thú cưng.

Nếu việc bàn giao chưa xảy ra, Intake Request vẫn chưa được chuyển thành `Received`.

**Bước 5 — Create Pet Record**

Sau khi xác nhận tiếp nhận, hệ thống tạo hoặc kích hoạt một Pet Record nội bộ liên kết với Intake Request.

Pet Record mới được đặt trong trạng thái chưa sẵn sàng công khai hoặc chưa sẵn sàng nhận nuôi. Staff có thể cập nhật thông tin và đánh giá mức độ sẵn sàng trước khi công khai listing.

### Alternative Flows

**B1 — Needs Information**

Staff yêu cầu bổ sung thông tin. User cập nhật Intake Request hiện tại và gửi lại để tiếp tục xét duyệt.

**B2 — Request Declined**

Intake Request chuyển sang `Declined`. Không tạo Pet Record do quy trình này.

**B3 — User Withdraws Request**

User mở Intake Request của mình và chọn **Withdraw request** ở mọi trạng thái chưa kết thúc trước khi thú cưng được tiếp nhận thực tế, gồm `Submitted`, `Under Review`, `Needs Information` và `Accepted for Handover`. Sau bước xác nhận, backend kiểm tra quyền sở hữu và trạng thái mới nhất, chuyển yêu cầu sang `Withdrawn`, ghi người thực hiện/thời điểm/lý do tùy chọn và thông báo cho Staff. Các Appointment còn `Pending Confirmation` hoặc `Confirmed` bị hủy với nguyên nhân `Intake request withdrawn`; lịch đã kết thúc được giữ nguyên. Không tạo Pet Record từ yêu cầu đã rút. Sau `Received`, yêu cầu đã kết thúc và không thể rút theo luồng thông thường.

**B4 — Handover Appointment Cancelled or No-show**

Lịch bị hủy hoặc một bên không đến không làm Intake Request tự động thành công hay thất bại. Hai bên có thể đặt lại lịch; Staff có thể đóng yêu cầu nếu không thể tiếp tục và ghi nhận lý do.

**B5 — Shelter Accepts but Never Receives the Animal**

Yêu cầu có thể ở trạng thái `Accepted for Handover` cho đến khi bàn giao hoặc bị đóng. Không tạo Pet Record chỉ dựa trên việc shelter đã chấp nhận yêu cầu.

---

# 4. Pet Lifecycle and Listing Management

## 4.1. Distinction Between Intake Request, Pet Record and Public Listing

Ba khái niệm này cần được tách biệt:

- **Intake Request:** yêu cầu tiếp nhận được User gửi.
- **Pet Record:** hồ sơ thú cưng được shelter quản lý nội bộ sau khi tiếp nhận thực tế hoặc được tạo bằng cơ chế khởi tạo dữ liệu hợp lệ.
- **Public Pet Listing:** thông tin Pet được phép hiển thị trên Pet Discovery.

Không phải Intake Request nào cũng tạo ra Pet Record. Không phải Pet Record nào cũng có listing công khai.

## 4.2. Pet Availability Status

Các trạng thái đề xuất:

| Status | Meaning |
|---|---|
| `Not Ready` | Pet đã có hồ sơ nội bộ nhưng chưa sẵn sàng nhận nuôi/công khai |
| `Available` | Pet đủ điều kiện nhận hồ sơ nhận nuôi mới |
| `On Hold` | Pet đang được giữ cho một Adoption Application đang hoạt động |
| `Adopted` | Quy trình nhận nuôi đã hoàn tất |

## 4.3. Listing Visibility

Trạng thái xuất bản của listing được quản lý độc lập với trạng thái khả năng nhận nuôi của Pet:

| Status | Meaning |
|---|---|
| `Draft` | Hồ sơ đang được chuẩn bị, chưa công khai |
| `Published` | Staff đã xuất bản listing; trạng thái này chưa tự quyết định Pet có được hiển thị công khai hay không |
| `Hidden` | Hồ sơ không hiển thị trong danh sách tìm kiếm công khai |

Pet chỉ được trả về từ trang công khai, tìm kiếm, đường dẫn chi tiết công khai hoặc AI Matching khi đồng thời thỏa mãn `Listing = Published` và `Pet availability = Available`. `Draft`, `Hidden`, `Not Ready`, `On Hold` và `Adopted` đều không xuất hiện công khai. Backend phải áp dụng cùng điều kiện cho mọi endpoint, không chỉ ẩn kết quả trên giao diện; một URL listing cũ cũng không được tiết lộ hồ sơ bị ẩn.

Khi Pet `On Hold`, hệ thống không cho phép nhận hồ sơ mới và không hiển thị listing công khai. User đã nộp Adoption Application cho Pet đó có thể xem trạng thái hồ sơ của chính mình trong dashboard riêng. Họ không được xem nội dung hoặc danh tính của các ứng viên khác; User không có hồ sơ không được xem trạng thái waitlist.

Khi Pet `Adopted`, listing tiếp tục bị ẩn công khai, không nhận hồ sơ mới và các hồ sơ waitlist còn hoạt động được chuyển sang `Closed` với lý do Pet đã được nhận nuôi. Hồ sơ lịch sử vẫn được lưu để truy xuất và kiểm tra.

## 4.4. Listing Rules

- Staff chỉ quản lý Pet thuộc shelter được phân quyền.
- Các trường thông tin thiết yếu phải được cung cấp trước khi công khai.
- Staff có thể cập nhật thông tin Pet và ẩn listing.
- Không xóa dữ liệu lịch sử liên quan đến các hồ sơ đã gửi hoặc hoàn tất chỉ vì listing không còn công khai.
- Không cho phép thay đổi thủ công trạng thái làm cho Pet đã được nhận nuôi trở lại `Available` nếu chưa có quy trình nghiệp vụ hợp lệ; mọi điều chỉnh bất thường cần được xử lý rõ ràng.

---

# 5. Appointment and Handover Coordination

## 5.1. Purpose

Appointment Coordination cung cấp một quy trình đề xuất, xác nhận và theo dõi lịch thống nhất giữa User và Shelter Staff.

Appointment là đối tượng dữ liệu riêng, được liên kết với đúng một Adoption Application hoặc Intake Request.

## 5.2. Appointment Types

| Appointment Type | Purpose |
|---|---|
| `Adoption Visit` | Buổi gặp bắt buộc trước khi bàn giao nhận nuôi |
| `Adoption Handover` | Bàn giao thú cưng cho người nhận nuôi |
| `Intake Handover` | User đưa thú cưng đến shelter để bàn giao tiếp nhận |

## 5.3. Appointment Statuses

| Status | Meaning |
|---|---|
| `Pending Confirmation` | Một bên đã đề xuất thời gian nhưng chưa được xác nhận |
| `Confirmed` | Các bên đã thống nhất thời gian và địa điểm |
| `Declined` | Bên nhận từ chối một đề xuất giờ cụ thể; có thể ghi lý do hoặc đề xuất thay thế |
| `Cancelled` | Một lịch đã được đề xuất hoặc xác nhận bị hủy |
| `Completed` | Buổi hẹn đã diễn ra và kết quả được ghi nhận |
| `No-show` | Có bên không đến theo lịch; cần xử lý tiếp |

## 5.4. Scheduling Rules

- User hoặc Shelter Staff có thể đề xuất lịch cho Adoption Visit, Adoption Handover hoặc Intake Handover theo trạng thái hồ sơ tương ứng.
- Mỗi đề xuất một thời gian là một Appointment riêng ở trạng thái `Pending Confirmation`, có người đề xuất và thời gian/địa điểm cụ thể.
- Bên nhận đề xuất có thể xác nhận, từ chối đề xuất, hoặc đề xuất giờ khác. Nếu đề xuất giờ khác, đề xuất cũ chuyển `Declined` với lý do `Alternative time proposed`; hệ thống tạo Appointment mới ở `Pending Confirmation` liên kết với đề xuất trước để giữ lịch sử. Lịch mới chỉ chính thức khi được xác nhận.
- Người đề xuất có thể rút đề xuất đang chờ; User hoặc Staff có thể hủy một đề xuất đang chờ hoặc một lịch đã xác nhận. Lịch chuyển sang `Cancelled`, lưu người hủy, thời điểm và lý do tùy chọn, rồi thông báo cho cả hai bên.
- Mỗi request/type chỉ có tối đa một lịch đã xác nhận và còn hiệu lực tại một thời điểm trong MVP.
- Khi thay lịch đã xác nhận, lịch cũ phải được hủy hoặc thay thế theo cách giữ được lịch sử xử lý.
- Hệ thống thông báo khi lịch được xác nhận, từ chối, thay đổi hoặc hủy.
- Hủy lịch hoặc ghi nhận `No-show` không tự động đổi trạng thái Adoption Application hoặc Intake Request. Nếu hồ sơ vẫn hoạt động, dashboard nêu hành động tiếp theo; Staff quyết định có tiếp tục, đề xuất lịch mới, từ chối hay đóng hồ sơ theo lý do nghiệp vụ.
- `No-show` chỉ được ghi nhận cho lịch `Confirmed` khi buổi hẹn không diễn ra; nếu sắp xếp lại, tạo đề xuất Appointment mới và giữ lịch sử no-show.
- Chỉ ghi nhận `Completed` khi buổi hẹn thực tế đã diễn ra và kết quả được ghi nhận.
- Việc đánh dấu `Completed` của Appointment không tự động đồng nghĩa Adoption hoặc Intake đã hoàn tất; Staff phải xác nhận kết quả nghiệp vụ tương ứng.
- Khi một request kết thúc, hệ thống tự hủy các Appointment liên quan còn `Pending Confirmation` hoặc `Confirmed`, lưu nguyên nhân gắn với trạng thái kết thúc và thông báo cho các bên. Các Appointment đã kết thúc được giữ nguyên lịch sử.

## 5.5. Appointment Transition Rules

| Current status | Event | Result |
|---|---|---|
| `Pending Confirmation` | Bên nhận xác nhận thời gian/địa điểm | `Confirmed` |
| `Pending Confirmation` | Bên nhận từ chối thời gian được đề xuất | `Declined` |
| `Pending Confirmation` | Người đề xuất rút đề xuất hoặc một bên hủy | `Cancelled` |
| `Pending Confirmation` | Bên nhận đề xuất thời gian khác | Đề xuất cũ `Declined`; tạo đề xuất mới `Pending Confirmation` |
| `Confirmed` | Buổi hẹn thực tế diễn ra và có kết quả | `Completed` |
| `Confirmed` | User hoặc Staff hủy | `Cancelled` |
| `Confirmed` | Buổi hẹn không diễn ra vì có bên không đến | `No-show` |

`Declined`, `Cancelled`, `Completed` và `No-show` kết thúc một đề xuất lịch cụ thể. Muốn đổi giờ hoặc hẹn lại phải tạo đề xuất mới; lịch sử cũ không bị ghi đè. Request liên quan vẫn giữ trạng thái hiện tại khi chỉ hủy, từ chối đề xuất hoặc ghi nhận no-show. Việc request kết thúc mới kích hoạt quy tắc tự hủy lịch còn hiệu lực ở trên.

MVP không bao gồm đồng bộ Google Calendar, tối ưu lịch tự động, quản lý ca làm phức tạp hoặc chat trực tiếp.

---

# 6. Application and Intake Status Definitions

## 6.1. Adoption Application

| Status | Definition |
|---|---|
| `Submitted` | User đã gửi hồ sơ thành công |
| `Under Review` | Shelter Staff đang đánh giá hồ sơ |
| `Needs Information` | Hồ sơ cần User bổ sung thông tin |
| `Approved for Visit` | Hồ sơ đủ điều kiện tiến tới buổi gặp bắt buộc |
| `Approved for Handover` | Buổi gặp đã hoàn thành và Staff đồng ý tiếp tục bàn giao |
| `Waitlisted` | Hồ sơ được giữ lại trong khi một hồ sơ khác đang giữ Pet |
| `Rejected` | Staff đánh giá hồ sơ và quyết định User không đáp ứng tiêu chí nhận nuôi của shelter |
| `Withdrawn` | User rút hồ sơ |
| `Closed` | Quy trình không thể tiếp tục vì điều kiện bên ngoài hoặc vận hành, chẳng hạn Pet không còn khả dụng; không dùng thay cho quyết định đánh giá User |
| `Completed` | Việc bàn giao nhận nuôi thực tế đã hoàn tất |

Các trạng thái kết thúc thông thường gồm `Rejected`, `Withdrawn`, `Closed` và `Completed`.

`Approved for Visit` và `Approved for Handover` không được dùng thay thế cho nhau. Sự phân biệt này bảo đảm buổi gặp bắt buộc được thực hiện trước khi hệ thống cho phép tiến tới bàn giao.

## 6.2. Intake Request

| Status | Definition |
|---|---|
| `Submitted` | User đã gửi Intake Request |
| `Under Review` | Shelter đang xem xét yêu cầu |
| `Needs Information` | Cần User bổ sung thông tin |
| `Accepted for Handover` | Shelter chấp nhận tiến tới bàn giao thực tế |
| `Received` | Shelter xác nhận đã nhận con vật và quy trình tiếp nhận được hoàn tất |
| `Declined` | Staff xem xét và từ chối yêu cầu tiếp nhận |
| `Withdrawn` | User rút yêu cầu trước khi tiếp nhận thực tế |
| `Closed` | Quy trình không thể tiếp tục vì điều kiện bên ngoài hoặc vận hành sau khi được xem xét/đồng ý tiến hành |

`Received` chỉ được sử dụng sau khi bàn giao thực tế được xác nhận.

## 6.3. Transition Rules

Adoption Application:

- `Submitted` → `Under Review`, `Withdrawn` hoặc `Closed` nếu Pet không còn đủ điều kiện trước khi hồ sơ được xét.
- `Under Review` → `Needs Information`, `Approved for Visit`, `Rejected`, `Withdrawn` hoặc `Closed`.
- `Needs Information` → `Under Review` sau khi User gửi bổ sung, `Withdrawn` hoặc `Closed`.
- `Approved for Visit` → `Approved for Handover`, `Rejected`, `Withdrawn` hoặc `Closed`.
- `Approved for Handover` → `Completed`, `Withdrawn` hoặc `Closed`.
- `Waitlisted` → `Under Review` khi Pet được giải phóng, `Withdrawn` hoặc `Closed` khi Pet đã được nhận nuôi/không còn đủ điều kiện.
- User được rút hồ sơ ở mọi trạng thái chưa kết thúc. `Rejected`, `Withdrawn`, `Closed` và `Completed` là các trạng thái kết thúc; không cho phép rút hoặc chuyển tiếp từ các trạng thái này.
- `Rejected` chỉ dùng khi Staff từ chối hồ sơ dựa trên kết quả xét duyệt. `Closed` dùng khi hồ sơ không thể tiếp tục vì một lý do nghiệp vụ khác, ví dụ Pet đã được nhận nuôi hoặc không còn đủ điều kiện; phải ghi lý do.

Intake Request:

- `Submitted` → `Under Review`, `Withdrawn` hoặc `Closed`.
- `Under Review` → `Needs Information`, `Declined`, `Accepted for Handover`, `Withdrawn` hoặc `Closed`.
- `Needs Information` → `Under Review` sau khi User bổ sung, `Withdrawn` hoặc `Closed`.
- `Accepted for Handover` → `Received`, `Withdrawn` trước khi tiếp nhận thực tế, hoặc `Closed`.
- User được rút Intake Request ở mọi trạng thái chưa kết thúc trước `Received`. `Declined`, `Withdrawn`, `Closed` và `Received` là trạng thái kết thúc.

Các transition không hợp lệ phải bị từ chối. Ví dụ, không thể chuyển thẳng từ `Submitted` sang `Completed` hoặc từ `Accepted for Handover` sang `Received` nếu chưa xác nhận bàn giao thực tế.

---

# 7. Handling Multiple Adoption Applications

## 7.1. Business Scenario

Một Pet có thể nhận nhiều hồ sơ trong khi còn khả dụng. Tuy nhiên, không thể có hai Adoption Application đồng thời giữ quyền tiếp tục quy trình nhận nuôi độc quyền cho cùng Pet.

## 7.2. Proposed Rules

1. Nhiều User có thể gửi hồ sơ cho một Pet khi Pet còn `Available`.
2. Một User không thể tạo nhiều hồ sơ chưa kết thúc cho cùng Pet.
3. Khi Staff chọn một hồ sơ chuyển sang `Approved for Visit`, Pet chuyển sang `On Hold`.
4. Những hồ sơ khác còn hoạt động chuyển sang `Waitlisted`; không được duyệt tiến tới buổi gặp trong khi Pet đang được giữ.
5. Nếu hồ sơ đang giữ Pet bị rút, bị từ chối hoặc bị đóng trước khi hoàn tất, Pet quay về `Available` nếu vẫn đủ điều kiện. Các hồ sơ `Waitlisted` được đưa trở lại `Under Review`.
6. Nếu việc nhận nuôi hoàn tất, Pet chuyển sang `Adopted`. Các hồ sơ chờ còn lại chuyển sang `Closed` vì Pet không còn khả dụng.
7. Việc giữ/giải phóng Pet và cập nhật các hồ sơ cạnh tranh phải được xử lý nhất quán ở backend. Không dựa riêng vào trạng thái giao diện; nếu hai thao tác cạnh tranh đồng thời, chỉ một thao tác được giữ Pet thành công.
8. Các User chỉ xem hồ sơ của chính mình; trạng thái Waitlisted không được công khai. Mỗi thay đổi trạng thái có ảnh hưởng đến hồ sơ khác phải được lưu và thông báo phù hợp.

Mục tiêu của quy tắc này là tránh bàn giao cùng một Pet cho nhiều người, đồng thời không buộc các ứng viên dự phòng phải tạo lại hồ sơ nếu quy trình hiện tại không thành công.

---

# 8. AI-Powered Pet Matching

## 8.1. Objective

AI Matching giúp User diễn đạt nhu cầu bằng ngôn ngữ tự nhiên và nhận các gợi ý thú cưng có giải thích, vượt ra ngoài việc chọn từng bộ lọc độc lập.

LLM hỗ trợ hiểu yêu cầu, chuẩn hóa tiêu chí và tạo phần giải thích. Backend chịu trách nhiệm kiểm tra tính khả dụng, lọc và xếp hạng các Pet bằng dữ liệu có cấu trúc.

AI không tự quyết định việc phê duyệt Adoption Application.

## 8.2. Input

User có thể nhập mô tả như:

“I live in an apartment and prefer a calm dog that does not require a very high level of daily exercise.”

Các thông tin cần nhận diện có thể gồm:

- Loài thú cưng mong muốn.
- Độ tuổi hoặc kích thước, nếu có yêu cầu.
- Bối cảnh nơi ở.
- Mức vận động có thể đáp ứng.
- Tính khí mong muốn.
- Khả năng chăm sóc và các ưu tiên khác.

Các tiêu chí bắt buộc cần được phân biệt với sở thích. Khi ý nghĩa không đủ rõ, hệ thống nên hỏi lại hoặc cho phép User chỉnh sửa các tiêu chí đã trích xuất.

## 8.3. Processing Flow

**Step 1 — Interpret:** LLM chuyển yêu cầu tự nhiên thành các tiêu chí có cấu trúc.

**Step 2 — Validate:** Backend kiểm tra các tiêu chí có hợp lệ và có thể áp dụng hay không.

**Step 3 — Filter:** Chỉ lấy những Pet có listing công khai, còn khả dụng và đáp ứng điều kiện bắt buộc.

**Step 4 — Rank:** Xếp hạng các ứng viên dựa trên đặc điểm Pet đã được ghi nhận và các ưu tiên User cung cấp.

**Step 5 — Explain:** LLM tạo phần giải thích dựa trên những thuộc tính thực tế đã truy xuất.

**Step 6 — Present:** Hiển thị gợi ý, thông tin liên quan, những dữ liệu chưa biết và liên kết đến hồ sơ Pet.

## 8.4. AI Business Rules

- Không gợi ý Pet đã `Adopted`, `On Hold`, chưa công khai hoặc không còn khả dụng.
- Không tự bịa tuổi, tính khí, nhu cầu chăm sóc hoặc tình trạng sức khỏe Pet.
- Chỉ đưa ra giải thích dựa trên thuộc tính đã được ghi nhận hoặc dữ liệu User cung cấp.
- Khi thiếu dữ liệu, hệ thống phải thể hiện rõ rằng chưa đủ cơ sở để kết luận.
- Không gửi thông tin cá nhân không cần thiết của User cho LLM.
- Không dùng kết quả AI thay cho quyết định của Shelter Staff.
- Không xem điểm phù hợp do mô hình tạo ra như một cam kết rằng việc nhận nuôi chắc chắn thành công.
- Phải xử lý hợp lý khi LLM không khả dụng, trả về dữ liệu sai cấu trúc hoặc không có Pet đáp ứng điều kiện.

## 8.5. Evaluation

Nhóm nên chuẩn bị một tập dữ liệu demo có đặc điểm Pet đa dạng và một bộ tình huống yêu cầu của User để đánh giá.

Các tiêu chí đánh giá gồm:

- Độ chính xác của việc trích xuất yêu cầu.
- Tính hợp lệ của danh sách Pet sau khi lọc.
- Mức độ phù hợp của thứ tự gợi ý.
- Tính trung thực của phần giải thích.
- Khả năng xử lý dữ liệu thiếu.
- Khả năng xử lý đầu vào mơ hồ hoặc không có kết quả phù hợp.

MVP tập trung vào AI Matching. AI tự động xét duyệt hồ sơ, chatbot chăm sóc thú y và các hệ thống AI khác nằm ngoài phạm vi.

---

# 9. Adoption Guidance & FAQs

Feature này cung cấp nội dung hướng dẫn và các câu hỏi thường gặp được biên soạn sẵn.

Nội dung có thể bao gồm:

- Các bước cơ bản của quy trình nhận nuôi.
- Thông tin cần chuẩn bị trước khi gửi hồ sơ.
- Vai trò của buổi gặp bắt buộc trước bàn giao.
- Cách theo dõi hồ sơ và lịch hẹn.
- Những điều cần chuẩn bị khi đề nghị shelter tiếp nhận thú cưng.

FAQ không quyết định kết quả của hồ sơ và không thay thế phản hồi chính thức từ shelter. MVP không yêu cầu xây dựng chatbot hoặc sử dụng LLM cho FAQ.

---

# 10. Business Rules

**BR-01 — Access Control:** User chỉ được quản lý hồ sơ của chính mình. Shelter Staff chỉ được xử lý dữ liệu thuộc shelter được cấp quyền.

**BR-02 — Valid Application:** Adoption Application chỉ được gửi cho Pet có listing công khai và đang khả dụng.

**BR-03 — Unique Active Application:** Một User không có nhiều Adoption Application chưa kết thúc cho cùng Pet.

**BR-04 — Single Active Reservation:** Mỗi Pet chỉ có một Adoption Application được chọn để giữ quyền tiếp tục quy trình nhận nuôi độc quyền tại một thời điểm.

**BR-05 — Approval Is Not Completion:** Việc duyệt hồ sơ hoặc xác nhận lịch không đồng nghĩa với việc bàn giao đã hoàn tất.

**BR-06 — Mandatory Adoption Visit:** Adoption Application chỉ được chuyển sang `Approved for Handover` sau khi buổi gặp bắt buộc đã hoàn tất và Staff quyết định tiếp tục.

**BR-07 — Appointment Independence:** Trạng thái Appointment được quản lý độc lập với Adoption Application hoặc Intake Request. Hủy lịch không tự động đóng hoặc từ chối hồ sơ.

**BR-08 — Intake Acceptance Is Not Receipt:** `Accepted for Handover` chỉ thể hiện shelter đồng ý tiếp tục. `Received` chỉ được cập nhật sau bàn giao thực tế.

**BR-09 — Pet Record Creation:** Intake Request không tự tạo Pet Record chính thức trước khi shelter xác nhận tiếp nhận thực tế.

**BR-10 — Public Listing Eligibility:** Pet chỉ được đề xuất trong Discovery và AI Matching khi đủ điều kiện hiển thị và còn khả dụng.

**BR-11 — AI Grounding:** AI chỉ giải thích dựa trên thông tin có cơ sở, không tự tạo dữ kiện về Pet.

**BR-12 — Auditable Changes:** Những chuyển trạng thái quan trọng và các quyết định từ chối, đóng hoặc xác nhận bàn giao cần có thời điểm, người thực hiện và lý do khi phù hợp.

**BR-13 — Notification:** Khi có thay đổi trạng thái quan trọng hoặc thay đổi lịch, hệ thống thông báo đến các bên liên quan.

**BR-14 — Data Retention:** Hồ sơ đã hoàn tất hoặc kết thúc cần được lưu để giữ lịch sử nghiệp vụ; không xóa chỉ vì Pet không còn được công khai.

**BR-15 — Public Visibility Gate:** Pet chỉ được trả về bởi bất kỳ truy vấn công khai nào khi listing ở trạng thái `Published` và Pet ở trạng thái `Available`. `On Hold`, `Adopted`, `Not Ready`, `Draft` và `Hidden` không được tiết lộ qua trang, API, URL chi tiết công khai hoặc AI Matching. User đã nộp hồ sơ chỉ được xem hồ sơ của chính mình trong dashboard riêng.

**BR-16 — Withdrawal and Appointment Handling:** User có thể rút Adoption Application ở mọi trạng thái chưa kết thúc và Intake Request ở mọi trạng thái chưa kết thúc trước `Received`. Thao tác rút kết thúc request, ghi actor/thời điểm/lý do khi phù hợp, hủy các Appointment liên quan còn `Pending Confirmation`/`Confirmed` và thông báo cho các bên. Việc chỉ hủy hoặc từ chối một Appointment không tự đổi trạng thái request.

---

# 11. Non-Functional Requirements

## Security and Privacy

- Kiểm soát quyền truy cập ở backend, không chỉ ẩn chức năng trên frontend.
- Bảo vệ thông tin cá nhân và nội dung Adoption/Intake Application.
- Không để một shelter xem tùy ý dữ liệu nội bộ thuộc shelter khác.
- Chỉ gửi dữ liệu cần thiết đến dịch vụ LLM.

## Data Integrity

- Trạng thái hồ sơ chỉ được chuyển theo các transition hợp lệ.
- Không cho phép hai hồ sơ cùng hoàn tất nhận nuôi một Pet.
- Không đánh dấu Pet đã nhận nuôi khi chưa có xác nhận bàn giao.
- Không tạo Pet Record từ một Intake Request chưa được tiếp nhận thực tế.

## Reliability and Usability

- Người dùng có thể xem trạng thái và bước tiếp theo cần thực hiện.
- Lịch hẹn và trạng thái hồ sơ phải nhất quán giữa các bên có quyền truy cập.
- Các thông báo lỗi phải giải thích được vì sao thao tác không hợp lệ.
- AI Matching cần có cơ chế xử lý lỗi dịch vụ và dữ liệu không hợp lệ.

## Maintainability

- Quy tắc Adoption, Intake và Appointment được tách biệt về mặt nghiệp vụ.
- Những thao tác có thể tái sử dụng như thông báo và xử lý lịch nên được thiết kế nhất quán.
- Mỗi feature phải có tiêu chí kiểm thử dựa trên quy tắc nghiệp vụ.

---

# 12. Acceptance Criteria for Core Scenarios

1. User không đăng nhập không thể gửi Adoption Application hoặc Intake Request.
2. User không thể gửi Adoption Application cho một Pet đã Adopted hoặc không còn khả dụng.
3. Staff của shelter A không thể cập nhật Pet hoặc hồ sơ thuộc shelter B.
4. Khi một Adoption Application được chọn để tiến tới buổi gặp, Pet chuyển sang On Hold và các hồ sơ liên quan được xử lý theo quy tắc Waitlisted.
5. Nếu quy trình được giữ Pet kết thúc mà không nhận nuôi, Pet có thể được giải phóng và các hồ sơ chờ được tiếp tục.
6. Nếu việc bàn giao nhận nuôi hoàn tất, Pet chuyển sang Adopted và không tiếp nhận thêm hồ sơ mới.
7. Một Appointment đã Confirmed nhưng chưa diễn ra không thể được coi là Completed chỉ vì ngày giờ đã đến.
8. Một Intake Request được Accepted nhưng chưa có bàn giao thực tế không được coi là Received.
9. Pet Record từ Intake chỉ được tạo sau khi shelter xác nhận tiếp nhận thực tế.
10. AI Matching không đưa Pet không khả dụng vào các kết quả có thể nhận nuôi.
11. Khi Pet thiếu một thuộc tính quan trọng, AI không được tự kết luận thuộc tính đó.
12. Khi User rút hồ sơ, thay đổi trạng thái chỉ có hiệu lực trong phạm vi hồ sơ thuộc quyền của User và tuân thủ các quy tắc giải phóng Pet.
13. Các thay đổi trạng thái quan trọng được lưu lại và thông báo cho các bên liên quan.
14. Khi lịch bị hủy, hồ sơ nghiệp vụ vẫn giữ trạng thái hợp lệ và có thể được tiếp tục nếu đủ điều kiện.
15. Listing chỉ `Published` nhưng Pet `On Hold` hoặc `Adopted` không xuất hiện qua bất kỳ luồng công khai nào, kể cả URL chi tiết và AI Matching.
16. Một User chỉ có thể xem trạng thái và dữ liệu của Adoption/Intake Request do chính mình gửi; một applicant không thể xem dữ liệu của ứng viên khác.
17. User có thể rút Adoption Application trong từng trạng thái chưa kết thúc; hệ thống hủy Appointment liên quan còn `Pending Confirmation`/`Confirmed` và giải phóng hold nếu hồ sơ đó đang giữ Pet.
18. User có thể rút Intake Request trước `Received`; không tạo Pet Record và các Appointment liên quan còn `Pending Confirmation`/`Confirmed` bị hủy.
19. Hủy một Appointment `Pending Confirmation` hoặc `Confirmed` chỉ cập nhật Appointment và thông báo các bên; request không tự chuyển thành `Rejected` hoặc `Closed`.
20. Đề xuất giờ thay thế tạo Appointment `Pending Confirmation` mới và giữ lại đề xuất cũ trong lịch sử.

---

# 13. Explicitly Out of Scope for MVP

Nhằm giữ dự án khả thi, các chức năng sau chưa được triển khai trong MVP:

- Thanh toán hoặc thu phí nhận nuôi trực tuyến.
- Shelter tự đăng ký và trải qua quy trình xác minh tổ chức đầy đủ.
- Platform Admin với dashboard quản trị phức tạp.
- Dịch vụ đón thú cưng tại nơi User tìm thấy hoặc nơi chủ bàn giao.
- Điều phối cứu hộ khẩn cấp.
- Live chat giữa User và Shelter Staff.
- Đồng bộ lịch Google Calendar hoặc dịch vụ lịch bên thứ ba.
- Quản lý ca trực và tối ưu lịch tự động.
- AI tự quyết định ai được nhận nuôi.
- AI chẩn đoán, đưa ra khẳng định y tế hoặc thay shelter quyết định tình trạng sẵn sàng nhận nuôi.
- AI chatbot thay thế nội dung FAQ.
- Tích hợp với cơ quan hoặc hệ thống quản lý động vật bên ngoài.

---

# 14. Expected Business Outcome

PawLink được xây dựng như một hệ thống hỗ trợ quy trình có trạng thái rõ ràng, thay vì chỉ là một website đăng tin thú cưng.

Giá trị chính của hệ thống là:

- Tạo một luồng nhất quán từ khi tìm thú cưng đến khi bàn giao nhận nuôi.
- Quản lý việc tiếp nhận thú cưng mà không nhầm lẫn yêu cầu với kết quả tiếp nhận thực tế.
- Giúp shelter quản lý Pet và các hồ sơ liên quan.
- Tránh xung đột khi nhiều User cùng muốn nhận một Pet.
- Hỗ trợ phối hợp lịch hẹn có xác nhận.
- Cung cấp AI Matching có giải thích và có kiểm soát dữ liệu.
- Đảm bảo quyền truy cập và lịch sử xử lý được quản lý rõ ràng.

Bản đặc tả này là cơ sở để tiếp tục hoàn thiện Project Proposal, Use Case Specifications, Activity Diagrams, ERD và các yêu cầu kiểm thử trước khi triển khai hệ thống.
