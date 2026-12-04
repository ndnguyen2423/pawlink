// Visitor-facing text for accounts. The UI is Vietnamese.
export const identityCopy = {
  register: {
    title: "Đăng ký",
    heading: "Tạo tài khoản PawLink",
    lead: "Tài khoản giúp bạn nộp hồ sơ nhận nuôi và theo dõi trạng thái của riêng bạn.",
    email: "Email",
    displayName: "Tên hiển thị",
    password: "Mật khẩu",
    passwordHint: "Ít nhất 8 ký tự.",
    submit: "Tạo tài khoản",
    haveAccount: "Đã có tài khoản?",
    signIn: "Đăng nhập",
  },
  signIn: {
    title: "Đăng nhập",
    heading: "Đăng nhập vào PawLink",
    lead: "Dành cho người dùng và nhân viên trạm cứu hộ.",
    email: "Email",
    password: "Mật khẩu",
    submit: "Đăng nhập",
    registered: "Tài khoản đã được tạo. Hãy đăng nhập để tiếp tục.",
    failed: "Email hoặc mật khẩu chưa đúng.",
    noAccount: "Chưa có tài khoản?",
    register: "Đăng ký",
  },
  noWorkspace: {
    title: "Chưa có quyền vào không gian làm việc",
    body: "Tài khoản nhân viên của bạn hiện chưa gắn với trạm cứu hộ nào đang hoạt động. Hãy liên hệ người quản lý trạm.",
  },
  nav: {
    myRequests: "Yêu cầu của tôi",
    staffWorkspace: "Không gian trạm",
    notifications: "Thông báo",
    signOut: "Đăng xuất",
    signIn: "Đăng nhập",
    register: "Đăng ký",
  },
} as const;
