const multer = require('multer');
const path = require('path');
const fs = require('fs');

// tạo đường dẫn tuyệt đối tới thư mục uploads
const uploadPath = path.join(__dirname, '../../uploads');

// cấu hình lưu file
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

module.exports = upload;