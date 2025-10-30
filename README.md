# task-management-mern

Dự án **Xây dựng website quản lý công việc (Task Management)** được phát triển theo mô hình **MERN Stack (MongoDB, Express, React, Node.js)**.
Ứng dụng cho phép người dùng: 
- Đăng ký/ đăng nhập tài khoản
- Quản lý danh sách công việc cá nhân
- Thêm, hiển thị, xoá task
- Bảo mật bằng JWT Token
- Chỉ người dùng mới truy cập được Dash
- Hỗ trợ Logout, bảo vệ route

# Demo login 
Đăng nhập bằng tài khoản demo có sẵn:
Email: demo@gmail.com
Password: demo

Nếu không đăng nhập được, hãy chạy lệnh sau để tạo lại tài khoản demo trong MongoDB local:

```bash
npm run seed

1. Clone prj
git clone https://github.com/minhxuaan/task-management-mern.git
cd task-management-mern

2 Run Backend
cd BackEnd
npm install
npm run seed     # tạo tài khoản demo trong MongoDB local
npm start

3 Run Frontend
cd BackEnd
npm install
npm run seed     # tạo tài khoản demo trong MongoDB local
npm start

4 Cấu trúc thư mục
Task/
│
├── BackEnd/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md
