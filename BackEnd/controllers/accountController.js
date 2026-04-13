const crypto = require("crypto");
const accountModel = require("../models/accountModel");

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.pbkdf2Sync(password, salt, 310000, 32, "sha256");
  return `${salt}:${derivedKey.toString("hex")}`;
};

const verifyPassword = (password, hash) => {
  const [salt, key] = hash.split(":");
  const derivedKey = crypto.pbkdf2Sync(password, salt, 310000, 32, "sha256");
  return key === derivedKey.toString("hex");
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Thiếu email hoặc mật khẩu" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    // Get user from DB by email
    const user = await accountModel.getAccountByEmail(email);
    if (!user) {
      return res
        .status(401)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    // Verify password
    if (!verifyPassword(password, user.password)) {
      return res
        .status(401)
        .json({ message: "Email hoặc mật khẩu không đúng" });
    }

    // Return user info (without password)
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      message: "Đăng nhập thành công",
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getAllAccounts = async (req, res) => {
  try {
    const accounts = await accountModel.getAccounts();
    res.json(accounts);
  } catch (error) {
    console.error("Lỗi lấy account:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getAccountById = async (req, res) => {
  try {
    const account = await accountModel.getAccountById(req.params.id);
    if (!account) {
      return res.status(404).json({ message: "Không tìm thấy tài khoản" });
    }
    res.json(account);
  } catch (error) {
    console.error("Lỗi lấy account:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const createAccount = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const hashedPassword = hashPassword(password);
    const accountId = await accountModel.createAccount({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
    });

    res
      .status(201)
      .json({ id: accountId, message: "Tạo tài khoản thành công" });
  } catch (error) {
    console.error("Lỗi tạo account:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const updateAccount = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const id = req.params.id;

    if (!name || !email) {
      return res.status(400).json({ message: "Thiếu tên hoặc email" });
    }

    if (password && password.length < 6) {
      return res
        .status(400)
        .json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const accountData = {
      name,
      email,
      role: role || "user",
    };

    if (password) {
      accountData.password = hashPassword(password);
    }

    await accountModel.updateAccount(id, accountData);
    res.json({ message: "Cập nhật tài khoản thành công" });
  } catch (error) {
    console.error("Lỗi cập nhật account:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const deleteAccount = async (req, res) => {
  try {
    await accountModel.deleteAccount(req.params.id);
    res.json({ message: "Xóa tài khoản thành công" });
  } catch (error) {
    console.error("Lỗi xóa account:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

module.exports = {
  login,
  getAllAccounts,
  getAccountById,
  createAccount,
  updateAccount,
  deleteAccount,
};
