const orderModel = require("../models/orderModel");

const createOrder = async (req, res) => {
  try {
    const { userId, total, items, paymentMethod, shipping } = req.body;

    if (
      !userId ||
      !total ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({ message: "Thiếu dữ liệu đơn hàng" });
    }

    const orderId = await orderModel.createOrder({
      user_id: userId,
      total,
      status: "pending",
    });

    await orderModel.createOrderItems(orderId, items);

    res.json({ message: "Đặt hàng thành công", orderId });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ message: "Lỗi khi lưu đơn hàng" });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await orderModel.getOrders();
    res.json(orders);
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách đơn hàng" });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await orderModel.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }
    res.json(order);
  } catch (error) {
    console.error("Get order detail error:", error);
    res.status(500).json({ message: "Lỗi khi lấy chi tiết đơn hàng" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "confirmed",
      "shipping",
      "completed",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }

    await orderModel.updateOrderStatus(req.params.id, status);
    res.json({ message: "Cập nhật trạng thái thành công" });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật trạng thái đơn hàng" });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
};
