import Link from "next/link";
export default function NotFound() {
  return (
    <main className="wrap grid min-h-dvh place-content-center text-center">
      <h1 className="text-3xl">Không tìm thấy trang này</h1>
      <p className="mt-2 text-muted">Mẫu hoa có thể đã ngừng bán hoặc đường dẫn bị sai.</p>
      <p className="mt-6"><Link href="/hoa" className="btn-main">Xem tất cả hoa</Link></p>
    </main>
  );
}
