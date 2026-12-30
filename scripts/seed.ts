// Nạp danh mục và sản phẩm mẫu. Chỉ chạy khi chưa có sản phẩm nào.
import { listProducts } from "../src/lib/db.ts";
import { loadSamples } from "../src/lib/samples.ts";

if (listProducts({ includeHidden: true }).length) {
  console.log("Đã có sản phẩm, không nạp thêm dữ liệu mẫu.");
} else {
  loadSamples();
  console.log("Đã nạp 7 danh mục và 28 sản phẩm mẫu.");
}
