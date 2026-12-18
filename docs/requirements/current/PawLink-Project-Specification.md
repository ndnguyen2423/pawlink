# PawLink — Tài liệu đặc tả đồ án

**Chuẩn bị PA5 · 15/12/2026.** Nhóm Apocalypse (Group 11) dùng tài liệu này để giao việc và nghiệm thu. Nguyên đã chốt [D9-A về các giờ hẹn thay thế](#appointment-alternatives) sau khi rà PR #35. Nhóm cần review thay đổi trước khi triển khai. [Bảng đầu ra PA4](#pa4) và [kế hoạch PA5](#pa5) giữ riêng phạm vi từng đợt.

Mốc đối chiếu là bản PA3 trên `dev` tại `b31b6fb`. Mục tiêu PA4 là triển khai F5 (hồ sơ nhận nuôi) và F7 (lịch gặp và bàn giao) từ UI đến dữ liệu lưu thật. Phần PA5 ở cuối là kế hoạch cho sprint sau. Ngày 02/12/2026, Nguyên xác nhận nhóm đã duyệt bản đặc tả và Nguyên cùng Phát đã chốt cách xử lý UC22. Những lựa chọn còn mở ở OP01–OP07 tiếp tục được theo dõi riêng.

PawLink theo dõi hai hành trình đi qua shelter. Với nhận nuôi, người dùng tìm thú cưng, nộp đơn, gặp tại trạm và nhận bàn giao. Với tiếp nhận, người dùng gửi yêu cầu và shelter xác nhận sau khi nhận con vật thật. Các lịch hẹn phục vụ hai hành trình này. AI hỗ trợ tìm thú cưng theo dữ kiện đã ghi nhận.

| Người đọc | Điểm bắt đầu |
|---|---|
| Cả nhóm | [Phạm vi và 9 nhóm chức năng](#pham-vi), [quyền và quy trình](#nghiep-vu), [các quyết định đã ghi nhận](#quyet-dinh) |
| Nguyên · A, F và video | [27 use case](#use-cases), [điều kiện nghiệm thu](#nghiem-thu), [bàn giao PA4](#pa4) |
| Minh · B, Hiện · C | [Sơ đồ nghiệp vụ](#so-do), [yêu cầu chất lượng](#chat-luong), [mã nguồn và đầu ra kiến trúc](#pa4) |
| Phát · D và E | [Quy trình và trạng thái](#nghiep-vu), [đặc tả từng use case](#use-cases), [điểm thiết kế còn mở](#con-mo), [kiểm tra tích hợp](#kiem-tra) |
| Nguyên và Phát · quyết định UC22 đã duyệt | [Xử lý hồ sơ sau buổi gặp có kết quả “Cần xem xét thêm”](#uc22-follow-up) |
| PA5 · Kiểm thử và bàn giao | [Ba hành trình xuyên suốt, kế hoạch kiểm thử, demo và gói nộp cuối](#pa5) · [Ca kiểm thử lịch hẹn](#f7-pa5) |

**Cách cập nhật.** Từ PA4, đề xuất chỉnh sửa vào đúng mục của tài liệu này, ghi nguồn, lý do, ảnh hưởng và UC/tiêu chí liên quan. Đưa thay đổi nghiệp vụ qua team review trước khi triển khai. Dùng OpenSpec cho từng change và Jira cho người phụ trách, tiến độ, bằng chứng. Khi sang PA kế tiếp, tiếp tục cập nhật cùng đường dẫn. Các bản đã nộp giữ nguyên theo từng đợt.

**Cách đọc bằng chứng.** Các quy tắc nghiệp vụ kế thừa từ baseline được duyệt và quyết định D1–D8. Số liệu trong Vision là mục tiêu để kiểm thử. Phần PA4 ghi rõ commit đã đối chiếu, kịch bản dự kiến và thiết kế còn mở. Xác nhận một tính năng đã chạy cần kết quả thực tế của bản tích hợp.

<a id="pham-vi"></a>

## Phạm vi toàn đồ án

| Nhóm chức năng | Use case | Phạm vi theo Vision |
|---|---|---|
| F1 Authentication and Role-Based Access Control | UC01, UC02, UC03, UC24 and all private use cases | Register, sign in or out, and manage a personal profile. Private actions are limited to the User's own data or the staff member's assigned shelter. |
| F2 Pet Discovery | UC04, UC05 | Browse cards, search, filter, and view eligible pet profiles and photos. |
| F3 Shelter Profiles and Adoption Policies | UC06, UC26 | View and maintain shelter contact information, location, and adoption or intake policies. |
| F4 Shelter Listing Management | UC18, UC19 | Maintain internal records, photos, and availability. Publish or hide listings separately. |
| F5 Adoption Application Management | UC08, UC09, UC10, UC11, UC20, UC22, UC27 | Submit, track, supplement, review, hold or waitlist, withdraw, record outcomes, and receive private updates. |
| F6 Animal Intake and Surrender | UC09, UC10, UC12, UC21, UC23, UC25, UC27 | Request owner surrender or found animal intake, track or supply details, review, withdraw, and confirm actual receipt. |
| F7 Visit and Handover Coordination | UC14–UC17, UC22, UC23, UC27 | Coordinate all three appointment types, record outcomes, and view changes through in-app updates. |
| F8 AI-Powered Pet Matching | UC13, UC04, UC05 | Interpret preferences, recommend eligible pets with grounded explanations, and allow manual browsing. |
| F9 Adoption Guidance and FAQs | UC07, UC06 | Read prepared adoption and intake guidance, FAQs, and shelter-specific policies. |

### Ngoài phạm vi MVP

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

<a id="quyet-dinh"></a>

## Các quyết định nghiệp vụ đã ghi nhận

| Mã | Quyết định |
| --- | --- |
| D1-B | Thay lịch Confirmed: hủy lịch cũ ngay và tạo Pending Confirmation mới. Nếu bên nhận từ chối thì đặt lại từ đầu; không khôi phục lịch cũ. |
| D2-A | Pet On Hold thành Not Ready: đóng có lý do toàn bộ application còn hoạt động; hủy lịch hiệu lực; khi hồi phục không khôi phục tự động đơn cũ. |
| D3-A | Intake Received: tự tạo hoặc liên kết Pet Record nội bộ đúng một lần; mặc định Pet Not Ready, Listing Draft. |
| D4-A | Visit: Phù hợp / Không phù hợp / Cần xem xét thêm; No-show là Appointment status riêng. |
| D5-A | AI Matching thực sự yêu cầu đăng nhập; Guest chỉ xem giới thiệu và ví dụ AI. |
| D6-A | Notification MVP chỉ trong ứng dụng cho User và Staff về các thay đổi nghiệp vụ chính. |
| D7-A | Biểu mẫu tối thiểu cho Adoption, Owner Surrender, Found Animal; ảnh/giấy tờ có thể bổ sung. |
| D8-A | Bổ sung UC24 Profile, UC25 Withdraw Intake, UC26 Shelter Policies, UC27 View Notifications; tổng 27 UC. |
| D9-A | [Chọn một giờ hẹn](#appointment-alternatives) thì tự hủy các đề xuất khác còn chờ của cùng hồ sơ và loại lịch. Giữ lịch sử, thông báo gộp cho hai bên và không tự mở lại các giờ đã hủy. |

<a id="nghiep-vu"></a>

## Quyền, đối tượng và quy trình nghiệp vụ

### Actors, quyền và dữ liệu riêng tư

| Actor | Được thực hiện | Ràng buộc |
| --- | --- | --- |
| Guest | Tìm/xem Pet công khai, Shelter, FAQ, đăng ký/đăng nhập; xem ví dụ AI. | Không gửi hồ sơ, không dùng AI Matching thực tế, không xem private dashboard. |
| User | Nộp/theo dõi/bổ sung/rút yêu cầu; lịch hẹn; AI Matching; quản lý Profile; xem Notification. | Được xem nội dung công khai. Với hồ sơ, lịch và thông báo riêng, User chỉ truy cập dữ liệu thuộc phạm vi của mình. Mỗi User có tối đa một đơn nhận nuôi đang hoạt động cho cùng Pet. |
| Shelter Staff | Quản lý Pet/Listing/Shelter Policies; review Adoption/Intake; lịch hẹn; kết quả Visit/Handover; Notification. | Chỉ trong Shelter được cấp quyền; Staff không tự đăng ký để lấy quyền. |

> BẢO MẬT BẮT BUỘC<br>Kiểm tra quyền ở backend, không chỉ ẩn nút trên UI. Ứng viên không được xem nội dung hoặc danh tính của những người nộp đơn khác cho cùng Pet.

### Đối tượng dữ liệu và quan hệ nghiệp vụ

| Đối tượng | Nội dung / quan hệ chính |
| --- | --- |
| Shelter | Thông tin liên hệ, địa điểm, chính sách, tập Staff được cấp quyền; sở hữu Pet Record và xử lý request. |
| Pet Record | Hồ sơ nội bộ thuộc Shelter; chứa thuộc tính đã ghi nhận và Availability. Có thể liên kết Intake Request đã Received. |
| Public Listing | Trạng thái Draft / Published / Hidden độc lập với Pet Availability. |
| Adoption Application | Liên kết một User, một Pet và Shelter quản lý Pet; có status riêng. Có thể là holder hoặc waitlisted. |
| Intake Request | Liên kết một User, Shelter, loại Owner Surrender/Found Animal; có status riêng. |
| Appointment | Liên kết với đúng một Adoption Application HOẶC một Intake Request; có type/status riêng. |
| Notification / Audit | Thông tin sự kiện gửi đúng người có quyền; log thay đổi quan trọng, actor, thời điểm và lý do nếu có. |

Cần phân biệt: Intake Request chỉ là đề nghị tiếp nhận; Pet Record là dữ liệu nội bộ sau khi đã nhận thực tế; Listing là lớp công khai. Một Request không đồng nghĩa Pet Record và một Pet Record không đồng nghĩa được công khai.

### Pet và Public Listing

#### Pet Availability

| Giá trị | Ý nghĩa |
| --- | --- |
| Not Ready | Có hồ sơ nội bộ nhưng chưa đủ điều kiện nhận nuôi. |
| Available | Có thể nhận đơn mới khi listing đồng thời ở trạng thái Published. |
| On Hold | Pet được giữ cho một đơn từ khi Approved for Visit, kể cả khi đơn sang Approved for Handover. Việc bàn giao thực tế hoặc kết thúc đơn giữ pet được xử lý theo bảng Hold và Waitlist bên dưới. |
| Adopted | Đã hoàn tất nhận nuôi sau bàn giao thực tế. |

#### Listing publication

| Giá trị | Ý nghĩa |
| --- | --- |
| Draft | Chuẩn bị, chưa đăng công khai. |
| Published | Staff cho xuất bản; chưa đủ để bảo đảm hiện public. |
| Hidden | Staff ẩn listing khỏi luồng công khai. |

#### Public Visibility Gate

> ĐIỀU KIỆN HIỂN THỊ<br>Chỉ khi Listing = Published VÀ Availability = Available, Pet mới được xuất hiện qua Discovery, tìm kiếm, URL chi tiết công khai và AI Matching; đồng thời mới nhận Adoption Application. Backend phải kiểm tra cho mọi endpoint.

| Listing | Availability | Truy cập công khai / nộp đơn |
| --- | --- | --- |
| Published | Available | CHO PHÉP |
| Published | On Hold / Not Ready / Adopted | KHÔNG CHO PHÉP |
| Draft / Hidden | Bất kỳ | KHÔNG CHO PHÉP |

Khi Pet On Hold hoặc đã Adopted, User từng nộp đơn vẫn xem trạng thái request riêng trong dashboard; Pet không bị tiết lộ qua URL listing cũ. Staff chỉ thao tác trên Pet thuộc Shelter được cấp quyền.

#### Ngoại lệ Not Ready trong lúc đang Hold (D2-A)

1. Staff ghi nhận Pet không còn đủ điều kiện và chuyển Availability sang Not Ready.

2. Hệ thống kết thúc mọi Adoption Application còn hoạt động của Pet bằng Closed, kèm lý do; hủy các appointment Pending Confirmation hoặc Confirmed liên quan.

3. Thông báo từng User theo phạm vi riêng tư. Không khôi phục các đơn cũ khi Pet được đưa về Available.

4. Sau khi đủ điều kiện trở lại, Staff có thể cho Pet Available (và Published nếu phù hợp) để nhận hồ sơ mới.

### Adoption Workflow và quản lý pool

#### Main flow từ tìm Pet đến nhận nuôi

1. Guest/User tìm Pet bằng UC04 và xem Pet/Shelter qua UC05–UC06. Chỉ Published + Available được công khai.

2. User đăng nhập, điền form tối thiểu và nộp UC08. Backend kiểm tra trạng thái Pet và không có active application trùng; tạo Submitted.

3. Staff mở pool UC20, chuyển Submitted → Under Review, có thể yêu cầu thông tin (Needs Information), từ chối có lý do hoặc chọn một application đủ điều kiện.

4. Khi Staff chọn Approved for Visit: backend đồng bộ holder, Pet Available → On Hold và các application khác còn hoạt động → Waitlisted; Pet biến mất khỏi public và ngừng nhận đơn mới.

5. User và Staff hẹn Adoption Visit (UC14–17); sau buổi gặp thực tế, Staff ghi một trong ba outcome qua UC22.

6. Khi Staff kết luận phù hợp ngay tại buổi gặp hoặc sau khi xem xét thêm theo UC22-A2, hồ sơ sang Approved for Handover. Hai bên mới được đặt lịch bàn giao.

7. Staff xác nhận bàn giao thực tế: Application → Completed, Pet → Adopted, các đơn Waitlisted → Closed với lý do; thông báo các bên.

#### Khi nào pool dừng nhận đơn?

Pool không phải một đối tượng có status riêng trong MVP; “mở/đóng nhận mới” là kết quả của Public Visibility Gate. Không giới hạn số lượng hồ sơ hoặc tự động chốt theo deadline mặc định. Staff được review từng đơn ngay khi nhận; việc chọn holder khiến Pet On Hold và khóa nhận mới. Staff có thể ẩn listing hoặc đặt Pet Not Ready theo nghiệp vụ hợp lệ, nhưng không có UC “Close pool” độc lập.

#### Hold và Waitlist

| Sự kiện | Application đang giữ | Các application khác | Pet |
| --- | --- | --- | --- |
| Staff chọn hồ sơ A | A → Approved for Visit | Submitted/Under Review/Needs Information → Waitlisted | Available → On Hold |
| A là holder và rút, bị Rejected hoặc Closed trước bàn giao; pet vẫn đủ điều kiện | A → trạng thái kết thúc tương ứng | Waitlisted → Under Review để Staff xét lại | On Hold → Available |
| A kết thúc và pet đã được nhận nuôi hoặc không còn đủ điều kiện tiếp tục | Lưu trạng thái kết thúc và lý do theo sự kiện | Waitlisted → Closed kèm lý do | Giữ trạng thái phù hợp với tình trạng thực tế của pet |
| A bàn giao thành công | A → Completed | Waitlisted → Closed (Pet adopted) | On Hold → Adopted |
| Pet chuyển Not Ready khi Hold | Các active → Closed (có lý do) | Các active → Closed (có lý do) | On Hold → Not Ready |

Thao tác chọn holder phải chống race condition và kiểm tra trạng thái tại thời điểm ghi. Nếu 2 Staff chọn cùng Pet gần như đồng thời, chỉ một thao tác thành công; bên còn lại tải lại trạng thái để xử lý.

#### Mandatory Visit (D4-A)

| Visit outcome | Appointment | Adoption Application |
| --- | --- | --- |
| Phù hợp | Completed | Approved for Visit → Approved for Handover |
| Không phù hợp | Completed | Approved for Visit → Rejected, bắt buộc có lý do |
| Cần xem xét thêm | Completed | Giữ Approved for Visit và lượt giữ pet. Staff ghi [kết luận sau buổi gặp](#uc22-follow-up) trên hồ sơ khi có đủ thông tin. |
| No-show | No-show | Không tự thay đổi; Staff có thể hẹn lại / quyết định xử lý tiếp |

#### Rút đơn nhận nuôi

Cho phép User rút ở mọi status chưa terminal. Sau xác nhận: Withdrawn + audit + tự hủy lịch Pending Confirmation/Confirmed. Nếu đang Hold, release Pet khi còn đủ điều kiện và trả Waitlisted về Under Review; Staff quyết định holder tiếp theo, không tự động chọn. Chính sách rút muộn nếu có phải công bố trước nhưng không ngăn thao tác.

#### Danh sách trạng thái Adoption Application

| Status | Ý nghĩa nghiệp vụ |
| --- | --- |
| Submitted | Hồ sơ mới nộp, chưa bắt đầu review. |
| Under Review | Staff đang xem xét hồ sơ. |
| Needs Information | Cần User bổ sung dữ liệu; cập nhật trên đơn hiện tại. |
| Approved for Visit | Đơn được chọn làm holder, đủ điều kiện tiến tới Mandatory Visit. |
| Waitlisted | Đơn còn hoạt động đang chờ do Pet đã có một holder. |
| Approved for Handover | Visit đã hoàn thành và Staff quyết định tiếp tục bàn giao. |
| Rejected | Staff đánh giá người nộp không phù hợp; lưu lý do. |
| Withdrawn | User tự rút đơn trước terminal. |
| Closed | Không thể tiếp tục vì lý do nghiệp vụ khác việc đánh giá User. |
| Completed | Bàn giao nhận nuôi đã diễn ra và được Staff xác nhận. |

Terminal: Rejected, Withdrawn, Closed, Completed. Các trạng thái này không có chuyển tiếp thông thường. Rejected không được dùng thay Closed khi Pet không còn khả dụng.

#### Transition Rules của Adoption Application

| Từ trạng thái | Chuyển hợp lệ / điều kiện |
| --- | --- |
| Submitted | Under Review; Waitlisted nếu Pet vừa có holder; Withdrawn bởi chủ đơn; Closed khi Pet không còn đủ điều kiện. |
| Under Review | Needs Information; Approved for Visit khi chọn holder thành công; Waitlisted khi holder khác được chọn; Rejected có lý do; Withdrawn; Closed. |
| Needs Information | Under Review sau bổ sung; Waitlisted khi holder khác được chọn; Withdrawn; Closed. |
| Waitlisted | Under Review khi Pet được release; Withdrawn; Closed nếu Pet Adopted/Not Ready hoặc không còn đủ điều kiện. |
| Approved for Visit | Approved for Handover khi Staff kết luận phù hợp tại buổi gặp hoặc qua UC22-A2. Nếu không phù hợp thì Rejected kèm lý do. Withdrawn và Closed giữ điều kiện hiện có. Trong lúc xem xét thêm, đơn giữ Approved for Visit. |
| Approved for Handover | Completed sau bàn giao thực tế; Withdrawn; Closed. |

### Animal Intake Workflow

#### Hai loại yêu cầu

| Loại | Dữ liệu tối thiểu được duyệt (D7-A) |
| --- | --- |
| Owner Surrender | Thông tin động vật, người đang chịu trách nhiệm chăm sóc và lý do muốn bàn giao. |
| Found Animal | Thời điểm và địa điểm tìm thấy, đặc điểm nhận dạng, tình trạng hiện tại được quan sát. |

Ảnh/giấy tờ có thể được đính kèm nếu có. Các trường chi tiết trong giao diện và phương thức kiểm chứng sẽ được đặc tả ở lớp thiết kế UI/API; không được giả định thêm yêu cầu giấy tờ bắt buộc chưa được duyệt.

#### Main flow

1. User đăng nhập, chọn loại và Shelter rồi gửi request; tạo Submitted. Chưa có Pet Record chính thức.

2. Staff review: Under Review, Needs Information → User bổ sung → Under Review; Staff có thể Declined hoặc Accepted for Handover.

3. Nếu Accepted for Handover, hai bên thống nhất Intake Handover tại shelter. PawLink không cung cấp dịch vụ đến đón.

4. Đến khi vật lý bàn giao thành công, Staff mới xác nhận Received.

5. Khi Received, backend tự tạo hoặc liên kết đúng một Pet Record nội bộ; mặc định Not Ready + Draft (D3-A). Không tự đưa Pet lên Discovery.

#### Ngoại lệ

- User rút trước Received: Intake → Withdrawn, hủy appointment hiệu lực, không tạo Pet Record.

- Staff Declined: không tạo Pet Record; không tiến tới Intake Handover.

- Hủy lịch/No-show: request không tự động Received hay Declined; có thể đặt lại hoặc Staff đóng có lý do.

- Đã Accepted nhưng chưa nhận vật lý: vẫn Accepted for Handover, tuyệt đối không coi là Received.

#### Danh sách trạng thái Intake Request

| Status | Ý nghĩa nghiệp vụ |
| --- | --- |
| Submitted | User đã gửi yêu cầu tiếp nhận. |
| Under Review | Staff đang xét duyệt yêu cầu. |
| Needs Information | Staff yêu cầu User bổ sung thông tin. |
| Accepted for Handover | Shelter chấp nhận tiến tới bàn giao; CHƯA nhận con vật. |
| Received | Staff xác nhận đã nhận động vật thực tế; terminal. |
| Declined | Shelter từ chối tiếp nhận; terminal. |
| Withdrawn | User rút trước Received; terminal. |
| Closed | Quy trình không thể tiếp tục vì lý do vận hành; terminal. |

#### Transition Rules của Intake Request

| Từ trạng thái | Chuyển hợp lệ / điều kiện |
| --- | --- |
| Submitted | Under Review; Withdrawn; Closed. |
| Under Review | Needs Information; Accepted for Handover; Declined; Withdrawn; Closed. |
| Needs Information | Under Review sau khi bổ sung; Withdrawn; Closed. |
| Accepted for Handover | Received sau khi bàn giao thực tế; Withdrawn trước Received; Closed. |

Không được chuyển Submitted trực tiếp sang Received. Việc lịch hẹn Confirmed hoặc đã đến giờ không thay cho xác nhận đã nhận động vật.

### Appointment Coordination · D1-B và D9-A

#### Các loại và trạng thái

| Appointment Type | Mục đích |
| --- | --- |
| Adoption Visit | Buổi gặp bắt buộc trước Adoption Handover. |
| Adoption Handover | Bàn giao Pet cho người được chọn. |
| Intake Handover | User đưa động vật đến Shelter để tiếp nhận. |

| Status | Ý nghĩa |
| --- | --- |
| Pending Confirmation | Đang chờ bên còn lại xác nhận |
| Confirmed | Hai bên đã thống nhất thời gian/địa điểm |
| Declined | Đề xuất thời gian bị từ chối |
| Cancelled | Đề xuất hoặc lịch đã xác nhận bị hủy |
| Completed | Cuộc hẹn đã diễn ra và outcome được ghi |
| No-show | Có bên không đến khi lịch Confirmed |

#### Bảng chuyển trạng thái

| Trạng thái hiện tại | Sự kiện | Kết quả |
| --- | --- | --- |
| Pending Confirmation | Bên nhận xác nhận hợp lệ | Confirmed. Trong cùng giao dịch, các giờ khác còn chờ của cùng hồ sơ và loại lịch chuyển sang Cancelled theo D9-A. |
| Pending Confirmation | Một giờ khác của cùng hồ sơ và loại lịch được xác nhận | Cancelled với lý do `Another appointment confirmed` |
| Pending Confirmation | Bên kia từ chối | Declined |
| Pending Confirmation | Một bên hủy | Cancelled |
| Pending Confirmation | Đề xuất giờ khác | Lịch cũ Declined; lịch mới Pending Confirmation |
| Confirmed | Hủy | Cancelled |
| Confirmed | Đổi giờ (D1-B) | Lịch cũ Cancelled ngay; lịch mới Pending Confirmation |
| Confirmed | Buổi hẹn đã diễn ra và được ghi nhận | Completed |
| Confirmed | Vắng mặt thực tế | No-show |

<a id="appointment-alternatives"></a>

#### D9-A · Chọn một trong nhiều giờ hẹn (PAW-56)

**Điều kiện đã có.** Hai bên có thể gửi nhiều đề xuất riêng khi hồ sơ đủ điều kiện. Chỉ bên nhận được xác nhận một đề xuất. Khi lưu xác nhận hoặc đổi giờ, hệ thống kiểm tra lại quyền, trạng thái mới nhất của hồ sơ, loại lịch và xung đột lịch. Ví dụ, một đề xuất gặp còn sót từ dữ liệu cũ không thể được xác nhận hoặc đổi giờ sau khi hồ sơ sang `Approved for Handover`. Phải từ chối thao tác đó, giữ nguyên dữ liệu và không gửi thông báo.

**Quyết định mới ngày 15/12/2026.** Trước đây, một lịch đã xác nhận có thể cùng tồn tại với đề xuất đang chờ. Các giờ dư khiến hai bên không rõ giờ nào còn có thể chọn. Từ D9-A, khi người nhận chọn B trong ba giờ A, B, C, hệ thống thực hiện cùng lúc các việc sau.

1. Xác nhận B. Hủy A và C nếu chúng vẫn ở `Pending Confirmation` và cùng hồ sơ, cùng loại với B. Áp dụng riêng cho Adoption Visit, Adoption Handover và Intake Handover, bất kể ai gửi từng đề xuất.
2. Giữ từng bản ghi và lịch sử. Với mỗi giờ tự hủy, lưu tác nhân, thời điểm, liên kết tới giờ được chọn và lý do chính xác `Another appointment confirmed`. Giữ nguyên trạng thái hồ sơ, lịch khác loại, hồ sơ khác và các lịch đã kết thúc.
3. Mỗi bên nhận một thông báo gộp trong ứng dụng về giờ đã chọn và các giờ đã hủy. Chỉ chủ hồ sơ và không gian làm việc của trạm phụ trách nhận được thông báo. Không gửi thêm từng tin hủy riêng.
4. Ghi trạng thái, lịch sử và thông báo trong một giao dịch. Lỗi ở bất kỳ bước nào thì hoàn tác toàn bộ. Nếu hai người cùng xác nhận hoặc gửi lặp, chỉ một lần xác nhận có hiệu lực, không nhân đôi sự kiện hay thông báo.

Từ chối một giờ hoặc đề xuất giờ khác không kích hoạt D9-A. Nếu sau đó hủy B, đổi giờ B hay ghi nhận vắng mặt, A và C vẫn bị hủy. Muốn dùng lại giờ A, hai bên phải tạo đề xuất mới hợp lệ và xác nhận lại.

**Đối chiếu bản PA1.** Mục Appointment Coordination của [Luồng Đồ Án](../Lu%E1%BB%93ng%20%C4%90%E1%BB%93%20%C3%81n.md) chỉ tự hủy lịch khi hồ sơ kết thúc. D9-A bổ sung một thời điểm tự hủy ngay khi chọn giờ. Khi hồ sơ kết thúc, quy tắc cũ vẫn xử lý mọi lịch còn hiệu lực. Xem [các ca kiểm thử cho PA5](#f7-pa5).

#### Reschedule của lịch đã Confirmed (D1-B)

1. Actor mở lịch Confirmed và chọn đề xuất thời gian khác.

2. Backend hủy lịch Confirmed cũ thành Cancelled ngay đồng thời tạo Appointment mới Pending Confirmation có liên kết lịch sử.

3. Nếu bên kia xác nhận, áp dụng D9-A cho lịch mới. Nếu từ chối, lịch mới chuyển sang Declined. Lịch cũ và các giờ đã tự hủy vẫn Cancelled. Muốn hẹn lại phải tạo đề xuất mới.

4. Không tự đổi trạng thái Adoption/Intake chỉ vì lịch bị Cancelled hoặc Declined.

> MỘT LỊCH KHÔNG ĐỒNG NGHĨA MỘT YÊU CẦU ĐÃ HOÀN TẤT<br>Mỗi Appointment thuộc một request, có tối đa một lịch Confirmed còn hiệu lực trên mỗi request/type. Appointment Completed hoặc Confirmed không tự làm Adoption Completed hoặc Intake Received: bắt buộc xác nhận kết quả nghiệp vụ thực tế.

### AI Matching và quy tắc lọc hồ sơ

#### AI Matching là tính năng AI MVP

1. User đăng nhập và nhập mô tả nhu cầu tự nhiên.

2. LLM phân tích thành criteria, phân biệt hard constraints và preferences.

3. Backend kiểm tra tiêu chí hợp lệ và lọc Pet Published + Available trước.

4. Backend rank bằng thuộc tính Pet được lưu; LLM giải thích kết quả có dữ liệu chứng minh.

5. Thông tin chưa biết phải được thể hiện là chưa biết; không suy đoán hoặc hứa hẹn tỷ lệ nhận nuôi.

#### Pool Adoption: rule-based, không phải AI phê duyệt

Staff được lọc/sắp xếp hồ sơ theo trạng thái, thời điểm nộp, mức độ đầy đủ thông tin bằng các quy tắc xác định rõ. Đây là tìm kiếm/lọc thông thường, không phải tính năng AI. Việc AI tự đánh giá hoặc chấm điểm ứng viên không thuộc phạm vi MVP; AI không được chọn Holder, Approve hoặc Reject application.

### Notification, biểu mẫu và kiểm soát dữ liệu

#### Notification trong ứng dụng (D6-A)

Hệ thống gửi thông báo riêng tư đến đúng User/Staff khi application hoặc intake chuyển trạng thái, Staff yêu cầu bổ sung, Hold/Waitlist thay đổi, Appointment được đề xuất/xác nhận/từ chối/hủy, và sau xác nhận bàn giao. Không bắt buộc email trong MVP.

#### Form tối thiểu (D7-A)

| Form | Trường / nhóm dữ liệu lõi |
| --- | --- |
| Adoption Application | Thông tin liên hệ, điều kiện nơi ở, kinh nghiệm và khả năng chăm sóc, xác nhận chính sách. |
| Owner Surrender | Thông tin Pet, người chịu trách nhiệm chăm sóc và lý do bàn giao. |
| Found Animal | Địa điểm/thời gian tìm thấy, đặc điểm nhận dạng, tình trạng hiện tại. |
| Appointment | Loại lịch, ngày giờ và địa điểm; liên kết request, người đề xuất và trạng thái. |

#### Audit và tính toàn vẹn

- Mọi quyết định Rejected/Closed phải lưu lý do phù hợp; các chuyển trạng thái quan trọng lưu actor và thời điểm.

- Không xóa lịch sử của request, appointment hoặc Pet chỉ vì listing ẩn hoặc Pet Adopted.

- Kiểm tra transition hợp lệ tại backend; từ chối ghi Received/Completed nếu chưa có sự kiện vật lý tương ứng.

- Giữ tính nhất quán khi tạo/giải phóng Hold và khi ghi Received + tạo/link Pet Record một lần duy nhất.

<a id="so-do"></a>

## Sơ đồ theo vai trò và chức năng

### Registration and Sign-In

```mermaid
flowchart LR
    G["Guest"]
    subgraph P1["PawLink — Account Access"]
        UC01(["UC01 Register a User Account"])
        UC02(["UC02 Sign In"])
    end
    S["Shelter Staff"]
    G --- UC01
    G --- UC02
    UC02 --- S
```

### Signed-In Accounts and Notifications

```mermaid
flowchart LR
    U["User"]
    subgraph P2["PawLink — Signed-In Accounts"]
        UC03(["UC03 Sign Out"])
        UC24(["UC24 Manage Personal Profile"])
        UC27(["UC27 View In-App Notifications"])
    end
    S["Shelter Staff"]
    U --- UC03
    U --- UC24
    U --- UC27
    UC03 --- S
    UC27 --- S
```

### Public Discovery and Guidance

```mermaid
flowchart LR
    G["Guest"]
    subgraph P3["PawLink — Public Discovery"]
        UC04(["UC04 Browse, Search, and Filter Pets"])
        UC05(["UC05 View Pet Details"])
        UC06(["UC06 View Shelter Profile and Policies"])
        UC07(["UC07 Read Adoption Guidance and FAQs"])
    end
    U["User"]
    G --- UC04
    G --- UC05
    G --- UC06
    G --- UC07
    UC04 --- U
    UC05 --- U
    UC06 --- U
    UC07 --- U
```

### AI-Powered Matching

```mermaid
flowchart LR
    U["User"]
    subgraph P4["PawLink — AI Matching"]
        UC13(["UC13 Find Pet Matches with AI"])
    end
    LLM["LLM Service"]
    U --- UC13
    UC13 --- LLM
```

### Shelter Records and Listing Management

```mermaid
flowchart LR
    S["Shelter Staff"]
    subgraph P5["PawLink — Shelter Management"]
        UC18(["UC18 Manage Internal Pet Records"])
        UC19(["UC19 Publish or Hide a Pet Listing"])
        UC26(["UC26 Manage Shelter Profile and Policies"])
    end
    S --- UC18
    S --- UC19
    S --- UC26
```

### Adoption Applications

```mermaid
flowchart LR
    U["User"]
    subgraph P6["PawLink — Adoption"]
        UC08(["UC08 Submit an Adoption Application"])
        UC09(["UC09 Track Personal Requests"])
        UC10(["UC10 Provide Requested Information"])
        UC11(["UC11 Withdraw an Adoption Application"])
        UC20(["UC20 Review Adoption Applications and Manage Hold and Waitlist"])
        UC22(["UC22 Record Adoption Visit or Handover Outcome"])
    end
    S["Shelter Staff"]
    U --- UC08
    U --- UC09
    U --- UC10
    U --- UC11
    UC20 --- S
    UC22 --- S
```

### Animal Intake

```mermaid
flowchart LR
    U["User"]
    subgraph P7["PawLink — Animal Intake"]
        UC12(["UC12 Submit an Intake Request"])
        UC25(["UC25 Withdraw an Intake Request"])
        UC21(["UC21 Review Intake Requests"])
        UC23(["UC23 Confirm Animal Receipt"])
    end
    S["Shelter Staff"]
    U --- UC12
    U --- UC25
    UC21 --- S
    UC23 --- S
```

### Proposing and Rescheduling Appointments

```mermaid
flowchart LR
    U["User"]
    subgraph P8["PawLink — Appointment Proposals"]
        UC16(["UC16 Propose a Different Time"])
        UC14(["UC14 Propose an Appointment"])
    end
    S["Shelter Staff"]
    U --- UC16
    U --- UC14
    UC16 --- S
    UC14 --- S
    UC16 -.->|"«include»"| UC14
```

### Responding to and Cancelling Appointments

```mermaid
flowchart LR
    U["User"]
    subgraph P9["PawLink — Appointment Responses"]
        UC15(["UC15 Confirm or Decline an Appointment Proposal"])
        UC17(["UC17 Cancel an Appointment"])
    end
    S["Shelter Staff"]
    U --- UC15
    U --- UC17
    UC15 --- S
    UC17 --- S
```

<a id="use-cases"></a>

## 27 use case và các luồng thay thế

Các mục sau kế thừa mã UC và nội dung tiếng Anh của PA3. Bản làm việc PA4 cập nhật UC14 và UC22 theo [quyết định sau buổi gặp](#uc22-follow-up). Các điều kiện và kết quả áp dụng cho cả giao diện lẫn thao tác từ server.

[UC01](#uc01) · [UC02](#uc02) · [UC03](#uc03) · [UC04](#uc04) · [UC05](#uc05) · [UC06](#uc06) · [UC07](#uc07) · [UC08](#uc08) · [UC09](#uc09) · [UC10](#uc10) · [UC11](#uc11) · [UC12](#uc12) · [UC13](#uc13) · [UC14](#uc14) · [UC15](#uc15) · [UC16](#uc16) · [UC17](#uc17) · [UC18](#uc18) · [UC19](#uc19) · [UC20](#uc20) · [UC21](#uc21) · [UC22](#uc22) · [UC23](#uc23) · [UC24](#uc24) · [UC25](#uc25) · [UC26](#uc26) · [UC27](#uc27)

<a id="uc01"></a>

### UC01 — Register an Account

**Actors** Guest

**Description** Create a standard PawLink user account through public registration.

**Preconditions** The visitor is signed out and can access the registration page.

**Basic flow**

1. The guest opens the registration page and enters the required account details.
2. The guest submits the form. PawLink validates required fields and checks identity uniqueness.
3. PawLink creates the User account and offers the sign-in screen.

**Alternative flows**

1. **A1 — Missing or invalid fields (step 2).** PawLink marks the fields that need correction and leaves the account uncreated. The guest can edit and resubmit.
2. **A2 — Identity already registered (step 2).** PawLink displays an appropriate account-exists message and offers sign-in. It creates no duplicate account.
3. **A3 — Unsupported staff role (step 2).** If a request supplies a staff role, PawLink rejects the unsupported registration input. Staff access requires separate provisioning.

**Postconditions** Success: One new User account exists. Rejected or cancelled registration creates no account.

**Special requirements** BR01, BR13, NFR-05. Validate identity uniqueness on the server and assign only the User role. Staff accounts are provisioned separately.

<a id="uc02"></a>

### UC02 — Sign In

**Actors** Guest / Shelter Staff

**Description** Start an authenticated session for an existing User or a provisioned Shelter Staff account.

**Preconditions** The actor is signed out and has an existing account.

**Basic flow**

1. The actor opens sign-in, enters their credentials and submits.
2. PawLink verifies the credentials and account status, then resolves the role and authorised shelter scope if applicable.
3. PawLink creates a session and routes a User to their dashboard or Staff to their authorised shelter workspace.

**Alternative flows**

1. **A1 — Credentials fail or account is unavailable (step 2).** PawLink shows a generic sign-in error for incorrect credentials or an unusable account and offers retry.
2. **A2 — Shelter Staff signs in (step 3).** PawLink routes the session to the authorised shelter workspace. If staff authorisation is unavailable, it withholds access to the workspace.
3. **A3 — Staff scope unavailable (step 3).** The actor sees a workspace access message when no authorised shelter can be resolved. No shelter data is returned.

**Postconditions** Success: The session reflects the account's role and assigned shelter scope. Failure creates no session.

**Special requirements** BR01, NFR-01, NFR-05. Keep login errors generic and enforce scope on the server on subsequent requests.

<a id="uc03"></a>

### UC03 — Sign Out

**Actors** User / Shelter Staff

**Description** End the active session on the current device.

**Preconditions** The actor is signed in or has an expired session in an open workspace.

**Basic flow**

1. The actor opens the account menu and chooses Sign out.
2. PawLink invalidates the active session and clears the browser's session credential.
3. PawLink routes to the public site. Opening a protected link asks the actor to sign in.

**Alternative flows**

1. **A1 — Session already expired (step 2).** PawLink clears stale browser session data and routes to the sign-in or public page. Access remains closed.

**Postconditions** The old session cannot access protected resources. The public site remains available.

**Special requirements** BR01, NFR-01. Enforce session invalidation and prevent back navigation from restoring private access.

<a id="uc24"></a>

### UC24 — Manage Personal Profile

**Actors** User

**Description** View and update editable personal information in the signed-in User's own account.

**Preconditions** The User is signed in.

**Basic flow**

1. The User opens their profile and sees editable personal fields.
2. The User updates the permitted fields and saves.
3. PawLink verifies ownership and validates the changes, persists them and confirms success.

**Alternative flows**

1. **A1 — Field invalid or protected (step 3).** PawLink rejects invalid or unsupported edits and displays corrections. Saved details remain intact.
2. **A2 — Profile belongs to someone else (step 3).** PawLink denies access without returning personal data and offers the actor's own profile.

**Postconditions** Success: The permitted profile fields are saved. Existing submitted request data remains as originally recorded.

**Special requirements** BR01, BR13, NFR-01, NFR-12. Profile field formats are a design detail under OP01.

<a id="uc04"></a>

### UC04 — Browse, Search and Filter Pets

**Actors** Guest / User

**Description** Find pets that are publicly available for adoption.

**Preconditions** The public catalogue is accessible. Sign-in is optional.

**Basic flow**

1. The actor opens Discover and views the public catalogue.
2. The actor enters keywords or chooses filters such as species, age and size.
3. PawLink restricts results to Published and Available pets, then applies search and filters.
4. The actor reviews results and can open a pet detail (UC05).

**Alternative flows**

1. **A1 — No results (step 3).** PawLink shows the empty state and offers reset or broader filters.
2. **A2 — Pet loses eligibility (step 3).** After a refresh or new query, PawLink removes a pet that has become On Hold, Not Ready, Adopted, Draft or Hidden. An old link follows UC05's unavailable flow.

**Postconditions** Only currently eligible results are shown. The query changes no business records.

**Special requirements** BR02, AC02, NFR-02, NFR-07, NFR-10. Enforce Published plus Available in the public query before filtering.

<a id="uc05"></a>

### UC05 — View Pet Details

**Actors** Guest / User

**Description** Read the public, recorded details of an eligible pet and find the shelter or application entry point.

**Preconditions** The actor opens a pet link or selects a catalogue card. Eligibility is checked on access.

**Basic flow**

1. The actor opens a pet detail from the results or from a direct link.
2. PawLink checks the listing is Published and the pet is Available at request time.
3. PawLink displays recorded details, photos where available, and shelter and policy links.
4. A signed-in User can proceed to UC08. Guests see the sign-in entry to continue.

**Alternative flows**

1. **A1 — Old, missing or ineligible listing (step 2).** PawLink shows a neutral unavailable page without exposing internal reasons or pet data.
2. **A2 — Information unknown (step 3).** PawLink labels missing attributes as unknown, leaving the rest of the profile visible.
3. **A3 — Guest selects Apply (step 4).** PawLink prompts for sign-in. After sign-in, eligibility is checked again before opening the application form.

**Postconditions** Eligible facts are shown. Ineligible or missing records reveal no private details.

**Special requirements** BR02, AC02, NFR-02, NFR-07. Apply the public gate to direct URLs and APIs as well as catalogue navigation.

<a id="uc06"></a>

### UC06 — View Shelter Profile and Policies

**Actors** Guest / User

**Description** Read a participating shelter's public contact, location and adoption or intake policies.

**Preconditions** The actor opens a shelter link. Public details exist for the happy path.

**Basic flow**

1. The actor selects a shelter from a pet page or shelter link.
2. PawLink retrieves the public name, contact, location and published policies.
3. The actor opens the relevant policy and can follow the available adoption or intake entry point.

**Alternative flows**

1. **A1 — Shelter or page unavailable (step 2).** PawLink displays a neutral unavailable state and offers a way back.
2. **A2 — Policy unavailable (step 3).** PawLink states that no policy is published for that topic and provides the public contact where available.

**Postconditions** The actor can use published information before choosing an eligible request. No data changes.

**Special requirements** BR01. Expose published shelter content only. UC26 manages these details.

<a id="uc07"></a>

### UC07 — Read Guidance and FAQs

**Actors** Guest / User

**Description** Read curated guidance for application, intake, appointments and handover.

**Preconditions** The Help page is accessible.

**Basic flow**

1. The actor opens Help or FAQs.
2. The actor chooses a topic and expands a question.
3. PawLink shows the curated answer with relevant links to policy or request guidance.

**Alternative flows**

1. **A1 — No published answer (step 3).** PawLink offers the topic index or directs the actor to the shelter's public contact for case-specific information.

**Postconditions** Guidance is displayed. No request, appointment or pet changes status.

**Special requirements** Use authored content and link to published shelter policy where applicable. Shelter staff make case-specific decisions.

<a id="uc13"></a>

### UC13 — Find Pet Matches with AI

**Actors** User

**Description** Turn a natural-language description into criteria and explain matches using eligible, recorded pets.

**Preconditions** Live matching requires a signed-in User. Candidate records can be empty.

**Basic flow**

1. The User opens AI Matching, describes living space and care constraints, then submits.
2. The model extracts hard constraints and preferences. PawLink validates the criteria.
3. PawLink filters to Published and Available pets and ranks candidates using recorded facts that satisfy required constraints.
4. PawLink displays grounded explanations, labels unknown attributes, and links to public pet details.

**Alternative flows**

1. **A1 — Guest opens matching (step 1).** PawLink shows an introduction and a labelled example, then prompts sign-in for live matching.
2. **A2 — Empty or unclear prompt (step 2).** PawLink asks for missing or ambiguous criteria instead of guessing, retaining the User's text for refinement.
3. **A3 — No eligible candidates (step 3).** PawLink explains that no currently eligible pet meets the verified hard constraints. The User can refine the input or browse manually.
4. **A4 — Timeout, provider error or invalid response (step 2–4).** PawLink shows a clear fallback and offers manual search. It suppresses unsupported explanations.
5. **A5 — Candidate changes state (step 4).** PawLink omits a newly ineligible result on a fresh response. An already displayed result that is opened later is checked again by UC05.

**Postconditions** Grounded matches, a clarification request, an empty result or a fallback is displayed. No pet, application or request state changes.

**Special requirements** D5-A, BR02, BR09, AC16, NFR-08, NFR-13, NFR-14. Use the 20-second timeout target. Send only matching inputs and necessary public pet facts to the model. No applicant data or adoption decisions.

<a id="uc08"></a>

### UC08 — Submit an Adoption Application

**Actors** User

**Description** Submit one active application for a pet currently open to adoption.

**Preconditions** The User is signed in. At submission the pet must be Published and Available and the User must have no non-terminal application for that pet.

**Basic flow**

1. The User opens the eligible pet and reads the shelter policy.
2. The User enters contact, housing and care details, acknowledges the policy and submits.
3. PawLink checks identity, required fields, the current visibility gate and one-active-application rule.
4. PawLink saves Submitted, sends the relevant in-app notification, and links to UC09.

**Alternative flows**

1. **A1 — Session missing or expired (step 1).** PawLink asks for sign-in and rechecks eligibility after return. No guest submission is accepted.
2. **A2 — Pet stops accepting applications (step 3).** PawLink rejects the submission if eligibility changed and returns the User to the catalogue or current private request where permitted.
3. **A3 — Active application already exists (step 3).** PawLink rejects a duplicate and offers the User a link to their own existing application.
4. **A4 — Required information or acknowledgement missing (step 3).** PawLink highlights missing fields or policy acknowledgement and keeps entered data for correction.

**Postconditions** Success: One Submitted application is linked to the User, pet and shelter. Pet availability and competing applications are unchanged. Failure creates no application.

**Special requirements** D7-A, BR01–BR04, BR11–BR13, AC01–AC04. Recheck eligibility and duplicate constraints at write time.

<a id="uc09"></a>

### UC09 — Track Personal Requests

**Actors** User

**Description** Read the status, history, next steps and appointments for the User's adoption and intake requests.

**Preconditions** The User is signed in.

**Basic flow**

1. The User opens My Requests and selects adoption or intake.
2. PawLink lists records owned by the signed-in User.
3. The User opens a request to see current status, history, next actions and appointments.
4. PawLink shows eligible actions such as supplying requested information or withdrawing.

**Alternative flows**

1. **A1 — No requests (step 2).** PawLink shows an empty dashboard and links to discovery or intake.
2. **A2 — Pet listing is unavailable (step 3).** PawLink retains access to the User's private request and omits the unavailable public detail link.
3. **A3 — Another user's request or invalid link (step 3).** PawLink denies access without revealing request data or other applicants.

**Postconditions** Only the User's own request data is shown. Status is unchanged.

**Special requirements** BR01, BR12, AC15, NFR-01. A private request remains visible to its owner after a listing loses public eligibility.

<a id="uc10"></a>

### UC10 — Supply Requested Information

**Actors** User

**Description** Respond on an existing adoption or intake request when staff asks for more information.

**Preconditions** The signed-in User owns the request and its current status is Needs Information.

**Basic flow**

1. The User opens the request and reads the staff question.
2. The User enters the requested information and submits the response.
3. PawLink validates the response, ownership and current status.
4. PawLink saves the response on the same record, returns it to Under Review and notifies the shelter.

**Alternative flows**

1. **A1 — Response incomplete (step 3).** PawLink marks what is missing and preserves editable information.
2. **A2 — Now waitlisted or no longer requesting information (step 3).** PawLink refreshes the request and blocks the outdated action. An update cannot leave Waitlisted.
3. **A3 — Terminal or inaccessible request (step 3).** PawLink blocks editing. It shows the terminal history only to the request owner.

**Postconditions** Success: Requested information is attached to the same request, status returns to Under Review, and authorised staff is notified. Failure leaves status unchanged.

**Special requirements** BR01, BR12, BR13. Validate ownership and eligible transition at write time, preserving request history.

<a id="uc11"></a>

### UC11 — Withdraw an Adoption Application

**Actors** User

**Description** End the User's own non-terminal adoption application, including one on hold or approved for handover.

**Preconditions** The User is the signed-in owner. The application is in a non-terminal state.

**Basic flow**

1. The User opens the application and selects Withdraw.
2. PawLink explains the impact and shows an optional reason field. The User confirms.
3. PawLink rechecks ownership and latest status, saves Withdrawn, audits the action and cancels linked Pending Confirmation and Confirmed appointments.
4. For a holder with a still-eligible pet, PawLink releases the hold, returns the pet to Available and moves waitlisted applicants to Under Review. It notifies affected parties individually.

**Alternative flows**

1. **A1 — User keeps the application (step 2).** The User dismisses confirmation and returns to the same application with no write.
2. **A2 — Application is not the holder (step 4).** PawLink withdraws only this application and cancels its active appointments. The existing holder and queue are unaffected.
3. **A3 — Pet no longer eligible (step 4).** PawLink does not reopen an Adopted or Not Ready pet. It applies the relevant terminal or waitlist rule and shows only the User's own outcome.
4. **A4 — Already terminal or inaccessible (step 3).** PawLink rejects the stale or unauthorised withdrawal, showing an owned latest status where permitted.

**Postconditions** Success: Application is Withdrawn. Active linked appointments are Cancelled. Hold and waitlist follow the pet's latest eligibility. Historical records are retained.

**Special requirements** BR04, BR05, BR07, BR10, BR12, AC06, NFR-15. Late-withdrawal notices cannot prevent withdrawal. Hold release and request updates must be consistent.

<a id="uc20"></a>

### UC20 — Review Adoption Applications and Manage Hold/Waitlist

**Actors** Shelter Staff

**Description** Review the pet's adoption pool, make staff decisions and acquire an exclusive hold for a selected applicant.

**Preconditions** Staff belongs to the shelter that owns the pet and applications. Each action requires an allowed current state.

**Basic flow**

1. Staff opens the shelter's pool for the pet, filters or sorts by status, time or completeness, and opens a Submitted application.
2. Staff begins review and PawLink moves the application to Under Review.
3. Staff selects Approve for Visit. PawLink rechecks that the pet is Published and Available, no holder exists, and the application remains eligible.
4. PawLink records the holder, moves the pet to On Hold, changes all other Submitted, Under Review and Needs Information competitors to Waitlisted, and sends private notifications.
5. Visit and handover outcomes are recorded through UC22.

**Alternative flows**

1. **A1 — Information required (step 2).** From Under Review, Staff records the questions. PawLink changes to Needs Information and notifies the applicant. UC10 returns it to Under Review when answered.
2. **A2 — Reject or close (step 2).** Staff provides a reason. PawLink applies Rejected only for a permitted suitability decision, or Closed for an operational end, and cancels active linked appointments.
3. **A3 — Hold lost or eligibility changed (step 3).** If another hold wins, the pet is ineligible or the app state changed, PawLink refuses this write and refreshes the pool, preventing a second holder.
4. **A4 — Holder withdraws, is rejected or closed (step 4).** A still-eligible pet becomes Available and Waitlisted applications return to Under Review. Staff chooses again through step 3.
5. **A5 — Pet moves to Not Ready during hold (step 4).** D2-A closes all active applications with a reason and cancels active appointments. Later availability does not reopen them.

**Postconditions** Chosen application is Approved for Visit, pet is On Hold and active competitors become Waitlisted in the same operation. Other decisions follow the adoption transitions. Reviews and outcomes are auditable.

**Special requirements** BR01, BR03–BR05, BR10–BR14, AC05–AC07, NFR-03. Apply deterministic filters only, enforce a single holder on concurrent updates, and never expose competing applicants to Users.

<a id="uc22"></a>

### UC22 — Record Adoption Visit or Handover Outcome

**Actors** Shelter Staff

**Description** Record an actual visit, conclude a deferred assessment or confirm physical handover.

**Preconditions** Staff must be authorised for the shelter of the application. To record an actual event, Staff opens the linked Confirmed appointment of the correct type. A visit decision requires the current holder in Approved for Visit. For follow-up under A2, Staff opens that holder application and links its Completed Adoption Visit with an unresolved Further review needed outcome. To confirm handover, the current holder must be Approved for Handover following a Suitable decision recorded at the visit or under A2.

**Basic flow**

1. Staff opens the Confirmed Adoption Visit after the actual visit.
2. Staff confirms attendance and selects Suitable. PawLink saves the visit as Completed and moves the application to Approved for Handover.
3. After the separately arranged Adoption Handover happens, Staff opens its Confirmed appointment and confirms physical handover.
4. PawLink records the appointment and application Completed, pet Adopted, and competitors Closed with a reason, then sends private notices.

**Alternative flows**

1. **A1 — Not suitable (step 2).** Staff records the required reason. PawLink marks visit Completed, rejects the application, cancels remaining active appointments and applies the eligible release and waitlist rules.
2. **A2 — Further review needed (step 2).** PawLink marks the actual visit Completed. The application stays Approved for Visit, the pet stays On Hold and competing applications stay Waitlisted. Once ready, authorised Staff records a final decision on the holder application with the completed visit ID, actor and time. Suitable moves the application to Approved for Handover and retains the hold and waitlist. Not suitable requires a reason and applies the rejection, cancellation and eligible release rules in A1. Preserve the original outcome. Both decisions use the existing visit. The parties may schedule another visit if needed.
3. **A3 — No-show (step 2–3).** Staff records No-show for the Confirmed appointment. The application stays in its current state and the parties can arrange another time.
4. **A4 — Handover or visit gate unmet (step 3).** If the event has not happened, visit approval is missing, or the record is no longer actionable, PawLink blocks completion. An authorised repeat returns the saved outcome.

**Postconditions** Handover can be scheduled once a completed visit has a Suitable decision recorded immediately or as a linked follow-up. Exactly one final assessment takes effect for the holder. A follow-up preserves the completed appointment and its original outcome. After actual handover, Staff confirmation completes the holder application and handover appointment, marks the pet Adopted and closes waitlisted applications with a reason.

**Special requirements** D4-A, BR04, BR05, BR07, BR08, BR12, AC08–AC11, AC14, NFR-04, NFR-09. Record actor and time. Coordinate all changes atomically and make repeat completion safe.

<a id="uc12"></a>

### UC12 — Submit an Intake Request

**Actors** User

**Description** Ask a shelter to take in an animal through Owner Surrender or Found Animal.

**Preconditions** The User is signed in and selects a shelter that can receive an intake request.

**Basic flow**

1. The User selects a shelter, reads its intake policy and chooses Owner Surrender.
2. The User supplies animal details, current carer and the reason for surrender. They may include attachments.
3. PawLink validates ownership of the session and submitted fields, then creates a Submitted request for that shelter.
4. PawLink notifies authorised staff and offers the request tracking link.

**Alternative flows**

1. **A1 — Found Animal (step 1–2).** PawLink displays the Found Animal form. The User provides the time and place found, identifying features and observed condition, then continues at step 3.
2. **A2 — Guest or expired session (step 1).** PawLink prompts for sign-in before accepting the intake request.
3. **A3 — Required information invalid or missing (step 3).** PawLink shows the fields that need correction and leaves the request uncreated.
4. **A4 — Shelter unavailable (step 3).** PawLink blocks routing to an unavailable shelter and lets the User choose another.

**Postconditions** Success: An Intake Request is Submitted and routed to the shelter. No Pet Record or receipt exists yet.

**Special requirements** D7-A, BR01, BR06, BR12, BR13, AC01, AC12. Attachments are optional. Detailed limits and accepted formats remain under OP01.

<a id="uc21"></a>

### UC21 — Review an Intake Request

**Actors** Shelter Staff

**Description** Review an Owner Surrender or Found Animal request and decide whether the shelter can proceed to an intake handover.

**Preconditions** Staff is authorised for the shelter named in the request. The request is in the appropriate review state.

**Basic flow**

1. Staff opens a Submitted intake request and begins review, moving it to Under Review.
2. Staff inspects the submitted information for its intake type.
3. Staff selects Accept for Handover. PawLink validates current status and scope, saves Accepted for Handover and notifies the User.
4. Staff can arrange an Intake Handover at the shelter using UC14.

**Alternative flows**

1. **A1 — Additional information required (step 2).** Staff writes a request for information. PawLink saves Needs Information and notifies the User. The answer in UC10 returns it to Under Review.
2. **A2 — Intake declined (step 3).** Staff records a reason and saves Declined. PawLink notifies the requester. No handover or pet record is created.
3. **A3 — Operational closure (step 3).** For an allowed current state, Staff records the reason and saves Closed. PawLink cancels active appointments, notifies the User and retains history.
4. **A4 — Concurrent withdrawal, stale decision or wrong shelter (step 3).** PawLink refuses the write. Authorised Staff can refresh the latest status. Out-of-scope staff receive no request data.
5. **A5 — Handover cancelled or missed (step 4).** The appointment ends separately. The request remains Accepted for Handover. The parties may arrange another appointment or Staff may close with a reason.

**Postconditions** The review decision is recorded and notified. Accepted for Handover allows scheduling. No pet record is created until UC23.

**Special requirements** BR01, BR06, BR07, BR12, BR13, AC12. Record decisions, reasons where required, and audit data.

<a id="uc23"></a>

### UC23 — Confirm Animal Received

**Actors** Shelter Staff

**Description** Record that the selected animal was physically received at the shelter.

**Preconditions** Staff is authorised for the intake request. It is Accepted for Handover and the physical handover has occurred.

**Basic flow**

1. After the physical handover, Staff opens the accepted intake request and confirms the animal was received at the shelter.
2. PawLink verifies shelter access and current status, then records receipt, actor and time.
3. In the same consistent operation, PawLink creates or links exactly one internal pet record and applies the Not Ready and Draft defaults.
4. PawLink notifies the User and opens the internal record for authorised Staff.

**Alternative flows**

1. **A1 — Physical handover missing or no-show (step 1–2).** PawLink withholds Received and any new pet record. It offers appointment follow-up where appropriate.
2. **A2 — Request no longer eligible or out of scope (step 2).** PawLink rejects receipt after withdrawal, decline or closure, and gives no details to unauthorised staff.
3. **A3 — Repeat or concurrent confirmation (step 2–3).** PawLink returns the authorised saved receipt and existing linked pet record. No duplicate is created.

**Postconditions** Intake is Received and exactly one internal pet record is created or linked. The record defaults to Not Ready and the listing to Draft.

**Special requirements** D3-A, BR06, BR07, BR12, BR13, AC12–AC13, NFR-04, NFR-09. Record receipt and pet linkage together. Repeated confirmation returns the existing result.

<a id="uc25"></a>

### UC25 — Withdraw an Intake Request

**Actors** User

**Description** End the User's intake request before the shelter takes receipt.

**Preconditions** The signed-in User owns the request. Status is Submitted, Under Review, Needs Information or Accepted for Handover.

**Basic flow**

1. The User opens the request and selects Withdraw.
2. PawLink shows the impact and optional reason. The User confirms.
3. PawLink validates ownership and current state, records Withdrawn with audit data and cancels linked Pending Confirmation or Confirmed appointments.
4. PawLink notifies the shelter and shows the updated request history.

**Alternative flows**

1. **A1 — User keeps the request (step 2).** The User dismisses the confirmation. No records change.
2. **A2 — Request terminal or out of scope (step 3).** Received, Declined, Closed and Withdrawn cannot be withdrawn again. PawLink refuses unauthorised access and shows the latest status only to the owner.
3. **A3 — Historical appointment exists (step 3).** On successful withdrawal PawLink retains completed, no-show, declined and cancelled entries in the timeline.

**Postconditions** Success: Request is Withdrawn. Active appointments are Cancelled, historical appointments are retained and no receipt or pet record is created.

**Special requirements** BR01, BR06, BR07, BR12, BR13. Race with UC23 is resolved using the saved current state.

<a id="uc14"></a>

### UC14 — Propose an Appointment

**Actors** User / Shelter Staff

**Description** Offer a time and place for an adoption visit, adoption handover or intake handover.

**Preconditions** The actor can access the active request. Adoption Visit requires Approved for Visit, Adoption Handover requires the current holder in Approved for Handover and a completed visit with a Suitable decision recorded immediately or under UC22-A2, and Intake Handover requires Accepted for Handover.

**Basic flow**

1. The actor opens an authorised request and chooses an eligible appointment type.
2. The actor enters date, time and location and sends the proposal.
3. PawLink checks scope, request state, type, scheduling data and active appointment constraints.
4. PawLink saves Pending Confirmation, associates the proposer and notifies the other party.

**Alternative flows**

1. **A1 — Request ended, inaccessible or appointment type locked (step 1).** PawLink blocks the action. A completed visit whose Further review needed outcome is still unresolved cannot unlock adoption handover.
2. **A2 — Invalid time, location or conflict (step 3).** PawLink highlights invalid entries or a conflicting confirmed appointment. The actor can correct the form or use UC16 for a confirmed schedule.
3. **A3 — Intake Handover (step 1–2).** For Accepted for Handover, the actor selects Intake Handover and proposes a time at the designated shelter. Processing continues at step 3.

**Postconditions** Each proposal creates one Pending Confirmation appointment linked to its request and proposer. Several proposals may be pending for the same request and type until one is confirmed under UC15. Request status is unchanged.

**Special requirements** BR01, BR07, BR08, BR12, BR13, AC08–AC11. Intake handover is at the shelter. Detailed scheduling and conflict policy is under OP05.

<a id="uc15"></a>

### UC15 — Confirm or Decline an Appointment

**Actors** User / Shelter Staff

**Description** Respond to a pending appointment proposed by the other party.

**Preconditions** The actor is the authorised recipient. The request is active and the appointment is Pending Confirmation.

**Basic flow**

1. The recipient opens the pending appointment and reviews the time and location.
2. The recipient selects Confirm.
3. PawLink rechecks the recipient, ownership or shelter scope, pending status, current eligibility for the appointment type under UC14 and absence of a competing confirmation.
4. PawLink confirms the selected appointment and cancels every other Pending Confirmation appointment for that request and type with reason `Another appointment confirmed`. It retains the history of each appointment.
5. PawLink displays the chosen time and notifies the proposer. When alternatives are cancelled, each party receives one combined in-app update covering the choice and cancellations. The confirmation, cancellations, history and notifications commit together.

**Alternative flows**

1. **A1 — Decline the offered time (step 2).** The recipient chooses Decline and may give a reason. PawLink records Declined and notifies the proposer. The request remains active.
2. **A2 — Proposer, wrong scope or already answered (step 2–3).** PawLink blocks a self-response, unauthorised response or stale action. It shows current status only to an authorised participant.
3. **A3 — Competing confirmation, ended request or ineligible type (step 3).** Reject a stale confirmation without changing schedules or sending notifications. An active application that has moved to Approved for Handover can no longer accept an Adoption Visit.
4. **A4 — Concurrent or repeated confirmation (steps 3–5).** Only one choice takes effect. Show the current result to authorised parties without duplicate events or messages.
5. **A5 — Failure during confirmation (steps 4–5).** Roll back the entire operation, including history and notifications.

**Postconditions** Confirmation leaves one Confirmed appointment and no other pending alternatives for that request and type. Declining affects only the selected proposal and notifies its proposer. Other requests, other appointment types and the request state are unchanged.

**Special requirements** D9-A, BR01, BR07, BR12, BR15, AC10, AC11, AC17, AC18. Enforce at most one active Confirmed appointment per request and type.

<a id="uc16"></a>

### UC16 — Propose a Different Appointment Time

**Actors** User / Shelter Staff

**Description** Replace a pending or confirmed appointment with a new proposal while preserving appointment history.

**Preconditions** The actor can access the active request. A pending proposal can be countered by its recipient, or either authorised party can request a change to a Confirmed appointment.

**Basic flow**

1. The actor opens a confirmed appointment and selects Suggest another time.
2. The actor chooses a valid slot and accepts the message that the old slot will be cancelled.
3. PawLink verifies rights, current appointment status and eligibility for the type under UC14. It records the old appointment as Cancelled and creates a linked Pending Confirmation appointment in the same operation.
4. PawLink notifies the recipient, who can respond through UC15.

**Alternative flows**

1. **A1 — Counter a pending proposal (step 1–3).** The authorised recipient proposes another time. PawLink saves the old proposal as Declined with the counterproposal reason and creates the replacement.
2. **A2 — Replacement declined (step 4).** The proposed replacement becomes Declined. The original record stays Cancelled or Declined. The parties may start a fresh proposal using UC14.
3. **A3 — Invalid slot or conflicting schedule (step 2–3).** PawLink rejects the replacement, shows the validation or conflict issue and preserves the current appointment.
4. **A4 — Terminal request, stale action, ineligible appointment type or wrong scope (steps 1–3).** Recheck the same conditions for a counterproposal and a reschedule. Block invalid changes before recording a decline or cancellation. Create no replacement, event or notification.

**Postconditions** The replacement is Pending Confirmation and linked to its predecessor. The prior pending proposal is Declined or the prior confirmed appointment is Cancelled. The request is unchanged.

**Special requirements** D1-B, D9-A, BR07, BR12, BR15, AC10, AC11, AC17, AC18. Replacing an appointment never restores previously cancelled alternatives. D9-A applies when the replacement is confirmed.

<a id="uc17"></a>

### UC17 — Cancel an Appointment

**Actors** User / Shelter Staff

**Description** Cancel a pending proposal or confirmed appointment with an optional reason.

**Preconditions** The actor is authorised and the appointment is Pending Confirmation or Confirmed.

**Basic flow**

1. The actor opens the appointment and chooses Cancel.
2. PawLink shows the effect. The actor optionally enters a reason and confirms.
3. PawLink checks scope and latest state, then saves Cancelled with audit details.
4. PawLink notifies the participants and shows the updated appointment history.

**Alternative flows**

1. **A1 — Actor keeps the existing appointment (step 2).** The actor dismisses the prompt. The appointment remains as recorded.
2. **A2 — Already terminal or outside scope (step 3).** PawLink rejects repeated or unauthorised cancellation. Historical Cancelled, Declined, Completed and No-show entries remain intact.
3. **A3 — Request ends concurrently (step 3).** The request workflow cancels active linked appointments and preserves historical ones. Manual cancellation reloads the new state.

**Postconditions** The appointment is Cancelled and retained in history. Manual cancellation leaves the related request state unchanged. Alternatives cancelled under D9-A stay Cancelled. A fresh proposal requires UC14.

**Special requirements** BR01, BR07, BR12, BR13, AC11. Save actor and time. An ended request separately cancels active linked appointments.

<a id="uc18"></a>

### UC18 — Manage an Internal Pet Record

**Actors** Shelter Staff

**Description** Create or update an authorised shelter's internal animal record and track availability.

**Preconditions** Staff is signed in and has access to the shelter and record or permission to create one.

**Basic flow**

1. Staff opens an existing internal record or creates a record using the shelter workflow.
2. Staff enters recorded attributes and any authorised availability update.
3. PawLink checks shelter scope, required fields and the intended transition.
4. PawLink saves the record and shows the internal state. Publication is handled in UC19.

**Alternative flows**

1. **A1 — Record from received intake (step 1).** Staff opens the single record linked by UC23 with Not Ready and Draft defaults. PawLink offers editing of that record.
2. **A2 — On Hold to Not Ready (step 3).** Staff records the reason. PawLink closes all active adoption applications, cancels linked active appointments and notifies each applicant privately.
3. **A3 — Invalid fields or transition (step 3).** PawLink highlights corrections and preserves the last saved record.
4. **A4 — Other shelter or stale edit (step 3).** PawLink rejects edits outside staff scope and offers a reload for an authorised stale edit.

**Postconditions** Valid edits are saved internally. Public visibility still requires Published and Available. A Not Ready transition during a hold applies D2-A.

**Special requirements** BR01, BR02, BR06, BR10, BR12, BR13, AC07. Audit consequential availability changes. Do not duplicate pet records created by UC23.

<a id="uc19"></a>

### UC19 — Publish or Hide a Public Listing

**Actors** Shelter Staff

**Description** Manage publication of an internal pet's public listing independently from availability.

**Preconditions** Staff is authorised for the pet's shelter and has a valid internal pet record.

**Basic flow**

1. Staff opens the pet's listing settings.
2. Staff chooses a valid publication state and saves.
3. PawLink validates scope, required public fields and latest availability.
4. PawLink saves the publication state and displays whether the public visibility gate is satisfied.

**Alternative flows**

1. **A1 — Hide the listing or retain a draft (step 2).** PawLink saves Hidden or Draft. The listing is excluded from catalogue, direct public details, AI and new applications. Existing records are retained.
2. **A2 — Published but unavailable (step 4).** A Published listing whose pet is On Hold, Not Ready or Adopted stays out of all public channels. PawLink shows the two separate states to Staff.
3. **A3 — Required data missing, stale write or other shelter (step 3).** PawLink refuses an invalid or unauthorised change and leaves the prior state intact. It offers correction or reload only inside the authorised workspace.

**Postconditions** The intended publication state is saved when valid. Public discovery applies Published and Available together. Existing private requests and history are preserved.

**Special requirements** BR01, BR02, BR11, BR13, AC02. Publication alone cannot override availability or close existing requests.

<a id="uc26"></a>

### UC26 — Manage Shelter Profile and Policies

**Actors** Shelter Staff

**Description** Maintain public shelter information and published adoption and intake policies.

**Preconditions** Staff is authorised to administer the selected shelter's profile.

**Basic flow**

1. Staff opens the shelter profile editor.
2. Staff updates public identity, contact, address and policy text within their permissions.
3. PawLink validates shelter scope and input, then saves the update with audit data.
4. The published information is available through UC06. Existing requests retain the policy applicable when submitted.

**Alternative flows**

1. **A1 — Missing or invalid details (step 3).** PawLink prompts for correction and leaves the prior public version in place.
2. **A2 — Wrong scope or stale update (step 3).** PawLink denies access or asks authorised Staff to reload updated content before saving.
3. **A3 — Requests already exist under an older policy (step 4).** PawLink makes the current policy available for new requests and preserves the applicable policy for existing submissions.

**Postconditions** Valid changes become visible to public readers where published. Information applicable to existing requests is preserved.

**Special requirements** BR01, BR13, OP04. Preserve the policy applicable when a request was submitted. The exact version or snapshot implementation is an open design decision.

<a id="uc27"></a>

### UC27 — View In-App Notifications

**Actors** User / Shelter Staff

**Description** Read private notifications for permitted request, appointment, hold and handover events.

**Preconditions** The actor is signed in. The User sees own events and Staff sees only events within authorised scope.

**Basic flow**

1. The actor opens Notification Center.
2. PawLink retrieves events restricted to the actor's identity or authorised shelter workspace.
3. The actor selects an update and reads the status or action summary.
4. PawLink checks access again before opening a linked request or appointment.

**Alternative flows**

1. **A1 — No notifications (step 2).** PawLink displays an empty state and leaves the workspace available.
2. **A2 — Staff notification scope (step 2–3).** Authorised staff view shelter events such as new intake submissions. Other shelter data is excluded.
3. **A3 — Target unavailable or access revoked (step 4).** PawLink blocks navigation without exposing the linked private record.

**Postconditions** Eligible notifications are visible, and permitted links open the corresponding record. No business state is changed by viewing.

**Special requirements** D6-A, D9-A, BR01, BR12, BR15, AC15, AC17, NFR-01. When a confirmation cancels alternatives, send one combined update to the owner and one to the owning shelter workspace. Suppress separate cancellation alerts for this operation. Retention, unread marking and retries are open under OP03.

<a id="nghiem-thu"></a>

## Quy tắc nghiệp vụ và tiêu chí nghiệm thu

BR01–BR14 và AC01–AC16 dưới đây dùng hệ mã của bản Core v2.0 và các mục UC phía trên. Khi tham chiếu một mã cũ của Luồng Đồ Án, ghi thêm tên nguồn. Ví dụ Core BR06 là tiếp nhận thực tế, còn Luồng BR-06 là buổi gặp bắt buộc. Cùng một số không đủ để kết luận là cùng quy tắc.

| Mã | Quy tắc |
| --- | --- |
| BR01 | Truy cập private data theo User/Shelter; Staff account được cấp có kiểm soát. |
| BR02 | Public Visibility Gate: Published + Available mới public/search/URL/AI và nhận Adoption Application. |
| BR03 | Unique active app: cùng một User–Pet tối đa một adoption application non-terminal. |
| BR04 | Single holder: tối đa một holder/Pet. Khi Approved for Visit phải đồng bộ On Hold và Waitlisted. |
| BR05 | Terminal Adoption: Rejected, Withdrawn, Closed, Completed; withdrawal ở mọi trạng thái chưa terminal. |
| BR06 | Intake: Accepted for Handover khác Received; chỉ xác nhận nhận thực tế mới tạo/link Pet Record Not Ready + Draft. |
| BR07 | Appointment độc lập với request; cancel/no-show không tự đóng; reschedule Confirmed theo D1-B. |
| BR08 | Adoption Visit bắt buộc với ba kết quả ban đầu theo D4-A. Chỉ đặt Adoption Handover cho hồ sơ đang giữ pet ở Approved for Handover sau khi Staff ghi nhận phù hợp tại buổi gặp hoặc qua UC22-A2. |
| BR09 | AI Matching yêu cầu đăng nhập, grounded data, không tự duyệt hồ sơ. |
| BR10 | D2-A: Pet On Hold thành Not Ready → Closed mọi active apps, hủy lịch; không tự phục hồi. |
| BR11 | Pool nhận đơn không giới hạn số lượng/deadline mặc định; chỉ mở khi Published + Available. |
| BR12 | Notification trong ứng dụng về mọi mốc quan trọng; không lộ dữ liệu ứng viên khác. |
| BR13 | Biểu mẫu tối thiểu và validation tại backend; lưu thay đổi và audit. |
| BR14 | Rule-based sort/filter pool là chức năng thường, không phải AI chấm điểm applicant. |
| BR15 | [D9-A](#appointment-alternatives) bổ sung ngày 15/12/2026. Khi xác nhận, tự hủy các đề xuất khác đang chờ của cùng hồ sơ và loại lịch trong cùng giao dịch, giữ lịch sử, thông báo gộp cho hai bên và không tự khôi phục. |

| ID | Điều kiện kiểm thử |
| --- | --- |
| AC01 | Guest không gửi Adoption/Intake và không dùng AI Matching thực tế. |
| AC02 | Pet Hidden/Not Ready/On Hold/Adopted không xuất hiện qua trang, API, URL detail hay AI. |
| AC03 | Khi 2 User cùng gửi đơn hợp lệ cho một Pet Available, có thể tồn tại hai Submitted; không tự Hold. |
| AC04 | Một User không thể có 2 application non-terminal cho cùng Pet. |
| AC05 | Khi Staff Approve for Visit một hồ sơ, đúng 1 holder; Pet On Hold; tất cả active competitor Waitlisted. |
| AC06 | Nếu holder rút và Pet vẫn eligible, Pet Available, waitlist về Under Review; không auto approve. |
| AC07 | Pet Hold bất ngờ Not Ready: active requests Closed có lý do, lịch hiệu lực Cancelled. |
| AC08 | Visit đã diễn ra và có kết luận phù hợp mới cho đặt lịch bàn giao. Trong lúc xem xét thêm, đơn giữ Approved for Visit và pet giữ On Hold. Kết luận bổ sung phải gắn với visit đã Completed của chính đơn. Kiểm tra hai kết quả, quyền và việc gửi lặp theo UC22-A2. |
| AC09 | Confirmed Appointment không được tự đánh Completed khi ngày giờ đến. |
| AC10 | Reschedule Confirmed: lịch cũ Cancelled ngay; lịch mới Pending; bị Declined phải tạo lịch khác. |
| AC11 | Hủy/no-show Appointment không tự đổi trạng thái Adoption/Intake. |
| AC12 | Intake Accepted không đồng nghĩa Received; chỉ physical handover mới Received. |
| AC13 | Sau Received, tối đa một Pet Record được auto create/link, mặc định Not Ready + Draft. |
| AC14 | Bàn giao nhận nuôi thành công: holder Completed, Pet Adopted, waitlist Closed. |
| AC15 | User xem đúng request/notification của mình; Staff không truy cập Shelter khác. |
| AC16 | AI Matching không đề xuất Pet không public hoặc invent thông tin thiếu. |
| AC17 | BR15 mới. Cho ba giờ A, B, C cùng chờ, chọn B thì chỉ B Confirmed, A và C Cancelled với lý do `Another appointment confirmed`. Kiểm tra phạm vi, lịch sử, thông báo gộp, gửi lặp, xác nhận đồng thời, hoàn tác khi lỗi và không khôi phục sau khi hủy B. |
| AC18 | Kiểm thử hồi quy điều kiện đã có ở UC14–16. Với lịch gặp còn chờ trong dữ liệu cũ và hồ sơ đã Approved for Handover, cả xác nhận lẫn đề xuất giờ khác đều bị chặn. Không đổi lịch, không thêm lịch, sự kiện hay thông báo. |

<a id="chat-luong"></a>

## Yêu cầu chất lượng và cách đo

The following requirements guide development and testing of the first version. Performance figures are initial targets that we will review using results from our test environment.

### 6.1 Security and Data Integrity

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-01 | Protected actions must reject all tested requests from unauthenticated users, other applicants, or staff of another shelter. | Try guest access, guessed request IDs, cross-user access, and cross-shelter access. |
| NFR-02 | Public listings, direct pet-detail access, and AI results must never return an animal unless it is both `Published` and `Available`. | Test each publication and availability combination. |
| NFR-03 | Two staff actions made at the same time must not create two active holders for one pet. | Run concurrent hold tests and check the saved state. |
| NFR-04 | An adoption or intake request must not be completed by a scheduled appointment alone; physical handover requires authorised staff confirmation. | Test attempted completion without a confirmed physical handover. |
| NFR-05 | Passwords must be securely hashed; deployed traffic must use HTTPS; credentials and API keys must not appear in source code or logs. | Review authentication, repository content, and deployment settings. |

### 6.2 Performance and Reliability

The initial load test will use 10 concurrent users, 500 pet records, and 1,000 adoption or intake requests over ten minutes after warm-up. Users will alternate between browsing pets, reading their dashboard, and submitting valid request or appointment actions, with a two-second pause between actions. The team will record the data set, test script, hardware, and network conditions for comparison across builds.

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-06 | At least 95% of ordinary, non-AI API requests should finish within 2 seconds during the load test described above. | Record response times, unexpected errors, and the hardware used. |
| NFR-07 | Main catalogue and pet-detail content should appear within 3 seconds on a 10 Mbps connection in at least 9 of 10 test loads. | Use browser measurements with a fixed test device and data set. |
| NFR-08 | If the AI service does not respond within 20 seconds, PawLink should show a clear message and still allow manual search. | Simulate a slow or unavailable AI service. |
| NFR-09 | Repeating an intake receipt or adoption completion action must not create duplicate animal records or duplicate completed requests. | Repeat the same action and inspect the database. |

### 6.3 Platform and Usability

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-10 | Core pages must work at viewport widths of 360 px and 1280 px without hiding essential actions or causing horizontal page scrolling. | Check catalogue, forms, dashboards, and appointment pages at both sizes. |
| NFR-11 | Main user journeys must work in the browser versions selected for Chrome, Edge, Android Chrome, and iOS Safari. | Run the same basic scenarios in each documented browser. |
| NFR-12 | Forms must have clear labels and error messages; essential actions must be keyboard-accessible, and status must not depend on colour alone. | Complete the core forms with a keyboard and inspect error and status displays. |

### 6.4 AI Matching Quality and Testing

For the 20 clear matching examples, the team will record the expected species, other required constraints, preferences, and pet facts before running the test. An extraction counts as correct when it captures every explicit required constraint without adding a contradictory one. Ambiguous prompts will be tested separately and will not be counted among the 20 clear examples; the system should ask for clarification rather than guess. The team will check recommendations and explanations against the same fixed pet records.

| ID | Requirement | How we can check it |
|---|---|---|
| NFR-13 | In 20 clear matching examples, at least 18 must extract the required user constraints correctly. Every returned pet must satisfy verified required constraints and the publication and availability rules; explanations must contain no invented facts and must identify important unknowns. | Compare AI results with known pet records and expected criteria. |
| NFR-14 | AI-matching requests must not send applicant contact details, passwords, or private application information to the LLM provider. | Inspect the data sent by the backend in representative test cases. |
| NFR-15 | The team must have automated checks for permission boundaries, pet availability, single-pet holds, withdrawal from every non-terminal adoption status, appointment independence, completion of the mandatory Adoption Visit before Adoption Handover, and physical handover rules before the final demonstration. | Run the test suite and review the results with another team member. |

### 6.5 Standards and Development Conventions

The team will use TypeScript consistently and follow agreed naming, formatting, and linting conventions. Domain and application modules will contain the business rules, keeping them separate from Next.js pages and route handlers. Changes must pass the agreed type checks and automated tests and receive review from at least one other member before merging.

The interface will use semantic HTML, labeled form controls, and consistent status names. Project documentation will use Markdown and Mermaid so the team can maintain it alongside the source code.

<a id="con-mo"></a>

## Các quyết định thiết kế còn mở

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

<a id="pa4"></a>

## Triển khai ở PA4 và bàn giao giữa các phần

**Phân công của PM.** Nguyên làm A/F, quay và đăng YouTube. Minh làm B. Hiện làm C. Phát làm D và toàn bộ E. PA4 tập trung hai nhóm F5 và F7. Trạng thái mã nguồn bên dưới là mốc đối chiếu đầu sprint.

Trong khi chờ feedback PA3, Nguyên chuẩn bị bản đối chiếu model/spec và khung `Changes.md`. Chỉ ghi feedback và những sửa đổi đã thực hiện khi có nội dung thật. Minh và Hiện dùng cùng tên hệ thống/container; khi có commit tích hợp, Phát bàn giao mã nguồn để cả ba rà B–D trước lúc Nguyên quay video.

### Đầu ra PA4 do Nguyên tổng hợp

- **A (5 điểm).** Sửa cả mô hình lẫn đặc tả use case theo phản hồi PA3 của TA. Ghi thay đổi so với PA3 vào một `Changes.md` chung, có mục riêng cho từng tài liệu sửa. Thiếu file này thì phần A được 0 điểm.
- **B, C, D (20, 25, 5 điểm).** Minh làm C4 cấp 1 và tech stack, Hiện làm C4 cấp 2 và hai góc nhìn cấp 3, Phát ánh xạ các container tới node triển khai. Đối chiếu sơ đồ với cùng bản chạy trước khi nộp.
- **E (30 điểm).** Phát bàn giao hai chức năng end-to-end, toàn bộ source, artifacts OpenSpec và test đã sinh. Nguyên quay phần chạy thật của cả hai chức năng, thuyết minh, đăng YouTube Public hoặc Unlisted và đưa link vào bài. Bước rà soát, tinh chỉnh sâu các test thuộc PA5.
- **F (5 điểm) và gói nộp.** Nguyên tổng hợp Sprint Planning, hai Weekly Scrum, Sprint Review, ảnh Jira và báo cáo sử dụng AI theo thực tế. Nộp tài liệu Markdown tiếng Anh cùng PDF, sơ đồ Mermaid, dòng ghi người làm/review/biên tập ngay sau mỗi tiêu đề mục và Git log. Gói `PA4-Group11.zip` chứa thư mục `PA4-Group11`, loại các thư mục phụ thuộc và sản phẩm build khỏi mã nguồn.

Các task của sprint PA4 tương ứng với các phần trên. Nguyên phụ trách A (PAW-47), F và video (PAW-54). Minh phụ trách B (PAW-48), Hiện phụ trách C (PAW-49). Phát phụ trách D (PAW-50), E/F5 (PAW-51), E/F7 (PAW-52) và tích hợp E (PAW-53). Khi bắt đầu sprint, nhóm ghi ngày thực tế và cập nhật tiến độ trên từng task. [Backlog PAW](https://hanggio2105.atlassian.net/jira/software/projects/PAW/boards/3/backlog) · [Quy định họp theo sprint](../../PA%20requirements/common/Weekly%20Reports.pdf)

Đề gọi quy trình phần E là Spec Kit. Hồ sơ PA2 của nhóm ghi nhận giảng viên đã cho PawLink dùng OpenSpec. Phát dùng quy trình này cho cả F5 và F7. [Minh chứng PA2](../../PA%20submission/PA2-2026/C-Spec-Kit-Evidence.md) · [Kế hoạch chức năng từ PA3](../../PA%20submission/PA3-2026/A-Project-Plan.md)

### Mốc xuất phát để Minh, Hiện và Phát làm song song

Tại commit **b31b6fb** của dev, đã đối chiếu GitHub ngày 01/12/2026. Có thể kiểm tra các đường dẫn bên dưới bằng cách mở chúng ở đúng commit hoặc dùng `git show b31b6fb:<đường-dẫn>`.

| Dấu vết trong mã nguồn | Có thể khẳng định điều gì? | Ảnh hưởng tới PA4 |
|---|---|---|
| `apps/web/package.json`, `apps/web/src/app/discover/page.tsx` và `apps/web/src/app/api/pets/route.ts` | Một ứng dụng Next.js full-stack dùng React. Trang Discover phía server và route GET danh sách đều gọi use case tìm pet. | Trên sơ đồ C, hai điểm vào có thể gọi cùng use case. Chỉ vẽ HTTP khi có lời gọi qua mạng thật. |
| `apps/web/src/modules/pet/application/ports.ts`, `apps/web/src/modules/pet/infrastructure/pg-public-pet-reader.ts`, `apps/web/src/shared/db/pool.ts` | Use case đọc pet qua một hợp đồng truy vấn, adapter PostgreSQL thi hành truy vấn. | Đây là một chuỗi có thật để Hiện bắt đầu C3 backend. Phát rà lại chuỗi ghi F5/F7 khi tích hợp. |
| `apps/web/db/migrations/0001_pet_discovery.sql`, `docker-compose.yml` | Migration có shelters, pets, pet_photos. Trạng thái publication và availability nằm trên pets. Compose khai báo PostgreSQL local và volume. | Sơ đồ miền có khái niệm Public Listing nhưng schema hiện tại lưu trạng thái trên bảng pets. Phát chỉ ghi tên bảng mới, node hoặc giao thức mới vào D khi có trong bản chạy. |
| `apps/web/src/app/sign-in/page.tsx`, `apps/web/src/app/applications/new/page.tsx` | Hai trang là placeholder. Trang nộp đơn kiểm tra lại pet trước khi hiển thị. | F5 cần xác thực, phân quyền, logic ghi và đọc lại sau tải trang. Một nút điều hướng chưa chứng minh được các chức năng đó. |

**Phạm vi chín nhóm trong Vision.** F2 Pet Discovery là nền đã có. F5 Adoption và F7 Appointment là hai nhóm triển khai cho E. F1 cung cấp danh tính, phiên và vai trò cho mọi thao tác private. F3 cung cấp shelter/policy áp dụng khi nộp đơn. F4 liên quan sự kiện pet đổi tình trạng hoặc listing. F6 cung cấp intake đủ điều kiện cho loại lịch Intake Handover. F8 là AI Matching; F9 là hướng dẫn/FAQ. Khi Minh mô tả toàn sản phẩm ở B, phân biệt chức năng đã chạy, phụ thuộc đang tích hợp và phạm vi theo Vision. Màn giới thiệu AI hoặc FAQ trên landing không chứng minh có kết nối LLM. AI diễn giải tiêu chí người dùng cung cấp và giải thích gợi ý bằng dữ kiện pet đã ghi nhận. Quyết định nhận nuôi thuộc Shelter Staff.

### Đầu ra kiến trúc của Minh, Hiện và Phát

| Phần | Nội dung phải thể hiện | Ví dụ đối chiếu và cách bàn giao |
|---|---|---|
| **B · Minh** | Mô tả công nghệ cho frontend, server, DB và thành phần ngoài thực dùng. C4 cấp 1 cho PA1–PA4 đặt PawLink ở trung tâm, ghi vai trò Guest, User, Shelter Staff và mục đích từng quan hệ. | Guest tìm pet công khai, User quản lý hồ sơ cá nhân, Staff duyệt trong trạm mình. Ghi rõ tình trạng của các tích hợp theo Vision. Phân biệt công cụ phát triển Jira/GitHub với hệ thống ngoài mà ứng dụng thực sự gọi. Gửi Hiện bảng tên tác nhân/hệ thống ngoài và nguồn chứng minh. |
| **C · Hiện** | C4 cấp 2 thể hiện các đơn vị chạy, công nghệ và giao tiếp. C4 cấp 3 có cả góc nhìn frontend và backend, mô tả trách nhiệm và quan hệ của các thành phần tiêu biểu. | Frontend có thể lần theo nhập liệu → gửi → phản hồi/hiển thị lỗi. Backend lần theo điểm vào → kiểm tra quyền → use case → quy tắc miền → lưu trữ. Kiểm tra từng mũi tên theo code, kể cả đường server component gọi trực tiếp use case. Các module identity, pet, adoption, appointment là ranh giới nghiệp vụ bên trong app; việc có module không tạo thêm một server. Gửi Phát danh mục container của cấp 2. |
| **D · Phát** | Với từng container trong C, chỉ ra node, phần mềm thực chạy và giao thức giữa các node. Dùng cùng tên như Hiện. Nếu toàn bộ chạy local, biểu diễn từng container trên node logic riêng theo đề. | Đối chiếu URL người demo mở, tiến trình Next.js và kết nối DB với cấu hình thực tế. Nếu demo HTTP local thì ghi HTTP, nếu demo qua HTTPS thì dẫn cấu hình tương ứng. Ghi commit, môi trường, cách khởi động; không đưa bí mật vào báo cáo. |
| **E · Phát** | Hai chức năng chạy từ UI đến persistence, có proposal/delta specs/design/tasks đã review, test được sinh và bằng chứng kiểm tra. | Phát gửi Hiện đường dẫn code mới để cập nhật C, gửi Minh danh sách thay đổi tech stack/tích hợp để cập nhật B. Nguyên nhận commit, dữ liệu demo giả lập và thao tác có thể lặp lại để quay và đăng YouTube. |

**Cách làm khi code còn đang viết.** Minh bắt đầu B từ phạm vi và mã nguồn đang có. Hiện dựng C2 và đường đi Discover đã xác minh. Phát làm D từ môi trường hiện tại, đề xuất thiết kế F5/F7 qua OpenSpec. Các vị trí dự kiến có thể ghi ở bản nháp kèm nhãn “đề xuất”. Khi Phát bàn giao commit tích hợp, cả ba đối chiếu lại tên, trách nhiệm, quan hệ và tình trạng triển khai. Sơ đồ nộp viết bằng Mermaid và có lời giải thích bằng tiếng Anh.

### Hợp đồng dữ liệu, quyền và giao diện cho phần E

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

### F5 — Xử lý hồ sơ nhận nuôi

| Thao tác và người thực hiện | Điều kiện cần kiểm lại khi ghi | Kết quả cần đọc lại được từ hệ thống |
|---|---|---|
| **Nộp đơn · User · UC08** | Đã đăng nhập; đủ nhóm dữ liệu ở Word D7-A và xác nhận policy; pet vẫn Published + Available; cùng User–Pet chưa có đơn đang hoạt động. | Tạo Submitted; pet vẫn Available. Hai User khác nhau đều có thể nộp trước khi có holder. Trùng đơn thì chỉ cho User mở lại đơn của mình. Không đặt giới hạn số ứng viên hay hạn đóng mặc định. |
| **Xét và yêu cầu bổ sung · Staff · UC20, UC10** | Hồ sơ thuộc shelter được cấp. Submitted → Under Review. Từ Under Review, Staff ghi câu hỏi. | Hồ sơ sang Needs Information. Chủ hồ sơ trả lời trên chính đơn đó, hồ sơ trở lại Under Review; có lịch sử và thông báo riêng. |
| **Chọn người gặp · Staff · UC20** | Đơn Under Review; pet Published + Available; chưa ai giữ. Kiểm tra khi ghi kể cả khi bảng điều khiển còn hiển thị dữ liệu cũ. | Cùng một thao tác nhất quán: người được chọn → Approved for Visit; pet → On Hold; các đơn Submitted/Under Review/Needs Information khác → Waitlisted. Public detail hết khả dụng. Hai lệnh duyệt đồng thời chỉ một lệnh thắng. |
| **Từ chối hoặc đóng · Staff** | Kiểm tra trạng thái hợp lệ. Rejected dành cho quyết định không phù hợp; Closed cho lý do nghiệp vụ khác. Ghi lý do. | Nếu đây là holder và pet còn đủ điều kiện: giải phóng pet, waitlist → Under Review. Nếu pet không còn đủ điều kiện: xử lý đóng các đơn liên quan với lý do. Hủy lịch hiệu lực của request đã kết thúc. |
| **Rút đơn · User · UC11** | Chủ đơn xác nhận. Cho phép ở mọi trạng thái chưa kết thúc, kể cả Waitlisted hoặc Approved for Handover. Lý do rút là tùy chọn. | Đơn → Withdrawn, hủy các lịch Pending Confirmation/Confirmed của đơn. Nếu rút đơn không giữ pet, giữ nguyên holder và các đơn khác. Nếu rút holder thì áp dụng quy tắc giải phóng ở trên. |
| **Pet chuyển Not Ready trong lúc On Hold · Word D2-A** | Sự kiện cập nhật pet do Staff có quyền. | Đóng có lý do tất cả đơn còn hoạt động của pet; hủy các lịch còn hiệu lực, giữ lịch sử. Sau khi pet đủ điều kiện trở lại, chỉ nhận đơn mới. |
| **Ghi kết quả gặp · Staff · UC22** | Có Adoption Visit Confirmed của đúng đơn. Buổi gặp đã xảy ra. | Phù hợp: lịch → Completed, đơn → Approved for Handover. Không phù hợp: lịch → Completed, đơn → Rejected kèm lý do và áp dụng giải phóng. Cần xem xét thêm: lịch → Completed, đơn giữ Approved for Visit. Vắng mặt đi theo No-show của lịch. |
| **Kết luận sau buổi gặp · Staff · UC22-A2** | Đúng trạm, đúng hồ sơ đang giữ pet ở Approved for Visit và có buổi gặp Completed của hồ sơ còn chờ kết luận. | Ghi kết luận riêng gắn với buổi gặp. Phù hợp thì cho đặt lịch bàn giao. Không phù hợp thì từ chối có lý do và xử lý lượt giữ theo UC22. |
| **Ghi bàn giao nhận nuôi · Staff · UC22** | Đã hoàn tất visit và kết luận phù hợp trực tiếp hoặc qua UC22-A2; đúng holder Approved for Handover; đúng lịch Adoption Handover Confirmed; đã bàn giao ngoài đời. | Lịch và đơn → Completed, pet → Adopted, các đơn chờ → Closed có lý do. Giữ lịch sử và thông báo cho từng bên trong phạm vi của họ. Gửi lại xác nhận hợp lệ trả về kết quả đã lưu. |

Các trạng thái kết thúc của đơn là Rejected, Withdrawn, Closed, Completed. Với trường hợp ngoài các hàng trên, tra **Word §5.7 và Luồng §6.3, §7** trước khi thêm chuyển trạng thái. Việc chọn holder có thể đưa các đơn cạnh tranh sang Waitlisted dù người xử lý không mở từng đơn đó.

<a id="uc22-follow-up"></a>

### UC22 · Kết luận sau buổi gặp đã được Nguyên và Phát duyệt

**Tình huống.** Buổi gặp đã diễn ra, Staff chọn “Cần xem xét thêm”. Theo Word v2.0 §0.1 (D4-A), §5.4 và UC22 bước 05, lịch gặp thành `Completed`; hồ sơ vẫn `Approved for Visit`; pet vẫn `On Hold`. Khi Staff có đủ thông tin, hồ sơ cần một đường đi tiếp. Word giao cho Staff tiếp tục đánh giá và để mở cách ghi quyết định về sau.

**Quyết định ngày 02/12/2026.** Nguyên (PM) xác nhận Nguyên và Phát thống nhất dùng thao tác **“Kết luận sau buổi gặp”** trên hồ sơ đang giữ pet. Gắn quyết định mới với ID buổi gặp có kết quả “Cần xem xét thêm”. Giữ nguyên kết quả ban đầu để khi đọc lịch sử, Staff thấy cả hai sự kiện. Staff có thể kết luận dựa trên lần gặp đã diễn ra; nếu hai bên thực sự cần gặp lại, họ dùng luồng đề xuất lịch hiện có.

| Khi nào / ai làm | Hành vi đã duyệt và dấu hiệu để kiểm tra |
|---|---|
| Mở thao tác | Backend xác minh Staff thuộc trạm của hồ sơ, đơn vẫn là holder ở `Approved for Visit`, có đúng Adoption Visit đã `Completed` với kết quả cần xem xét, chưa có kết luận sau cùng. User chỉ đọc tình trạng đơn của chính mình. |
| Kết luận phù hợp | Lưu người quyết định, thời điểm, kết luận và liên kết buổi gặp cho cả hai kết quả. Đơn → `Approved for Handover`, pet vẫn `On Hold`, các đơn chờ giữ `Waitlisted`. Mở quyền đề xuất Adoption Handover; sau bàn giao thật Staff mới xác nhận hoàn tất. |
| Kết luận không phù hợp | Staff phải ghi lý do. Đơn sang `Rejected`. Hủy các lịch còn hiệu lực của đơn. Nếu pet còn đủ điều kiện, giải phóng lượt giữ và đưa các đơn chờ về `Under Review` để Staff xét lại. Nếu pet đã chuyển `Not Ready` và đơn đã đóng theo D2-A, từ chối ghi kết luận mới. Buổi gặp cũ vẫn `Completed`. |
| Chưa đủ thông tin hoặc hai người cùng xử lý | Chưa có kết luận thì giữ nguyên trạng thái. Khi lưu, kiểm tra lại quyền, holder và trạng thái trong cùng thao tác. Nếu đơn đã rút, đóng, hoặc đã có kết luận, hiển thị trạng thái đã lưu trong phạm vi được phép. Chỉ một kết luận cuối có hiệu lực, tránh thông báo trùng. |

**Điều kiện ghi và nghiệm thu.** Kiểm tra lại quyền, trạng thái hồ sơ, lượt giữ và liên kết buổi gặp ngay khi ghi. Lịch bị hủy hoặc No-show không cung cấp bằng chứng đã gặp. Thử dùng lịch của đơn khác, thao tác sau khi rút đơn hoặc với Staff khác trạm. Hệ thống phải chặn cả ba. Khi hai Staff gửi kết luận khác nhau, chỉ một kết luận có hiệu lực. Gửi lại cùng quyết định sau khi ghi thành công trả về kết quả đã lưu cho người còn quyền, với đúng một sự kiện và một lần thông báo cho mỗi người nhận. Một lệnh trái với kết luận đã ghi không thể ghi đè lên lịch sử.

**Phạm vi áp dụng.** UC22-A2 mở rộng cách Staff ghi kết luận. UC14 và UC22 dùng cùng điều kiện trước khi đặt và xác nhận bàn giao. Các trạng thái, lượt giữ, xử lý danh sách chờ và điều kiện bàn giao thực tế kế thừa D4-A, BR04/05/07/08 và AC08/14/15. Phát dùng quyết định này khi soạn OpenSpec cho PAW-51/52. Nguyên dùng nó để đối chiếu phần A khi có phản hồi của thầy.

**Ba chi tiết triển khai cần PM xác nhận cùng Phát.** Các phương án dưới đây cụ thể hóa những điểm Word §14 để mở. Nguyên ghi nhận lựa chọn trên task rồi Phát cập nhật OpenSpec liên quan.

| Câu hỏi | Phương án đề xuất cho PA4 | Cách hai người kiểm tra |
|---|---|---|
| UC08, OP01 · Người nộp đơn bắt buộc khai gì? | Thu đủ thông tin liên hệ, nơi ở, kinh nghiệm và khả năng chăm sóc theo D7-A. Cho người dùng đọc và xác nhận chính sách hiện hành. Chỉ yêu cầu giấy tờ hay tệp đính kèm khi nhóm đã thống nhất mục đích. | Thử bỏ trống lần lượt từng nhóm bắt buộc, rồi bỏ dấu xác nhận. Backend báo đúng trường và chỉ tạo đơn sau khi người dùng điền đủ. |
| UC08/26, OP04 · Nếu trạm sửa chính sách ngày mai thì đơn hôm nay được xét theo bản nào? | Lưu bản chụp nội dung chính sách và thời điểm xác nhận cùng lần nộp đơn. Những đơn mới lấy chính sách đang công bố. | Nộp đơn thứ nhất theo bản A, đổi thành B rồi nộp đơn thứ hai. Staff đọc lại được đúng A và B trên từng đơn. |
| UC14–16, OP05 · Giờ hẹn và xung đột | D9-A đã chốt cách xử lý các giờ thay thế. Giữ cách hiển thị múi giờ của trạm và kiểm tra thời điểm khi lưu. Thời hạn báo trước và sức chứa toàn trạm cần quyết định riêng nếu phát sinh. | Hai bên thấy cùng thời điểm. Xác nhận đồng thời hai giờ cùng hồ sơ và loại chỉ để lại một Confirmed, giờ kia Cancelled. Đổi giờ theo D1-B và kiểm tra lịch sử. |

### F7 — Điều phối lịch và ghi nhận bàn giao

| Loại lịch | Điều kiện khi tạo, xác nhận hoặc đổi giờ | Điều kiện đặc thù |
|---|---|---|
| Adoption Visit | Adoption Application ở Approved for Visit | Buổi gặp bắt buộc. Chỉ staff đúng shelter ghi kết quả sau khi gặp. |
| Adoption Handover | Hồ sơ đang giữ pet ở Approved for Handover sau khi Staff kết luận phù hợp tại visit hoặc qua UC22-A2 | Xác nhận thời gian và xác nhận đã bàn giao là hai sự kiện. |
| Intake Handover | Intake Request ở Accepted for Handover | Địa điểm là shelter được chỉ định. Khi staff xác nhận đã tiếp nhận ngoài đời, UC23 chuyển Received và tạo hoặc liên kết đúng một Pet Record nội bộ, Not Ready + Draft. |

| Trạng thái trước | Hành động hợp lệ | Trạng thái sau và tác động |
|---|---|---|
| Request đủ điều kiện | User hoặc Staff đề xuất ngày giờ/địa điểm | Một lịch Pending Confirmation, có người đề xuất và liên kết request. Bên kia được thông báo. |
| Pending Confirmation | Bên nhận xác nhận | Kiểm tra lại quyền, loại lịch, hồ sơ và xung đột. Xác nhận giờ được chọn và tự hủy các giờ khác còn chờ cùng hồ sơ và loại theo D9-A. |
| Pending Confirmation | Bên nhận từ chối | Chỉ giờ bị từ chối chuyển sang Declined. Các giờ khác giữ nguyên. |
| Pending Confirmation | Bên nhận đề xuất giờ khác | Lịch cũ Declined với lý do đổi giờ. Tạo lịch Pending Confirmation mới liên kết lịch cũ. |
| Confirmed | Một trong hai bên đổi giờ | Trong cùng thao tác, lịch cũ Cancelled và lịch mới Pending Confirmation. Nếu đề xuất mới bị từ chối, lịch cũ vẫn Cancelled. Nếu thao tác đổi giờ thất bại, lịch cũ còn nguyên. |
| Pending Confirmation hoặc Confirmed | User/Staff có quyền hủy | Lịch → Cancelled. Lưu ai hủy, thời điểm và lý do nếu có. Hồ sơ vẫn giữ trạng thái hiện tại. |
| Confirmed | Không diễn ra vì có bên vắng; Staff ghi nhận | Lịch → No-show, ghi bên vắng nếu xác định được. Request tiếp tục. Muốn hẹn lại thì tạo đề xuất mới. |
| Confirmed | Sự kiện diễn ra và Staff ghi nhận kết quả | Lịch → Completed; thay đổi nghiệp vụ của adoption hoặc intake áp dụng theo UC22/UC23. Không tự động hoàn thành chỉ vì đã qua giờ. |
| Request đi tới trạng thái kết thúc | Đăng ký nguyên nhân kết thúc | Hủy lịch Pending Confirmation/Confirmed còn lại thuộc request đó. Các lịch Completed, No-show, Declined, Cancelled vẫn còn trong lịch sử. |

**Phụ thuộc dữ liệu cho demo F7.** Nguyên và Phát xác nhận nguồn hồ sơ intake trước khi quay. Ưu tiên dùng UC12/21 nếu luồng tạo và duyệt đã chạy. Nếu F6 chưa sẵn sàng, đề xuất dùng một hồ sơ giả lập đã lưu DB ở `Accepted for Handover`, thuộc đúng User và shelter. Từ đó chạy thật UI, kiểm tra quyền, đặt/xác nhận lịch và lưu DB. Nêu rõ điểm bắt đầu và chỉ minh họa UC23 nếu đường xác nhận đã chạy. Không đánh dấu F6 hoàn tất từ một hồ sơ mẫu. PA5 mới yêu cầu demo sản phẩm có đủ các nhóm chức năng.

<a id="kiem-tra"></a>

### Bộ tình huống nghiệm thu cho Phát và Nguyên

Dùng dữ liệu giả lập gồm trạm S1 và S2, hai tài khoản Staff thuộc S1 cho ca duyệt đồng thời, một tài khoản Staff thuộc S2 cho ca kiểm tra khác trạm, hai User U1/U2, pet P thuộc S1 ở Published + Available và intake I thuộc S1. Chuẩn bị lại trạng thái đầu cho mỗi ca độc lập. Phát lưu kết quả thật, commit, bước tái hiện và ảnh/log phù hợp. Nguyên chọn một chuỗi chính và một vài nhánh lỗi để quay. Các mã 01–15 bên dưới là kịch bản cần chạy. Khi chạy, ghi kết quả thực tế bên cạnh kết quả mong đợi.

| Ca / nguồn | Dữ liệu và thao tác | Kết quả quan sát cần đối chiếu |
|---|---|---|
| 01 · UC02/08 | Guest mở P, bấm nộp. Trong lúc đăng nhập, trạm chuyển P sang không đủ điều kiện. | Sau khi quay lại, server từ chối ghi, không tạo đơn. Link cũ không tiết lộ P. |
| 02 · UC08, Word AC03/04 | U1 và U2 cùng nộp đơn hợp lệ. U1 gửi lại khi đơn còn hoạt động. | Có đúng hai đơn riêng, pet vẫn Available, lần gửi trùng của U1 không tạo đơn thứ ba. |
| 03 · UC09/20/27 | U2 hoặc Staff S2 mở link riêng của U1, thử cả truy vấn trực tiếp và hành động ghi. | Không đọc được dữ liệu riêng, không ghi được; lịch sử đúng shelter và chủ đơn, kể cả qua link notification. |
| 04 · UC08/10 | Thiếu xác nhận policy khi nộp. Sau khi có đơn hợp lệ, staff yêu cầu bổ sung, U1 trả lời. | Lần đầu báo thiếu, chưa tạo đơn. Lần bổ sung sửa đúng đơn Needs Information và đưa về Under Review. |
| 05 · UC20, Word AC05 | Hai staff được phép ở S1 đồng thời duyệt hai đơn khác nhau của P. | Chính xác một holder, P On Hold, đơn còn lại Waitlisted. Bên thua thấy trạng thái mới; kết quả tìm kiếm và URL public đều ẩn P. |
| 06 · UC11/20 | Rút đơn chờ ở lần thử thứ nhất. Ở lần thử riêng, rút holder khi P còn đủ điều kiện và đã có lịch Confirmed. | Rút đơn chờ không đụng holder. Rút holder thì P Available, lịch của đơn bị hủy, waitlist về Under Review, không tự chọn người kế tiếp. |
| 07 · D2-A | P đang On Hold chuyển Not Ready rồi sau đó sẵn sàng lại. | Các đơn đang hoạt động Closed có lý do, lịch hiệu lực Cancelled; khôi phục P không mở lại đơn cũ. |
| 08 · UC14/15 | Đặt lịch đúng loại, thử tự xác nhận đề xuất của mình rồi thử xác nhận đồng thời hai giờ cùng hồ sơ và loại. | Chỉ bên nhận được phản hồi. Giữ giới hạn một Confirmed. Từ D9-A, các giờ khác còn chờ cùng nhóm chuyển sang Cancelled. Kiểm tra thêm AC17 và AC18 cho PA5. |
| 09 · UC16, D1-B | Đối phương đổi giờ cho đề xuất đang chờ; trong ca riêng đổi giờ cho lịch Confirmed rồi từ chối lịch thay thế. | Lịch cũ lần lượt Declined hoặc Cancelled, mỗi lần có lịch mới liên kết. Khi lịch thay thế bị từ chối, không hồi sinh lịch cũ. |
| 10 · UC17/22 | Hủy một lịch; ở ca riêng ghi No-show trên lịch Confirmed. | Giữ nguyên trạng thái request. Staff có thể hẹn lại qua đề xuất mới; lịch sử vẫn có lý do/sự kiện. |
| 11 · UC22, D4-A, AC08 | Ghi từng kết quả ban đầu trên dữ liệu độc lập. Với Further review, thử đặt bàn giao khi còn chờ. Sau đó chạy riêng hai kết luận cuối và thử các trường hợp sai quyền, sai visit, đơn đã rút, gửi lặp và hai Staff ghi đồng thời. | Cả ba lịch đã diễn ra đều Completed. Suitable cho đặt bàn giao. Not suitable từ chối có lý do và xử lý lượt giữ. Further review giữ đơn và pet, chặn đặt bàn giao. Khi kết luận sau, chỉ một quyết định hợp lệ có hiệu lực, truy lại được kết quả ban đầu và kết luận cuối theo [UC22-A2](#uc22-follow-up). |
| 12 · UC22, Word AC14 | Thử bàn giao trước visit, sau đó chạy luồng hợp lệ và gửi lại xác nhận. | Lần sớm bị chặn. Sau bàn giao thật: lịch và holder Completed, P Adopted, waitlist Closed, có thông báo đúng người. Gửi lại không lặp tác động. |
| 13 · UC14/23/25 | I Accepted for Handover: đặt lịch ở S1. Một lần rút trước nhận, một lần xác nhận nhận thật hai lần trên dữ liệu độc lập. | Rút thì lịch hiệu lực bị hủy và không tạo pet. Nhận thật thì I Received và có đúng một pet liên kết, Not Ready + Draft. |
| 14 · OP02, kiểm tra tính nhất quán đề xuất | Mô phỏng lỗi giữa các bước giữ pet hoặc tạo lịch thay thế bằng môi trường kiểm thử. Tải lại hồ sơ và lịch. | Không tồn tại trạng thái ghi dở như pet có holder nhưng đơn còn Submitted, hoặc lịch cũ mất hiệu lực khi lịch thay thế không được tạo. |
| 15 · UC27, Word AC15 | Chọn holder, đổi lịch và hoàn tất bàn giao. Mở thông báo của mỗi User và mỗi shelter. | Mỗi người nhận thông tin cần cho hồ sơ của mình; U2 không biết danh tính/nội dung của U1. Bấm link sau khi mất quyền không mở được dữ liệu. |

**Đầu ra cuối sprint.** Phát bàn giao commit, lệnh chạy được trên dữ liệu giả lập, OpenSpec và test kèm kết quả thực tế. Minh và Hiện chỉ ra file code hoặc cấu hình cho từng thành phần quan trọng ở B/C; Phát đối chiếu tên với D. Nguyên cập nhật A theo feedback thật, ghi thay đổi so với PA3, quay và đăng video có thuyết minh cho cả hai chức năng, thử mở link YouTube, rồi hoàn thiện F và bộ nộp. Tài liệu này dùng để phối hợp nội bộ; nội dung nộp môn học do từng thành viên soạn và kiểm chứng theo đề.

<a id="pa5"></a>

## PA5 · Kế hoạch và tiêu chí kiểm thử

Đề PA5 yêu cầu hoàn tất **toàn bộ các nhóm chức năng đã công bố**. Với PawLink, đối chiếu đủ F1–F9 trong bảng phạm vi. F2 có mốc mã nguồn từ PA3. F5/F7 là mục tiêu triển khai PA4. Khi có bản tích hợp, cập nhật từng nhóm bằng commit, UC chạy được, ca kiểm tra và phần còn thiếu. Chỉ ghi “đã hoàn tất” khi có kết quả thật. [Đề PA5, trang 1–5](../../PA%20requirements/PA5-2026/PA5-2026.pdf)

### Ba hành trình cần chạy xuyên suốt

| Hành trình | Chuỗi thao tác trên cùng dữ liệu | Điểm cần quan sát ở bước nối |
|---|---|---|
| Nhận nuôi | Guest tìm pet và đọc chính sách (UC04–06), đăng nhập (UC02). Hai User nộp đơn (UC08). Staff xét, có thể yêu cầu bổ sung (UC10/20). Chọn một đơn, đặt lịch gặp (UC14–17), ghi kết quả rồi xác nhận bàn giao thật (UC22). Theo dõi qua UC09/27. | Lúc chọn holder, pet biến mất khỏi danh sách và URL công khai, người còn lại chỉ thấy trạng thái chờ của mình. Đổi hoặc hủy lịch giữ được lịch sử. Visit phù hợp mới mở bước bàn giao. Sau bàn giao, pet Adopted và các đơn chờ Closed. Kiểm thêm nhánh rút đơn UC11 và giải phóng pet đủ điều kiện. |
| Tiếp nhận rồi công khai pet | User gửi Owner Surrender hoặc Found Animal (UC12), staff đúng trạm xét (UC21). Accepted for Handover cho phép đặt Intake Handover. Nhận ngoài đời rồi xác nhận (UC23). Staff cập nhật hồ sơ nội bộ và listing (UC18/19). Kiểm tra lại qua UC04/05. | Chấp nhận yêu cầu hoặc xác nhận giờ hẹn chưa tạo pet. Xác nhận nhận thật tạo hoặc liên kết đúng một pet, khởi đầu Not Ready + Draft. Chỉ Published + Available mới ra công khai. Nếu User rút trước Received (UC25), hủy lịch còn hiệu lực và không tạo pet. Chạy riêng cả hai loại form. |
| Gợi ý bằng AI rồi trở về luồng nhận nuôi | Guest xem giới thiệu, User đăng nhập và đưa tiêu chí (UC13). Backend kiểm tra điều kiện bắt buộc, lọc và xếp hạng. User mở chi tiết từ kết quả (UC05), có thể tiếp tục UC08. | Kiểm bằng dữ kiện pet mẫu đã biết. Phân biệt thuộc tính thiếu với thuộc tính sai. Thử câu mơ hồ, không có ứng viên, lỗi dịch vụ, timeout và đầu ra không hợp lệ. Nếu pet vừa bị giữ thì kiểm tra lại ở trang chi tiết và lúc nộp. AI không có quyền chọn ứng viên nhận nuôi. |

Ba hành trình trên là kịch bản demo đề xuất. Khi kiểm độ phủ F1–F9, bổ sung các thao tác chưa xuất hiện trong buổi diễn tập, ví dụ cập nhật chính sách của trạm (UC26), quản lý hồ sơ cá nhân (UC24) và xem FAQ (UC07).

Khi diễn tập nhánh “Cần xem xét thêm”, áp dụng quyết định đã duyệt trong [phần UC22 của PA4](#uc22-follow-up).

### A · Kiểm thử chức năng

<a id="f7-pa5"></a>

#### F7 · Đối chiếu thay đổi sau PA4

| Ca | Dữ liệu và thao tác | Kết quả cần kiểm tra |
|---|---|---|
| AC18 · Lỗi PR #35 | Dựng trực tiếp hồ sơ Approved for Handover còn một Adoption Visit chờ từ trước D9-A. Chạy riêng xác nhận và đề xuất giờ khác trên cùng trạng thái ban đầu. | Cả hai bị từ chối do sai giai đoạn. Không đổi hồ sơ, lịch hay số lượng sự kiện và thông báo. Không dùng lịch đã Cancelled để chứng minh đã sửa lỗi này. |
| AC17.1 · Chọn một giờ | Chạy riêng cho từng loại lịch, thử cả User lẫn Staff làm bên nhận. Có A, B, C cùng chờ. Chọn B. Đặt thêm lịch đối chứng khác hồ sơ, khác loại và lịch đã kết thúc. | B Confirmed. A và C Cancelled đúng lý do, truy được lịch sử. Không đổi hồ sơ hay lịch đối chứng. Mỗi bên nhận một thông báo gộp, không lộ dữ liệu khác trạm. |
| AC17.2 · Quyền và thao tác khác | Thử tự duyệt, sai trạm, sai chủ hồ sơ. Chạy riêng thao tác từ chối hoặc đề xuất giờ khác khi còn nhiều giờ chờ. | Sai quyền không làm thay đổi dữ liệu. Từ chối hoặc đề xuất giờ khác chỉ xử lý giờ được chọn theo UC15/16. |
| AC17.3 · Tranh chấp và lỗi | Xác nhận đồng thời A và B, gửi lặp thao tác thắng. Chạy riêng tình huống lỗi lúc hủy hoặc ghi thông báo. | Chỉ một giờ được xác nhận, không trùng lịch sử hoặc thông báo. Khi lỗi, mọi bản ghi và thông báo trở về trạng thái trước giao dịch. |
| AC17.4 · Không mở lại lịch | Chọn B rồi lần lượt thử trên dữ liệu độc lập việc hủy, đổi giờ hoặc ghi No-show cho B. | A và C luôn Cancelled. Hồ sơ giữ nguyên. Muốn dùng lại giờ cũ phải tạo đề xuất mới hợp lệ. |

Đây là các ca cần chạy trên bản sửa. Ghi mã commit và kết quả thực tế vào báo cáo PA5. Tách AC18 trong danh sách lỗi khỏi AC17 trong lịch sử thay đổi yêu cầu.

#### Hồ sơ kiểm thử cho toàn bộ sản phẩm

1. **Test plan.** Ghi mục tiêu và phạm vi, tính năng cần kiểm, môi trường/công cụ, lịch và trách nhiệm, điều kiện bắt đầu/kết thúc. Với AI, chuẩn bị trước prompt, điều kiện bắt buộc, pet đủ/không đủ điều kiện và các thuộc tính chưa biết.
2. **Thiết kế.** Chọn ít nhất **5 UC, mỗi UC ít nhất 10 test case**, tổng tối thiểu 50. Ví dụ có thể chọn UC08 (nộp đơn), UC20 (giữ pet và danh sách chờ), UC16 (đổi lịch), UC23 (xác nhận nhận động vật) và UC13 (AI). Đây là lựa chọn đề xuất của PawLink. Liệt kê thêm ca cho chức năng chưa được bao phủ. Thử thủ công có kết quả ghi lại đáp ứng yêu cầu PA5; giữ các kiểm tra tự động mà nhóm đã cam kết trong NFR-15.
3. **Kế thừa PA3/PA4.** Rà **toàn bộ** test đã sinh, ghi rõ mỗi ca xác minh điều gì, sửa expected result sai, bổ sung ngoại lệ và làm rõ bước tái hiện. Đối chiếu với 15 tình huống PA4. Một hàng tình huống chỉ được tính thành test case khi có UC, điều kiện đầu, dữ liệu, bước thực hiện và kết quả mong đợi kiểm được.
4. **Thực thi.** Chạy tất cả các ca đã thiết kế trên bản triển khai. Mỗi ca ghi ID, ngày chạy, Pass/Fail và kết quả thực tế. Lưu commit/môi trường cùng đợt chạy để đối chiếu. Khi chưa chạy, để trạng thái chuẩn bị.
5. **Báo lỗi.** Mỗi ca Fail liên kết ít nhất một bug. Mỗi bug ghi ID, mô tả, bước tái hiện, expected/actual, mức độ nghiêm trọng và trạng thái. Giữ lịch sử lỗi đã sửa và kết quả chạy lại kể cả khi lần cuối toàn bộ ca đều Pass. Bug Report vẫn là một phần của báo cáo. Tổng hợp số tính năng đã kiểm, số ca, số Pass/Fail theo từng tính năng.

### B · Demo sản phẩm

Đề dành khoảng **15 phút** cho demo sản phẩm đang chạy. Chọn phân bổ vừa tổng giờ, ví dụ 1 phút giới thiệu vấn đề, định vị sản phẩm và người dùng; 11 phút chạy trực tiếp 2–3 hành trình chính và những tính năng quan trọng; 3 phút giải thích tech stack, sơ đồ C4 và quy trình OpenSpec đã được phép dùng thay Spec Kit. **Cả bốn thành viên** đều trình bày ít nhất một tính năng hoặc một phần. Nguyên quay video PA4 là một đầu việc riêng. PA5 yêu cầu demo trực tiếp và không bắt buộc slide. Đề để ngỏ ngày và địa điểm demo.

### C và D · Phản tư và nộp bài

- **Reflective Report.** Team tự viết về trải nghiệm làm việc, lợi ích và giới hạn của quy trình phát triển theo đặc tả so với cách làm truyền thống, hiệu quả và giới hạn của công cụ AI, cùng góp ý cụ thể cho SDLC môn học. Mỗi người tự viết **3–5 câu** về đóng góp và bài học của mình.
- **Gói cuối.** Giữ các bản từng nộp làm lịch sử. Trong gói cuối, rà và cập nhật **bản cuối của toàn bộ tài liệu PA1–PA5** theo sản phẩm thực tế. Gồm source sạch, artifacts đặc tả/kế hoạch/tasks/test đã sinh, test plan, test cases, kết quả chạy, bug report, AI Usage Report cho toàn dự án và Git log. Tài liệu tiếng Anh, Markdown và PDF, sơ đồ Mermaid. Ghi người làm/review/biên tập ngay sau tiêu đề mỗi mục. Nén thành `PA5-Group11.zip`.
- **Thang điểm cần xác nhận.** Trang 1–3 ghi tổng 130, chia A/B/C là 25/100/5. Trang 5 ghi 30/110/20, cộng thành 160. PM xác nhận thang áp dụng với giảng viên khi cần dự báo điểm. Những đầu ra ở trên có thể chuẩn bị ngay.

<a id="nguon"></a>

## Nguồn và lịch sử hợp nhất

| Mốc | Nội dung kế thừa | Hồ sơ để tra lại |
|---|---|---|
| PA1 | Baseline gốc được hiến chương và hướng dẫn repo viện dẫn, gồm quy trình, quyền, trạng thái, quyền riêng tư và giới hạn AI. | [Luồng Đồ Án](../Luồng%20Đồ%20Án.md) |
| 05/11/2026 · Core v2.0 | 27 UC, D1–D8, BR/AC, OP01–OP07. | [Bản Word lưu trữ](../archive/PawLink_Core_Business_UseCase_Specification.docx) |
| PA3 | Các luồng chính, luồng thay thế, mô hình use case, mục tiêu NFR và phạm vi chức năng. | [Đặc tả PA3](../../PA%20submission/PA3-2026/D-Use-Case-Specification.md) · [Mô hình PA3](../../PA%20submission/PA3-2026/C%20-%20Use%20Case%20Model.md) · [Vision](../../PA%20submission/PA3-2026/B-Vision-Document.md) |
| 01/12/2026 · PA4 | Hợp nhất tài liệu làm việc, ghi mốc mã nguồn, phụ thuộc giữa A–F và 15 tình huống tích hợp. | [Đề PA4](../../PA%20requirements/PA4-2026/PA4-2026.pdf) · [Bảng Jira PAW](https://hanggio2105.atlassian.net/jira/software/projects/PAW/boards/3/backlog) |
| 02/12/2026 · Quyết định UC22 | Nguyên xác nhận Nguyên và Phát duyệt kết luận sau buổi gặp. Bản làm việc cập nhật UC22-A2, điều kiện UC14, BR08, AC08 và ca nghiệm thu 11. | [Quyết định và điều kiện nghiệm thu](#uc22-follow-up) |
| 15/12/2026 · [PAW-56](https://hanggio2105.atlassian.net/browse/PAW-56) | Nguyên chốt tự hủy giờ thay thế để hai bên biết lịch nào còn hiệu lực. Bổ sung D9-A, BR15 và AC17 sau PA4. Tách AC18 để kiểm tra lỗi sai giai đoạn đã tái hiện trên PR #35 tại `8ee9663`. Chờ nhóm review trước khi triển khai. | UC14–17, UC27, F7, [OpenSpec](../../../src/openspec/changes/confirm-and-cancel-alternative-appointments/proposal.md) |

Khi nhận riêng file Markdown qua chat, thành viên có quyền repo có thể mở [thư mục tài liệu tại commit đối chiếu](https://github.com/ndnguyen2423/pawlink/tree/b31b6fb3a5f3183917e284448d1ac090974cd5c6/docs) để tra các nguồn PA1–PA4.

Nếu phát hiện một khác biệt nghiệp vụ giữa các nguồn, Nguyên ghi hai đoạn liên quan, quy tắc bị ảnh hưởng và ví dụ đầu vào/đầu ra để nhóm quyết định. Việc hợp nhất tài liệu không tự phê duyệt thay đổi đó.
