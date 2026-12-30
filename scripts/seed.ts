// Nạp danh mục và sản phẩm mẫu. Chỉ chạy khi chưa có sản phẩm nào.
import { db, listProducts, saveCategory, saveProduct } from "../src/lib/db.ts";

if (listProducts({ includeHidden: true }).length) {
  console.log("Đã có sản phẩm, không nạp thêm dữ liệu mẫu.");
  process.exit(0);
}

type Item = [name: string, price: number, sale: number | null, art: string, contents: string, occasions: string[]];
const data: { name: string; prefix: string; description: string; items: Item[] }[] = [
  { name: "Bó hoa", prefix: "BH", description: "Bó hoa gói tay để tặng người thương, bạn bè và đồng nghiệp.", items: [
    ["Nắng Sớm", 450000, 390000, "bouquet:yellow", "Hướng dương\nCúc trắng\nLá bạc", ["sinh-nhat", "cam-on"]],
    ["Thư Tình", 750000, null, "bouquet:red", "Hồng đỏ\nBaby trắng\nLá khuynh diệp", ["tinh-yeu"]],
    ["Má Hồng", 520000, 470000, "bouquet:pink", "Hồng phấn\nCẩm chướng\nBaby hồng", ["tinh-yeu", "sinh-nhat"]],
    ["Mây Trắng", 490000, null, "bouquet:white", "Hồng trắng\nBaby trắng\nLá bạc", ["cam-on", "tinh-yeu"]],
  ]},
  { name: "Giỏ và hộp hoa", prefix: "GH", description: "Hoa cắm sẵn trong giỏ hoặc hộp, đặt lên bàn là đẹp.", items: [
    ["Vườn Nhỏ", 650000, null, "basket:peach", "Hồng cam\nCúc mẫu đơn\nLá dương xỉ", ["cam-on", "tan-gia"]],
    ["Chiều Tím", 700000, 630000, "basket:purple", "Cát tường tím\nHồng tím\nBaby trắng", ["sinh-nhat", "cam-on"]],
    ["Hộp Ngọt Ngào", 580000, null, "basket:pink", "Hồng phấn\nCẩm chướng\nLá bạc", ["tinh-yeu", "sinh-nhat"]],
    ["Giỏ Nắng Vàng", 620000, null, "basket:yellow", "Hướng dương\nHồng vàng\nLá dương xỉ", ["cam-on", "sinh-nhat"]],
  ]},
  { name: "Hoa sinh nhật", prefix: "SN", description: "Tông màu vui tươi cho ngày sinh nhật.", items: [
    ["Tuổi Mới Rực Rỡ", 600000, 540000, "bouquet:peach", "Đồng tiền\nHồng cam\nHướng dương", ["sinh-nhat"]],
    ["Tiệc Hồng", 850000, null, "basket:pink", "Hồng phấn\nCẩm tú cầu\nBaby trắng", ["sinh-nhat"]],
    ["Điều Ước Vàng", 480000, null, "bouquet:yellow", "Hồng vàng\nCúc vàng\nLá chanh", ["sinh-nhat"]],
    ["Tím Mộng Mơ", 560000, null, "bouquet:purple", "Cát tường tím\nHồng tím\nBaby trắng", ["sinh-nhat"]],
  ]},
  { name: "Hoa khai trương", prefix: "KT", description: "Kệ hoa chúc mừng khai trương, kỷ niệm và sự kiện.", items: [
    ["Khởi Sắc", 1200000, 1080000, "stand:red", "Đồng tiền đỏ\nHồng đỏ\nLá cau", ["khai-truong"]],
    ["Vạn Sự Hanh Thông", 1800000, null, "stand:yellow", "Hướng dương\nLan vàng\nLá cau", ["khai-truong"]],
    ["Tiếng Vang", 2500000, 2250000, "stand:pink", "Lan hồ điệp\nHồng phấn\nCẩm tú cầu", ["khai-truong"]],
    ["Cam Phát Tài", 1400000, null, "stand:peach", "Đồng tiền cam\nHồng cam\nLá cau", ["khai-truong"]],
  ]},
  { name: "Lan hồ điệp", prefix: "LH", description: "Chậu lan hồ điệp cho phòng khách, văn phòng và quà biếu.", items: [
    ["Lan Trắng Thanh Khiết", 1500000, null, "orchid:white", "Lan hồ điệp trắng 3 cành\nChậu sứ", ["tan-gia", "khai-truong"]],
    ["Lan Tím Sum Vầy", 2100000, null, "orchid:purple", "Lan hồ điệp tím 5 cành\nChậu sứ", ["tan-gia", "khai-truong"]],
    ["Lan Vàng Phú Quý", 1650000, 1490000, "orchid:yellow", "Lan hồ điệp vàng 3 cành\nChậu sứ", ["tan-gia", "cam-on"]],
    ["Lan Hồng Dịu Dàng", 1550000, null, "orchid:pink", "Lan hồ điệp hồng 3 cành\nChậu sứ", ["cam-on", "tan-gia"]],
  ]},
  { name: "Sen đá", prefix: "SD", description: "Chậu sen đá nhỏ, dễ chăm, hợp để bàn làm việc.", items: [
    ["Sen Đá Để Bàn", 180000, null, "succulent:green", "Sen đá xanh\nSỏi trắng\nChậu gốm", ["cam-on", "tan-gia"]],
    ["Bộ Ba Sen Đá", 320000, 290000, "succulent:pink", "3 loại sen đá\nChậu gốm", ["sinh-nhat", "tan-gia"]],
    ["Vườn Sen Đá Mini", 450000, null, "succulent:purple", "Nhiều loại sen đá\nSỏi màu\nChậu gỗ", ["cam-on", "tan-gia"]],
    ["Sen Đá Cam Đất", 210000, null, "succulent:peach", "Sen đá cam\nSỏi trắng\nChậu gốm", ["cam-on", "sinh-nhat"]],
  ]},
  { name: "Hoa chia buồn", prefix: "CB", description: "Vòng hoa và kệ hoa trang nhã để gửi lời chia buồn.", items: [
    ["Vòng Hoa Trắng", 1100000, null, "wreath:white", "Cúc trắng\nHồng trắng\nLá xanh", ["chia-buon"]],
    ["Tiễn Biệt", 1500000, null, "wreath:purple", "Cúc trắng\nCát tường tím\nLá xanh", ["chia-buon"]],
    ["An Yên", 1300000, null, "wreath:green", "Cúc trắng\nCúc xanh\nLá cau", ["chia-buon"]],
    ["Lòng Thành", 1200000, null, "wreath:yellow", "Cúc vàng\nCúc trắng\nLá xanh", ["chia-buon"]],
  ]},
];

db().exec("BEGIN");
data.forEach((c, i) => {
  const categoryId = saveCategory(null, { name: c.name, description: c.description, sort: (i + 1) * 10 });
  c.items.forEach(([name, price, salePrice, art, contents, occasions], n) =>
    saveProduct(null, {
      code: `${c.prefix}${String(n + 1).padStart(2, "0")}`, name, categoryId, price, salePrice, art, contents, occasions,
      description: "", image: "", featured: n === 0, hidden: false, isSample: true,
    }));
});
db().exec("COMMIT");
console.log("Đã nạp 7 danh mục và 28 sản phẩm mẫu.");
